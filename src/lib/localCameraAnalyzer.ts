/* Local, in-browser webcam analyzer using MediaPipe Vision Tasks (WebAssembly).
 * All frames are processed strictly inside the user's browser — zero images leave the device. */

import type { Detection, FaceDetector, ObjectDetector } from "@mediapipe/tasks-vision";
import { en as INTEGRITY_EN } from "./integrityText/en";
import type { IntegrityText } from "./integrityText/types";

const MEDIAPIPE_WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";
const FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const OBJECT_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite";

export interface LocalCameraAnalysisResult {
  status: "ok" | "suspicious";
  personCount: number;
  faceCount: number;
  phoneOrCameraDetected: boolean;
  /** The best phone detection, or null when none counted. */
  phoneScore: number | null;
  multiplePeopleDetected: boolean;
  cameraBlockedOrDark: boolean;
  candidateAbsent: boolean;
  lookingAwayDetected: boolean;
  /** Which way the head is turned, when it is. */
  lookingDirection: "sideways" | "down" | null;
  confidence: "low" | "medium" | "high";
  reason: string;
}

export interface SimpleKeypoint {
  x: number;
  y: number;
}

export interface SimpleObjectDetection {
  category: string;
  score: number;
}

/** Brightness of a frame (0–255) and how much it varies: a covered lens shows no detail. */
export function frameStats(rgba: Uint8ClampedArray): { mean: number; stdDev: number } {
  const totalPixels = Math.floor(rgba.length / 4);
  if (totalPixels === 0) return { mean: 0, stdDev: 0 };

  let count = 0;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < rgba.length; i += 16) {
    const luma = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    sum += luma;
    sumSq += luma * luma;
    count += 1;
  }
  if (count === 0) return { mean: 0, stdDev: 0 };
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);
  return { mean, stdDev: Math.sqrt(variance) };
}

/**
 * Checks whether an RGBA image buffer appears covered, blocked, or almost pitch black.
 * Samples every 4th pixel for speed.
 */
export function isFrameDarkOrBlocked(rgba: Uint8ClampedArray): boolean {
  const { mean, stdDev } = frameStats(rgba);
  // Completely black or near-uniform dark obstruction (e.g., finger/tape over lens).
  return mean < 18 || (mean < 32 && stdDev < 8);
}

/**
 * A frame of almost one colour, at any brightness: a light-coloured shutter, a
 * sheet of paper or a hand right in front of the lens. A room, even a plain wall
 * with someone in front of it, varies far more. Counts as covered only when no
 * one is found in it either.
 */
export function isFrameFeatureless(rgba: Uint8ClampedArray): boolean {
  return frameStats(rgba).stdDev < 10;
}

/** Pixels sampled to tell whether the camera still sends new pictures. */
const SAMPLE_POINTS = 600;

/**
 * Single pixels of a frame, spread over it (not averaged: a live camera's noise
 * changes single pixels in every frame, while averages of a still scene may not change).
 */
export function frameSample(rgba: Uint8ClampedArray): Uint8Array {
  const pixels = Math.floor(rgba.length / 4);
  const out = new Uint8Array(Math.min(SAMPLE_POINTS, pixels) * 3);
  if (pixels === 0) return out;
  const step = pixels / (out.length / 3);
  for (let i = 0, o = 0; o < out.length; i += 1) {
    // An odd offset, so the samples don't line up in columns.
    const at = (Math.floor(i * step) + ((i * 7919) % Math.max(1, Math.floor(step)))) * 4;
    out[o++] = rgba[at];
    out[o++] = rgba[at + 1];
    out[o++] = rgba[at + 2];
  }
  return out;
}

