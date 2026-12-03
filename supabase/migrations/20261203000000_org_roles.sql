-- Roles inside an organisation: Admin, Manager (esihenkilö) and Employee (työntekijä).
-- Apply to the external Supabase database (EXT_SUPABASE_*). Part 1 must be
-- committed on its own before part 2, since a new enum value can't be used in
-- the transaction that adds it.
--
-- Who sees what:
--   Admin     everything in the organisation, and manages it.
--   Manager   their own and their whole reporting line's (person_supervisors,
--             all the way down) salaries, bonuses, absences, work settings,
--             skill levels and career steps; records salaries, absences and
--             skills for them. Can open positions.
--   Employee  their own of the above, read only except their own absences and
--             skills.
--   Everyone  basic facts about colleagues: names, titles, roles, teams, org
--             chart, supervisors, skill names (no levels) and absence dates (no
--             kind or note).
-- Recruitment: Admins see every position and candidate. Others see the
-- positions they opened and those an Admin gave them access to
-- (requisition_access), with those positions' candidates.
-- Surveys linked to an organisation are open to its Admins; owners and
-- co-owners keep theirs whatever their role.
--
-- Everyone was an Admin before this, so nothing changes until an Admin gives
-- someone another role.

-- ───────────── Part 1 (own transaction) ─────────────
ALTER TYPE public.org_role ADD VALUE IF NOT EXISTS 'manager';
ALTER TYPE public.org_role ADD VALUE IF NOT EXISTS 'employee';

-- ───────────── Part 2 ─────────────
BEGIN;

-- Roles ------------------------------------------------------------------

