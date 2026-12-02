import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockRedirect, mockGetUser, mockRpc } = vi.hoisted(() => ({
  mockRedirect: vi.fn((path: string): never => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  mockGetUser: vi.fn(),
  mockRpc: vi.fn()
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
  }))
}));

import {
  getAdminPortalUser,
  requireAdminPortalUser,
  requireFullAdmin
} from "../lib/auth";

describe("Admin Portal Auth & Role Guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null for unauthenticated session and redirects to /login", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

    expect(await getAdminPortalUser()).toBeNull();
    await expect(requireAdminPortalUser()).rejects.toThrow("NEXT_REDIRECT:/login");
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

    await expect(requireFullAdmin()).rejects.toThrow("NEXT_REDIRECT:/unauthorized");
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
    await expect(requireAdminPortalUser()).rejects.toThrow("NEXT_REDIRECT:/unauthorized");
  });
});