/** True when two samples are exactly alike: the camera sent no new picture in between. */
export function sameFrame(a: Uint8Array | null, b: Uint8Array): boolean {
  if (!a || a.length !== b.length || a.length === 0) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * Estimates whether a detected face is clearly turned away sideways or pitched sharply down,
 * using BlazeFace's 6 normalized keypoints (0=rightEye, 1=leftEye, 2=nose, 3=mouth, 4=rightEar, 5=leftEar).
 */
export function detectHeadTurn(keypoints: readonly SimpleKeypoint[] | undefined): {
  turned: boolean;
  direction: "sideways" | "down" | null;
} {
  if (!keypoints || keypoints.length < 3) {
    return { turned: false, direction: null };
  }

  const rightEye = keypoints[0];
  const leftEye = keypoints[1];
  const nose = keypoints[2];

  const eyeSpan = Math.hypot(leftEye.x - rightEye.x, leftEye.y - rightEye.y);
  // Ignore tiny/distant faces where keypoint jitter is high.
  if (eyeSpan < 0.025) {
    return { turned: false, direction: null };
  }

  const midEyeX = (rightEye.x + leftEye.x) / 2;
  const midEyeY = (rightEye.y + leftEye.y) / 2;
  const horizontalOffset = Math.abs(nose.x - midEyeX) / eyeSpan;

  // Strong sideways yaw (> ~35–40°): nose shifts near or beyond an eye.
  if (horizontalOffset >= 0.45) {
    return { turned: true, direction: "sideways" };
  }

  // Secondary yaw check using ear asymmetry when ears are available.
  if (keypoints.length >= 6) {
    const rightEar = keypoints[4];
    const leftEar = keypoints[5];
    const dRight = Math.hypot(rightEye.x - rightEar.x, rightEye.y - rightEar.y) / eyeSpan;
    const dLeft = Math.hypot(leftEye.x - leftEar.x, leftEye.y - leftEar.y) / eyeSpan;
    const minEar = Math.min(dRight, dLeft);
    const maxEar = Math.max(dRight, dLeft);
    if (horizontalOffset >= 0.34 && minEar <= 0.14 && maxEar >= 0.65) {
      return { turned: true, direction: "sideways" };
    }
  }

  // Strong downward pitch (e.g., looking down at a phone in lap).
  const verticalOffset = (nose.y - midEyeY) / eyeSpan;
  if (verticalOffset >= 0.95) {
    return { turned: true, direction: "down" };
  }

  return { turned: false, direction: null };
}

/** Pure combiner from brightness + face/object detections to a structured proctoring result. */
export function buildLocalCameraResult(
  {
    darkOrBlocked,
    faceKeypointsList,
    objects,
  }: {
    darkOrBlocked: boolean;
    faceKeypointsList: readonly (readonly SimpleKeypoint[] | undefined)[];
    objects: readonly SimpleObjectDetection[];
  },
  t: IntegrityText = INTEGRITY_EN,
): LocalCameraAnalysisResult {
  if (darkOrBlocked) {
    return {
      status: "suspicious",
      personCount: 0,
      faceCount: 0,
      phoneOrCameraDetected: false,
      phoneScore: null,
      multiplePeopleDetected: false,
      cameraBlockedOrDark: true,
      candidateAbsent: false,
      lookingAwayDetected: false,
      lookingDirection: null,
      confidence: "high",
      reason: t.lensCovered,
    };
  }

  const faceCount = faceKeypointsList.length;
  const personObjects = objects.filter((o) => o.category === "person" && o.score >= 0.55);
  const phoneObjects = objects.filter((o) => o.category === "cell phone" && o.score >= 0.45);

  const personCount = Math.max(faceCount, personObjects.length);
  const phoneOrCameraDetected = phoneObjects.length > 0;
  const multiplePeopleDetected = personCount >= 2;
  const candidateAbsent = personCount === 0;

  let lookingAwayDetected = false;
  let turnDirection: "sideways" | "down" | null = null;
  if (faceCount === 1) {
    const turn = detectHeadTurn(faceKeypointsList[0]);
    lookingAwayDetected = turn.turned;
    turnDirection = turn.direction;
  }

  const reasons: string[] = [];
  if (phoneOrCameraDetected) {
    const best = Math.round(Math.max(...phoneObjects.map((p) => p.score)) * 100);
    reasons.push(t.phoneSeen(best));
  }
  if (multiplePeopleDetected) {
    reasons.push(t.peopleSeen(personCount));
  }
  if (candidateAbsent) {
    reasons.push(t.nobodySeen);
  }
  if (lookingAwayDetected) {
    reasons.push(turnDirection === "down" ? t.headDown : t.headSideways);
  }

  const suspicious = reasons.length > 0;
  const confidence: "low" | "medium" | "high" =
    phoneOrCameraDetected || multiplePeopleDetected || candidateAbsent
      ? "medium"
      : lookingAwayDetected
        ? "medium"
        : "high";

  return {
    status: suspicious ? "suspicious" : "ok",
    personCount,
    faceCount,
    phoneOrCameraDetected,
    phoneScore: phoneOrCameraDetected ? Math.max(...phoneObjects.map((p) => p.score)) : null,
    multiplePeopleDetected,
    cameraBlockedOrDark: false,
    candidateAbsent,
    lookingAwayDetected,
    lookingDirection: turnDirection,
    confidence,
    reason: suspicious ? `${reasons.join("; ")}.` : t.allClear,
  };
}

interface LoadedModels {
  faceDetector: FaceDetector;
  objectDetector: ObjectDetector;
}

let modelsPromise: Promise<LoadedModels> | null = null;

/** Lazily loads MediaPipe FaceDetector & ObjectDetector once in the browser. */
export async function loadLocalVisionModels(): Promise<LoadedModels> {
  if (typeof window === "undefined") {
    throw new Error("Local camera analysis runs only in the browser.");
  }
  if (modelsPromise) return modelsPromise;

  modelsPromise = (async () => {
    const { FilesetResolver, FaceDetector, ObjectDetector } =
      await import("@mediapipe/tasks-vision");

    const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

    const [faceDetector, objectDetector] = await Promise.all([
      FaceDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_MODEL_URL },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.55,
      }),
      ObjectDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: OBJECT_MODEL_URL },
        runningMode: "IMAGE",
        scoreThreshold: 0.42,
        categoryAllowlist: ["cell phone", "person"],
      }),
    ]);

    return { faceDetector, objectDetector };
  })().catch((err) => {
    modelsPromise = null;
    throw err;
  });

  return modelsPromise;
}

