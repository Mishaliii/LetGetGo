import { describe, it, expect } from "vitest";
import {
  createSupabaseBrowserClient,
  createSupabaseServerClient,
  getSupabaseConfig,
  isSupabaseConfigured,
  getSupabaseConfigFailures,
  assertSupabaseConfigured
} from "../src/index";

describe("Supabase SSR Factory", () => {
  it("provides fallback configuration when env is unset", () => {
    const config = getSupabaseConfig();
    expect(config.url).toBeDefined();
    expect(config.publishableKey).toBeDefined();
  });

  it("instantiates a browser client successfully", () => {
    const client = createSupabaseBrowserClient({
      url: "https://example.supabase.co",
      publishableKey: "test_publishable_key"
    });
    expect(client).toBeDefined();
    expect(typeof client.from).toBe("function");
  });

  it("instantiates a server client with cookie adapter", () => {
    const store = new Map<string, string>();
    const client = createSupabaseServerClient(
      {
        getAll: () =>
          Array.from(store.entries()).map(([name, value]) => ({ name, value })),
        setAll: (cookies) => {
          cookies.forEach((c) => store.set(c.name, c.value));
        }
      },
      {
        url: "https://example.supabase.co",
        publishableKey: "test_publishable_key"
      }
    );
    expect(client).toBeDefined();
    expect(typeof client.from).toBe("function");
  });

  it("diagnoses missing or invalid Supabase env without exposing secrets", () => {
    const origUrl = process.env["NEXT_PUBLIC_SUPABASE_URL"];
    const origKey = process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];
    const origPub = process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

    try {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = "https://your-project.placeholder.supabase.co";
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = "sb_anon_placeholder_key";
      delete process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

      expect(isSupabaseConfigured()).toBe(false);
      const failures = getSupabaseConfigFailures();
      expect(failures.length).toBeGreaterThanOrEqual(2);
      expect(failures.some((f) => f.includes("NEXT_PUBLIC_SUPABASE_URL"))).toBe(true);
      expect(failures.some((f) => f.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY"))).toBe(true);

      // Verify assertSupabaseConfigured throws clear message naming variables
      delete process.env["ALLOW_DEMO_IN_PRODUCTION"];
      delete process.env["FLIGHT_PROVIDER"];
      delete process.env["HOTEL_PROVIDER"];
      delete process.env["VITEST"];
      process.env["NODE_ENV"] = "production";

      expect(() => assertSupabaseConfigured()).toThrow(
        /\[Supabase Config Error\] Invalid or missing Supabase environment variables:.*NEXT_PUBLIC_SUPABASE_URL.*NEXT_PUBLIC_SUPABASE_ANON_KEY/
      );
    } finally {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = origUrl;
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = origKey;
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] = origPub;
      process.env["VITEST"] = "true";
    }
  });
});
