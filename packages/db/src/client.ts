import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types/database";

export interface SupabaseConfig {
  url?: string;
  publishableKey?: string;
}

/**
 * Checks whether valid, non-placeholder Supabase configuration is present.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key =
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

  return Boolean(
    url &&
    !url.includes("placeholder") &&
    key &&
    !key.includes("placeholder")
  );
}

/**
 * Throws a loud, descriptive error in non-demo mode if required Supabase credentials are missing.
 */
export function assertSupabaseConfigured(): void {
  const isDemo =
    process.env["ALLOW_DEMO_IN_PRODUCTION"] === "true" ||
    process.env["FLIGHT_PROVIDER"] === "demo" ||
    process.env["HOTEL_PROVIDER"] === "demo" ||
    process.env["NODE_ENV"] === "test" ||
    process.env["VITEST"] === "true";

  if (!isSupabaseConfigured() && !isDemo) {
    throw new Error(
      "[Supabase Config Error] Missing required Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Real database operations cannot proceed outside demo mode."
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

  return createBrowserClient<Database>(url, key);
}

// Retain backward-compatible alias
export const createSupabaseClient = createSupabaseBrowserClient;