/** The person's role in the organisation; a superuser counts as an Admin everywhere. */
CREATE OR REPLACE FUNCTION public.org_role_of(_org uuid, _user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select case
    when _user = public.current_profile_id() and public.is_superuser() then 'admin'
    else (select role::text from public.organization_members where org_id = _org and user_id = _user)
  end
$$;

CREATE OR REPLACE FUNCTION public.is_org_admin(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select coalesce(public.org_role_of(_org, _user) = 'admin', false)
$$;

/**
 * Whether _person is anywhere below _me in the organisation's supervisor
 * relationships, and _me is a Manager or Admin (an Employee who happens to be
 * listed as someone's supervisor sees nothing more).
 */
CREATE OR REPLACE FUNCTION public.manages_person(_org uuid, _me uuid, _person uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  with recursive below(id) as (
    select person_id from public.person_supervisors where org_id = _org and supervisor_id = _me
    union
    select s.person_id from public.person_supervisors s join below b on s.supervisor_id = b.id
    where s.org_id = _org
  )
  select coalesce(public.org_role_of(_org, _me) in ('manager', 'admin'), false)
     and exists (select 1 from below where id = _person)
$$;

/** Own data, an Admin's, or a Manager's for their reporting line. */
CREATE OR REPLACE FUNCTION public.can_see_person(_org uuid, _me uuid, _person uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select (_me = _person and public.is_org_member(_org, _me))
      or public.is_org_admin(_org, _me)
      or public.manages_person(_org, _me, _person)
$$;

/** Records about others: an Admin, or a Manager for their reporting line (not oneself). */
CREATE OR REPLACE FUNCTION public.can_manage_person(_org uuid, _me uuid, _person uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select public.is_org_admin(_org, _me) or public.manages_person(_org, _me, _person)
$$;

-- The old permission checks keep their names: everything they guard is now
-- for Admins, except opening positions, which Managers may too.
CREATE OR REPLACE FUNCTION public.has_org_permission(_org uuid, _user uuid, _perm text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select public.is_org_admin(_org, _user)
      or (_perm = 'create_positions' and public.org_role_of(_org, _user) = 'manager')
$$;

CREATE OR REPLACE FUNCTION public.is_org_owner(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select public.is_org_admin(_org, _user)
$$;

-- Skills live on a skill space's root organisation, shared by connected organisations.
CREATE OR REPLACE FUNCTION public.can_see_space_person(_root uuid, _me uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select (_me = _user and public.in_skill_space(_root, _me))
      or exists (
        select 1 from public.organizations o
        join public.organization_members m on m.org_id = o.id and m.user_id = _user
        where coalesce(o.skill_space, o.id) = _root
          and public.can_manage_person(o.id, _me, _user)
      )
$$;

CREATE OR REPLACE FUNCTION public.can_manage_space_member(_root uuid, _me uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select exists (
    select 1 from public.organizations o
    join public.organization_members m on m.org_id = o.id and m.user_id = _user
    where coalesce(o.skill_space, o.id) = _root
      and public.can_manage_person(o.id, _me, _user)
  )
$$;

-- Membership: invites carry a role, Employee unless chosen otherwise -------

ALTER TABLE public.organization_invites ALTER COLUMN role SET DEFAULT 'employee';
ALTER TABLE public.organization_members ALTER COLUMN role SET DEFAULT 'employee';

CREATE OR REPLACE FUNCTION public.use_invite(_token uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare
  uid uuid := public.current_profile_id();
  inv public.organization_invites%rowtype;
  user_email text;
  admin_title uuid;
  org_name text;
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

  if inv.email is null then
    insert into public.organization_join_requests (org_id, user_id, invite_id)
      values (inv.org_id, uid, inv.id)
      on conflict (org_id, user_id) do nothing;
    return jsonb_build_object('org_id', inv.org_id, 'org_name', org_name, 'joined', false);
  end if;

  -- The Admin title only goes with the Admin role.
  if inv.role::text = 'admin' then
    select id into admin_title from public.organization_titles
      where org_id = inv.org_id and name = 'Admin' limit 1;
  end if;
  insert into public.organization_members (org_id, user_id, role, title_id)
    values (inv.org_id, uid, inv.role, admin_title)
    on conflict (org_id, user_id) do nothing;
  update public.organization_invites set accepted_at = now() where id = inv.id;
  return jsonb_build_object('org_id', inv.org_id, 'org_name', org_name, 'joined', true);
end; $function$;

-- An organisation keeps at least one person, and at least one Admin.
CREATE OR REPLACE FUNCTION public.tg_keep_one_manager()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
declare org uuid;
begin
  org := coalesce(NEW.org_id, OLD.org_id);
  if not exists (select 1 from public.organizations where id = org) then
    return null;
  end if;
  if not exists (select 1 from public.organization_members where org_id = org) then
    raise exception 'The organisation must keep at least one person';
  end if;
  if not exists (select 1 from public.organization_members where org_id = org and role = 'admin') then
    raise exception 'The organisation must keep at least one Admin';
  end if;
  return null;
end; $function$;

DROP POLICY IF EXISTS "members delete org" ON public.organizations;
CREATE POLICY "admins delete org" ON public.organizations
  FOR DELETE TO authenticated USING (public.is_org_admin(id, public.current_profile_id()));

-- Organisation-wide settings and structure: everyone reads, Admins write ---

DO $$
declare t text;
begin
  foreach t in array array[
    'bonus_criteria', 'bonus_scheme_targets', 'bonus_schemes',
    'career_levels', 'career_moves', 'career_step_skills', 'career_steps', 'career_tracks',
    'org_charts', 'org_chart_dotted_lines',
    'work_days_off', 'work_leave_kinds', 'work_settings'
  ] loop
    execute format('DROP POLICY IF EXISTS "members manage" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members manage org charts" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members manage org chart dotted lines" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members manage days off" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members manage leave kinds" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members manage work settings" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "members read" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "admins write" ON public.%I', t);
    execute format(
      'CREATE POLICY "members read" ON public.%I FOR SELECT TO authenticated
         USING (public.is_org_member(org_id, public.current_profile_id()))', t);
    execute format(
      'CREATE POLICY "admins write" ON public.%I FOR ALL TO authenticated
         USING (public.is_org_admin(org_id, public.current_profile_id()))
         WITH CHECK (public.is_org_admin(org_id, public.current_profile_id()))', t);
  end loop;
end $$;

DROP POLICY IF EXISTS "members manage org chart unit members" ON public.org_chart_members;
DROP POLICY IF EXISTS "members read" ON public.org_chart_members;
DROP POLICY IF EXISTS "admins write" ON public.org_chart_members;
CREATE POLICY "members read" ON public.org_chart_members FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id()));
CREATE POLICY "admins write" ON public.org_chart_members FOR ALL TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()))
  WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
    AND (person_id IS NULL OR public.is_org_member(org_id, person_id)));

DROP POLICY IF EXISTS "members manage org chart boxes" ON public.org_chart_nodes;
DROP POLICY IF EXISTS "members read" ON public.org_chart_nodes;
DROP POLICY IF EXISTS "admins write" ON public.org_chart_nodes;
CREATE POLICY "members read" ON public.org_chart_nodes FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id()));
CREATE POLICY "admins write" ON public.org_chart_nodes FOR ALL TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()))
  WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
    AND (person_id IS NULL OR public.is_org_member(org_id, person_id)));

-- Who supervises whom decides what Managers see, so only Admins change it.
DROP POLICY IF EXISTS "members manage" ON public.person_supervisors;
DROP POLICY IF EXISTS "members read" ON public.person_supervisors;
DROP POLICY IF EXISTS "admins write" ON public.person_supervisors;
CREATE POLICY "members read" ON public.person_supervisors FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id()));
CREATE POLICY "admins write" ON public.person_supervisors FOR ALL TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()))
  WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
    AND public.is_org_member(org_id, person_id) AND public.is_org_member(org_id, supervisor_id));

