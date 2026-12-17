import { describe, expect, it } from "vitest";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  evaluateIntegrity,
  formatIntegrityReportText,
  type IntegritySnapshot,
} from "@/lib/aptitudeIntegrity";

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
  it("scores 100 with high integrity for a clean session", () => {
    const report = evaluateIntegrity(baseSnapshot());
    expect(report.score).toBe(100);
    expect(report.verdict).toBe("high");
    expect(report.flags).toHaveLength(0);
    expect(report.focusLossCount).toBe(0);
  });

  it("penalizes repeated tab switches and prolonged away time before correct answers", () => {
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
    expect(report.verdict).toBe("low");
    expect(report.score).toBeLessThan(50);
    expect(report.totalAwayMs).toBe(21_000);
    expect(report.flags.some((f) => f.id === "blur-then-correct")).toBe(true);
    expect(report.flags.some((f) => f.id === "screenshot-shortcut")).toBe(true);

    const text = formatIntegrityReportText(snap, report, "12 of 15 right");
    expect(text).toContain("Integrity score:");
    expect(text).toContain("12 of 15 right");
    expect(text).toContain("PrintScreen");
  });

  it("flags repeated motionless pauses on harder correct answers", () => {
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
    expect(report.flags.some((f) => f.id === "motionless-pauses")).toBe(true);
    expect(report.score).toBeLessThan(100);
  });

  it("scores and reports camera findings (phone and second person) without storing images", () => {
    const snap = baseSnapshot({
      settings: {
        ...DEFAULT_INTEGRITY_SETTINGS,
        enabled: true,
        cameraMonitoring: true,
        cameraIntervalSec: 30,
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
    expect(report.verdict).toBe("low");
    expect(report.cameraFlagCount).toBe(2);
    expect(report.flags.some((f) => f.id === "camera-phone")).toBe(true);
    expect(report.flags.some((f) => f.id === "camera-multiple-people")).toBe(true);

    const text = formatIntegrityReportText(snap, report, "10 of 15 right");
    expect(text).toContain("Camera checks: 2 completed, 1 flagged");
    expect(text).toContain("Smartphone held up toward the screen");
  });
});
