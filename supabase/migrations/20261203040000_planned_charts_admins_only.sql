-- Planned org charts are Admins' plans: only Admins see them, with their units,
-- members and dotted lines. Everyone in the organisation still sees the active
-- chart and past ones. (Planned pay on a chart was already Admins' only.)

/** Whether the signed-in person may see this chart and what's in it. */
CREATE OR REPLACE FUNCTION public.can_see_org_chart(_chart uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select exists (
    select 1 from public.org_charts c
     where c.id = _chart
       and public.is_org_member(c.org_id, public.current_profile_id())
       and (c.status <> 'planned' or public.is_org_admin(c.org_id, public.current_profile_id()))
  )
$$;

REVOKE ALL ON FUNCTION public.can_see_org_chart(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.can_see_org_chart(uuid) TO authenticated;

DROP POLICY IF EXISTS "members read" ON public.org_charts;
CREATE POLICY "members read" ON public.org_charts FOR SELECT TO authenticated
  USING (public.is_org_member(org_id, public.current_profile_id())
         and (status <> 'planned' or public.is_org_admin(org_id, public.current_profile_id())));

DROP POLICY IF EXISTS "members read" ON public.org_chart_nodes;
CREATE POLICY "members read" ON public.org_chart_nodes FOR SELECT TO authenticated
  USING (public.can_see_org_chart(chart_id));

DROP POLICY IF EXISTS "members read" ON public.org_chart_members;
CREATE POLICY "members read" ON public.org_chart_members FOR SELECT TO authenticated
  USING (public.can_see_org_chart(chart_id));

DROP POLICY IF EXISTS "members read" ON public.org_chart_dotted_lines;
CREATE POLICY "members read" ON public.org_chart_dotted_lines FOR SELECT TO authenticated
  USING (public.can_see_org_chart(chart_id));
