import { describe, it, expect, vi } from "vitest";

const { mockMaybeSingle } = vi.hoisted(() => {
  return {
    mockMaybeSingle: vi.fn()
  };
});

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    getAll: () => [],
    set: () => {}
  })
}));

vi.mock("@letgetgo/db", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@letgetgo/db")>();
  return {
    ...mod,
    createSupabaseServerClient: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              maybeSingle: mockMaybeSingle
            })
          })
        })
      })
    })
  };
});

import { checkOpsAdmin } from "../lib/auth";

describe("Admin Ops Role Protection", () => {
  it("authorizes user when user has ops_admin role", async () => {
    mockMaybeSingle.mockResolvedValueOnce({
      data: { role: "ops_admin" },
      error: null
    });

    const isAuthorized = await checkOpsAdmin("user-ops-admin-123");
    expect(isAuthorized).toBe(true);
  });

  it("denies access when user role is customer or driver", async () => {
    mockMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: null
    });

    const isAuthorized = await checkOpsAdmin("user-customer-456");
    expect(isAuthorized).toBe(false);
  });
});
