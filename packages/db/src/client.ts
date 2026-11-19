import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types/database";

export interface SupabaseConfig {
  url?: string;
  publishableKey?: string;
}

export function getSupabaseConfig(): { url: string; publishableKey: string } {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? "https://placeholder.supabase.co";
  const publishableKey =
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ??
    "placeholder_publishable_key";

  return { url, publishableKey };
}

export function createSupabaseBrowserClient(config?: SupabaseConfig) {
  const fallback = getSupabaseConfig();
  const url = config?.url ?? fallback.url;
  const key = config?.publishableKey ?? fallback.publishableKey;

  return createBrowserClient<Database>(url, key);
}

// Retain backward-compatible alias
export const createSupabaseClient = createSupabaseBrowserClient;
