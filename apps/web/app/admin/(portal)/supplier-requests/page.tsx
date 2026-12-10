import React from "react";
import { createSupabaseServiceClient } from "@letgetgo/db";
import { requireFullAdmin } from "../../../../lib/auth";
import {
  SupplierRequestsClient,
  type SupplierApplicationView
} from "./supplier-requests-client";

export const dynamic = "force-dynamic";

export default async function AdminSupplierRequestsPage() {
  await requireFullAdmin();

  const service = createSupabaseServiceClient();
  const { data: apps } = await service
    .from("supplier_applications")
    .select("id, user_id, business_name, phone, type, location, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  const { data: authUsersData } = await service.auth.admin.listUsers({
    page: 1,
    perPage: 500
  });

  const emailByUserId = new Map<string, string>();
  for (const authUser of authUsersData?.users ?? []) {
    if (authUser.id && authUser.email) {
      emailByUserId.set(authUser.id, authUser.email);
    }
  }

  const initialRows: SupplierApplicationView[] = (apps ?? []).map((row) => ({
    id: row.id,
    user_id: row.user_id,
    email: emailByUserId.get(row.user_id) ?? "",
    business_name: row.business_name,
    phone: row.phone,
    type: row.type,
    location: row.location,
    status: row.status,
    created_at: row.created_at
  }));

  return <SupplierRequestsClient initialRows={initialRows} />;
}
