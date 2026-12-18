import { useCallback, useEffect, useState } from "react";

/**
 * Asking for the camera and the microphone before a test starts. The browser's
 * permission prompt takes the focus from the page; during a test that would
 * count as leaving the test window, so the anti-cheat setting asks as soon as
 * the camera or microphone is ticked, and the test then finds them allowed.
 */
export type DeviceKind = "camera" | "microphone";
export type DeviceAccess = "idle" | "asking" | "granted" | "denied" | "unavailable";

/** Asks for the device and lets it go again at once: only the permission is wanted. */
export async function askDeviceAccess(
  kind: DeviceKind,
): Promise<Exclude<DeviceAccess, "idle" | "asking">> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== "function"
  ) {
    return "unavailable";
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia(
      kind === "camera" ? { video: true, audio: false } : { audio: true, video: false },
    );
    for (const track of stream.getTracks()) track.stop();
    return "granted";
  } catch (err) {
    const name = err instanceof DOMException ? err.name : "";
    return name === "NotAllowedError" || name === "PermissionDeniedError"
      ? "denied"
      : "unavailable";
  }
}

/** Asks for the device whenever `wanted` turns on; `retry` asks again. */
export function useDeviceAccess(
  kind: DeviceKind,
  wanted: boolean,
): { access: DeviceAccess; retry: () => void } {
  const [access, setAccess] = useState<DeviceAccess>("idle");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!wanted) {
      setAccess("idle");
      return;
    }
    let cancelled = false;
    setAccess("asking");
    void askDeviceAccess(kind).then((result) => {
      if (!cancelled) setAccess(result);
    });
    return () => {
      cancelled = true;
    };
  }, [kind, wanted, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { access, retry };
}
