import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockRedirect, mockGetUser, mockRpc, mockServiceFrom } = vi.hoisted(() => ({
  mockRedirect: vi.fn((path: string): never => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  mockGetUser: vi.fn(),
  mockRpc: vi.fn(),
  mockServiceFrom: vi.fn()
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    getAll: () => [],
    set: vi.fn()
  }))
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect
}));

vi.mock("@letgetgo/db", () => ({
  createSupabaseServerClient: vi.fn(() => ({
    auth: {
      getUser: mockGetUser
    },
    rpc: mockRpc
  })),
  createSupabaseServiceClient: vi.fn(() => ({
    from: mockServiceFrom
  }))
}));

import {
  getAdminPortalUser,
  requireAdminPortalUser,
  requireFullAdmin,
  getSupplierPortalUser,
  requireSupplierPortalUser
} from "../lib/auth";

function mockSupplierLookup(options: {
  role: string | null;
  isDisabled?: boolean;
  appStatus?: "pending" | "approved" | "rejected" | null;
}) {
  mockServiceFrom.mockImplementation((table: string) => {
    if (table === "profiles") {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: { is_disabled: options.isDisabled ?? false },
              error: null
            })
          })
        })
      };
    }
    if (table === "user_roles") {
      return {
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: options.role === "supplier" ? { role: "supplier" } : null,
                error: null
              })
            })
          })
        })
      };
    }
    if (table === "supplier_applications") {
      return {
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => ({
                maybeSingle: async () => ({
                  data: options.appStatus ? { status: options.appStatus } : null,
                  error: null
                })
              })
            })
          })
        })
      };
    }
    throw new Error(`Unexpected table lookup: ${table}`);
  });
}

describe("Admin & Supplier Portal Auth & Role Guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null for unauthenticated session and redirects to /login", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

    expect(await getAdminPortalUser()).toBeNull();
    await expect(requireAdminPortalUser()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(await getSupplierPortalUser()).toBeNull();
    await expect(requireSupplierPortalUser()).rejects.toThrow("NEXT_REDIRECT:/supplier/login");
  });

  it("grants portal entry to active admin and editor roles via get_my_admin_role", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-1", email: "editor@letgetgo.com" } },
      error: null
    });
    mockRpc.mockResolvedValue({ data: "editor", error: null });

    const session = await requireAdminPortalUser();
    expect(session).toEqual({
      userId: "u-1",
      email: "editor@letgetgo.com",
      role: "editor"
    });
  });

  it("blocks editors from full-admin routes with redirect to /unauthorized", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-1", email: "editor@letgetgo.com" } },
      error: null
    });
    mockRpc.mockResolvedValue({ data: "editor", error: null });

    await expect(requireFullAdmin()).rejects.toThrow("NEXT_REDIRECT:/admin/login?error=wrong_role");
  });

  it("allows full admins through requireFullAdmin", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-2", email: "admin@letgetgo.com" } },
      error: null
    });
    mockRpc.mockResolvedValue({ data: "admin", error: null });

    const session = await requireFullAdmin();
    expect(session.role).toBe("admin");
  });

  it("rejects normal or disabled users to /unauthorized when get_my_admin_role returns null", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-3", email: "customer@letgetgo.com" } },
      error: null
    });
    mockRpc.mockResolvedValue({ data: null, error: null });

    expect(await getAdminPortalUser()).toBeNull();
    await expect(requireAdminPortalUser()).rejects.toThrow("NEXT_REDIRECT:/admin/login?error=wrong_role");
  });

  it("blocks suppliers from /admin and grants active suppliers access to /supplier", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-sup", email: "supplier@letgetgo.com" } },
      error: null
    });
    mockRpc.mockResolvedValue({ data: null, error: null });
    mockSupplierLookup({ role: "supplier", isDisabled: false });

    await expect(requireAdminPortalUser()).rejects.toThrow("NEXT_REDIRECT:/admin/login?error=wrong_role");
    const supSession = await requireSupplierPortalUser();
    expect(supSession).toEqual({
      userId: "u-sup",
      email: "supplier@letgetgo.com",
      role: "supplier"
    });
  });

  it("blocks disabled suppliers and non-supplier accounts from /supplier", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u-disabled-sup", email: "disabled-sup@letgetgo.com" } },
      error: null
    });
    mockSupplierLookup({ role: "supplier", isDisabled: true });

    expect(await getSupplierPortalUser()).toBeNull();
    await expect(requireSupplierPortalUser()).rejects.toThrow("NEXT_REDIRECT:/supplier/login?error=wrong_role");

    mockSupplierLookup({ role: "customer", isDisabled: false });
    await expect(requireSupplierPortalUser()).rejects.toThrow("NEXT_REDIRECT:/supplier/login?error=wrong_role");

    mockSupplierLookup({ role: "customer", isDisabled: false, appStatus: "pending" });
    await expect(requireSupplierPortalUser()).rejects.toThrow("NEXT_REDIRECT:/supplier/login?error=pending");
  });
});
