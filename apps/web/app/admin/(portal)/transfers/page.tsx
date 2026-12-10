import React from "react";
import { getAdminServerClient, requireOpsAdmin } from "../../../../lib/auth";
import type { Database } from "@letgetgo/db";
import { TransfersClient } from "./transfers-client";

type TransferPriceRow = Database["public"]["Tables"]["transfer_prices"]["Row"];

export default async function TransfersAdminPage() {
  await requireOpsAdmin();
  const supabase = await getAdminServerClient();

  const [routesRes, vehiclesRes, pricesRes] = await Promise.all([
    supabase
      .from("transfer_routes")
      .select("id, slug, origin_name, destination_name, distance_km, typical_duration_minutes, published, status")
      .order("origin_name", { ascending: true }),
    supabase
      .from("transfer_vehicle_types")
      .select("id, code, name, passenger_capacity, luggage_capacity, is_active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("transfer_prices")
      .select("id, route_id, vehicle_type_id, base_fare_paise, toll_included, night_surcharge_paise, valid_from, valid_until, is_active, included_items, excluded_items, cancellation_terms")
      .order("created_at", { ascending: false })
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-mist pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-1 block">
            Page 18 &bull; Transfers, Fleet & Pricing
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-ink font-normal">
            Routes & Versioned Fares
          </h1>
          <p className="font-body text-sm text-ink/70 mt-1 max-w-[60ch]">
            Manage fixed-price verified transfer routes, fleet tiers, and versioned pricing in integer paise. Inspect live customer-facing breakdown previews before publishing.
          </p>
        </div>
      </div>

      <TransfersClient
        routes={routesRes.data || []}
        vehicleTypes={vehiclesRes.data || []}
        prices={(pricesRes.data as TransferPriceRow[]) || []}
      />
    </div>
  );
}
