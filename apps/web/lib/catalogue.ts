import { cookies } from "next/headers";
import {
  createSupabaseServerClient,
  createSupabaseBrowserClient,
  assertSupabaseConfigured,
  isSupabaseConfigured,
  getMinReviewsForBest,
  getHotelProvider
} from "@letgetgo/db";
import type {
  Database,
  HotelProperty,
  PlaceWithDetails,
  PlaceRatingRow,
  ReviewRow
} from "@letgetgo/db";
import {
  FALLBACK_HERO_DESTINATIONS,
  FALLBACK_PILOT_DESTINATIONS,
  FALLBACK_PILOT_PLACES,
  SAMPLE_PACKAGE_CARDS
} from "./demo-adapter";
import { DEMO_TRANSFER_ROUTES, DEMO_TRANSFER_PRICES } from "@letgetgo/db";
import type { NearbyDestinationItem } from "./nearby";
import { getApprovedPhoto } from "./photo-manifest";

export type DestinationRow = Database["public"]["Tables"]["destinations"]["Row"];
export type PlaceRow = Database["public"]["Tables"]["places"]["Row"];
export type PlaceMediaRow = Database["public"]["Tables"]["place_media"]["Row"];
export type TransferRouteRow = Database["public"]["Tables"]["transfer_routes"]["Row"];
export type TransferPriceRow = Database["public"]["Tables"]["transfer_prices"]["Row"];
export type { PlaceWithDetails, PlaceRatingRow, ReviewRow };
export { getMinReviewsForBest };

export interface HeroDestinationItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  district: string;
  heroImageUrl: string | null;
  headline: string;
  routeTitle: string | null;
  fromPriceInr: number | null; // read from transfer_prices in integer paise, or null
  fromPricePaise: number | null;
}

export interface DestinationPackageCard {
  id: string;
  title: string;
  description: string;
  duration: string;
  priceText: string;
  isDemo: boolean;
  heroImageUrl: string | null;
  targetUrl: string;
}

export interface DestinationPublishedReview extends ReviewRow {
  place_name: string;
  place_slug: string;
}

export interface DestinationRouteSummary {
  route: TransferRouteRow;
  lowestPriceInr: number | null;
  priceIsDemo?: boolean;
  vehicleType?: string | null;
}

export interface DestinationWithPlaces extends DestinationRow {
  places: Array<PlaceWithDetails & { primaryMedia?: PlaceMediaRow | null }>;
  media: PlaceMediaRow[];
  routes: DestinationRouteSummary[];
  publishedReviews?: DestinationPublishedReview[];
  stays?: HotelProperty[];
  staysIsDemo?: boolean;
  packages?: DestinationPackageCard[];
}

function isSyntheticTestRouteSlug(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return /^(?:c6-route-|c9-route-|ops-route-|rls-route-)/i.test(slug.trim());
}

