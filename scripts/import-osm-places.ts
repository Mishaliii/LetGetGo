/**
 * scripts/import-osm-places.ts
 * Fetches OpenStreetMap place candidates (via Overpass API) for the 8 Kerala destination targets
 * and inserts them into `public.places` strictly as unpublished DRAFT rows (`status: 'draft'`)
 * with `source_note = 'OpenStreetMap contributors, ODbL'`.
 *
 * Usage:
 *   npx tsx scripts/import-osm-places.ts [--dry-run] [--destination munnar]
 *
 * Rules (Slice D8 / AGENTS.md §0c):
 * - NEVER publishes any imported row (`status` is always `'draft'`).
 * - NEVER imports third-party ratings, photos, or opening hours.
 * - Staff review, verify, and publish rows manually inside apps/admin.
 */

import { createSupabaseServiceClient } from "../packages/db/src/server";
import {
  OSM_TARGET_DESTINATIONS,
  buildOverpassPlacesQuery,
  mapOsmElementsToDraftPlaces,
  type DraftOsmPlaceRecord,
  type OverpassElement
} from "../apps/web/lib/osm-import";

const OVERPASS_URL =
  process.env.OVERPASS_API_URL || "https://overpass-api.de/api/interpreter";

function parseCliArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const destIdx = argv.indexOf("--destination");
  const onlyKey = destIdx >= 0 ? argv[destIdx + 1]?.toLowerCase() : undefined;
  return { dryRun, onlyKey };
}

async function fetchOverpassElements(query: string): Promise<OverpassElement[]> {
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "LetGetGoKeralaCatalogueImporter/1.0"
    },
    body: new URLSearchParams({ data: query }).toString()
  });

  if (!res.ok) {
    throw new Error(`Overpass request failed: HTTP ${res.status}`);
  }

  const json = (await res.json()) as { elements?: OverpassElement[] };
  return Array.isArray(json.elements) ? json.elements : [];
}

async function main() {
  const { dryRun, onlyKey } = parseCliArgs(process.argv.slice(2));
  const targets = onlyKey
    ? OSM_TARGET_DESTINATIONS.filter((t) => t.key === onlyKey)
    : OSM_TARGET_DESTINATIONS;

  if (targets.length === 0) {
    throw new Error(`Unknown --destination key: ${onlyKey}`);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!dryRun && (!supabaseUrl || !serviceKey)) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required unless --dry-run is set."
    );
  }

  const supabase =
    !dryRun && supabaseUrl && serviceKey
      ? createSupabaseServiceClient({ url: supabaseUrl, serviceRoleKey: serviceKey })
      : null;

  const destinationIdBySlug = new Map<string, string>();
  if (supabase) {
    const { data: destinations, error } = await supabase
      .from("destinations")
      .select("id, slug");
    if (error) {
      throw new Error(`Failed to fetch destinations: ${error.message}`);
    }
    for (const d of destinations || []) {
      destinationIdBySlug.set(d.slug.toLowerCase(), d.id);
    }
  }

  let totalDraftsPrepared = 0;
  let totalDraftsInserted = 0;

  for (const target of targets) {
    const destId = supabase
      ? destinationIdBySlug.get(target.dbSlug) ||
        (target.dbFallbackSlug ? destinationIdBySlug.get(target.dbFallbackSlug) : undefined)
      : `dry-run-${target.dbSlug}`;

    if (!destId) {
      console.warn(
        `[osm-import] Skipping '${target.label}': destination slug '${target.dbSlug}' not found in destinations table.`
      );
      continue;
    }

    const query = buildOverpassPlacesQuery(target);
    const elements = await fetchOverpassElements(query);
    const drafts: DraftOsmPlaceRecord[] = mapOsmElementsToDraftPlaces(
      elements,
      destId,
      target.label
    );
    totalDraftsPrepared += drafts.length;

    if (dryRun || !supabase || drafts.length === 0) {
      console.log(
        `[osm-import] ${target.label}: fetched ${elements.length} OSM elements -> ${drafts.length} draft records (dryRun=${dryRun}).`
      );
      continue;
    }

    // Insert new OSM draft rows cleanly without overwriting already curated/published places
    const slugs = drafts.map((d) => d.slug);
    const { data: existingRows } = await supabase
      .from("places")
      .select("slug")
      .in("slug", slugs);
    const existingSet = new Set((existingRows || []).map((r) => r.slug));
    const newDrafts = drafts.filter((d) => !existingSet.has(d.slug));

    if (newDrafts.length > 0) {
      const { error: insertError } = await supabase.from("places").insert(newDrafts);
      if (insertError) {
        throw new Error(
          `[osm-import] Failed inserting drafts for '${target.label}': ${insertError.message}`
        );
      }
      totalDraftsInserted += newDrafts.length;
    }

    console.log(
      `[osm-import] ${target.label}: prepared ${drafts.length}, inserted ${newDrafts.length} new draft places (skipped ${drafts.length - newDrafts.length} existing).`
    );
  }

  console.log(
    `[osm-import] Finished. Prepared=${totalDraftsPrepared}, Inserted=${totalDraftsInserted}, Status='draft' (staff must review & publish in admin).`
  );
}

const isDirectExecution =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes("import-osm-places");

if (isDirectExecution) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
