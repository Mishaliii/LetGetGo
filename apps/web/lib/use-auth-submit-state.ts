"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AuthSubmitPhase = "idle" | "submitting" | "redirecting" | "error" | "success";

export interface UseAuthSubmitStateOptions {
  slowThresholdMs?: number;
}

export function getUserInitials(nameOrEmail: string): string {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return "U";

  const localPart = cleaned.includes("@") ? cleaned.split("@")[0] || cleaned : cleaned;
  const parts = localPart
    .split(/[\s._-]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0]![0]!}${parts[1]![0]!}`.toUpperCase();
  }
  return localPart.slice(0, 2).toUpperCase();
}

export function useAuthSubmitState(options?: UseAuthSubmitStateOptions) {
  const slowThresholdMs = options?.slowThresholdMs ?? 4000;

  const [phase, setPhase] = useState<AuthSubmitPhase>("idle");
  const [isSlow, setIsSlow] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);

  const clearSlowTimer = useCallback(() => {
    if (slowTimerRef.current !== null) {
      clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearSlowTimer();
  }, [clearSlowTimer]);

  const beginSubmit = useCallback(
    (announcement: string) => {
      clearSlowTimer();
      setPhase("submitting");
      setIsSlow(false);
      setLiveAnnouncement(announcement);

      slowTimerRef.current = setTimeout(() => {
        setIsSlow(true);
      }, slowThresholdMs);
    },
    [clearSlowTimer, slowThresholdMs]
  );

  const beginRedirect = useCallback(
    (announcement: string) => {
      clearSlowTimer();
      setPhase("redirecting");
      setIsSlow(false);
      setLiveAnnouncement(announcement);
    },
    [clearSlowTimer]
  );

  const markSuccess = useCallback(
    (announcement: string) => {
      clearSlowTimer();
      setPhase("success");
      setIsSlow(false);
      setLiveAnnouncement(announcement);
    },
    [clearSlowTimer]
  );

  const focusError = useCallback(() => {
    if (typeof window === "undefined") return;
    window.requestAnimationFrame(() => {
      errorRef.current?.focus();
    });
  }, []);

  const markError = useCallback(
    (announcement?: string) => {
      clearSlowTimer();
      setPhase("error");
      setIsSlow(false);
      if (announcement) {
        setLiveAnnouncement(announcement);
      }
      focusError();
    },
    [clearSlowTimer, focusError]
  );

  const reset = useCallback(() => {
    clearSlowTimer();
    setPhase("idle");
    setIsSlow(false);
    setLiveAnnouncement("");
  }, [clearSlowTimer]);

  const isBusy = phase === "submitting" || phase === "redirecting";

  return {
    phase,
    isBusy,
    isSubmitting: phase === "submitting",
    isRedirecting: phase === "redirecting",
    isSlow,
    liveAnnouncement,
    errorRef,
    beginSubmit,
    beginRedirect,
    markSuccess,
    markError,
    focusError,
    reset
  };
}