-- Personal records ---------------------------------------------------------

-- Salaries: own, reporting line or Admin read; Admins and Managers record.
DROP POLICY IF EXISTS "org members read salaries" ON public.org_member_salary_history;
DROP POLICY IF EXISTS "org managers manage salaries" ON public.org_member_salary_history;
CREATE POLICY "people read visible salaries" ON public.org_member_salary_history
  FOR SELECT TO authenticated
  USING (public.can_see_person(org_id, public.current_profile_id(), user_id));
CREATE POLICY "managers record salaries" ON public.org_member_salary_history
  FOR ALL TO authenticated
  USING (public.can_manage_person(org_id, public.current_profile_id(), user_id))
  WITH CHECK (public.can_manage_person(org_id, public.current_profile_id(), user_id)
    AND public.is_org_member(org_id, user_id));

-- Planned salaries on draft org charts: Admins only.
DROP POLICY IF EXISTS "chart salary plans read" ON public.org_chart_salary_plans;
CREATE POLICY "chart salary plans read" ON public.org_chart_salary_plans
  FOR SELECT TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()));

-- Bonuses and career steps of a person: read as salaries, Admins write.
DO $$
declare t text;
begin
  foreach t in array array['bonus_participants', 'bonus_results', 'career_assignments'] loop
    execute format('DROP POLICY IF EXISTS "members manage" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "people read visible" ON public.%I', t);
    execute format('DROP POLICY IF EXISTS "admins write" ON public.%I', t);
    execute format(
      'CREATE POLICY "people read visible" ON public.%I FOR SELECT TO authenticated
         USING (public.can_see_person(org_id, public.current_profile_id(), person_id))', t);
    execute format(
      'CREATE POLICY "admins write" ON public.%I FOR ALL TO authenticated
         USING (public.is_org_admin(org_id, public.current_profile_id()))
         WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
           AND public.is_org_member(org_id, person_id))', t);
  end loop;
end $$;

-- Work settings of a person (vacation accrual, work days).
DROP POLICY IF EXISTS "members manage person work settings" ON public.work_person_settings;
CREATE POLICY "people read visible" ON public.work_person_settings FOR SELECT TO authenticated
  USING (public.can_see_person(org_id, public.current_profile_id(), person_id));
CREATE POLICY "managers write" ON public.work_person_settings FOR ALL TO authenticated
  USING (public.can_manage_person(org_id, public.current_profile_id(), person_id))
  WITH CHECK (public.can_manage_person(org_id, public.current_profile_id(), person_id)
    AND public.is_org_member(org_id, person_id));

-- Absences: full rows as above, and everyone records their own. Colleagues'
-- dates come from absences_visible below.
DROP POLICY IF EXISTS "members manage absences" ON public.work_absences;
CREATE POLICY "people read visible" ON public.work_absences FOR SELECT TO authenticated
  USING (public.can_see_person(org_id, public.current_profile_id(), person_id));
CREATE POLICY "own or managed write" ON public.work_absences FOR ALL TO authenticated
  USING (person_id = public.current_profile_id()
    OR public.can_manage_person(org_id, public.current_profile_id(), person_id))
  WITH CHECK (public.is_org_member(org_id, person_id)
    AND (person_id = public.current_profile_id()
      OR public.can_manage_person(org_id, public.current_profile_id(), person_id)));

-- The work audit log copies rows (notes included), so it follows them.
DROP POLICY IF EXISTS "work audit log read" ON public.work_audit_log;
CREATE POLICY "work audit log read" ON public.work_audit_log FOR SELECT TO authenticated
  USING (CASE WHEN person_id IS NULL
    THEN public.is_org_member(org_id, public.current_profile_id())
    ELSE public.can_see_person(org_id, public.current_profile_id(), person_id) END);

-- Skills: full rows (with levels) as above; names for everyone come from
-- member_skills_visible below.
DROP POLICY IF EXISTS "members read member skills" ON public.org_member_skills;
CREATE POLICY "members read member skills" ON public.org_member_skills FOR SELECT TO authenticated
  USING (public.can_see_space_person(org_id, public.current_profile_id(), user_id));

DROP POLICY IF EXISTS "members read skill history" ON public.org_member_skill_history;
CREATE POLICY "members read skill history" ON public.org_member_skill_history FOR SELECT TO authenticated
  USING (public.can_see_space_person(org_id, public.current_profile_id(), user_id));

-- Old per-person levels from before skills moved to org_member_skills (no longer read).
DROP POLICY IF EXISTS "members read skill levels" ON public.org_skill_levels;
CREATE POLICY "members read skill levels" ON public.org_skill_levels FOR SELECT TO authenticated
  USING (public.can_see_person(org_id, public.current_profile_id(), user_id));
DROP POLICY IF EXISTS "self or managers write skill levels" ON public.org_skill_levels;
CREATE POLICY "self or managers write skill levels" ON public.org_skill_levels FOR ALL TO authenticated
  USING (((user_id = public.current_profile_id()) AND public.is_org_member(org_id, user_id))
    OR public.can_manage_person(org_id, public.current_profile_id(), user_id))
  WITH CHECK (public.is_org_member(org_id, user_id)
    AND ((user_id = public.current_profile_id())
      OR public.can_manage_person(org_id, public.current_profile_id(), user_id)));

-- What colleagues may see of each other. These views run as their owner, so
-- they read past the tables' row rules; their own WHERE limits them to the
-- caller's organisations, and the CASEs hide the details.
CREATE OR REPLACE VIEW public.member_skills_visible WITH (security_barrier) AS
  SELECT s.org_id, s.user_id, s.skill, s.position,
         CASE WHEN v.visible THEN s.level END AS level,
         NOT v.visible AS level_hidden
  FROM public.org_member_skills s
  CROSS JOIN LATERAL (
    SELECT public.can_see_space_person(s.org_id, public.current_profile_id(), s.user_id) AS visible
  ) v
  WHERE public.shares_space_org(s.org_id, public.current_profile_id(), s.user_id);

CREATE OR REPLACE VIEW public.absences_visible WITH (security_barrier) AS
  SELECT a.id, a.org_id, a.person_id, a.start_date, a.end_date,
         CASE WHEN v.visible THEN a.kind END AS kind,
         CASE WHEN v.visible THEN a.note END AS note,
         NOT v.visible AS details_hidden
  FROM public.work_absences a
  CROSS JOIN LATERAL (
    SELECT public.can_see_person(a.org_id, public.current_profile_id(), a.person_id) AS visible
  ) v
  WHERE public.is_org_member(a.org_id, public.current_profile_id());

REVOKE ALL ON public.member_skills_visible, public.absences_visible FROM anon, public;
GRANT SELECT ON public.member_skills_visible, public.absences_visible TO authenticated, service_role;

-- Recruitment --------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.requisition_access (
  requisition_id uuid NOT NULL REFERENCES public.requisitions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  added_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (requisition_id, user_id)
);
CREATE INDEX IF NOT EXISTS requisition_access_user_idx ON public.requisition_access (user_id, org_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.requisition_access TO authenticated;
GRANT ALL ON public.requisition_access TO service_role;
ALTER TABLE public.requisition_access ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_see_requisition(_req uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  with me as (select public.current_profile_id() as id)
  select exists (
    select 1 from public.requisitions r, me
    where r.id = _req and (
      public.is_org_admin(r.org_id, me.id)
      or (public.is_org_member(r.org_id, me.id) and (
        r.user_id = me.id
        or exists (select 1 from public.requisition_access a where a.requisition_id = r.id and a.user_id = me.id)
      ))
    )
  )
$$;

CREATE OR REPLACE FUNCTION public.can_see_candidate(_cand uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select exists (
    select 1 from public.candidates c
    where c.id = _cand and (
      public.is_org_admin(c.org_id, public.current_profile_id())
      or (c.requisition_id is not null and public.can_see_requisition(c.requisition_id))
    )
  )
$$;

DROP POLICY IF EXISTS "admins and the person read access" ON public.requisition_access;
DROP POLICY IF EXISTS "admins write access" ON public.requisition_access;
CREATE POLICY "admins and the person read access" ON public.requisition_access
  FOR SELECT TO authenticated
  USING (user_id = public.current_profile_id() OR public.is_org_admin(org_id, public.current_profile_id()));
CREATE POLICY "admins write access" ON public.requisition_access FOR ALL TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()))
  WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
    AND public.is_org_member(org_id, user_id)
    AND EXISTS (SELECT 1 FROM public.requisitions r WHERE r.id = requisition_id AND r.org_id = requisition_access.org_id));

-- Someone who leaves an organisation loses its positions.
CREATE OR REPLACE FUNCTION public.leave_requisition_access()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
begin
  delete from public.requisition_access where org_id = OLD.org_id and user_id = OLD.user_id;
  return null;
end $$;
DROP TRIGGER IF EXISTS leave_requisition_access ON public.organization_members;
CREATE TRIGGER leave_requisition_access AFTER DELETE ON public.organization_members
  FOR EACH ROW EXECUTE FUNCTION public.leave_requisition_access();

DROP POLICY IF EXISTS "read reqs" ON public.requisitions;
DROP POLICY IF EXISTS "add reqs" ON public.requisitions;
DROP POLICY IF EXISTS "edit reqs" ON public.requisitions;
DROP POLICY IF EXISTS "delete reqs" ON public.requisitions;
CREATE POLICY "read reqs" ON public.requisitions FOR SELECT TO authenticated
  USING (public.can_see_requisition(id));
CREATE POLICY "add reqs" ON public.requisitions FOR INSERT TO authenticated
  WITH CHECK (public.has_org_permission(org_id, public.current_profile_id(), 'create_positions')
    AND user_id = public.current_profile_id());
CREATE POLICY "edit reqs" ON public.requisitions FOR UPDATE TO authenticated
  USING (public.can_see_requisition(id))
  WITH CHECK (public.is_org_member(org_id, public.current_profile_id()));
CREATE POLICY "delete reqs" ON public.requisitions FOR DELETE TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id())
    OR user_id = public.current_profile_id());

