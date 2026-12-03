-- Two roles: User (stored as 'employee') and Admin. There is no Manager role:
-- being someone's supervisor, which follows the active org chart, is what lets
-- a User see and record the personal records of everyone below them and open
-- positions. The enum keeps its 'manager' value (Postgres can't drop one), but
-- no member or invite may have it.

update public.organization_members set role = 'employee' where role::text = 'manager';
update public.organization_invites set role = 'employee' where role::text = 'manager';
-- (Run the updates above in their own transaction: the table's triggers leave
-- events pending that block the ALTER TABLEs below in the same one.)

alter table public.organization_members drop constraint if exists organization_members_no_manager;
alter table public.organization_members
  add constraint organization_members_no_manager check (role::text <> 'manager');
alter table public.organization_invites drop constraint if exists organization_invites_no_manager;
alter table public.organization_invites
  add constraint organization_invites_no_manager check (role::text <> 'manager');

/**
 * Whether _person is anywhere below _me in the organisation's supervisor
 * relationships (both members). Whoever supervises someone, whatever their role.
 */
CREATE OR REPLACE FUNCTION public.manages_person(_org uuid, _me uuid, _person uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  with recursive below(id) as (
    select person_id from public.person_supervisors where org_id = _org and supervisor_id = _me
    union
    select s.person_id from public.person_supervisors s join below b on s.supervisor_id = b.id
    where s.org_id = _org
  )
  select exists (select 1 from public.organization_members
                  where org_id = _org and user_id = _me)
     and exists (select 1 from below where id = _person)
$$;

-- Everything the old permission checks guard is for Admins, except opening
-- positions, which anyone who supervises someone may do too.
CREATE OR REPLACE FUNCTION public.has_org_permission(_org uuid, _user uuid, _perm text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select public.is_org_admin(_org, _user)
      or (_perm = 'create_positions'
          and exists (select 1 from public.organization_members
                       where org_id = _org and user_id = _user)
          and exists (select 1 from public.person_supervisors
                       where org_id = _org and supervisor_id = _user))
$$;
