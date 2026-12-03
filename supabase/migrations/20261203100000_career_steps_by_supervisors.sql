-- Career map: everyone in the organisation sees who is on which step, and
-- supervisors place the people below them (as Admins place everyone). The map
-- itself (families, steps, levels, moves) stays the Admins'.

DROP POLICY IF EXISTS "people read visible" ON public.career_assignments;
DROP POLICY IF EXISTS "members read" ON public.career_assignments;
CREATE POLICY "members read" ON public.career_assignments FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id()));

DROP POLICY IF EXISTS "admins write" ON public.career_assignments;
DROP POLICY IF EXISTS "admins and supervisors write" ON public.career_assignments;
CREATE POLICY "admins and supervisors write" ON public.career_assignments FOR ALL TO authenticated
  USING (public.can_manage_person(org_id, public.current_profile_id(), person_id))
  WITH CHECK (
    public.can_manage_person(org_id, public.current_profile_id(), person_id)
    AND public.is_org_member(org_id, person_id)
  );
-- The step belongs to the same organisation by the (org_id, step_id) foreign key.
