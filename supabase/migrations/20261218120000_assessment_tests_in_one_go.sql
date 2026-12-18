-- Test packages: each test is taken once, in one go (src/lib/assessments.ts).
--
-- assessment_results.last_seen_at: the test's page tells the server every 20
-- seconds that it is still open; a test that has gone quiet for longer than
-- 90 seconds has been left.
-- assessment_results.interrupted_at: when the test was left before it was
-- finished (the page closed, reloaded or navigated away). It can't be started
-- again or finished, and the person may go on to their other tests.

ALTER TABLE public.assessment_results ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;
ALTER TABLE public.assessment_results ADD COLUMN IF NOT EXISTS interrupted_at timestamptz;

COMMENT ON COLUMN public.assessment_results.last_seen_at IS
  'When the test''s page last said it was still open.';
COMMENT ON COLUMN public.assessment_results.interrupted_at IS
  'When the test was left before it was finished; it can''t be continued or taken again.';
COMMENT ON COLUMN public.assessment_results.attempts IS
  'Starts of the test: 1 since tests are taken once (older results may show more).';
