import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  evaluateIntegrity,
  formatIntegrityReportText,
  type IntegritySnapshot,
} from "./aptitudeIntegrity";
import {
  buildLocalCameraResult,
  detectHeadTurn,
  isFrameDarkOrBlocked,
} from "./localCameraAnalyzer";

function baseSnapshot(overrides: Partial<IntegritySnapshot> = {}): IntegritySnapshot {
  return {
    testName: "Matrigma",
    startedAt: 1000,
    finishedAt: 181_000,
    settings: { ...DEFAULT_INTEGRITY_SETTINGS, enabled: true },
    fullscreenSupported: true,
    fullscreenEntered: true,
    events: [],
    questions: [
      {
        index: 0,
        label: "Puzzle 1",
        group: "Easy",
        durationMs: 12_000,
        awayMs: 0,
        focusLosses: 0,
        pointerSamples: 14,
        correct: true,
      },
      {
        index: 1,
        label: "Puzzle 2",
        group: "Medium",
        durationMs: 22_000,
        awayMs: 0,
        focusLosses: 0,
        pointerSamples: 18,
        correct: true,
      },
    ],
    ...overrides,
  };
}

describe("evaluateIntegrity", () => {
  test("scores 100 with high integrity for a clean session", () => {
    const report = evaluateIntegrity(baseSnapshot());
    strictEqual(report.score, 100);
    strictEqual(report.verdict, "high");
    strictEqual(report.flags.length, 0);
    strictEqual(report.focusLossCount, 0);
  });

  test("penalizes repeated tab switches and prolonged away time before correct answers", () => {
    const snap = baseSnapshot({
      events: [
        {
          id: "1",
          type: "tab_switch",
          atMs: 15_000,
          durationMs: 12_000,
          questionIndex: 0,
          questionLabel: "Puzzle 1",
        },
        {
          id: "2",
          type: "window_blur",
          atMs: 42_000,
          durationMs: 9_000,
          questionIndex: 1,
          questionLabel: "Puzzle 2",
        },
        {
          id: "3",
          type: "screenshot_shortcut",
          atMs: 60_000,
          questionIndex: 2,
          questionLabel: "Puzzle 3",
          detail: "PrintScreen",
        },
      ],
      questions: [
        {
          index: 0,
          label: "Puzzle 1",
          group: "Medium",
          durationMs: 20_000,
          awayMs: 12_000,
          focusLosses: 1,
          pointerSamples: 5,
          correct: true,
        },
        {
          index: 1,
          label: "Puzzle 2",
          group: "Hard",
          durationMs: 18_000,
          awayMs: 9_000,
          focusLosses: 1,
          pointerSamples: 4,
          correct: true,
        },
      ],
    });

    const report = evaluateIntegrity(snap);
    strictEqual(report.verdict, "low");
    ok(report.score < 50);
    strictEqual(report.totalAwayMs, 21_000);
    strictEqual(
      report.flags.some((f) => f.id === "blur-then-correct"),
      true,
    );
    strictEqual(
      report.flags.some((f) => f.id === "screenshot-shortcut"),
      true,
    );

    const text = formatIntegrityReportText(snap, report, "12 of 15 right");
    ok(text.includes("Integrity score:"));
    ok(text.includes("12 of 15 right"));
    ok(text.includes("PrintScreen"));
  });

  test("flags repeated motionless pauses on harder correct answers", () => {
    const snap = baseSnapshot({
      questions: [0, 1, 2].map((i) => ({
        index: i,
        label: `Puzzle ${i + 1}`,
        group: "Hard",
        durationMs: 19_000,
        awayMs: 0,
        focusLosses: 0,
        pointerSamples: 1,
        correct: true,
      })),
    });
    const report = evaluateIntegrity(snap);
    strictEqual(
      report.flags.some((f) => f.id === "motionless-pauses"),
      true,
    );
    ok(report.score < 100);
  });

  test("scores and reports camera findings (phone and second person) without storing images", () => {
    const snap = baseSnapshot({
      settings: {
        ...DEFAULT_INTEGRITY_SETTINGS,
        enabled: true,
        cameraMonitoring: true,
      },
      events: [
        {
          id: "cam-1",
          type: "camera_phone_detected",
          atMs: 32_000,
          questionIndex: 1,
          questionLabel: "Puzzle 2",
          detail: "Smartphone held up toward the screen",
        },
        {
          id: "cam-2",
          type: "camera_multiple_people",
          atMs: 65_000,
          questionIndex: 2,
          questionLabel: "Puzzle 3",
          detail: "Two people visible in frame",
        },
      ],
      cameraChecks: [
        {
          id: "chk-1",
          atMs: 5_000,
          questionIndex: 0,
          questionLabel: "Puzzle 1",
          status: "ok",
          personCount: 1,
          flags: [],
          reason: "Single test-taker facing the screen.",
          confidence: "high",
        },
        {
          id: "chk-2",
          atMs: 32_000,
          questionIndex: 1,
          questionLabel: "Puzzle 2",
          status: "flagged",
          personCount: 1,
          flags: ["Phone / camera"],
          reason: "Smartphone held up toward the screen",
          confidence: "high",
        },
      ],
      cameraSummary: {
        enabled: true,
        permissionGranted: true,
        checksCompleted: 2,
        checksFailed: 0,
        flaggedChecks: 1,
      },
    });

    const report = evaluateIntegrity(snap);
    strictEqual(report.verdict, "low");
    strictEqual(report.cameraFlagCount, 2);
    strictEqual(
      report.flags.some((f) => f.id === "camera-phone"),
      true,
    );
    strictEqual(
      report.flags.some((f) => f.id === "camera-multiple-people"),
      true,
    );

    const text = formatIntegrityReportText(snap, report, "10 of 15 right");
    ok(text.includes("Local camera checks: 2 completed, 1 flagged"));
    ok(text.includes("Smartphone held up toward the screen"));
  });

  test("applies looking-away penalty only on repeated turns", () => {
    const single = evaluateIntegrity(
      baseSnapshot({
        events: [
          {
            id: "look-1",
            type: "camera_looking_away",
            atMs: 25_000,
            questionIndex: 0,
            questionLabel: "Puzzle 1",
          },
        ],
      }),
    );
    strictEqual(single.score, 100);
    strictEqual(
      single.flags.some((f) => f.id === "camera-looking-away"),
      true,
    );

    const repeated = evaluateIntegrity(
      baseSnapshot({
        events: [0, 1, 2].map((i) => ({
          id: `look-${i}`,
          type: "camera_looking_away" as const,
          atMs: (i + 1) * 30_000,
          questionIndex: i,
          questionLabel: `Puzzle ${i + 1}`,
        })),
      }),
    );
    ok(repeated.score < 100);
  });
});

