import { createClient, SupabaseClient } from "@supabase/supabase-js";

export interface SupabaseConfig {
  url?: string;
  publishableKey?: string;
}

export function getSupabaseConfig(): { url: string; publishableKey: string } {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? "https://placeholder.supabase.co";
  const publishableKey = process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ?? "placeholder_publishable_key";
  return { url, publishableKey };
}

export function createSupabaseClient(config?: SupabaseConfig): SupabaseClient {
  const fallback = getSupabaseConfig();
  const url = config?.url ?? fallback.url;
  const key = config?.publishableKey ?? fallback.publishableKey;

  return createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true
    }
  });
}
