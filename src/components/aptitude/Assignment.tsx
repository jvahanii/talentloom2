/* A test page opened from a test package's personal link (?a=<token>&i=<n>):
 * the settings come from the package and can't be changed, the answers aren't
 * shown, and the results go to whoever sent the package instead of on screen.
 * The test is taken once, in one go: leaving its page before the end (another
 * page, closing or reloading it) interrupts it for good, so the person is
 * warned first. */
import { Link, useBlocker } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  CircleSlash,
  Clock3,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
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
  interruptAssessmentTest,
  pingAssessmentTest,
  startAssessmentTest,
} from "@/lib/assessments.functions";
import {
  RUN_PING_MS,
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

/** Marks, for this tab only, that it started a package's test: a reload of it then interrupts it. */
const runKey = (token: string, index: number) => `talentloom-test-run:${token}:${index}`;

function markRun(token: string, index: number, on: boolean) {
  try {
    if (on) sessionStorage.setItem(runKey(token, index), "1");
    else sessionStorage.removeItem(runKey(token, index));
  } catch {
    // Storage blocked: a reload then reads as the test being open elsewhere until it goes quiet.
  }
}

function startedHere(token: string, index: number) {
  try {
    return sessionStorage.getItem(runKey(token, index)) === "1";
  } catch {
    return false;
  }
}

/** What the person is asked before leaving a running test. */
const LEAVE_WARNING =
  "If you leave now, this test ends here: it can't be continued or taken again. Leave the test?";

/** The package test this page was opened for, if any. */
export function useAssignment(test: TestKey, search: AssignmentSearch) {
  const token = search.a;
  const index = search.i;
  const active = token !== undefined && index !== undefined;
  const info = useQuery({
    queryKey: ["assessment-test", token, index],
    enabled: active,
    retry: false,
    // A refetch mid-test would only repeat what the page already knows.
    refetchOnWindowFocus: false,
    queryFn: () => getAssessmentTest({ data: { token: token!, index: index! } }),
  });
  const data = info.data?.found ? info.data : null;

  // "running" from Start until the results are saved; "lost" when the server
  // no longer counts the test as running (it went quiet too long).
  const [phase, setPhase] = useState<"before" | "running" | "saved" | "lost">("before");
  const running = phase === "running";
  const runningRef = useRef(false);
  runningRef.current = running;

  // Read once, when the test's state first arrives: interrupting clears the mark.
  const reloadedRef = useRef<boolean | null>(null);
  if (data && reloadedRef.current === null) {
    reloadedRef.current = data.status === "running" && startedHere(token!, index!);
  }

  const interrupt = useCallback(async () => {
    markRun(token!, index!, false);
    await interruptAssessmentTest({ data: { token: token!, index: index! } }).catch(
      () => undefined,
    );
  }, [token, index]);

  // Still here: without this the server takes the test for left.
  useEffect(() => {
    if (!running) return;
    const ping = () =>
      pingAssessmentTest({ data: { token: token!, index: index! } })
        .then((r) => {
          if (!r.running && runningRef.current) {
            markRun(token!, index!, false);
            setPhase("lost");
          }
        })
        .catch(() => undefined);
    const timer = window.setInterval(ping, RUN_PING_MS);
    // A tab coming back from the background pings at once.
    const onVisible = () => {
      if (document.visibilityState === "visible") void ping();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [running, token, index]);

  // Leaving within the site asks first, and interrupts the test if they go;
  // closing or reloading the page gets the browser's own warning.
  useBlocker({
    shouldBlockFn: async () => {
      if (!runningRef.current) return false;
      if (!window.confirm(LEAVE_WARNING)) return true;
      runningRef.current = false;
      setPhase("before");
      await interrupt();
      return false;
    },
    enableBeforeUnload: () => runningRef.current,
  });

  return {
    active,
    token: token ?? "",
    index: index ?? 0,
    test,
    loading: info.isLoading,
    loadError: info.error ? (info.error as Error).message : null,
    data: data && data.config.test === test ? data : null,
    /** The server stopped counting this test as running: its answers can't be saved. */
    lost: phase === "lost",
    /** This tab started the test and was reloaded: the test is interrupted. */
    reloaded: !!reloadedRef.current,
    interrupt,
    /** Tells the server the test starts and gets its settings. */
    start: async (): Promise<PackageTest> => {
      const res = await startAssessmentTest({ data: { token: token!, index: index!, test } });
      markRun(token!, index!, true);
      runningRef.current = true;
      setPhase("running");
      return res.config as PackageTest;
    },
    finish: async (outcome: TestOutcome) => {
      const res = await finishAssessmentTest({ data: { token: token!, index: index!, outcome } });
      markRun(token!, index!, false);
      runningRef.current = false;
      setPhase("saved");
      return res;
    },
  };
}

/**
 * The page around a package's test: shows that the test ended if the server
 * stopped counting it as running, instead of letting the person go on in vain.
 */
export function AssignedShell({
  assignment,
  children,
}: {
  assignment: Assignment;
  children: React.ReactNode;
}) {
  return (
    <MarketingShell plain>
      {assignment.lost ? (
        <Interrupted
          token={assignment.token}
          name={TESTS[assignment.test].name}
          why="This test was away from its page for too long (the page was closed, or the computer slept or lost its connection), so it has ended and its answers can't be saved."
        />
      ) : (
        children
      )}
    </MarketingShell>
  );
}

function Interrupted({ token, name, why }: { token: string; name: string; why: string }) {
  return (
    <Frame>
      <BackToPackage token={token} />
      <p className={`mt-8 ${LABEL}`}>{name}</p>
      <h1 className="mt-4 inline-flex items-center gap-3 font-sans text-4xl leading-[1.1] font-semibold tracking-tight">
        <CircleSlash className="h-8 w-8 text-[#c2185b]" aria-hidden />
        The test was interrupted
      </h1>
      <p className={`mt-4 ${MUTED}`}>
        {why} Each test can be taken only once; whoever sent it sees that it was interrupted. You
        can go on with your other tests.
      </p>
      <Link to="/a/$token" params={{ token }} className={`mt-8 ${BTN_SECONDARY}`}>
        Back to your tests
      </Link>
    </Frame>
  );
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
  const reloaded = assignment.reloaded;
  const wanted =
    data && data.status === "todo" && !data.otherRunning && !data.expired
      ? data.config.integrity
      : null;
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
  if (reloaded || data.status === "interrupted") {
    return <InterruptedOnLoad assignment={assignment} name={info.name} reloaded={reloaded} />;
  }
  const done = data.status === "done";
  const elsewhere = data.status === "running";
  const blocked = done || elsewhere || data.otherRunning || data.expired;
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
      <p className="mt-6 rounded-[12px] border border-[#c2185b]/30 bg-[#c2185b]/5 p-4 text-sm">
        <strong>Take the test in one go.</strong> Once you start, finish it before doing anything
        else. If you leave, close or reload the page, the test ends there: it can't be continued or
        taken again.
      </p>
      <div className="mt-8">
        {done ? (
          <p className="inline-flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
            You have done this test.
          </p>
        ) : elsewhere ? (
          <p className="font-semibold">
            This test is open in another window or tab. Finish it there.
          </p>
        ) : data.otherRunning ? (
          <p className="font-semibold">
            You have another test running. Finish it before starting this one.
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
            {starting ? "Starting…" : "Start the test"}
          </button>
        )}
        {error && <p className="mt-3 text-sm text-[#c2185b]">{error}</p>}
      </div>
    </Frame>
  );
}

/** The test's page was opened again after the test had started: it ends here. */
function InterruptedOnLoad({
  assignment,
  name,
  reloaded,
}: {
  assignment: Assignment;
  name: string;
  reloaded: boolean;
}) {
  const { interrupt } = assignment;
  const told = useRef(false);
  useEffect(() => {
    if (!reloaded || told.current) return;
    told.current = true;
    void interrupt();
  }, [reloaded, interrupt]);
  return (
    <Interrupted
      token={assignment.token}
      name={name}
      why={
        reloaded
          ? "The page was reloaded during the test, so the test has ended and its answers can't be saved."
          : "This test was left before it was finished, so it has ended."
      }
    />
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