DROP POLICY IF EXISTS "read cands" ON public.candidates;
DROP POLICY IF EXISTS "add cands" ON public.candidates;
DROP POLICY IF EXISTS "edit cands" ON public.candidates;
DROP POLICY IF EXISTS "delete cands" ON public.candidates;
CREATE POLICY "read cands" ON public.candidates FOR SELECT TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id())
    OR (requisition_id IS NOT NULL AND public.can_see_requisition(requisition_id)));
CREATE POLICY "add cands" ON public.candidates FOR INSERT TO authenticated
  WITH CHECK (user_id = public.current_profile_id()
    AND (public.is_org_admin(org_id, public.current_profile_id())
      OR (requisition_id IS NOT NULL AND public.can_see_requisition(requisition_id))));
CREATE POLICY "edit cands" ON public.candidates FOR UPDATE TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id())
    OR (requisition_id IS NOT NULL AND public.can_see_requisition(requisition_id)))
  WITH CHECK (public.is_org_admin(org_id, public.current_profile_id())
    OR (requisition_id IS NOT NULL AND public.can_see_requisition(requisition_id)));
CREATE POLICY "delete cands" ON public.candidates FOR DELETE TO authenticated
  USING (public.is_org_admin(org_id, public.current_profile_id()));

DROP POLICY IF EXISTS "org members read history" ON public.stage_history;
CREATE POLICY "org members read history" ON public.stage_history FOR SELECT TO authenticated
  USING (public.can_see_candidate(candidate_id));

