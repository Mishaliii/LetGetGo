export {
  createSupabaseBrowserClient,
  createSupabaseClient,
  getSupabaseConfig,
  isSupabaseConfigured,
  getSupabaseConfigFailures,
  assertSupabaseConfigured
} from "./client";
export type { SupabaseConfig } from "./client";

export { createSupabaseServerClient } from "./server";
export type { CookieAdapter } from "./server";

export { createSupabaseMiddlewareClient } from "./middleware";
export type {
  MiddlewareRequestAdapter,
  MiddlewareResponseAdapter
} from "./middleware";

export * from "./flights";
export * from "./stays";
export * from "./places";
export * from "./transfers";
export * from "./trips";
export * from "./seed/demo/packages";

export type * from "./types/database";
