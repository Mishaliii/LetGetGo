import { describe, it, expect } from "vitest";
import {
  createSupabaseBrowserClient,
  createSupabaseServerClient,
  getSupabaseConfig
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
});