function normalizeRouteEndpoint(value: string): string {
  const lower = value.toLowerCase();
  if (lower.includes("cok") || lower.includes("cochin")) return "cok";
  if (lower.includes("trv") || lower.includes("trivandrum") || lower.includes("thiruvananthapuram")) return "trv";
  if (lower.includes("ccj") || lower.includes("calicut") || lower.includes("kozhikode")) return "ccj";
  if (lower.includes("cnn") || lower.includes("kannur")) return "cnn";
  if (lower.includes("munnar")) return "munnar";
  if (lower.includes("fort kochi") || lower.includes("kochi")) return "fort-kochi";
  if (lower.includes("alappuzha") || lower.includes("alleppey")) return "alappuzha";
  if (lower.includes("varkala")) return "varkala";
  if (lower.includes("kovalam")) return "kovalam";
  if (lower.includes("wayanad")) return "wayanad";
  if (lower.includes("kumarakom")) return "kumarakom";
  return lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function routeCorridorKey(route: Pick<TransferRouteRow, "origin_name" | "destination_name">): string {
  return `${normalizeRouteEndpoint(route.origin_name)}::${normalizeRouteEndpoint(route.destination_name)}`;
}

/**
 * Deduplicates transfer routes per corridor, reads active INR prices from transfer_prices,
 * excludes leftover synthetic test routes, and falls back cleanly to DEMO_TRANSFER_ROUTES
 * when demo transfers are enabled and no real published routes exist for the destination.
 */
export function buildDestinationTransferRoutes(params: {
  routes: TransferRouteRow[];
  prices: TransferPriceRow[];
  destination: Pick<DestinationRow, "slug" | "name" | "district">;
  transferProvider?: string;
}): DestinationRouteSummary[] {
  const providerMode = (params.transferProvider || process.env.TRANSFER_PROVIDER || "demo").toLowerCase();
  const destTerms = getDestinationMatchTerms(params.destination);

  const nonSynthetic = (params.routes || []).filter(
    (r) =>
      r.published &&
      !isSyntheticTestRouteSlug(r.slug) &&
      destTerms.some(
        (term) =>
          r.destination_name.toLowerCase().includes(term) ||
          r.origin_name.toLowerCase().includes(term) ||
          r.slug.toLowerCase().includes(term)
      )
  );

  const dedupedByCorridor = new Map<string, TransferRouteRow>();
  for (const r of nonSynthetic) {
    const key = routeCorridorKey(r);
    if (!dedupedByCorridor.has(key)) {
      dedupedByCorridor.set(key, r);
    }
  }

  const activePrices = (params.prices || [])
    .filter((p) => p.is_active)
    .slice()
    .sort((a, b) => a.base_fare_paise - b.base_fare_paise);

  if (dedupedByCorridor.size > 0) {
    return Array.from(dedupedByCorridor.values()).map((route) => {
      const matchingPrice = activePrices.find((p) => p.route_id === route.id) || null;
      return {
        route,
        lowestPriceInr: matchingPrice ? Math.round(matchingPrice.base_fare_paise / 100) : null,
        priceIsDemo: Boolean(matchingPrice) && providerMode === "demo"
      };
    });
  }

  if (providerMode === "demo") {
    const matchingDemoRoutes = DEMO_TRANSFER_ROUTES.filter((dr) =>
      destTerms.some(
        (term) =>
          dr.destinationName.toLowerCase().includes(term) ||
          dr.originName.toLowerCase().includes(term) ||
          dr.slug.toLowerCase().includes(term)
      )
    );

    return matchingDemoRoutes.map((dr) => {
      const lowestDemoPrice = DEMO_TRANSFER_PRICES.filter((p) => p.routeSlug === dr.slug)
        .slice()
        .sort((a, b) => a.baseFarePaise - b.baseFarePaise)[0];

      const row: TransferRouteRow = {
        id: dr.id,
        slug: dr.slug,
        origin_name: dr.originName,
        destination_name: dr.destinationName,
        origin_lat: dr.originCoords[1],
        origin_lng: dr.originCoords[0],
        dest_lat: dr.destCoords[1],
        dest_lng: dr.destCoords[0],
        distance_km: dr.distanceKm,
        typical_duration_minutes: dr.typicalDurationMinutes,
        status: "published",
        published: true,
        created_at: "2026-11-20T00:00:00.000Z",
        updated_at: "2026-11-20T00:00:00.000Z"
      };

      return {
        route: row,
        lowestPriceInr: lowestDemoPrice ? Math.round(lowestDemoPrice.baseFarePaise / 100) : null,
        priceIsDemo: true
      };
    });
  }

  return [];
}

export interface PlaceDetailResult {
  destination: DestinationRow;
  place: PlaceWithDetails;
  reviews: ReviewRow[];
}

export async function getWebSupabaseClient() {
  try {
    const cookieStore = await cookies();
    return createSupabaseServerClient({
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Can be called during SSR read-only renders
        }
      }
    });
  } catch {
    // When called outside Next.js request context (e.g. in tests or non-request scripts),
    // fall back to stateless client which reads public catalogue directly from Supabase
    return createSupabaseBrowserClient();
  }
}

