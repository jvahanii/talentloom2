-- Supervisor relationships follow the active org chart by themselves.
--
-- A unit's head supervises its members; a head is supervised by the head of
-- the nearest unit above with a head of its own (a unit without a head passes
-- its people up). These relationships (from_chart) are kept in step with the
-- active chart whenever it, or which chart is active, changes. Relationships
-- added by hand (Admins) stay as they are. A chart relationship that would go
-- round in a circle with a hand-made one is left out.
--
-- Only Admins edit org charts, so only Admins decide who supervises whom, and
-- through it which Managers see whose salaries.

alter table public.person_supervisors
  add column if not exists from_chart boolean not null default false;

-- The supervisor relationships the organisation's active chart implies.
create or replace function public.chart_implied_supervisors(_org uuid)
returns table (person_id uuid, supervisor_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  with recursive
  units as (
    select n.id, n.parent_id, n.person_id
      from public.org_chart_nodes n
      join public.org_charts c on c.id = n.chart_id
     where c.org_id = _org and c.status = 'active' and n.kind = 'unit'
  ),
  -- Every unit with each unit at or above it, nearest first.
  up (start_id, person_id, parent_id, depth) as (
    select u.id, u.person_id, u.parent_id, 0 from units u
    union all
    select up.start_id, p.person_id, p.parent_id, up.depth + 1
      from up join units p on p.id = up.parent_id
     where up.depth < 1000
  ),
  -- Where to look for someone's supervisor: a head from the unit above,
  -- a member from their own unit.
  placed (person_id, from_unit) as (
    select u.person_id, u.parent_id from units u
     where u.person_id is not null and u.parent_id is not null
    union
    select m.person_id, m.node_id
      from public.org_chart_members m join units u on u.id = m.node_id
     where m.person_id is not null
  ),
  nearest as (
    select distinct on (p.person_id, p.from_unit) p.person_id, h.person_id as supervisor_id
      from placed p join up h on h.start_id = p.from_unit
     where h.person_id is not null and h.person_id <> p.person_id
     order by p.person_id, p.from_unit, h.depth
  )
  select distinct n.person_id, n.supervisor_id
    from nearest n
   where exists (select 1 from public.organization_members m
                  where m.org_id = _org and m.user_id = n.person_id)
     and exists (select 1 from public.organization_members m
                  where m.org_id = _org and m.user_id = n.supervisor_id);
$$;

-- Brings the organisation's chart relationships in step with its active chart.
create or replace function public.sync_chart_supervisors(_org uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  e record;
begin
  if _org is null then return; end if;

  delete from public.person_supervisors s
   where s.org_id = _org and s.from_chart
     and not exists (select 1 from public.chart_implied_supervisors(_org) i
                      where i.person_id = s.person_id and i.supervisor_id = s.supervisor_id);

  for e in
    select i.person_id, i.supervisor_id from public.chart_implied_supervisors(_org) i
     where not exists (select 1 from public.person_supervisors s
                        where s.org_id = _org and s.person_id = i.person_id
                          and s.supervisor_id = i.supervisor_id)
  loop
    begin
      insert into public.person_supervisors (org_id, person_id, supervisor_id, from_chart)
      values (_org, e.person_id, e.supervisor_id, true);
    exception when raise_exception then
      null; -- it would go round in a circle with a relationship made by hand
    end;
  end loop;
end;
$$;

revoke all on function public.chart_implied_supervisors(uuid) from public, anon, authenticated;
revoke all on function public.sync_chart_supervisors(uuid) from public, anon, authenticated;

-- Triggers: a change to the active chart's units or members, a chart becoming
-- active or not, and someone joining (who may already be in the chart).

create or replace function public.tg_sync_chart_supervisors_from_chart_rows()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  o uuid;
begin
  select c.org_id into o from public.org_charts c
   where c.id = coalesce(new.chart_id, old.chart_id) and c.status = 'active';
  if o is not null then perform public.sync_chart_supervisors(o); end if;
  return null;
end;
$$;

create or replace function public.tg_sync_chart_supervisors_from_charts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.status = 'active' then perform public.sync_chart_supervisors(old.org_id); end if;
  elsif new.status = 'active' or old.status = 'active' then
    perform public.sync_chart_supervisors(new.org_id);
  end if;
  return null;
end;
$$;

create or replace function public.tg_sync_chart_supervisors_on_join()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.sync_chart_supervisors(new.org_id);
  return null;
end;
$$;

revoke all on function public.tg_sync_chart_supervisors_from_chart_rows() from public, anon, authenticated;
revoke all on function public.tg_sync_chart_supervisors_from_charts() from public, anon, authenticated;
revoke all on function public.tg_sync_chart_supervisors_on_join() from public, anon, authenticated;

drop trigger if exists sync_chart_supervisors on public.org_chart_nodes;
create trigger sync_chart_supervisors
  after insert or delete or update of parent_id, person_id, kind on public.org_chart_nodes
  for each row execute function public.tg_sync_chart_supervisors_from_chart_rows();

drop trigger if exists sync_chart_supervisors on public.org_chart_members;
create trigger sync_chart_supervisors
  after insert or delete or update of node_id, person_id on public.org_chart_members
  for each row execute function public.tg_sync_chart_supervisors_from_chart_rows();

drop trigger if exists sync_chart_supervisors on public.org_charts;
create trigger sync_chart_supervisors
  after delete or update of status on public.org_charts
  for each row execute function public.tg_sync_chart_supervisors_from_charts();

drop trigger if exists sync_chart_supervisors on public.organization_members;
create trigger sync_chart_supervisors
  after insert on public.organization_members
  for each row execute function public.tg_sync_chart_supervisors_on_join();

-- Relationships accepted from the chart's suggestions so far become chart ones,
-- then every organisation with an active chart is brought in step.
update public.person_supervisors s
   set from_chart = true
  from public.org_charts c
 where c.org_id = s.org_id and c.status = 'active'
   and exists (select 1 from public.chart_implied_supervisors(s.org_id) i
                where i.person_id = s.person_id and i.supervisor_id = s.supervisor_id);

select public.sync_chart_supervisors(c.org_id) from public.org_charts c where c.status = 'active';
