import type { MetadataRoute } from "next";
import { getPublishedDestinationsWithSource, getWebSupabaseClient } from "../lib/catalogue";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://letgetgo.com").replace(/\/+$/, "");

  const staticRoutes = [
    "/",
    "/destinations",
    "/flights",
    "/stays",
    "/transfers",
    "/packages",
    "/plan"
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1.0 : 0.8
  }));

  try {
    const { data: destinations } = await getPublishedDestinationsWithSource();
    const cleanDestinations = destinations.filter(
      (d) =>
        !d.name.toLowerCase().includes("test") &&
        !d.slug.toLowerCase().startsWith("c6-dest-") &&
        !d.slug.toLowerCase().startsWith("rls-") &&
        !d.slug.toLowerCase().startsWith("ops-dest-") &&
        !d.slug.toLowerCase().startsWith("places-test-dest-")
    );

    const destById = new Map(cleanDestinations.map((d) => [d.id, d.slug]));

    for (const dest of cleanDestinations) {
      entries.push({
        url: `${baseUrl}/destinations/${dest.slug}`,
        lastModified: dest.updated_at ? new Date(dest.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.75
      });
    }

    const supabase = await getWebSupabaseClient();
    const { data: places } = await supabase
      .from("places")
      .select("slug, destination_id, updated_at")
      .eq("status", "published");

    for (const place of places || []) {
      const destSlug = destById.get(place.destination_id);
      if (!destSlug) continue;
      entries.push({
        url: `${baseUrl}/destinations/${destSlug}/places/${place.slug}`,
        lastModified: place.updated_at ? new Date(place.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.65
      });
    }
  } catch {
    // Graceful fallback with static + pilot entries if DB unreachable during build
  }

  return entries;
}

