"use client";

import { useState, useEffect } from "react";

interface UseWakeLockResult {
  isSupported: boolean;
  isLocked: boolean;
  error: Error | null;
}

export function useWakeLock(enabled = true): UseWakeLockResult {
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let ignore = false;
    let sentinel: WakeLockSentinel | null = null;

    const requestWakeLock = async () => {
      if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
        if (!ignore) {
          setIsSupported(false);
          setIsLocked(false);
        }
        return;
      }

      try {
        sentinel = await navigator.wakeLock.request("screen");
        if (ignore) {
          await sentinel.release();
          return;
        }

        setIsSupported(true);
        setIsLocked(true);
        setError(null);

        sentinel.addEventListener("release", () => {
          if (!ignore) {
            setIsLocked(false);
          }
        });
      } catch (err: unknown) {
        if (!ignore) {
          setIsLocked(false);
          setError(
            err instanceof Error
              ? err
              : new Error("Failed to acquire screen wake lock"),
          );
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void requestWakeLock();
      }
    };

    void requestWakeLock();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      ignore = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (sentinel && !sentinel.released) {
        void sentinel.release();
      }
    };
  }, [enabled]);

  return {
    isSupported,
    isLocked: enabled ? isLocked : false,
    error: enabled ? error : null,
  };
}
