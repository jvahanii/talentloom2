-- An organisation's Admins can't remove a superuser from it or change their
-- role: only a superuser can (a superuser may also leave by themselves).
-- Deleting the whole organisation still takes everyone with it. Server code
-- running as the service role (no signed-in person) is left to its own checks.

CREATE OR REPLACE FUNCTION public.tg_protect_superuser_membership()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare
  me uuid := public.current_profile_id();
begin
  if me is null
     or not exists (select 1 from public.app_superusers where profile_id = old.user_id)
     or exists (select 1 from public.app_superusers where profile_id = me) then
    return coalesce(new, old);
  end if;
  if tg_op = 'DELETE' then
    -- The organisation itself is being deleted.
    if not exists (select 1 from public.organizations where id = old.org_id) then
      return old;
    end if;
    raise exception 'Only a superuser can remove a superuser from an organisation';
  end if;
  if new.role is distinct from old.role
     or new.user_id is distinct from old.user_id
     or new.org_id is distinct from old.org_id then
    raise exception 'Only a superuser can change a superuser''s role';
  end if;
  return new;
end;
$$;

REVOKE ALL ON FUNCTION public.tg_protect_superuser_membership() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS protect_superuser_membership ON public.organization_members;
CREATE TRIGGER protect_superuser_membership
  BEFORE UPDATE OR DELETE ON public.organization_members
  FOR EACH ROW EXECUTE FUNCTION public.tg_protect_superuser_membership();

/** The superusers among an organisation's members, for its members to see. */
CREATE OR REPLACE FUNCTION public.org_superuser_members(_org uuid)
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select m.user_id
    from public.organization_members m
    join public.app_superusers s on s.profile_id = m.user_id
   where m.org_id = _org
     and public.is_org_member(_org, public.current_profile_id())
$$;

REVOKE ALL ON FUNCTION public.org_superuser_members(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.org_superuser_members(uuid) TO authenticated;