/**
 * Reads published hero destinations and joins their real lowest verified transfer route price.
 * Strictly adheres to: NEVER hard-code prices; read from transfer_prices where is_active = TRUE and published = TRUE.
 */
export async function getHeroDestinations(): Promise<HeroDestinationItem[]> {
  try {
    const supabase = await getWebSupabaseClient();

    // 1. Fetch published destinations (max 3 for the sole card selector)
    const { data: destinations, error: destError } = await supabase
      .from("destinations")
      .select("id, slug, name, tagline, district, hero_image_url")
      .eq("status", "published")
      .order("name", { ascending: true })
      .limit(3);

    if (destError || !destinations || destinations.length === 0) {
      return FALLBACK_HERO_DESTINATIONS;
    }

    // 2. Fetch published routes
    const { data: routes } = await supabase
      .from("transfer_routes")
      .select("id, slug, origin_name, destination_name")
      .eq("published", true);

    const routeList = routes || [];

    // 3. Fetch active prices
    const { data: prices } = await supabase
      .from("transfer_prices")
      .select("route_id, base_fare_paise, is_active")
      .eq("is_active", true)
      .order("base_fare_paise", { ascending: true });

    const priceList = prices || [];

    return destinations.map((dest) => {
      // Find matching route for this destination (e.g. matching destination_name or slug)
      const matchingRoute = routeList.find(
        (r) =>
          r.destination_name.toLowerCase().includes(dest.name.toLowerCase()) ||
          r.slug.toLowerCase().includes(dest.slug.toLowerCase())
      );

      let lowestPricePaise: number | null = null;
      let routeTitle: string | null = null;

      if (matchingRoute) {
        routeTitle = `${matchingRoute.origin_name} to ${dest.name}`;
        const activeRoutePrices = priceList.filter((p) => p.route_id === matchingRoute.id);
        const firstPrice = activeRoutePrices[0];
        if (firstPrice) {
          lowestPricePaise = firstPrice.base_fare_paise;
        }
      }

      const fromPriceInr = lowestPricePaise !== null ? Math.round(lowestPricePaise / 100) : null;

      return {
        id: dest.id,
        slug: dest.slug,
        name: dest.name,
        tagline: dest.tagline,
        district: dest.district,
        heroImageUrl: dest.hero_image_url,
        headline: `Tell us the trip. We'll price the road to ${dest.name}.`,
        routeTitle: routeTitle ? `${routeTitle}` : null,
        fromPriceInr,
        fromPricePaise: lowestPricePaise
      };
    });
  } catch {
    return FALLBACK_HERO_DESTINATIONS;
  }
}

export interface DestinationQueryResult<T> {
  data: T;
  source: "database" | "fallback";
}

/**
 * Fetches all published destinations along with data source metadata.
 */
export async function getPublishedDestinationsWithSource(): Promise<DestinationQueryResult<DestinationRow[]>> {
  try {
    const supabase = await getWebSupabaseClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("status", "published")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      if (error) {
        console.warn("[Catalogue] Error querying destinations from Supabase:", error.message);
      }
      return { data: FALLBACK_PILOT_DESTINATIONS, source: "fallback" };
    }

    return { data, source: "database" };
  } catch (err) {
    console.warn("[Catalogue] Failed to connect to Supabase database, falling back to local seed:", err);
    return { data: FALLBACK_PILOT_DESTINATIONS, source: "fallback" };
  }
}

/**
 * Fetches all published destinations for the index page.
 */
export async function getPublishedDestinations(): Promise<DestinationRow[]> {
  const result = await getPublishedDestinationsWithSource();
  return result.data;
}

/**
 * Fetches published Kerala destinations that have coordinates in Supabase
 * (either directly on `destinations.lat/lng` or averaged from their published `places`),
 * filtering out temporary live-test rows. Never uses hardcoded fallback coordinates.
 */
