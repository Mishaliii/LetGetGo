import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getSupabaseConfig, type SupabaseConfig } from "./client";
import type { Database } from "./types/database";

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
