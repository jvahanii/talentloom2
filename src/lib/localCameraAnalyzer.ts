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
  multiplePeopleDetected: boolean;
  cameraBlockedOrDark: boolean;
  candidateAbsent: boolean;
  lookingAwayDetected: boolean;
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

/**
 * Checks whether an RGBA image buffer appears covered, blocked, or almost pitch black.
 * Samples every 4th pixel for speed.
 */
export function isFrameDarkOrBlocked(rgba: Uint8ClampedArray): boolean {
  const totalPixels = Math.floor(rgba.length / 4);
  if (totalPixels === 0) return true;

  let count = 0;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < rgba.length; i += 16) {
    const luma = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    sum += luma;
    sumSq += luma * luma;
    count += 1;
  }
  if (count === 0) return true;
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);
  const stdDev = Math.sqrt(variance);

  // Completely black or near-uniform dark obstruction (e.g., finger/tape over lens).
  return mean < 18 || (mean < 32 && stdDev < 8);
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
      multiplePeopleDetected: false,
      cameraBlockedOrDark: true,
      candidateAbsent: false,
      lookingAwayDetected: false,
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
    multiplePeopleDetected,
    cameraBlockedOrDark: false,
    candidateAbsent,
    lookingAwayDetected,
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

export interface PhoneUseScanResult {
  /** The best phone detection in the frame, or null when none. */
  phoneScore: number | null;
  faceCount: number;
  /** One face, pitched sharply down. */
  headDown: boolean;
}

/**
 * The quick scan the phone watch runs every couple of seconds: only whether a
 * phone is in view and whether the head is bent down. Runs in the browser like
 * the full check; nothing leaves the device.
 */
export async function scanCanvasForPhoneUse(
  canvas: HTMLCanvasElement,
): Promise<PhoneUseScanResult> {
  const { faceDetector, objectDetector } = await loadLocalVisionModels();
  const phones = extractSimpleObjects(objectDetector.detect(canvas).detections ?? [])
    .filter((o) => o.category === "cell phone")
    .map((o) => o.score);
  const faces = faceDetector.detect(canvas).detections ?? [];
  const headDown =
    faces.length === 1 &&
    detectHeadTurn(faces[0].keypoints?.map((kp) => ({ x: kp.x, y: kp.y }))).direction === "down";
  return {
    phoneScore: phones.length > 0 ? Math.max(...phones) : null,
    faceCount: faces.length,
    headDown,
  };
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
  if (ctx) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    darkOrBlocked = isFrameDarkOrBlocked(imgData.data);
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

  return buildLocalCameraResult({ darkOrBlocked: false, faceKeypointsList, objects }, t);
}