export async function getNearbyDestinations(): Promise<NearbyDestinationItem[]> {
  try {
    const supabase = await getWebSupabaseClient();
    const [{ data: destinations }, { data: places }] = await Promise.all([
      supabase
        .from("destinations")
        .select("id, slug, name, district, tagline, lat, lng, hero_image_url")
        .eq("status", "published")
        .order("name", { ascending: true }),
      supabase
        .from("places")
        .select("destination_id, lat, lng")
        .eq("status", "published")
    ]);

    if (!destinations || destinations.length === 0) {
      return [];
    }

    const placeCoordsByDest = new Map<string, Array<{ lat: number; lng: number }>>();
    for (const p of places || []) {
      if (typeof p.lat === "number" && typeof p.lng === "number") {
        const list = placeCoordsByDest.get(p.destination_id) || [];
        list.push({ lat: p.lat, lng: p.lng });
        placeCoordsByDest.set(p.destination_id, list);
      }
    }

    const results: NearbyDestinationItem[] = [];
    for (const dest of destinations) {
      const lowerSlug = dest.slug.toLowerCase();
      const lowerName = dest.name.toLowerCase();
      if (
        lowerSlug.startsWith("places-test-") ||
        lowerSlug.startsWith("c6-dest-") ||
        lowerSlug.startsWith("ops-dest-") ||
        lowerName.includes("test")
      ) {
        continue;
      }

      let lat = typeof dest.lat === "number" ? dest.lat : null;
      let lng = typeof dest.lng === "number" ? dest.lng : null;

      if (lat === null || lng === null) {
        const pts = placeCoordsByDest.get(dest.id);
        if (pts && pts.length > 0) {
          lat = pts.reduce((sum, pt) => sum + pt.lat, 0) / pts.length;
          lng = pts.reduce((sum, pt) => sum + pt.lng, 0) / pts.length;
        }
      }

      if (lat === null || lng === null) {
        continue;
      }

      const photo = getApprovedPhoto(`${dest.slug}-card`);
      results.push({
        id: dest.id,
        slug: dest.slug,
        name: dest.name,
        district: dest.district,
        tagline: dest.tagline,
        lat,
        lng,
        imageUrl: photo?.path || dest.hero_image_url || null
      });
    }

    return results;
  } catch {
    return [];
  }
}

export function resolveDestinationSlugAlias(slug: string): string {
  const normalized = slug.trim().toLowerCase();
  if (
    normalized === "fort-kochi" ||
    normalized === "kochi-fort-kochi" ||
    normalized === "kochi-and-fort-kochi"
  ) {
    return "kochi";
  }
  return normalized;
}

function getDestinationMatchTerms(dest: { slug: string; name: string }): string[] {
  const baseSlug = resolveDestinationSlugAlias(dest.slug);
  const terms = new Set<string>([baseSlug, dest.slug.toLowerCase(), dest.name.toLowerCase()]);
  if (baseSlug === "kochi") {
    terms.add("kochi");
    terms.add("fort kochi");
  }
  return Array.from(terms).filter(Boolean);
}

