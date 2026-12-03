-- Skill levels are set by an Admin or the person's supervisor (anyone above
-- them in the supervisor relationships), not by the person themselves. People
-- still add and remove their own skills, without a level. Server code running
-- as the service role (no signed-in person) checks this itself
-- (updatePersonSkills).

CREATE OR REPLACE FUNCTION public.tg_skill_level_by_supervisor()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare
  me uuid := public.current_profile_id();
begin
  if me is null then return new; end if;
  if tg_op = 'INSERT' and new.level is null then return new; end if;
  if tg_op = 'UPDATE' and new.level is not distinct from old.level then return new; end if;
  if public.can_manage_space_member(new.org_id, me, new.user_id) then return new; end if;
  raise exception 'Only an Admin or the person''s supervisor can set skill levels';
end;
$$;

REVOKE ALL ON FUNCTION public.tg_skill_level_by_supervisor() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS skill_level_by_supervisor ON public.org_member_skills;
CREATE TRIGGER skill_level_by_supervisor
  BEFORE INSERT OR UPDATE ON public.org_member_skills
  FOR EACH ROW EXECUTE FUNCTION public.tg_skill_level_by_supervisor();
