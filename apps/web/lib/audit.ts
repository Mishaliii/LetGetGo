import "server-only";
import type { AdminAuditAction, Json } from "@letgetgo/db";
import { getSupabaseServiceClient } from "./supabase-admin";

export interface AuditLogInput {
  actorUserId: string;
  action: AdminAuditAction;
  entityType: "destination" | "place" | "place_media" | "review" | "user";
  entityId: string;
  targetUserId?: string | null;
  details?: Record<string, Json>;
}

/**
 * Persists an immutable audit entry in `public.admin_audit_logs` on content or user actions.
 */
export async function recordAdminAuditLog(input: AuditLogInput): Promise<void> {
  const service = getSupabaseServiceClient();
  const { error } = await service.from("admin_audit_logs").insert({
    actor_user_id: input.actorUserId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId,
    target_user_id: input.targetUserId ?? null,
    details: (input.details ?? {}) as Json
  });

  if (error) {
    throw new Error(`Failed to write audit log: ${error.message}`);
  }
}
