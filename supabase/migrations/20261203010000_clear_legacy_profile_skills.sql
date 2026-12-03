-- profiles.skills and profiles.skill_levels predate per-organisation skills
-- (org_member_skills) and are no longer read or written by the app. Every
-- member of an organisation can read profiles, so these old copies would show
-- colleagues' skill levels that the roles now keep private. Empty them.
update public.profiles
   set skills = '{}', skill_levels = '{}'::jsonb
 where skills <> '{}' or skill_levels <> '{}'::jsonb;