async function loadDestinationRelatedOfferings(dest: {
  slug: string;
  name: string;
}): Promise<{
  stays: HotelProperty[];
  staysIsDemo: boolean;
  packages: DestinationPackageCard[];
}> {
  const matchTerms = getDestinationMatchTerms(dest);

  let stays: HotelProperty[] = [];
  let staysIsDemo = false;
  try {
    const provider = getHotelProvider();
    if (provider) {
      staysIsDemo = provider.isDemo;
      const searchQuery = resolveDestinationSlugAlias(dest.slug) === "kochi" ? "Kochi" : dest.name;
      const result = await provider.search({ destination: searchQuery });
      stays = result.properties;
    }
  } catch {
    stays = [];
  }

  let packages: DestinationPackageCard[] = [];
  try {
    const supabase = await getWebSupabaseClient();
    const { data: pkgRows } = await supabase
      .from("packages" as unknown as "destinations")
      .select("id, slug, title, destination, duration_days, base_price_paise, description, status, hero_image_url")
      .eq("status", "published");

    if (Array.isArray(pkgRows) && pkgRows.length > 0) {
      const typed = pkgRows as unknown as Array<{
        id: string;
        slug: string;
        title: string;
        destination: string;
        duration_days: number;
        base_price_paise: number;
        description: string;
        hero_image_url?: string | null;
      }>;
      packages = typed
        .filter((p) => matchTerms.some((t) => p.destination.toLowerCase().includes(t)))
        .map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          duration: `${p.duration_days} Days`,
          priceText: `₹ ${Math.round(p.base_price_paise / 100).toLocaleString("en-IN")}`,
          isDemo: false,
          heroImageUrl: p.hero_image_url || null,
          targetUrl: `/packages?loc=${encodeURIComponent(dest.slug)}`
        }));
    }
  } catch {
    packages = [];
  }

  if (
    packages.length === 0 &&
    (process.env.FLIGHT_PROVIDER || "demo").toLowerCase() === "demo"
  ) {
    packages = SAMPLE_PACKAGE_CARDS.filter((pkg) =>
      matchTerms.some((t) => pkg.category.toLowerCase().includes(t))
    ).map((pkg) => ({
      id: pkg.id,
      title: pkg.title,
      description: pkg.description,
      duration: pkg.duration || "2 Nights / 3 Days",
      priceText: pkg.priceText,
      isDemo: pkg.isDemo,
      heroImageUrl: pkg.imageUrl || null,
      targetUrl: pkg.targetUrl
    }));
  }

  return { stays, staysIsDemo, packages };
}

/**
 * Fetches single published destination by slug with source metadata.
 */
