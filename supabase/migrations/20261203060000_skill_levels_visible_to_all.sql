-- Skill levels are visible to everyone in the skill space again: everyone
-- sees everyone's skills with their levels, and how levels developed. Only
-- changing them stays limited: your own, your reporting line's as their
-- supervisor, everyone's as an Admin (unchanged write rules).

DROP POLICY IF EXISTS "members read member skills" ON public.org_member_skills;
CREATE POLICY "members read member skills" ON public.org_member_skills FOR SELECT TO authenticated
  USING (public.shares_space_org(org_id, public.current_profile_id(), user_id));

DROP POLICY IF EXISTS "members read skill history" ON public.org_member_skill_history;
CREATE POLICY "members read skill history" ON public.org_member_skill_history FOR SELECT TO authenticated
  USING (public.shares_space_org(org_id, public.current_profile_id(), user_id));

-- The view the app reads keeps its columns; nothing is hidden any more.
CREATE OR REPLACE VIEW public.member_skills_visible WITH (security_barrier) AS
  SELECT s.org_id, s.user_id, s.skill, s.position,
         s.level,
         false AS level_hidden
  FROM public.org_member_skills s
  WHERE public.shares_space_org(s.org_id, public.current_profile_id(), s.user_id);
