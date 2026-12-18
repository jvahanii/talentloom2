-- Test packages: aptitude tests an organisation picks (for a position or on
-- their own), each with its length, time limit and anti-cheat settings, sent to
-- people as personal links with a deadline (src/lib/assessments.ts).
--
-- Who sees and manages a package: the organisation's Admins, whoever made it,
-- and, for a package for a position, everyone who sees that position. Admins,
-- supervisors and people with access to a position may make packages.
-- The people taking the tests have no account: the server reads and writes for
-- them with the service role, after checking their link's token.

CREATE TABLE IF NOT EXISTS public.assessment_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  requisition_id uuid REFERENCES public.requisitions(id) ON DELETE SET NULL,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
  tests jsonb NOT NULL CHECK (jsonb_typeof(tests) = 'array' AND jsonb_array_length(tests) > 0),
  created_by uuid DEFAULT public.current_profile_id() REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assessment_packages_org_idx ON public.assessment_packages (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS assessment_packages_req_idx ON public.assessment_packages (requisition_id);

CREATE TABLE IF NOT EXISTS public.assessment_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.assessment_packages(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  candidate_id uuid REFERENCES public.candidates(id) ON DELETE SET NULL,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
  email text CHECK (email IS NULL OR length(email) <= 320),
  -- The personal link's secret: 64 random hex characters.
  token text NOT NULL UNIQUE DEFAULT (
    replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
  ),
  deadline timestamptz,
  emailed_at timestamptz,
  opened_at timestamptz,
  completed_at timestamptz,
  created_by uuid DEFAULT public.current_profile_id() REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assessment_invites_package_idx ON public.assessment_invites (package_id, created_at);
CREATE INDEX IF NOT EXISTS assessment_invites_candidate_idx ON public.assessment_invites (candidate_id);

-- One row per test of an invite, made when the test is first started.
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_id uuid NOT NULL REFERENCES public.assessment_invites(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  item_index int NOT NULL CHECK (item_index >= 0),
  test_key text NOT NULL,
  -- The test's settings as they were when it was started.
  config jsonb NOT NULL,
  -- How many times the test was started: a reload starts it again.
  attempts int NOT NULL DEFAULT 1,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  score int,
  total int,
  answered int,
  used_ms int,
  out_of_time boolean,
  details jsonb,
  integrity jsonb,
  UNIQUE (invite_id, item_index)
);

-- A package keeps its organisation and who made it.
CREATE OR REPLACE FUNCTION public.tg_assessment_package_org()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.org_id <> OLD.org_id OR NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION 'A test package keeps its organisation and maker';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS assessment_package_org ON public.assessment_packages;
CREATE TRIGGER assessment_package_org BEFORE UPDATE ON public.assessment_packages
  FOR EACH ROW EXECUTE FUNCTION public.tg_assessment_package_org();

-- An invite keeps its package and organisation, and its link's secret.
CREATE OR REPLACE FUNCTION public.tg_assessment_invite_fixed()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.package_id <> OLD.package_id OR NEW.org_id <> OLD.org_id OR NEW.token <> OLD.token THEN
    RAISE EXCEPTION 'An invite keeps its package, organisation and link';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS assessment_invite_fixed ON public.assessment_invites;
CREATE TRIGGER assessment_invite_fixed BEFORE UPDATE ON public.assessment_invites
  FOR EACH ROW EXECUTE FUNCTION public.tg_assessment_invite_fixed();

-- From a package's own columns, so the policies can use it on a row being
-- inserted (INSERT … RETURNING reads the new row back before it is visible).
CREATE OR REPLACE FUNCTION public.can_manage_assessment(_org uuid, _req uuid, _creator uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  with me as (select public.current_profile_id() as id)
  select coalesce((
    select public.is_org_admin(_org, me.id)
      or (public.is_org_member(_org, me.id) and (
        _creator = me.id
        or (_req is not null and public.can_see_requisition(_req))
      ))
    from me
  ), false)
$$;

CREATE OR REPLACE FUNCTION public.can_manage_assessment_package(_pkg uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select coalesce((
    select public.can_manage_assessment(p.org_id, p.requisition_id, p.created_by)
    from public.assessment_packages p where p.id = _pkg
  ), false)
$$;

-- Making a package: Admins and supervisors, or anyone for a position they see.
CREATE OR REPLACE FUNCTION public.can_make_assessment_package(_org uuid, _req uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  with me as (select public.current_profile_id() as id)
  select exists (
    select 1 from me
    where public.is_org_member(_org, me.id)
      and (
        _req is null
        or exists (select 1 from public.requisitions r where r.id = _req and r.org_id = _org)
      )
      and (
        public.has_org_permission(_org, me.id, 'create_positions')
        or (_req is not null and public.can_see_requisition(_req))
      )
  )
$$;

REVOKE ALL ON FUNCTION public.can_manage_assessment(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_manage_assessment_package(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_make_assessment_package(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_assessment(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_manage_assessment_package(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_make_assessment_package(uuid, uuid) TO authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_packages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_invites TO authenticated;
GRANT SELECT ON public.assessment_results TO authenticated;
GRANT ALL ON public.assessment_packages, public.assessment_invites, public.assessment_results TO service_role;

ALTER TABLE public.assessment_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read packages" ON public.assessment_packages;
DROP POLICY IF EXISTS "make packages" ON public.assessment_packages;
DROP POLICY IF EXISTS "edit packages" ON public.assessment_packages;
DROP POLICY IF EXISTS "delete packages" ON public.assessment_packages;
CREATE POLICY "read packages" ON public.assessment_packages FOR SELECT TO authenticated
  USING (public.can_manage_assessment(org_id, requisition_id, created_by));
CREATE POLICY "make packages" ON public.assessment_packages FOR INSERT TO authenticated
  WITH CHECK (
    created_by = public.current_profile_id()
    AND public.can_make_assessment_package(org_id, requisition_id)
  );
CREATE POLICY "edit packages" ON public.assessment_packages FOR UPDATE TO authenticated
  USING (public.can_manage_assessment(org_id, requisition_id, created_by))
  WITH CHECK (
    requisition_id IS NULL
    OR exists (
      select 1 from public.requisitions r
      where r.id = requisition_id and r.org_id = assessment_packages.org_id
        and public.can_see_requisition(r.id)
    )
  );
CREATE POLICY "delete packages" ON public.assessment_packages FOR DELETE TO authenticated
  USING (public.can_manage_assessment(org_id, requisition_id, created_by));

DROP POLICY IF EXISTS "read invites" ON public.assessment_invites;
DROP POLICY IF EXISTS "add invites" ON public.assessment_invites;
DROP POLICY IF EXISTS "edit invites" ON public.assessment_invites;
DROP POLICY IF EXISTS "delete invites" ON public.assessment_invites;
CREATE POLICY "read invites" ON public.assessment_invites FOR SELECT TO authenticated
  USING (public.can_manage_assessment_package(package_id));
CREATE POLICY "add invites" ON public.assessment_invites FOR INSERT TO authenticated
  WITH CHECK (
    public.can_manage_assessment_package(package_id)
    AND exists (
      select 1 from public.assessment_packages p
      where p.id = package_id and p.org_id = assessment_invites.org_id
    )
    AND (candidate_id IS NULL OR public.can_see_candidate(candidate_id))
  );
CREATE POLICY "edit invites" ON public.assessment_invites FOR UPDATE TO authenticated
  USING (public.can_manage_assessment_package(package_id))
  WITH CHECK (candidate_id IS NULL OR public.can_see_candidate(candidate_id));
CREATE POLICY "delete invites" ON public.assessment_invites FOR DELETE TO authenticated
  USING (public.can_manage_assessment_package(package_id));

DROP POLICY IF EXISTS "read results" ON public.assessment_results;
CREATE POLICY "read results" ON public.assessment_results FOR SELECT TO authenticated
  USING (exists (
    select 1 from public.assessment_invites i
    where i.id = invite_id and public.can_manage_assessment_package(i.package_id)
  ));
