-- Test packages: a deadline set on the package, and a summary report when all
-- of a person's tests are done (src/lib/assessments.ts).
--
-- assessment_packages.deadline: when the package's tests must be done by. An
-- invite follows it unless the invite has a deadline of its own.
-- assessment_invites.report_sent_at: when the summary report was emailed to
-- the person and to whoever invited them.

ALTER TABLE public.assessment_packages ADD COLUMN IF NOT EXISTS deadline timestamptz;
ALTER TABLE public.assessment_invites ADD COLUMN IF NOT EXISTS report_sent_at timestamptz;

COMMENT ON COLUMN public.assessment_packages.deadline IS
  'When the tests must be done by; an invite with a deadline of its own overrides it.';
COMMENT ON COLUMN public.assessment_invites.deadline IS
  'This person''s own deadline, or null to follow the package''s.';
COMMENT ON COLUMN public.assessment_invites.report_sent_at IS
  'When the summary report went to the person and whoever invited them.';
