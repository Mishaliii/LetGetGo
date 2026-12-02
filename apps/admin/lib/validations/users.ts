import { z } from "zod";

export const ASSIGNABLE_USER_ROLES = [
  "customer",
  "editor",
  "supplier",
  "driver",
  "admin"
] as const;

export const ALL_USER_ROLES = [
  "customer",
  "editor",
  "supplier",
  "driver",
  "admin",
  "ops_admin",
  "super_admin"
] as const;

export type AssignableUserRole = (typeof ASSIGNABLE_USER_ROLES)[number];

export const updateUserRoleSchema = z.object({
  targetUserId: z.string().uuid("Invalid user identifier"),
  nextRole: z.enum(ASSIGNABLE_USER_ROLES, {
    message: "Please choose a valid role"
  })
});

export const toggleUserDisabledSchema = z.object({
  targetUserId: z.string().uuid("Invalid user identifier"),
  disable: z.boolean(),
  reason: z
    .string()
    .trim()
    .max(240, "Reason must be 240 characters or fewer")
    .optional()
});

export const usersQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  page: z.coerce.number().int().min(1).max(500).optional().default(1)
});
