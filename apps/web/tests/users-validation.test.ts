import { describe, it, expect } from "vitest";
import {
  toggleUserDisabledSchema,
  updateUserRoleSchema,
  usersQuerySchema
} from "../lib/validations/users";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

describe("Admin Users Validation Schemas", () => {
  it("validates supported role updates and rejects invalid roles or UUIDs", () => {
    expect(
      updateUserRoleSchema.safeParse({ targetUserId: VALID_UUID, nextRole: "editor" }).success
    ).toBe(true);
    expect(
      updateUserRoleSchema.safeParse({ targetUserId: VALID_UUID, nextRole: "supplier" }).success
    ).toBe(true);
    expect(
      updateUserRoleSchema.safeParse({ targetUserId: "not-a-uuid", nextRole: "editor" }).success
    ).toBe(false);
    expect(
      updateUserRoleSchema.safeParse({ targetUserId: VALID_UUID, nextRole: "super_hacker" }).success
    ).toBe(false);
  });

  it("validates disable/enable payload and enforces reason length limit", () => {
    expect(
      toggleUserDisabledSchema.safeParse({
        targetUserId: VALID_UUID,
        disable: true,
        reason: "Account under review"
      }).success
    ).toBe(true);

    expect(
      toggleUserDisabledSchema.safeParse({
        targetUserId: VALID_UUID,
        disable: false
      }).success
    ).toBe(true);

    expect(
      toggleUserDisabledSchema.safeParse({
        targetUserId: VALID_UUID,
        disable: true,
        reason: "x".repeat(241)
      }).success
    ).toBe(false);
  });

  it("parses search query and pagination defaults safely", () => {
    const empty = usersQuerySchema.parse({});
    expect(empty).toEqual({ q: "", page: 1 });

    const valid = usersQuerySchema.parse({ q: "  kochi  ", page: "3" });
    expect(valid).toEqual({ q: "kochi", page: 3 });

    expect(usersQuerySchema.safeParse({ q: "", page: 0 }).success).toBe(false);
  });
});
