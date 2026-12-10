import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig, type SupabaseConfig } from "./client";
import type { Database } from "./types/database";

export type { SupabaseClient };

export interface ServiceClientConfig {
  url?: string;
  serviceRoleKey?: string;
}

export function createSupabaseServiceClient(config?: ServiceClientConfig) {
  const url = config?.url ?? process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const serviceRoleKey = config?.serviceRoleKey ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for service client."
    );
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

export interface CookieAdapter {
  getAll: () => Array<{ name: string; value: string }>;
  setAll?: (
    cookies: Array<{ name: string; value: string; options?: CookieOptions }>
  ) => void;
}

export function createSupabaseServerClient(
  cookieAdapter: CookieAdapter,
  config?: SupabaseConfig
) {
  const fallback = getSupabaseConfig();
  const url = config?.url ?? fallback.url;
  const key = config?.publishableKey ?? fallback.publishableKey;

  return createServerClient<Database>(url, key, {
    ...(config?.cookieOptions ? { cookieOptions: config.cookieOptions } : {}),
    cookies: {
      getAll() {
        return cookieAdapter.getAll();
      },
      setAll(cookiesToSet) {
        if (cookieAdapter.setAll) {
          cookieAdapter.setAll(cookiesToSet);
        }
      }
    }
  });
}
