/* A test page opened from a test package's personal link (?a=<token>&i=<n>):
 * the settings come from the package and can't be changed, the answers aren't
 * shown, and the results go to whoever sent the package instead of on screen. */
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, CheckCircle2, Clock3, Mic, ShieldCheck } from "lucide-react";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import { requestTestFullscreen } from "@/components/aptitude/useIntegrityMonitor";
import {
  useDeviceAccess,
  type DeviceAccess,
  type DeviceKind,
} from "@/components/aptitude/deviceAccess";
import {
  finishAssessmentTest,
  getAssessmentTest,
  startAssessmentTest,
} from "@/lib/assessments.functions";
import {
  TESTS,
  minutesLabel,
  storedIntegrity,
  type AssignmentSearch,
  type PackageTest,
  type TestKey,
  type TestOutcome,
} from "@/lib/assessments";
import { evaluateIntegrity, type IntegritySnapshot } from "@/lib/aptitudeIntegrity";
import type { ChoiceResult } from "@/components/aptitude/ChoiceTest";

export type Assignment = ReturnType<typeof useAssignment>;

/** The package test this page was opened for, if any. */
export function useAssignment(test: TestKey, search: AssignmentSearch) {
  const token = search.a;
  const index = search.i;
  const active = token !== undefined && index !== undefined;
  const info = useQuery({
    queryKey: ["assessment-test", token, index],
    enabled: active,
    retry: false,
    queryFn: () => getAssessmentTest({ data: { token: token!, index: index! } }),
  });
  const data = info.data?.found ? info.data : null;
  return {
    active,
    token: token ?? "",
    index: index ?? 0,
    test,
    loading: info.isLoading,
    loadError: info.error ? (info.error as Error).message : null,
    data: data && data.config.test === test ? data : null,
    /** Tells the server the test starts and gets its settings. */
    start: async (): Promise<PackageTest> => {
      const res = await startAssessmentTest({ data: { token: token!, index: index!, test } });
      return res.config as PackageTest;
    },
    finish: (outcome: TestOutcome) =>
      finishAssessmentTest({ data: { token: token!, index: index!, outcome } }),
  };
}

/** The anti-cheat report of a finished test, as the package keeps it. */
export function outcomeIntegrity(snapshot: IntegritySnapshot | null) {
  return snapshot ? storedIntegrity(evaluateIntegrity(snapshot)) : null;
}

/** A finished text-choice test (number series, reading, cognitive) as a package keeps it. */
export function choiceOutcome(r: ChoiceResult, extra: Record<string, unknown> = {}): TestOutcome {
  return {
    score: r.right,
    total: r.total,
    answered: r.answered,
    usedMs: r.usedMs,
    outOfTime: r.outOfTime,
    details: { byGroup: r.byGroup, ...extra },
    integrity: outcomeIntegrity(r.integritySnapshot),
  };
}

function Frame({ children }: { children: React.ReactNode }) {
  return <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">{children}</section>;
}

function BackToPackage({ token }: { token: string }) {
  return (
    <Link
      to="/a/$token"
      params={{ token }}
      className="inline-flex items-center gap-2 text-sm font-semibold text-foreground/70 hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      All your tests
    </Link>
  );
}