export async function getDestinationBySlugWithSource(
  slug: string
): Promise<DestinationQueryResult<DestinationWithPlaces | null>> {
  const canonicalSlug = resolveDestinationSlugAlias(slug);
  try {
    const supabase = await getWebSupabaseClient();

    // 1. Destination (try exact slug first, then canonical alias e.g. fort-kochi -> kochi)
    let { data: dest, error: destError } = await supabase
      .from("destinations")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if ((!dest || destError) && canonicalSlug !== slug.toLowerCase()) {
      const aliasRes = await supabase
        .from("destinations")
        .select("*")
        .eq("slug", canonicalSlug)
        .eq("status", "published")
        .maybeSingle();
      dest = aliasRes.data;
      destError = aliasRes.error;
    }

    if (destError || !dest) {
      if (destError) {
        console.warn(`[Catalogue] Error fetching destination ${slug}:`, destError.message);
      }
      const fallback =
        FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === slug) ||
        FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === canonicalSlug);
      if (fallback) {
        const offerings = await loadDestinationRelatedOfferings(fallback);
        return {
          data: {
            ...fallback,
            places: [],
            media: [],
            routes: [],
            publishedReviews: [],
            ...offerings
          },
          source: "fallback"
        };
      }
      return { data: null, source: "fallback" };
    }

    // 2. Published Places
    const { data: places } = await supabase
      .from("places")
      .select("*")
      .eq("destination_id", dest.id)
      .eq("status", "published")
      .order("name", { ascending: true });

    const placeList = places || [];
    const placeIds = placeList.map((p) => p.id);

    // 3. Place Media (destination + places, published only), Place Ratings & Published Reviews
    let mediaList: PlaceMediaRow[] = [];
    let ratingsList: PlaceRatingRow[] = [];
    let publishedReviews: DestinationPublishedReview[] = [];

    const mediaQuery =
      placeIds.length > 0
        ? supabase
            .from("place_media")
            .select("*")
            .eq("status", "published")
            .or(`destination_id.eq.${dest.id},place_id.in.(${placeIds.join(",")})`)
            .order("sort_order", { ascending: true })
        : supabase
            .from("place_media")
            .select("*")
            .eq("status", "published")
            .eq("destination_id", dest.id)
            .order("sort_order", { ascending: true });

    if (placeIds.length > 0) {
      const [{ data: media }, { data: ratings }, { data: revRows }] = await Promise.all([
        mediaQuery,
        supabase
          .from("place_ratings")
          .select("*")
          .in("place_id", placeIds),
        supabase
          .from("reviews")
          .select("*")
          .eq("status", "published")
          .in("place_id", placeIds)
          .order("created_at", { ascending: false })
      ]);
      mediaList = media || [];
      ratingsList = (ratings as PlaceRatingRow[]) || [];
      const placeById = new Map(placeList.map((p) => [p.id, p]));
      publishedReviews = ((revRows as ReviewRow[]) || []).map((rev) => {
        const matched = placeById.get(rev.place_id);
        return {
          ...rev,
          place_name: matched?.name || dest.name,
          place_slug: matched?.slug || ""
        };
      });
    } else {
      const { data: media } = await mediaQuery;
      mediaList = media || [];
    }

    // Attach primary media and rating to each place
    const enrichedPlaces: Array<PlaceWithDetails & { primaryMedia?: PlaceMediaRow | null }> =
      placeList.map((p) => {
        const pMedia = mediaList.filter((m) => m.place_id === p.id);
        const primaryMedia =
          pMedia.find((m) => m.is_primary) ||
          pMedia[0] ||
          null;
        const rating = ratingsList.find((r) => r.place_id === p.id) || null;
        return {
          ...p,
          primaryMedia,
          primary_media: primaryMedia,
          media: pMedia,
          rating
        };
      });

    // 4. Relevant Published Transfer Routes and lowest active fare (deduplicated + canonical)
    const { data: routes } = await supabase
      .from("transfer_routes")
      .select("*")
      .eq("published", true);

    const candidateRouteIds = (routes || [])
      .filter((r) => !isSyntheticTestRouteSlug(r.slug))
      .map((r) => r.id);

    let routePrices: TransferPriceRow[] = [];
    if (candidateRouteIds.length > 0) {
      const { data: prices } = await supabase
        .from("transfer_prices")
        .select("*")
        .in("route_id", candidateRouteIds)
        .eq("is_active", true)
        .order("base_fare_paise", { ascending: true });
      routePrices = (prices as TransferPriceRow[]) || [];
    }

    const routeItems = buildDestinationTransferRoutes({
      routes: routes || [],
      prices: routePrices,
      destination: dest
    });

    const offerings = await loadDestinationRelatedOfferings(dest);

    return {
      data: {
        ...dest,
        places: enrichedPlaces,
        media: mediaList,
        routes: routeItems,
        publishedReviews,
        ...offerings
      },
      source: "database"
    };
  } catch (err) {
    console.warn(`[Catalogue] Exception reading destination ${slug} from database:`, err);
    const fallback =
      FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === slug) ||
      FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === canonicalSlug);
    if (fallback) {
      const fallbackPlaces = FALLBACK_PILOT_PLACES.filter(
        (p) => p.destination_slug === fallback.slug
      );
      const offerings = await loadDestinationRelatedOfferings(fallback);
      return {
        data: {
          ...fallback,
          places: fallbackPlaces,
          media: [],
          routes: buildDestinationTransferRoutes({ routes: [], prices: [], destination: fallback }),
          publishedReviews: [],
          ...offerings
        },
        source: "fallback"
      };
    }
    return { data: null, source: "fallback" };
  }
}

/**
 * Fetches single published destination by slug with published places, primary media, and verified routes.
 */
export async function getDestinationBySlug(slug: string): Promise<DestinationWithPlaces | null> {
  const result = await getDestinationBySlugWithSource(slug);
  return result.data;
}

/**
 * Fetches published place details, its primary and gallery media, Bayesian rating view, and published reviews.
 * Enforces: Fail loudly outside demo mode if required Supabase env vars are missing.
 */
