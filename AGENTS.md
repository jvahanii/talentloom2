<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Personal survey answer history is retrieved only after validating a respondent's personal token and the survey's visibility setting; this keeps anonymous and other respondents' answers private.
- Roles inside an organisation (organization_members.role, org_role): admin and employee (shown as "User"; 'manager' is no longer allowed, migration 20261203030000_user_and_admin_roles.sql). Supervising is not a role: whoever supervises someone in person_supervisors (which follows the active org chart) has the reporting-line rights described below. The database enforces them (supabase/migrations/20261203000000_org_roles.sql); src/lib/access.ts mirrors the rules for the UI. Admins see and manage everything. Supervisors see and record salaries, absences, work settings and skill levels of everyone below them in person_supervisors (manages_person(), all the way down, any role) and may open positions. Users see their own records; they add and remove their own skills, but only an Admin or a supervisor sets skill levels (trigger skill_level_by_supervisor, migration 20261203070000; updatePersonSkills checks it for the service role). Everyone sees colleagues' basic facts and everyone's skills with levels (since migration 20261203060000; member_skills_visible no longer masks); everyone sees everyone's absences in full and each person's country and working days (migration 20261203090000; absences_visible no longer masks); vacation balances come masked through work_person_settings_visible. Career map: Admins build it; Admins place anyone on a step and supervisors the people below them; every member sees who is on which step (career_assignments, migration 20261203100000). Positions and their candidates: Admins see all, others those they opened or were given in requisition_access. Organisation-linked surveys belong to the org's Admins. An organisation keeps at least one Admin. has_org_permission() means Admin (plus 'create_positions' for anyone who supervises someone); titles are labels only and their can_* columns are unused. Superusers (app_superusers) count as Admins everywhere. Server functions that write with the service role must check the caller's role (org_role_of / can_manage_person RPCs).
- Planned org charts (and their nodes, members, dotted lines and pay plans) are visible to Admins only (can_see_org_chart, migration 20261203040000); active and past charts to every member.
- Supervisor relationships (person_supervisors) follow the active org chart: the database keeps the from_chart rows in step (sync_chart_supervisors, triggers on org_charts, org_chart_nodes, org_chart_members and organization_members; supabase/migrations/20261203020000_supervisors_from_chart.sql). Admins may add more by hand. Only Admins edit charts, so only they decide who manages whom.
- Pulse survey deletion: a survey linked to organisations (pulse_survey_orgs) cannot be deleted by a creator who is no longer an Admin of any of them; only an Admin of a linked org may delete it (checked in deletePulseSurvey via supabaseAdmin).
- Schema changes for app data go to the external Supabase database (EXT_SUPABASE_*) via psql, not the managed Cloud instance.
- Only a superuser can remove a superuser from an organisation or change their role (trigger protect_superuser_membership, migration 20261203050000); org_superuser_members() lists them for the People page.
- Superuser organisation assignment is additive and server-authorized via is_superuser; conflict-ignoring inserts preserve existing membership titles and use each destination's system Admin title.
