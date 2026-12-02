import "server-only";
import { createSupabaseServiceClient } from "@letgetgo/db";

/**
 * Creates a privileged Supabase client using the server-only service role key.
 * Never import this file into Client Components or expose service role errors to browsers.
 */
export function getSupabaseServiceClient() {
  return createSupabaseServiceClient();
}