-- Candidate files are stored as <org>/<candidate>/<file>.
CREATE OR REPLACE FUNCTION public.storage_candidate_uuid(objname text)
RETURNS uuid LANGUAGE sql IMMUTABLE SET search_path TO 'public', 'storage' AS $$
  select case when (storage.foldername(objname))[2] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
    then ((storage.foldername(objname))[2])::uuid end
$$;

CREATE OR REPLACE FUNCTION public.can_use_candidate_file(objname text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'storage' AS $$
  select public.storage_org_uuid(objname) is not null and (
    public.is_org_admin(public.storage_org_uuid(objname), public.current_profile_id())
    or (public.is_org_member(public.storage_org_uuid(objname), public.current_profile_id())
        and public.can_see_candidate(public.storage_candidate_uuid(objname)))
  )
$$;

DROP POLICY IF EXISTS "org members read candidate files" ON storage.objects;
DROP POLICY IF EXISTS "org members upload candidate files" ON storage.objects;
DROP POLICY IF EXISTS "org members update candidate files" ON storage.objects;
DROP POLICY IF EXISTS "org members delete candidate files" ON storage.objects;
CREATE POLICY "org members read candidate files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'candidate-files' AND public.can_use_candidate_file(name));
CREATE POLICY "org members upload candidate files" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'candidate-files' AND public.can_use_candidate_file(name));
CREATE POLICY "org members update candidate files" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'candidate-files' AND public.can_use_candidate_file(name))
  WITH CHECK (bucket_id = 'candidate-files' AND public.can_use_candidate_file(name));