/** Before a package's test: what it is like, and Start. */
export function AssignedIntro({
  assignment,
  onStart,
}: {
  assignment: Assignment;
  onStart: (config: PackageTest) => void;
}) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data } = assignment;
  // The browser's permission prompt takes the focus, which during the test would
  // count as leaving it: ask for the camera and microphone here, before Start.
  const wanted = data && data.status !== "done" && !data.expired ? data.config.integrity : null;
  const camera = useDeviceAccess("camera", !!wanted?.enabled && !!wanted.cameraMonitoring);
  const microphone = useDeviceAccess(
    "microphone",
    !!wanted?.enabled && !!wanted.microphoneMonitoring,
  );

  if (assignment.loading) {
    return (
      <Frame>
        <p className={MUTED}>Loading…</p>
      </Frame>
    );
  }
  if (!data) {
    return (
      <Frame>
        <h1 className="font-sans text-3xl font-semibold tracking-tight">
          This link doesn't open a test
        </h1>
        <p className={`mt-4 ${MUTED}`}>
          {assignment.loadError ??
            "Check that you opened the whole link from your email, or ask whoever sent it for a new one."}
        </p>
      </Frame>
    );
  }
  const config = data.config as PackageTest;
  const info = TESTS[config.test];
  const done = data.status === "done";
  const blocked = done || data.expired;
  const devices = [camera.access, microphone.access];
  const waiting = devices.includes("asking") || devices.includes("denied");

  const start = async () => {
    setStarting(true);
    setError(null);
    // Full screen needs the click itself, so it is asked for before the server.
    if (config.integrity.enabled && config.integrity.requireFullscreen) {
      void requestTestFullscreen();
    }
    try {
      onStart(await assignment.start());
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError((e as Error).message);
      setStarting(false);
    }
  };

  return (
    <Frame>
      <BackToPackage token={assignment.token} />
      <p className={`mt-8 ${LABEL}`}>
        {data.orgName} · {data.packageName}
      </p>
      <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
        {info.name}
      </h1>
      <ul className="mt-6 space-y-2 text-[0.95rem]">
        <li>
          {config.count} {info.unit}
        </li>
        <li className="inline-flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-foreground/60" aria-hidden />
          {config.minutes === null
            ? "No time limit: the results show how long you took."
            : `${minutesLabel(config.minutes)}: the test ends when the time is up.`}
        </li>
        {config.integrity.enabled && (
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" aria-hidden />
            <span>
              Anti-cheat is on: stay in this window
              {config.integrity.requireFullscreen ? " and in full screen" : ""}. Leaving it, copying
              and shortcuts are recorded for whoever sent the test.
            </span>
          </li>
        )}
        {config.integrity.enabled && config.integrity.cameraMonitoring && (
          <li className="flex items-start gap-2">
            <Camera className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" aria-hidden />
            <span>
              Your webcam is checked in your browser. No pictures are sent anywhere; only what the
              checks find is reported.
              <DeviceNote kind="camera" state={camera} />
            </span>
          </li>
        )}
        {config.integrity.enabled && config.integrity.microphoneMonitoring && (
          <li className="flex items-start gap-2">
            <Mic className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" aria-hidden />
            <span>
              Your microphone is listened to in your browser for more than one voice. Nothing is
              recorded or sent.
              <DeviceNote kind="microphone" state={microphone} />
            </span>
          </li>
        )}
      </ul>
      <p className={`mt-6 text-sm ${MUTED}`}>
        Take the test in one go: if you reload the page or leave it, the test starts again from the
        beginning, and the number of starts is reported.
        {data.attempts > 0 && !done
          ? ` You have started this test ${data.attempts === 1 ? "once" : `${data.attempts} times`} before.`
          : ""}
      </p>
      <div className="mt-8">
        {done ? (
          <p className="inline-flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
            You have done this test.
          </p>
        ) : data.expired ? (
          <p className="font-semibold">The deadline for these tests has passed.</p>
        ) : (
          <button
            type="button"
            className={BTN_PRIMARY}
            disabled={starting || blocked || waiting}
            onClick={() => void start()}
          >
            {starting ? "Starting…" : data.status === "started" ? "Start again" : "Start the test"}
          </button>
        )}
        {error && <p className="mt-3 text-sm text-[#c2185b]">{error}</p>}
      </div>
    </Frame>
  );
}

/** How asking for the camera or microphone went, under its line. */
function DeviceNote({
  kind,
  state,
}: {
  kind: DeviceKind;
  state: { access: DeviceAccess; retry: () => void };
}) {
  const name = kind === "camera" ? "camera" : "microphone";
  const { access, retry } = state;
  if (access === "idle") return null;
  if (access === "asking") {
    return (
      <span className={`mt-1 block text-sm ${MUTED}`}>
        Your browser asks to use the {name}: allow it to start.
      </span>
    );
  }
  if (access === "granted") {
    return (
      <span className="mt-1 block text-sm text-emerald-700 dark:text-emerald-400">
        The {name} is allowed. It is used only during the test.
      </span>
    );
  }
  if (access === "denied") {
    return (
      <span className="mt-1 block text-sm text-[#c2185b]">
        The {name} is blocked. The test needs it: allow it from the icon by the address, then{" "}
        <button type="button" onClick={retry} className="font-semibold underline">
          try again
        </button>
        .
      </span>
    );
  }
  return (
    <span className={`mt-1 block text-sm ${MUTED}`}>
      No {name} was found. You can still start; the results will show that it was missing.{" "}
      <button type="button" onClick={retry} className="font-semibold underline">
        Look again
      </button>
    </span>
  );
}

/** After a package's test: the results are saved, and back to the other tests. */
export function AssignedDone({
  assignment,
  outcome,
}: {
  assignment: Assignment;
  outcome: TestOutcome;
}) {
  const [state, setState] = useState<"saving" | "saved" | "error">("saving");
  const [message, setMessage] = useState<string | null>(null);
  const sent = useRef(false);

  const save = () => {
    setState("saving");
    assignment
      .finish(outcome)
      .then(() => setState("saved"))
      .catch((e: Error) => {
        setMessage(e.message);
        setState("error");
      });
  };
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    save();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Frame>
      <p className={LABEL}>{TESTS[assignment.test].name}</p>
      <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight">
        {state === "saved"
          ? outcome.outOfTime
            ? "Time is up. Thank you!"
            : "Done. Thank you!"
          : state === "saving"
            ? "Saving your answers…"
            : "Your answers weren't saved yet"}
      </h1>
      {state === "saved" && (
        <p className={`mt-4 ${MUTED}`}>Your answers have been sent to whoever sent you the test.</p>
      )}
      {state === "error" && (
        <>
          <p className={`mt-4 ${MUTED}`}>
            {message} Check your connection and try again; don't close this page before they are
            saved.
          </p>
          <button type="button" className={`mt-6 ${BTN_PRIMARY}`} onClick={save}>
            Try again
          </button>
        </>
      )}
      {state === "saved" && (
        <Link
          to="/a/$token"
          params={{ token: assignment.token }}
          className={`mt-8 ${BTN_SECONDARY}`}
        >
          Back to your tests
        </Link>
      )}
    </Frame>
  );
}
