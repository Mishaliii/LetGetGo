import { createBrowserClient, type CookieOptionsWithName } from "@supabase/ssr";
import type { Database } from "./types/database";

export interface SupabaseConfig {
  url?: string;
  publishableKey?: string;
  cookieOptions?: CookieOptionsWithName;
}

/**
 * Diagnoses why Supabase configuration may be invalid or incomplete.
 * Returns an array of specific diagnostic failure reasons without printing secret values.
 */
export function getSupabaseConfigFailures(): string[] {
  const failures: string[] = [];
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key =
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

  if (!url || url.trim() === "") {
    failures.push("NEXT_PUBLIC_SUPABASE_URL is missing or empty");
  } else if (url.includes("placeholder")) {
    failures.push("NEXT_PUBLIC_SUPABASE_URL contains placeholder text ('placeholder')");
  } else if (!url.startsWith("https://") && !url.startsWith("http://")) {
    failures.push("NEXT_PUBLIC_SUPABASE_URL must begin with https:// or http://");
  }

  if (!key || key.trim() === "") {
    failures.push("Neither NEXT_PUBLIC_SUPABASE_ANON_KEY nor NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is set or present");
  } else if (key.includes("placeholder")) {
    failures.push("NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY contains placeholder text ('placeholder')");
  }

  return failures;
}

/**
 * Checks whether valid, non-placeholder Supabase configuration is present.
 */
export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigFailures().length === 0;
}

/**
 * Throws a loud, descriptive error in non-demo mode if required Supabase credentials are missing or invalid.
 * Explicitly names which variable failed and why, without printing secret values.
 */
export function assertSupabaseConfigured(): void {
  const isDemo =
    process.env["ALLOW_DEMO_IN_PRODUCTION"] === "true" ||
    process.env["FLIGHT_PROVIDER"] === "demo" ||
    process.env["HOTEL_PROVIDER"] === "demo" ||
    process.env["NODE_ENV"] === "test" ||
    process.env["VITEST"] === "true";

  if (!isSupabaseConfigured() && !isDemo) {
    const reasons = getSupabaseConfigFailures().join("; ");
    throw new Error(
      `[Supabase Config Error] Invalid or missing Supabase environment variables: ${reasons}. Real database operations cannot proceed outside demo mode.`
    );
  }
}

export function getSupabaseConfig(): { url: string; publishableKey: string; isConfigured: boolean } {
  const configured = isSupabaseConfigured();
  if (!configured) {
    assertSupabaseConfigured();
  }

  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? "https://placeholder.supabase.co";
  const publishableKey =
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ??
    "placeholder_publishable_key";

  return { url, publishableKey, isConfigured: configured };
}

export function createSupabaseBrowserClient(config?: SupabaseConfig) {
  const fallback = getSupabaseConfig();
  const url = config?.url ?? fallback.url;
  const key = config?.publishableKey ?? fallback.publishableKey;

  return createBrowserClient<Database>(url, key, {
    ...(config?.cookieOptions ? { cookieOptions: config.cookieOptions } : {})
  });
}

// Retain backward-compatible alias
export const createSupabaseClient = createSupabaseBrowserClient;