CREATE POLICY "org members delete candidate files" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'candidate-files' AND public.can_use_candidate_file(name));

-- Surveys: an organisation's surveys are its Admins' ------------------------

CREATE OR REPLACE FUNCTION public.can_access_pulse_survey(_survey uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  with me as (select public.current_profile_id() as id)
  select public.is_superuser() or exists (select 1 from public.pulse_surveys s, me where s.id = _survey and (
    s.owner_id = me.id
    or exists (select 1 from public.pulse_survey_orgs so where so.survey_id = s.id and public.is_org_admin(so.org_id, me.id))
    or (s.all_orgs and exists (
          select 1 from public.organization_members a
          join public.organization_members b on b.org_id = a.org_id
          where a.user_id = s.owner_id and b.user_id = me.id and b.role = 'admin'))
    or exists (select 1 from public.pulse_survey_owners po join public.profiles p on p.id = me.id
               where po.survey_id = s.id and lower(po.email) = lower(p.verified_email))
  ))
$function$;

CREATE OR REPLACE FUNCTION public.can_manage_pulse_survey(_survey uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  with me as (select public.current_profile_id() as id)
  select public.is_superuser() or exists (select 1 from public.pulse_surveys s, me where s.id = _survey and (
    s.owner_id = me.id
    or exists (select 1 from public.pulse_survey_owners po join public.profiles p on p.id = me.id
               where po.survey_id = s.id and lower(po.email) = lower(p.verified_email))
    or exists (select 1 from public.organization_members m
               where m.user_id = me.id and m.role = 'admin'
                 and (m.org_id in (select org_id from public.pulse_survey_orgs where survey_id = s.id)
                      or (s.all_orgs and public.is_org_member(m.org_id, s.owner_id))))
  ))
$function$;

-- New functions: signed-in callers only.
REVOKE EXECUTE ON FUNCTION
  public.org_role_of(uuid, uuid), public.is_org_admin(uuid, uuid),
  public.manages_person(uuid, uuid, uuid), public.can_see_person(uuid, uuid, uuid),
  public.can_manage_person(uuid, uuid, uuid), public.can_see_space_person(uuid, uuid, uuid),
  public.can_see_requisition(uuid), public.can_see_candidate(uuid),
  public.can_use_candidate_file(text), public.leave_requisition_access()
FROM anon, public;
GRANT EXECUTE ON FUNCTION
  public.org_role_of(uuid, uuid), public.is_org_admin(uuid, uuid),
  public.manages_person(uuid, uuid, uuid), public.can_see_person(uuid, uuid, uuid),
  public.can_manage_person(uuid, uuid, uuid), public.can_see_space_person(uuid, uuid, uuid),
  public.can_see_requisition(uuid), public.can_see_candidate(uuid),
  public.can_use_candidate_file(text)
TO authenticated, service_role;

COMMIT;
