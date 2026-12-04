import type { IntentResponse } from "./intent-router";

export interface IntentResolveResult {
  kind: "redirect" | "disambiguation" | "error";
  targetUrl?: string;
  disambiguation?: IntentResponse;
  errorMessage?: string;
}

/**
 * Shared client helper for /api/intent resolution used by LandingHeroSearch
 * and LandingFooter CTA search so both share identical routing & fallback rules.
 */
export async function resolveIntentQuery(
  rawQuery: string
): Promise<IntentResolveResult> {
  const q = rawQuery.trim();
  if (!q) {
    return {
      kind: "error",
      errorMessage: "Please enter where you would like to travel."
    };
  }

  try {
    const res = await fetch("/api/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q })
    });

    if (!res.ok) {
      return {
        kind: "error",
        errorMessage: "Search service temporarily unavailable."
      };
    }

    const data: IntentResponse = await res.json();
    if (data.confidence >= 0.7 && data.intent !== "unknown" && data.target_url) {
      return {
        kind: "redirect",
        targetUrl: data.target_url
      };
    }

    return {
      kind: "disambiguation",
      disambiguation: data
    };
  } catch {
    return {
      kind: "error",
      errorMessage: "Search temporarily busy. Please try again."
    };
  }
}