export async function getPlaceDetailWithSource(
  destinationSlug: string,
  placeSlug: string
): Promise<DestinationQueryResult<PlaceDetailResult | null>> {
  const canonicalDestSlug = resolveDestinationSlugAlias(destinationSlug);
  // If not configured and not in demo mode, fail loudly
  if (!isSupabaseConfigured() && process.env.ALLOW_DEMO_IN_PRODUCTION !== "true") {
    // When demo mode is active or dev fallback allowed, proceed to fallback
    if (process.env.NODE_ENV === "production" && process.env.FLIGHT_PROVIDER !== "demo") {
      assertSupabaseConfigured();
    }
  }

  try {
    const supabase = await getWebSupabaseClient();

    // 1. Fetch published destination (exact slug or canonical alias e.g. fort-kochi -> kochi)
    let { data: dest, error: destError } = await supabase
      .from("destinations")
      .select("*")
      .eq("slug", destinationSlug)
      .eq("status", "published")
      .maybeSingle();

    if ((!dest || destError) && canonicalDestSlug !== destinationSlug.toLowerCase()) {
      const aliasRes = await supabase
        .from("destinations")
        .select("*")
        .eq("slug", canonicalDestSlug)
        .eq("status", "published")
        .maybeSingle();
      dest = aliasRes.data;
      destError = aliasRes.error;
    }

    if (destError || !dest) {
      const fallbackDest =
        FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === destinationSlug) ||
        FALLBACK_PILOT_DESTINATIONS.find((d) => d.slug === canonicalDestSlug);
      if (fallbackDest) {
        const fallbackPlace = FALLBACK_PILOT_PLACES.find(
          (p) =>
            (p.destination_slug === destinationSlug || p.destination_slug === canonicalDestSlug) &&
            p.slug === placeSlug
        );
        if (fallbackPlace) {
          return {
            data: {
              destination: fallbackDest,
              place: fallbackPlace,
              reviews: []
            },
            source: "fallback"
          };
        }
      }
      return { data: null, source: "fallback" };
    }

    // 2. Fetch published place
    const { data: place, error: placeError } = await supabase
      .from("places")
      .select("*")
      .eq("destination_id", dest.id)
      .eq("slug", placeSlug)
      .eq("status", "published")
      .maybeSingle();

    if (placeError || !place) {
      const fallbackPlace = FALLBACK_PILOT_PLACES.find(
        (p) => p.destination_slug === destinationSlug && p.slug === placeSlug
      );
      if (fallbackPlace) {
        return {
          data: {
            destination: dest,
            place: fallbackPlace,
            reviews: []
          },
          source: "fallback"
        };
      }
      return { data: null, source: "fallback" };
    }

    // 3. Fetch place media, ratings view, and published reviews in parallel
    const [mediaRes, ratingRes, reviewsRes] = await Promise.all([
      supabase
        .from("place_media")
        .select("*")
        .eq("place_id", place.id)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      supabase
        .from("place_ratings")
        .select("*")
        .eq("place_id", place.id)
        .maybeSingle(),
      supabase
        .from("reviews")
        .select("*")
        .eq("place_id", place.id)
        .eq("status", "published")
        .order("created_at", { ascending: false })
    ]);

    const mediaList = mediaRes.data || [];
    const primaryMedia =
      mediaList.find((m) => m.is_primary) ||
      mediaList[0] ||
      null;

    const rating = (ratingRes.data as PlaceRatingRow) || null;
    const reviews = (reviewsRes.data as ReviewRow[]) || [];

    const enrichedPlace: PlaceWithDetails = {
      ...place,
      primary_media: primaryMedia,
      media: mediaList,
      rating
    };

    return {
      data: {
        destination: dest,
        place: enrichedPlace,
        reviews
      },
      source: "database"
    };
  } catch (err) {
    console.warn(`[Catalogue] Exception fetching place ${placeSlug} in ${destinationSlug}:`, err);
    return { data: null, source: "fallback" };
  }
}