function extractSimpleObjects(detections: readonly Detection[]): SimpleObjectDetection[] {
  const out: SimpleObjectDetection[] = [];
  for (const det of detections) {
    const top = det.categories?.[0];
    if (!top) continue;
    const name = (top.categoryName || top.displayName || "").toLowerCase().trim();
    if (!name) continue;
    out.push({ category: name, score: top.score ?? 0 });
  }
  return out;
}

/**
 * Analyzes a canvas frame completely inside the browser using MediaPipe Vision Tasks.
 * Never transmits image data to any server.
 */
export async function analyzeCanvasLocally(
  canvas: HTMLCanvasElement,
  t: IntegrityText = INTEGRITY_EN,
): Promise<LocalCameraAnalysisResult> {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let darkOrBlocked = false;
  let featureless = false;
  if (ctx) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    darkOrBlocked = isFrameDarkOrBlocked(imgData.data);
    featureless = isFrameFeatureless(imgData.data);
  }
  if (darkOrBlocked) {
    return buildLocalCameraResult({ darkOrBlocked: true, faceKeypointsList: [], objects: [] }, t);
  }

  const { faceDetector, objectDetector } = await loadLocalVisionModels();
  const faceResult = faceDetector.detect(canvas);
  const objectResult = objectDetector.detect(canvas);

  const faceKeypointsList = (faceResult.detections ?? []).map((d) =>
    d.keypoints?.map((kp) => ({ x: kp.x, y: kp.y })),
  );
  const objects = extractSimpleObjects(objectResult.detections ?? []);

  const result = buildLocalCameraResult({ darkOrBlocked: false, faceKeypointsList, objects }, t);
  if (featureless && result.personCount === 0) {
    return buildLocalCameraResult({ darkOrBlocked: true, faceKeypointsList: [], objects: [] }, t);
  }
  return result;
}
