"use client";

import React from "react";

export interface AuthSubmitFeedbackProps {
  liveAnnouncement: string;
  isSlow: boolean;
}

export function AuthSubmitFeedback({
  liveAnnouncement,
  isSlow
}: AuthSubmitFeedbackProps) {
  return (
    <>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      {isSlow ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="auth-slow-notice"
          className="text-xs text-muted text-center mt-2.5 leading-relaxed"
        >
          Still working. This can take a few seconds on a slow connection.
        </p>
      ) : null}
    </>
  );
}
