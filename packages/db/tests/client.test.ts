import { describe, it, expect } from "vitest";
import { createSupabaseClient, getSupabaseConfig } from "../src/index";

describe("Supabase Client Factory", () => {
  it("provides fallback configuration when env is unset", () => {
    const config = getSupabaseConfig();
    expect(config.url).toBeDefined();
    expect(config.publishableKey).toBeDefined();
  });

  it("instantiates a SupabaseClient successfully", () => {
    const client = createSupabaseClient({
      url: "https://example.supabase.co",
      publishableKey: "test_publishable_key"
    });
    expect(client).toBeDefined();
    expect(typeof client.from).toBe("function");
  });
});
