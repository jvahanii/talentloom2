-- A share link (an invite without an email address) now joins the organisation
-- directly, as a User, instead of leaving a join request for an Admin. The link
-- stays usable by anyone who has it until it expires or an Admin revokes it.
-- Emailed invites are unchanged: one person, once, with the role chosen.

CREATE OR REPLACE FUNCTION public.use_invite(_token uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare
  uid uuid := public.current_profile_id();
  inv public.organization_invites%rowtype;
  user_email text;
  admin_title uuid;
  org_name text;
  new_role public.org_role;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select email into user_email from public.profiles where id = uid;
  select * into inv from public.organization_invites
    where token = _token and accepted_at is null and expires_at > now()
      and (email is null or lower(email) = lower(user_email));
  if not found then raise exception 'invite not found, expired, or sent to a different email'; end if;
  select name into org_name from public.organizations where id = inv.org_id;

  if exists (select 1 from public.organization_members where org_id = inv.org_id and user_id = uid) then
    return jsonb_build_object('org_id', inv.org_id, 'org_name', org_name, 'joined', true);
  end if;

  -- A share link always makes a User; only an emailed invite can make an Admin.
  new_role := case when inv.email is null then 'employee'::public.org_role else inv.role end;
  if new_role::text = 'admin' then
    select id into admin_title from public.organization_titles
      where org_id = inv.org_id and name = 'Admin' limit 1;
  end if;
  insert into public.organization_members (org_id, user_id, role, title_id)
    values (inv.org_id, uid, new_role, admin_title)
    on conflict (org_id, user_id) do nothing;
  -- An earlier request to join from the same person is settled now.
  delete from public.organization_join_requests where org_id = inv.org_id and user_id = uid;
  -- An emailed invite works once; a share link keeps working.
  if inv.email is not null then
    update public.organization_invites set accepted_at = now() where id = inv.id;
  end if;
  return jsonb_build_object('org_id', inv.org_id, 'org_name', org_name, 'joined', true);
end; $function$;
