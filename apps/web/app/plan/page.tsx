import React from "react";
import { PlanClient } from "./plan-client";
import { getWebSupabaseClient, resolveDestinationSlugAlias } from "../../lib/catalogue";
import type { PlanPlaceInput } from "../../lib/itinerary-planner";

export const revalidate = 60;

interface PlanPageProps {
  searchParams: Promise<{
    destination?: string;
    start?: string;
    budget?: string;
  }>;
}

export const metadata = {
  title: "Trip with AI Planner | LetGetGo Kerala",
  description:
    "AI-planned Kerala itineraries grounded in verified pilot destinations, transparent transfer pricing, and curated local stays."
};

export default async function PlanPage({ searchParams }: PlanPageProps) {
  const params = searchParams ? await searchParams : {};
  let publishedPlacesByDest: Record<string, PlanPlaceInput[]> | undefined;

  try {
    const supabase = await getWebSupabaseClient();
    const [{ data: dests }, { data: places }] = await Promise.all([
      supabase.from("destinations").select("id, slug").eq("status", "published"),
      supabase
        .from("places")
        .select("id, destination_id, slug, name, description, place_type")
        .eq("status", "published")
        .order("name", { ascending: true })
    ]);

    if (Array.isArray(dests) && dests.length > 0) {
      publishedPlacesByDest = {};
      const destSlugById = new Map<string, string>();
      for (const d of dests) {
        const canonical = resolveDestinationSlugAlias(d.slug);
        destSlugById.set(d.id, canonical);
        if (!publishedPlacesByDest[canonical]) {
          publishedPlacesByDest[canonical] = [];
        }
      }

      for (const p of places || []) {
        const destSlug = destSlugById.get(p.destination_id);
        if (!destSlug) continue;
        const cleanDesc = (p.description || "")
          .replace(/\s*TODO\(content\):[^.]*\.?/gi, "")
          .trim();
        publishedPlacesByDest[destSlug] = publishedPlacesByDest[destSlug] || [];
        publishedPlacesByDest[destSlug]!.push({
          slug: p.slug,
          name: p.name,
          type: p.place_type === "food_spot" ? "food" : "attraction",
          cost: 0,
          cost_label: "Sample",
          desc: cleanDesc || `${p.name} in Kerala.`
        });
      }
    }
  } catch {
    // Graceful fallback when Supabase is unreachable during static build
  }

  return (
    <PlanClient
      initialDestination={params.destination}
      initialStart={params.start}
      initialBudget={params.budget}
      publishedPlacesByDest={publishedPlacesByDest}
    />
  );
}
