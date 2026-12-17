import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const MAX_IMAGE_BYTES = 260_000;
const MAX_BASE64_CHARS = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 64;

const SnapshotRequestSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/webp"]),
  imageBase64: z
    .string()
    .min(64)
    .max(MAX_BASE64_CHARS)
    .regex(/^[A-Za-z0-9+/=\s]+$/, "Invalid image encoding"),
  questionLabel: z.string().trim().max(80).optional().default(""),
});

const AnalysisResultSchema = z.object({
  status: z.enum(["ok", "suspicious"]),
  personCount: z.number().int().min(0).max(20),
  phoneOrCameraDetected: z.boolean(),
  multiplePeopleDetected: z.boolean(),
  cameraBlockedOrDark: z.boolean(),
  candidateAbsent: z.boolean(),
  confidence: z.enum(["low", "medium", "high"]),
  reason: z.string().trim().min(1).max(200),
});

export type CameraAnalysisResult = z.infer<typeof AnalysisResultSchema>;

// Bounded per-IP sliding-window rate limiter (45 checks per 10 minutes).
const RATE_WINDOW_MS = 10 * 60_000;
const RATE_MAX_REQUESTS = 45;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  if (ipHits.size > 2000 && !ipHits.has(ip)) {
    // Evict oldest entry to keep memory bounded.
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey !== undefined) ipHits.delete(oldestKey);
  }
  ipHits.set(ip, recent);
  return false;
}

function getClientIp(): string {
  return (
    getRequestHeader("x-real-ip")?.trim() ||
    getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function hasValidImageMagic(bytes: Buffer, mimeType: "image/jpeg" | "image/webp"): boolean {
  if (bytes.byteLength < 12) return false;
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

const SYSTEM_INSTRUCTION = [
  "You are an objective online exam proctoring vision checker.",
  "Inspect a single webcam snapshot strictly for four integrity signals:",
  "1) phoneOrCameraDetected: true ONLY if a smartphone, handheld camera, tablet, or secondary recording/AI device is clearly visible in hand, aimed at the screen, or being consulted.",
  "2) multiplePeopleDetected: true if 2 or more distinct people are visible in the frame (count them in personCount).",
  "3) candidateAbsent: true if no person is visible in front of the computer (personCount === 0) and the camera is not blocked.",
  "4) cameraBlockedOrDark: true if the lens appears covered, obstructed, or almost pitch black so nothing can be seen.",
  "Set status to 'suspicious' if any of those four booleans is true; otherwise set status to 'ok'.",
  "Be conservative to avoid false positives: normal background furniture, posters, headphones, glasses, or brief head movement alone are NOT suspicious.",
  "Never comment on personal appearance, demographics, or emotions. Keep reason to one short factual sentence (max 140 characters).",
].join(" ");

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["ok", "suspicious"] },
    personCount: {
      type: "integer",
      description: "Number of people visible in the frame (0, 1, 2+).",
    },
    phoneOrCameraDetected: {
      type: "boolean",
      description: "True if a phone, camera, or tablet is visibly held up or being used.",
    },
    multiplePeopleDetected: {
      type: "boolean",
      description: "True if two or more people are visible in the frame.",
    },
    cameraBlockedOrDark: {
      type: "boolean",
      description: "True if the camera lens is covered, obstructed, or completely dark.",
    },
    candidateAbsent: {
      type: "boolean",
      description: "True if nobody is visible in the frame while the camera is unobstructed.",
    },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
    reason: {
      type: "string",
      description: "One short factual sentence explaining the observation (under 140 chars).",
    },
  },
  required: [
    "status",
    "personCount",
    "phoneOrCameraDetected",
    "multiplePeopleDetected",
    "cameraBlockedOrDark",
    "candidateAbsent",
    "confidence",
    "reason",
  ],
};

/**
 * Analyzes a single webcam snapshot in memory on the server using Gemini Vision
 * with store: false (zero server retention) and returns only structured flags.
 */
export const analyzeCameraSnapshot = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => SnapshotRequestSchema.parse(input))
  .handler(async ({ data }): Promise<CameraAnalysisResult> => {
    const cleanBase64 = data.imageBase64.replace(/\s+/g, "");
    const bytes = Buffer.from(cleanBase64, "base64");
    if (bytes.byteLength > MAX_IMAGE_BYTES) {
      throw new Error("Camera snapshot exceeds maximum allowed size.");
    }
    if (!hasValidImageMagic(bytes, data.mimeType)) {
      throw new Error("Invalid camera image format.");
    }

    if (isRateLimited(getClientIp())) {
      throw new Error("Too many camera checks in a short period. Slowing down.");
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error(
        "AI camera analysis is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.",
      );
    }

    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: "low" },
          store: false,
          input: [
            {
              type: "image",
              mime_type: data.mimeType,
              data: cleanBase64,
            },
            {
              type: "text",
              text: "Analyze this single webcam frame for exam integrity signals and return JSON.",
            },
          ],
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: RESPONSE_SCHEMA,
          },
        });

        const raw = interaction.output_text?.trim();
        if (!raw) {
          throw new Error("Empty response from camera analysis model.");
        }
        const parsed = AnalysisResultSchema.parse(JSON.parse(raw));
        // Enforce consistent status derived from the four concrete flags.
        const anyFlag =
          parsed.phoneOrCameraDetected ||
          parsed.multiplePeopleDetected ||
          parsed.cameraBlockedOrDark ||
          parsed.candidateAbsent;
        return {
          ...parsed,
          status: anyFlag ? "suspicious" : "ok",
        };
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        // Do not retry auth / invalid-key / quota errors.
        if (
          msg.includes("API_KEY_INVALID") ||
          msg.includes("PERMISSION_DENIED") ||
          msg.includes("RESOURCE_EXHAUSTED") ||
          msg.includes("400") ||
          msg.includes("403") ||
          msg.includes("429")
        ) {
          break;
        }
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
      }
    }

    const msg = lastError instanceof Error ? lastError.message : "Camera snapshot analysis failed.";
    if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED")) {
      throw new Error(
        "Gemini API key was rejected. Please check GEMINI_API_KEY in Settings > Secrets.",
      );
    }
    if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
      throw new Error("AI camera analysis rate limit reached. Will retry on the next interval.");
    }
    throw new Error("Could not analyze camera snapshot right now.");
  });
