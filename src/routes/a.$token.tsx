import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Camera, CheckCircle2, Circle, CircleDot, Clock3, Mic, ShieldCheck } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import { getAssessment } from "@/lib/assessments.functions";
import { minutesLabel, type Summary, type TestKey } from "@/lib/assessments";

export const Route = createFileRoute("/a/$token")({
  head: () => ({
    meta: [{ title: "Your tests — Talentloom" }, { name: "robots", content: "noindex" }],
  }),
  component: PackagePage,
});

/** Each test's page; it runs the package's test when given the link and the test's place. */
const TEST_PAGE = {
  "matrix-reasoning": "/aptitude/matrix-reasoning",
  matrigma: "/aptitude/matrigma",
  "number-series": "/aptitude/number-series",
  reading: "/aptitude/reading",
  cognitive: "/aptitude/cognitive",
  "serpentine-sequence": "/aptitude/serpentine-sequence",
  personality: "/aptitude/personality",
} as const satisfies Record<TestKey, string>;

function formatDeadline(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function PackagePage() {
  const { token } = Route.useParams();
  const q = useQuery({
    queryKey: ["assessment", token],
    retry: false,
    refetchOnWindowFocus: true,
    queryFn: () => getAssessment({ data: { token } }),
  });
  const data = q.data?.found ? q.data : null;

  return (
    <MarketingShell plain>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        {q.isLoading ? (
          <p className={MUTED}>Loading…</p>
        ) : !data ? (
          <>
            <h1 className="font-sans text-3xl font-semibold tracking-tight">
              This link doesn't open any tests
            </h1>
            <p className={`mt-4 ${MUTED}`}>
              Check that you opened the whole link from your email, or ask whoever sent it for a new
              one.
            </p>
          </>
        ) : (
          <>
            <p className={LABEL}>{data.orgName}</p>
            <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              {data.completed ? `Thank you, ${data.name}!` : `Hi ${data.name}`}
            </h1>
            <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
              {data.completed
                ? `You have done all the tests of ${data.packageName}. Your results have been sent to ${data.orgName}${
                    data.reportEmailed ? ", and this summary to your email" : ""
                  }.`
                : `${data.orgName} asks you to take ${
                    data.tests.length === 1 ? "this test" : `these ${data.tests.length} tests`
                  } (${data.packageName}). Take them in any order, each in one go.`}
            </p>
            {data.deadline && !data.completed && (
              <p
                className={`mt-4 inline-flex items-center gap-2 font-semibold ${
                  data.expired ? "text-[#c2185b]" : ""
                }`}
              >
                <Clock3 className="h-4 w-4" aria-hidden />
                {data.expired
                  ? "The deadline has passed: the tests can no longer be started."
                  : `Please finish by ${formatDeadline(data.deadline)}.`}
              </p>
            )}

            {data.completed && data.summary && <SummaryReport summary={data.summary} />}

            {!data.completed && (
              <ol className="mt-10 space-y-4">
                {data.tests.map((t) => (
                  <li
                    key={t.index}
                    className="flex flex-col gap-4 rounded-[14px] border border-foreground/20 bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h2 className="flex items-center gap-2 font-sans text-xl font-semibold tracking-tight">
                        {t.status === "done" ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-label="Done" />
                        ) : t.status === "started" ? (
                          <CircleDot className="h-5 w-5 text-amber-600" aria-label="Started" />
                        ) : (
                          <Circle className="h-5 w-5 text-foreground/40" aria-label="Not started" />
                        )}
                        {t.name}
                      </h2>
                      <p className={`mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm ${MUTED}`}>
                        <span>
                          {t.count} {t.unit}
                        </span>
                        <span>{minutesLabel(t.minutes)}</span>
                        {t.antiCheat && (
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                            Anti-cheat
                          </span>
                        )}
                        {t.camera && (
                          <span className="inline-flex items-center gap-1">
                            <Camera className="h-3.5 w-3.5" aria-hidden />
                            Webcam
                          </span>
                        )}
                        {t.microphone && (
                          <span className="inline-flex items-center gap-1">
                            <Mic className="h-3.5 w-3.5" aria-hidden />
                            Microphone
                          </span>
                        )}
                      </p>
                    </div>
                    {t.status === "done" ? (
                      <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        Done
                      </span>
                    ) : data.expired ? null : (
                      <Link
                        to={TEST_PAGE[t.test as TestKey]}
                        search={{ a: token, i: t.index }}
                        className={t.status === "started" ? BTN_SECONDARY : BTN_PRIMARY}
                      >
                        {t.status === "started" ? "Start again" : "Start"}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {!data.completed && (
              <p className={`mt-8 text-sm ${MUTED}`}>
                A test that is left or reloaded before it is finished starts again from the
                beginning, and the number of starts is reported. When you have done them all, you
                will see a summary of your results here, and by email if {data.orgName} has your
                address.
              </p>
            )}
          </>
        )}
      </section>
    </MarketingShell>
  );
}

/** The person's own results once all the tests are done. */
function SummaryReport({ summary }: { summary: Summary }) {
  const scored = summary.lines.filter((l) => l.percent !== null).length;
  return (
    <section className="mt-10">
      <h2 className="font-sans text-2xl font-semibold tracking-tight">Your summary</h2>
      <ol className="mt-4 space-y-3">
        {summary.lines.map((l, i) => (
          <li key={i} className="rounded-[14px] border border-foreground/20 bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="flex items-center gap-2 font-sans text-lg font-semibold tracking-tight">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
                {l.name}
              </h3>
              {l.percent !== null && (
                <span className="font-sans text-2xl font-semibold tabular-nums">{l.percent} %</span>
              )}
            </div>
            <p className={`mt-1 text-sm ${MUTED}`}>
              {l.result}
              {l.time && ` · ${l.time}`}
            </p>
            {l.traits.length > 0 && (
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {l.traits.map((t) => (
                  <li key={t.name} className="flex items-center gap-2 text-sm">
                    <span className="w-36 shrink-0">{t.name}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10">
                      <span
                        className="block h-full rounded-full bg-[#e86fa6]"
                        style={{ width: `${t.score ?? 0}%` }}
                      />
                    </span>
                    <span className={`w-8 text-right tabular-nums ${MUTED}`}>{t.score ?? "–"}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {summary.averagePercent !== null && scored > 1 && (
        <p className="mt-4 font-semibold">
          Average of the scored tests: {summary.averagePercent} %
        </p>
      )}
    </section>
  );
}
