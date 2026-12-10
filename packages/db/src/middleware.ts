import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getSupabaseConfig, type SupabaseConfig } from "./client";
import type { Database } from "./types/database";

export interface MiddlewareRequestAdapter {
  cookies: {
    getAll: () => Array<{ name: string; value: string }>;
    set: (name: string, value: string) => void;
  };
}

export interface MiddlewareResponseAdapter {
  cookies: {
    set: (name: string, value: string, options?: CookieOptions) => void;
  };
}

export function createSupabaseMiddlewareClient(
  request: MiddlewareRequestAdapter,
  response: MiddlewareResponseAdapter,
  config?: SupabaseConfig
) {
  const fallback = getSupabaseConfig();
  const url = config?.url ?? fallback.url;
  const key = config?.publishableKey ?? fallback.publishableKey;

  return createServerClient<Database>(url, key, {
    ...(config?.cookieOptions ? { cookieOptions: config.cookieOptions } : {}),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      }
    }
  });
}