describe("localCameraAnalyzer", () => {
  test("detects covered/dark lens frames", () => {
    const black = new Uint8ClampedArray(64 * 4).fill(0);
    strictEqual(isFrameDarkOrBlocked(black), true);

    const lit = new Uint8ClampedArray(64 * 4);
    for (let i = 0; i < lit.length; i += 4) {
      lit[i] = 140;
      lit[i + 1] = 135;
      lit[i + 2] = 130;
      lit[i + 3] = 255;
    }
    strictEqual(isFrameDarkOrBlocked(lit), false);
  });

  test("detects sideways head turn and downward pitch while ignoring straight-ahead gaze", () => {
    const straight = [
      { x: 0.42, y: 0.4 },
      { x: 0.58, y: 0.4 },
      { x: 0.5, y: 0.48 },
      { x: 0.5, y: 0.58 },
      { x: 0.34, y: 0.44 },
      { x: 0.66, y: 0.44 },
    ];
    strictEqual(detectHeadTurn(straight).turned, false);

    const turnedSideways = [
      { x: 0.42, y: 0.4 },
      { x: 0.58, y: 0.4 },
      { x: 0.6, y: 0.48 }, // nose shifted past left eye
      { x: 0.58, y: 0.58 },
      { x: 0.3, y: 0.44 },
      { x: 0.59, y: 0.44 },
    ];
    deepStrictEqual(detectHeadTurn(turnedSideways), { turned: true, direction: "sideways" });
  });

  test("flags phone and multiple people from local detections", () => {
    const res = buildLocalCameraResult({
      darkOrBlocked: false,
      faceKeypointsList: [
        [
          { x: 0.3, y: 0.4 },
          { x: 0.4, y: 0.4 },
          { x: 0.35, y: 0.45 },
        ],
        [
          { x: 0.65, y: 0.4 },
          { x: 0.75, y: 0.4 },
          { x: 0.7, y: 0.45 },
        ],
      ],
      objects: [
        { category: "person", score: 0.9 },
        { category: "cell phone", score: 0.78 },
      ],
    });
    strictEqual(res.status, "suspicious");
    strictEqual(res.multiplePeopleDetected, true);
    strictEqual(res.phoneOrCameraDetected, true);
    strictEqual(res.personCount, 2);
  });

  test("tells when the camera checks slowed down, without lowering the score", () => {
    const summary = {
      enabled: true,
      permissionGranted: true,
      checksCompleted: 80,
      checksFailed: 0,
      flaggedChecks: 0,
    };
    const camera = { ...DEFAULT_INTEGRITY_SETTINGS, enabled: true, cameraMonitoring: true };
    const steady = evaluateIntegrity(
      baseSnapshot({
        settings: camera,
        cameraSummary: { ...summary, longestIntervalMs: 2_300, slowedMs: 0 },
      }),
    );
    strictEqual(
      steady.flags.some((f) => f.id === "camera-slowed"),
      false,
    );
    const slowed = evaluateIntegrity(
      baseSnapshot({
        settings: camera,
        cameraSummary: { ...summary, longestIntervalMs: 6_000, slowedMs: 95_000 },
      }),
    );
    const flag = slowed.flags.find((f) => f.id === "camera-slowed");
    strictEqual(flag?.severity, "info");
    ok(flag?.title.includes("6 s"), flag?.title);
    strictEqual(slowed.score, steady.score);
    const text = formatIntegrityReportText(baseSnapshot({ settings: camera }), slowed);
    ok(text.includes("Camera checks slowed down"), text);
  });
});
