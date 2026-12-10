import React from "react";
import { getAdminServerClient, requireOpsAdmin } from "../../../../lib/auth";
import { CatalogueClient } from "./catalogue-client";

export default async function CataloguePage() {
  await requireOpsAdmin();
  const supabase = await getAdminServerClient();

  const [destinationsRes, placesRes, mediaRes] = await Promise.all([
    supabase
      .from("destinations")
      .select("id, slug, name, district, status, published_at, created_at")
      .order("name", { ascending: true }),
    supabase
      .from("places")
      .select("id, destination_id, slug, name, category, lat, lng, status, source_reference, fact_checked_at, created_at")
      .order("name", { ascending: true }),
    supabase
      .from("place_media")
      .select("id, place_id, storage_path, caption, is_primary, photographer_credit, licence_reference, created_at")
      .order("created_at", { ascending: false })
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-mist pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-1 block">
            Page 17 &bull; Editorial Directory
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-ink font-normal">
            Catalogue Management
          </h1>
          <p className="font-body text-sm text-ink/70 mt-1 max-w-[60ch]">
            Curate and fact-check verified Kerala destinations, places of interest, and media attachments with mandatory source references and photographer licensing credits.
          </p>
        </div>
      </div>

      <CatalogueClient
        destinations={destinationsRes.data || []}
        places={placesRes.data || []}
        media={(mediaRes.data || []).filter(
          (m): m is typeof m & { place_id: string } => m.place_id !== null
        )}
      />
    </div>
  );
}
