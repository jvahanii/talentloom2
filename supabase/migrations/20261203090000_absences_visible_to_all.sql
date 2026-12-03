-- Everyone in the organisation sees everyone's absences in full on the
-- calendar: dates, kind and note. Each person's country, working days and
-- hours are visible to all as well, so the calendar counts their holidays and
-- working days right. Vacation balances (accrual and hand-set earned/used
-- days) stay with the person, their supervisors and Admins. Writing is
-- unchanged: your own absences, your reporting line's, everyone's as Admin.

DROP POLICY IF EXISTS "people read visible" ON public.work_absences;
DROP POLICY IF EXISTS "members read absences" ON public.work_absences;
CREATE POLICY "members read absences" ON public.work_absences FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id()));

-- The view the app reads keeps its columns; nothing is hidden any more.
CREATE OR REPLACE VIEW public.absences_visible WITH (security_barrier) AS
  SELECT a.id, a.org_id, a.person_id, a.start_date, a.end_date,
         a.kind,
         a.note,
         false AS details_hidden
  FROM public.work_absences a
  WHERE public.is_org_member(a.org_id, public.current_profile_id());

-- Everyone's schedule; balances only where the viewer may see the person.
CREATE OR REPLACE VIEW public.work_person_settings_visible WITH (security_barrier) AS
  SELECT s.org_id, s.person_id, s.country, s.work_days, s.hours_per_day,
         CASE WHEN v.visible THEN s.accrual_per_month END AS accrual_per_month,
         CASE WHEN v.visible THEN s.accrued_override END AS accrued_override,
         CASE WHEN v.visible THEN s.used_override END AS used_override,
         NOT v.visible AS balance_hidden
  FROM public.work_person_settings s
  CROSS JOIN LATERAL (
    SELECT public.can_see_person(s.org_id, public.current_profile_id(), s.person_id) AS visible
  ) v
  WHERE public.is_org_member(s.org_id, public.current_profile_id());

REVOKE ALL ON public.work_person_settings_visible FROM anon, public;
GRANT SELECT ON public.work_person_settings_visible TO authenticated, service_role;
