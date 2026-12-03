-- Deleting an organisation failed in two triggers that were written for an
-- organisation leaving a connected skill space, not for one being deleted:
--
-- * org_leave_skill_space ran disconnect_skill_space(), which copies the
--   skills into the leaving organisation and updates its row; when that row
--   is being deleted, Postgres refuses ("tuple to be deleted was already
--   modified"). A deleted organisation needs no copy: if it held the shared
--   skill space, the space passes to the oldest connected organisation, and
--   skills of people who belonged to the space only through it are dropped.
--
-- * skill_history_removed recorded each skill removed with the organisation
--   as history of that same organisation, which no longer exists (foreign key
--   violation). Nothing is recorded for an organisation that is gone.

CREATE OR REPLACE FUNCTION public.tg_org_leave_skill_space()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare
  r uuid := coalesce(old.skill_space, old.id);
  n uuid;
begin
  if r = old.id then
    select id into n from public.organizations
     where skill_space = old.id order by created_at limit 1;
    -- Not shared: everything goes with the organisation.
    if n is null then return old; end if;
    update public.org_member_skills set org_id = n where org_id = old.id;
    update public.org_skills set org_id = n where org_id = old.id;
    update public.org_member_skill_history set org_id = n where org_id = old.id;
    update public.organizations set skill_level_names = old.skill_level_names where id = n;
    update public.organizations set skill_space = case when id = n then null else n end
     where skill_space = old.id;
    r := n;
  end if;
  -- People who belonged to the space only through this organisation.
  delete from public.org_member_skills s
   where s.org_id = r
     and not exists (select 1 from public.organization_members m
                      join public.organizations o on o.id = m.org_id
                      where coalesce(o.skill_space, o.id) = r and o.id <> old.id
                        and m.user_id = s.user_id);
  delete from public.org_member_skill_history h
   where h.org_id = r
     and not exists (select 1 from public.organization_members m
                      join public.organizations o on o.id = m.org_id
                      where coalesce(o.skill_space, o.id) = r and o.id <> old.id
                        and m.user_id = h.user_id);
  return old;
end $$;

CREATE OR REPLACE FUNCTION public.tg_skill_history_removed()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare
  last_removed boolean;
begin
  -- Removed together with its organisation: there is no history to keep.
  if not exists (select 1 from public.organizations where id = old.org_id) then
    return old;
  end if;
  select h.removed into last_removed
    from public.org_member_skill_history h
   where h.org_id = old.org_id and h.user_id = old.user_id and lower(h.skill) = lower(old.skill)
   order by h.changed_at desc, h.id desc
   limit 1;
  if last_removed is distinct from true then
    insert into public.org_member_skill_history (org_id, user_id, skill, level, removed)
    values (old.org_id, old.user_id, old.skill, null, true);
  end if;
  return old;
end $$;

REVOKE ALL ON FUNCTION public.tg_org_leave_skill_space() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_skill_history_removed() FROM public, anon, authenticated;
