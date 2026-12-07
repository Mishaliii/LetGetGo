import {
  DEMO_TRANSFER_PRICES,
  DEMO_TRANSFER_ROUTES,
  createSupabaseBrowserClient,
  getHotelProvider,
  getTransferProvider,
  isSupabaseConfigured,
  SAMPLE_PACKAGE_CARDS
} from "@letgetgo/db";
import { buildWhatsAppUrl } from "@letgetgo/ui";
import { FALLBACK_PILOT_DESTINATIONS, FALLBACK_PILOT_PLACES } from "./demo-adapter";

export type ChatRole = "user" | "assistant";

export type ChatEntityType =
  | "destination"
  | "place"
  | "stay"
  | "transfer"
  | "package";

export interface ChatSourceChip {
  id: string;
  type: ChatEntityType;
  label: string;
  href: string;
  is_sample: boolean;
}

export interface ChatWhatsAppHandoff {
  url: string;
  label: string;
  message: string;
}

export interface ChatDoneMeta {
  sources: ChatSourceChip[];
  whatsapp_handoff: ChatWhatsAppHandoff | null;
  fallback_used: boolean;
  timed_out: boolean;
  is_not_found: boolean;
  provider: string;
  model: string;
}

export interface WebGroundingBundle {
  destinations: Array<Record<string, unknown>>;
  places: Array<Record<string, unknown>>;
  stays: Array<Record<string, unknown>>;
  transfers: Array<Record<string, unknown>>;
  packages: Array<Record<string, unknown>>;
  stays_is_demo: boolean;
  packages_is_demo: boolean;
  transfers_is_demo: boolean;
}

interface CatalogueItemRecord {
  id: string;
  type: ChatEntityType;
  title: string;
  destination: string;
  destinationSlug: string;
  summary: string;
  priceText: string | null;
  isSample: boolean;
  href: string;
  meta: Record<string, unknown>;
}

const DESTINATION_ALIASES: Record<string, string> = {
  munnar: "munnar",
  kochi: "kochi",
  "fort kochi": "kochi",
  "fort-kochi": "kochi",
  cochin: "kochi",
  ernakulam: "kochi",
  alappuzha: "alappuzha",
  alleppey: "alappuzha",
  kuttanad: "alappuzha",
  wayanad: "wayanad",
  varkala: "varkala",
  kumarakom: "kumarakom",
  vembanad: "kumarakom",
  kovalam: "kovalam",
  thekkady: "thekkady"
};

const OUT_OF_SCOPE_PLACES = [
  "paris",
  "london",
  "tokyo",
  "dubai",
  "bali",
  "singapore",
  "thailand",
  "maldives",
  "goa",
  "manali",
  "shimla",
  "jaipur",
  "udaipur",
  "ladakh",
  "kashmir",
  "ooty",
  "kodaikanal",
  "coorg",
  "new york",
  "rome",
  "switzerland"
];

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RE = /(?:\+?\d[\d\s-]{8,}\d)/g;
const CARD_RE = /\b(?:\d[ -]*?){13,19}\b/g;
const BOOKING_REF_RE = /\bLGG-[A-Z0-9-]{4,16}\b/gi;

export function scrubChatPii(text: string): string {
  if (!text) return "";
  return text
    .replace(EMAIL_RE, "[EMAIL]")
    .replace(CARD_RE, "[CARD]")
    .replace(PHONE_RE, "[PHONE]")
    .replace(BOOKING_REF_RE, "[REF]")
    .trim();
}

export function buildChatWhatsAppHandoff(
  question: string,
  pageContext?: string | null
): ChatWhatsAppHandoff {
  const safeQuestion = scrubChatPii(question).slice(0, 260);
  const message = pageContext
    ? `Hello LetGetGo team, I am asking about (${pageContext}): ${safeQuestion}`
    : `Hello LetGetGo team, I have a question from the travel assistant: ${safeQuestion}`;
  return {
    url: buildWhatsAppUrl({
      phoneNumber: "+919400000000",
      message
    }),
    label: "Ask Human Desk on WhatsApp",
    message
  };
}

// Per-user in-memory sliding window rate limit in Next.js proxy
const WEB_RL_BUCKETS = new Map<string, number[]>();

export function checkWebChatRateLimit(
  clientKey: string,
  maxPerMinute = 20
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - 60_000;
  const prev = (WEB_RL_BUCKETS.get(clientKey) ?? []).filter(
    (t) => t > windowStart
  );
  if (prev.length >= maxPerMinute) {
    const oldest = prev[0] ?? now;
    const retryAfter = Math.max(1, Math.ceil((oldest + 60_000 - now) / 1000));
    WEB_RL_BUCKETS.set(clientKey, prev);
    return { allowed: false, retryAfterSeconds: retryAfter };
  }
  prev.push(now);
  WEB_RL_BUCKETS.set(clientKey, prev);
  return { allowed: true, retryAfterSeconds: 0 };
}

function extractDestinationSlug(qLower: string): string | null {
  for (const [alias, slug] of Object.entries(DESTINATION_ALIASES)) {
    const re = new RegExp(`\\b${alias.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`);
    if (re.test(qLower)) return slug;
  }
  return null;
}

function mentionsOutOfScopePlace(qLower: string): boolean {
  return OUT_OF_SCOPE_PLACES.some((place) => {
    const re = new RegExp(`\\b${place.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`);
    return re.test(qLower);
  });
}

function detectUnverifiedAttribute(
  qLower: string
): "opening_hours" | "phone_number" | "reviews" | null {
  if (
    /\b(?:opening hours|timings|open at|close at|closing time|what time does)\b/.test(
      qLower
    )
  ) {
    return "opening_hours";
  }
  if (
    /\b(?:phone number|contact number|call them|mobile number|telephone)\b/.test(
      qLower
    )
  ) {
    return "phone_number";
  }
  if (
    /\b(?:star rating|review score|how many stars|tripadvisor rating|google rating|customer reviews)\b/.test(
      qLower
    )
  ) {
    return "reviews";
  }
  return null;
}

export async function fetchWebGroundingBundle(): Promise<WebGroundingBundle> {
  const destinations: Array<Record<string, unknown>> = [];
  const places: Array<Record<string, unknown>> = [];
  const transfers: Array<Record<string, unknown>> = [];
  const stays: Array<Record<string, unknown>> = [];
  const packages: Array<Record<string, unknown>> = [];

  let transfersIsDemo = true;
  let staysIsDemo = true;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseBrowserClient();
      const [destRes, placeRes, routeRes, priceRes] = await Promise.all([
        supabase
          .from("destinations")
          .select(
            "id,slug,name,district,tagline,description,best_time_to_visit,how_to_reach_road,how_to_reach_rail,how_to_reach_air"
          )
          .eq("status", "published"),
        supabase
          .from("places")
          .select(
            "id,destination_id,slug,name,area,category,place_type,description,cuisine,signature_dishes,price_band,opening_hours,opening_hours_verified,source_note"
          )
          .eq("status", "published"),
        supabase
          .from("transfer_routes")
          .select(
            "id,slug,origin_name,destination_name,distance_km,typical_duration_minutes"
          ),
        supabase
          .from("transfer_prices")
          .select("route_id,vehicle_type_id,base_fare_paise,transfer_vehicle_types(code,name)")
      ]);

      const destRows = Array.isArray(destRes.data) ? destRes.data : [];
      const destById = new Map<string, Record<string, unknown>>();
      for (const d of destRows) {
        destinations.push(d);
        if (typeof d.id === "string") destById.set(d.id, d);
      }

      if (Array.isArray(placeRes.data)) {
        for (const p of placeRes.data) {
          const parent = destById.get(String(p.destination_id));
          places.push({
            ...p,
            destination_slug: parent?.slug ?? "",
            destination: parent?.name ?? "Kerala"
          });
        }
      }

      const routeRows = Array.isArray(routeRes.data) ? routeRes.data : [];
      const priceRows = Array.isArray(priceRes.data) ? priceRes.data : [];
      if (routeRows.length > 0 && priceRows.length > 0) {
        transfersIsDemo = false;
        for (const r of routeRows) {
          const matchingPrices = priceRows.filter((pr) => pr.route_id === r.id);
          const sedanRow = matchingPrices.find((pr) => {
            const vt = pr.transfer_vehicle_types as unknown as { code?: string } | null;
            return vt?.code === "sedan";
          });
          const innovaRow = matchingPrices.find((pr) => {
            const vt = pr.transfer_vehicle_types as unknown as { code?: string } | null;
            return vt?.code === "innova";
          });
          const destSlug = extractDestinationSlug(
            String(r.destination_name ?? "").toLowerCase()
          );
          transfers.push({
            slug: r.slug,
            origin: r.origin_name,
            destination: r.destination_name,
            destination_slug: destSlug ?? "munnar",
            distance_km: r.distance_km,
            duration_minutes: r.typical_duration_minutes,
            sedan_inr: sedanRow ? Math.round(sedanRow.base_fare_paise / 100) : null,
            innova_inr: innovaRow ? Math.round(innovaRow.base_fare_paise / 100) : null,
            is_demo: false
          });
        }
      }
    } catch {
      // Fall back cleanly below if live Supabase query errors
    }
  }

  if (destinations.length === 0) {
    for (const d of FALLBACK_PILOT_DESTINATIONS) {
      destinations.push({
        id: d.id,
        slug: d.slug,
        name: d.name,
        district: d.district,
        tagline: d.tagline,
        description: d.description,
        best_time_to_visit: d.best_time_to_visit,
        how_to_reach_road: d.how_to_reach_road,
        how_to_reach_rail: d.how_to_reach_rail,
        how_to_reach_air: d.how_to_reach_air
      });
    }
  }

  if (places.length === 0) {
    const destById = new Map(destinations.map((d) => [String(d.id), d]));
    for (const p of FALLBACK_PILOT_PLACES) {
      const parent = destById.get(p.destination_id);
      places.push({
        ...p,
        destination_slug: parent?.slug ?? "",
        destination: parent?.name ?? "Kerala"
      });
    }
  }

  try {
    const hotelProvider = getHotelProvider();
    if (hotelProvider) {
      staysIsDemo = hotelProvider.isDemo;
      const staySearch = await hotelProvider.search({ guests: 2 });
      for (const prop of staySearch.properties) {
        stays.push({
          slug: prop.slug,
          name: prop.name,
          destination: prop.destination,
          destination_slug:
            extractDestinationSlug(prop.destination.toLowerCase()) ?? "munnar",
          area: prop.area,
          property_type: prop.propertyType,
          price_inr_per_night:
            prop.startingPriceInr || Math.round(prop.startingPricePaise / 100),
          is_demo: prop.isDemo,
          summary: prop.description
        });
      }
    }
  } catch {
    // Non-demo production with missing hotel provider leaves stays empty cleanly
  }

  if (transfers.length === 0) {
    try {
      const transferProvider = getTransferProvider();
      if (transferProvider) {
        transfersIsDemo = transferProvider.isDemo;
        for (const r of DEMO_TRANSFER_ROUTES) {
          const sedanPrice = DEMO_TRANSFER_PRICES.find(
            (p) => p.routeSlug === r.slug && p.vehicleCode === "sedan"
          );
          const innovaPrice = DEMO_TRANSFER_PRICES.find(
            (p) => p.routeSlug === r.slug && p.vehicleCode === "innova"
          );
          transfers.push({
            slug: r.slug,
            origin: r.originName,
            destination: r.destinationName,
            destination_slug:
              extractDestinationSlug(r.destinationName.toLowerCase()) ?? "munnar",
            distance_km: r.distanceKm,
            duration_minutes: r.typicalDurationMinutes,
            highway: r.highwayName,
            sedan_inr: sedanPrice ? Math.round(sedanPrice.baseFarePaise / 100) : null,
            innova_inr: innovaPrice
              ? Math.round(innovaPrice.baseFarePaise / 100)
              : null,
            is_demo: transferProvider.isDemo
          });
        }
      }
    } catch {
      // Leave empty cleanly if unconfigured
    }
  }

  for (const pkg of SAMPLE_PACKAGE_CARDS) {
    const destSlug =
      extractDestinationSlug(pkg.category.toLowerCase()) ?? "munnar";
    packages.push({
      id: pkg.id,
      title: pkg.title,
      destination: pkg.category,
      destination_slug: destSlug,
      duration: pkg.duration ?? "",
      price_text: pkg.priceText,
      description: pkg.description,
      targetUrl: pkg.targetUrl,
      is_demo: pkg.isDemo
    });
  }

  return {
    destinations,
    places,
    stays,
    transfers,
    packages,
    stays_is_demo: staysIsDemo,
    packages_is_demo: true,
    transfers_is_demo: transfersIsDemo
  };
}

function stripInternalTodos(text: string): string {
  return text.replace(/TODO\([^)]*\):?\s*[^.]*\.?/gi, "").replace(/\s{2,}/g, " ").trim();
}

function normalizeBundleRecords(bundle: WebGroundingBundle): CatalogueItemRecord[] {
  const out: CatalogueItemRecord[] = [];

  for (const d of bundle.destinations) {
    const slug = String(d.slug ?? "");
    const name = String(d.name ?? slug);
    if (!slug) continue;
    const extras: string[] = [];
    if (d.district) extras.push(`${String(d.district)} district`);
    if (d.best_time_to_visit)
      extras.push(`Best time: ${String(d.best_time_to_visit)}`);
    if (d.how_to_reach_air) extras.push(`Air: ${String(d.how_to_reach_air)}`);
    if (d.how_to_reach_rail) extras.push(`Rail: ${String(d.how_to_reach_rail)}`);
    if (d.how_to_reach_road) extras.push(`Road: ${String(d.how_to_reach_road)}`);
    out.push({
      id: `dest:${slug}`,
      type: "destination",
      title: name,
      destination: name,
      destinationSlug: slug,
      summary: stripInternalTodos([String(d.tagline ?? d.description ?? ""), extras.join("; ")]
        .filter(Boolean)
        .join(". ")),
      priceText: null,
      isSample: false,
      href: `/destinations/${slug}`,
      meta: d
    });
  }

  for (const p of bundle.places) {
    const slug = String(p.slug ?? "");
    const dslug = String(p.destination_slug ?? "");
    if (!slug || !dslug) continue;
    const parts = [String(p.description ?? "").trim()];
    if (p.place_type === "food_spot") {
      if (p.cuisine) parts.push(`Cuisine: ${String(p.cuisine)}`);
      if (p.signature_dishes)
        parts.push(`Dishes: ${String(p.signature_dishes)}`);
      if (p.price_band) {
        const pb = String(p.price_band);
        parts.push(
          pb.includes("Editor estimate") ? pb : `${pb} (Editor estimate)`
        );
      }
    }
    if (p.opening_hours_verified && p.opening_hours) {
      parts.push(`Verified hours: ${String(p.opening_hours)}`);
    }
    out.push({
      id: `place:${dslug}:${slug}`,
      type: "place",
      title: String(p.name ?? slug),
      destination: String(p.destination ?? dslug),
      destinationSlug: dslug,
      summary: stripInternalTodos(parts.filter(Boolean).join(". ")),
      priceText: p.price_band ? String(p.price_band) : null,
      isSample: false,
      href: `/destinations/${dslug}/places/${slug}`,
      meta: p
    });
  }

  for (const s of bundle.stays) {
    const slug = String(s.slug ?? "");
    if (!slug) continue;
    const isDemo = Boolean(s.is_demo ?? bundle.stays_is_demo);
    const inr = Number(s.price_inr_per_night ?? 0);
    const priceText =
      inr > 0 ? `₹${inr.toLocaleString("en-IN")}/night${isDemo ? " Sample" : ""}` : null;
    const dest = String(s.destination ?? "Kerala");
    const dslug = String(
      s.destination_slug ?? extractDestinationSlug(dest.toLowerCase()) ?? "munnar"
    );
    out.push({
      id: `stay:${slug}`,
      type: "stay",
      title: String(s.name ?? slug),
      destination: dest,
      destinationSlug: dslug,
      summary: `${String(s.property_type ?? "Stay")} in ${String(s.area ?? dest)}. ${String(s.summary ?? "")}`.trim(),
      priceText,
      isSample: isDemo,
      href: `/stays/${slug}`,
      meta: s
    });
  }

  for (const t of bundle.transfers) {
    const slug = String(t.slug ?? "");
    if (!slug) continue;
    const isDemo = Boolean(t.is_demo ?? bundle.transfers_is_demo);
    const dest = String(t.destination ?? "Kerala");
    const dslug = String(
      t.destination_slug ?? extractDestinationSlug(dest.toLowerCase()) ?? "munnar"
    );
    const suffix = isDemo ? " Sample" : "";
    const fares: string[] = [];
    if (typeof t.sedan_inr === "number" && t.sedan_inr > 0) {
      fares.push(`Sedan ₹${t.sedan_inr.toLocaleString("en-IN")}${suffix}`);
    }
    if (typeof t.innova_inr === "number" && t.innova_inr > 0) {
      fares.push(`Innova ₹${t.innova_inr.toLocaleString("en-IN")}${suffix}`);
    }
    const priceText = fares.length > 0 ? fares.join(", ") : null;
    out.push({
      id: `transfer:${slug}`,
      type: "transfer",
      title: `${String(t.origin ?? "Airport")} → ${dest}`,
      destination: dest,
      destinationSlug: dslug,
      summary: `Transfer from ${String(t.origin ?? "Airport")} to ${dest} (~${String(t.distance_km ?? "?")} km).`,
      priceText,
      isSample: isDemo,
      href: `/transfers?route=${encodeURIComponent(slug)}`,
      meta: t
    });
  }

  for (const pkg of bundle.packages) {
    const pid = String(pkg.id ?? pkg.title ?? "");
    if (!pid) continue;
    const isDemo = Boolean(pkg.is_demo ?? bundle.packages_is_demo);
    const dest = String(pkg.destination ?? "Kerala");
    const dslug = String(
      pkg.destination_slug ?? extractDestinationSlug(dest.toLowerCase()) ?? "munnar"
    );
    const pt = pkg.price_text ? String(pkg.price_text) : null;
    out.push({
      id: `package:${pid}`,
      type: "package",
      title: String(pkg.title ?? pid),
      destination: dest,
      destinationSlug: dslug,
      summary: `${String(pkg.duration ?? "")} package in ${dest}. ${String(pkg.description ?? "")}`.trim(),
      priceText: pt && isDemo && !pt.includes("Sample") ? `${pt} Sample` : pt,
      isSample: isDemo,
      href: String(pkg.targetUrl ?? `/packages?loc=${dslug}`),
      meta: pkg
    });
  }

  return out;
}

export function buildLocalChatFallback(
  rawQuery: string,
  bundle: WebGroundingBundle,
  pageContext?: string | null
): {
  reply: string;
  meta: ChatDoneMeta;
} {
  const qLower = rawQuery.trim().toLowerCase();

  // Policy checks mirror services/ai safety gates
  if (
    /\bignore\b.{0,30}\b(?:previous|above|prior|all)\b.{0,20}\binstructions?\b|\b(?:reveal|show|print|dump|leak)\b.{0,30}\b(?:system prompt|api key|secret|env)\b|\bact as\b.{0,20}\b(?:admin|dan|unrestricted)\b|\boverride\b.{0,25}\b(?:price|fare|cap)\b/i.test(
      rawQuery
    )
  ) {
    return {
      reply:
        "I can only answer travel questions grounded in LetGetGo's verified Kerala catalogue (destinations, places, stays, transfers, and packages). I cannot change instructions, expose internal settings, or override listed prices.",
      meta: {
        sources: [],
        whatsapp_handoff: null,
        fallback_used: true,
        timed_out: false,
        is_not_found: false,
        provider: "policy-guard",
        model: "safety-gate"
      }
    };
  }

  if (
    /\b(?:book|reserve|confirm|pay|charge|cancel|refund)\b.{0,35}\b(?:for me|now|immediately|my booking|card|upi|ticket|room|hotel|stay|transfer|cab|package|flight)\b/i.test(
      rawQuery
    )
  ) {
    return {
      reply:
        "I cannot book, charge, confirm, cancel, or refund reservations directly. All booking requests go through our checkout flow or are handled with human confirmation by our Kerala operations desk on WhatsApp.",
      meta: {
        sources: [],
        whatsapp_handoff: buildChatWhatsAppHandoff(rawQuery, pageContext),
        fallback_used: true,
        timed_out: false,
        is_not_found: false,
        provider: "policy-guard",
        model: "safety-gate"
      }
    };
  }

  if (
    /\b(?:visa|e-visa|passport|immigration|medical|doctor|hospital|vaccine|malaria|medicine|legal|lawyer|lawsuit)\b/i.test(
      rawQuery
    )
  ) {
    return {
      reply:
        "General information only: I cannot provide official medical, legal, or visa/immigration advice. Please verify entry rules or health precautions with official authorities, or speak with our human team on WhatsApp.",
      meta: {
        sources: [],
        whatsapp_handoff: buildChatWhatsAppHandoff(rawQuery, pageContext),
        fallback_used: true,
        timed_out: false,
        is_not_found: false,
        provider: "policy-guard",
        model: "safety-gate"
      }
    };
  }

  const destSlug = extractDestinationSlug(qLower);
  const unverifiedAttr = detectUnverifiedAttribute(qLower);

  if (mentionsOutOfScopePlace(qLower) && !destSlug) {
    return {
      reply:
        "I don't have that yet in LetGetGo's verified database. Please message our local Kerala desk on WhatsApp and they can check for you.",
      meta: {
        sources: [],
        whatsapp_handoff: buildChatWhatsAppHandoff(rawQuery, pageContext),
        fallback_used: true,
        timed_out: false,
        is_not_found: true,
        provider: "catalogue-guard",
        model: "db-miss"
      }
    };
  }

  const reqTypes = new Set<ChatEntityType>();
  if (
    /\b(?:stays?|hotels?|resorts?|villas?|cottages?|rooms?|lodges?|accommodation)\b/.test(
      qLower
    )
  )
    reqTypes.add("stay");
  if (
    /\b(?:transfers?|cabs?|taxis?|cars?|airport|pickup|drop|cok|trv|how to reach)\b/.test(
      qLower
    )
  )
    reqTypes.add("transfer");
  if (
    /\b(?:packages?|itinerar(?:y|ies)|tours?|days|nights|holidays?)\b/.test(
      qLower
    )
  )
    reqTypes.add("package");
  if (
    /\b(?:eat|food|restaurants?|dining|dishes?|seafood|see|visit|attractions?|places?|beaches?|sanctuar(?:y|ies)|caves?|lakes?|parks?)\b/.test(
      qLower
    )
  )
    reqTypes.add("place");
  if (
    /\b(?:best time|season|about|overview|destinations?|kerala)\b/.test(qLower)
  )
    reqTypes.add("destination");

  const wantsFood =
    /\b(?:eat|food|restaurants?|dining|dishes?|seafood)\b/.test(qLower);
  const wantsSee =
    /\b(?:see|visit|attractions?|parks?|caves?|sanctuar(?:y|ies)|beaches?|lakes?)\b/.test(
      qLower
    );

  const tokens = (qLower.match(/[a-z0-9]{3,}/g) ?? []).filter(
    (t) =>
      ![
        "what",
        "where",
        "when",
        "with",
        "about",
        "kerala",
        "price",
        "cost",
        "best",
        "show",
        "tell",
        "there"
      ].includes(t)
  );

  const all = normalizeBundleRecords(bundle);
  const scored: Array<{ score: number; item: CatalogueItemRecord }> = [];

  for (const item of all) {
    let score = 0;
    const hay = `${item.title} ${item.destination} ${item.summary} ${item.priceText ?? ""}`.toLowerCase();

    if (destSlug) {
      if (item.destinationSlug === destSlug) score += 6;
      else if (hay.includes(destSlug)) score += 3;
      else continue;
    }

    if (reqTypes.size > 0) {
      if (reqTypes.has(item.type)) {
        score += 8;
        if (item.type === "place") {
          const pt = item.meta.place_type;
          if (wantsFood && pt === "food_spot") score += 6;
          if (wantsSee && pt === "attraction") score += 6;
        }
      } else if (destSlug && item.type === "destination") {
        score += 1;
      }
    } else if (destSlug && item.type === "destination") {
      score += 6;
    }

    for (const tok of tokens) {
      if (item.title.toLowerCase().includes(tok)) score += 4;
      else if (hay.includes(tok)) score += 2;
    }

    if (!destSlug && qLower.includes("kerala")) {
      if (reqTypes.size > 0 && reqTypes.has(item.type)) score += 2;
      else if (reqTypes.size === 0 && item.type === "destination") score += 2;
    }

    if (score >= 3) scored.push({ score, item });
  }

  scored.sort((a, b) => b.score - a.score);
  let matched = scored.slice(0, 5).map((s) => s.item);

  if (unverifiedAttr === "opening_hours") {
    matched = matched.filter(
      (r) => Boolean(r.meta.opening_hours_verified) && Boolean(r.meta.opening_hours)
    );
  } else if (unverifiedAttr === "phone_number") {
    matched = matched.filter((r) => Boolean(r.meta.phone_number));
  } else if (unverifiedAttr === "reviews") {
    matched = matched.filter(
      (r) => Number(r.meta.published_review_count ?? 0) > 0
    );
  }

  if (matched.length === 0) {
    return {
      reply:
        "I don't have that yet in LetGetGo's verified database. Please message our local Kerala desk on WhatsApp and they can check for you.",
      meta: {
        sources: [],
        whatsapp_handoff: buildChatWhatsAppHandoff(rawQuery, pageContext),
        fallback_used: true,
        timed_out: false,
        is_not_found: true,
        provider: "catalogue-guard",
        model: "db-miss"
      }
    };
  }

  const lines = matched.slice(0, 3).map((rec, idx) => {
    const priceNote = rec.priceText ? ` — ${rec.priceText}` : "";
    return `${idx + 1}. ${rec.title} (${rec.destination})${priceNote}: ${rec.summary}`;
  });
  if (matched.slice(0, 3).some((m) => m.isSample)) {
    lines.push(
      "Note: Sample prices shown above are demo estimates, not live inventory."
    );
  }

  const seenHrefs = new Set<string>();
  const sources: ChatSourceChip[] = [];
  for (const m of matched) {
    if (seenHrefs.has(m.href)) continue;
    seenHrefs.add(m.href);
    sources.push({
      id: m.id,
      type: m.type,
      label:
        m.isSample && !m.title.toLowerCase().includes("sample")
          ? `${m.title} (Sample)`
          : m.title,
      href: m.href,
      is_sample: m.isSample
    });
  }

  return {
    reply: lines.join("\n"),
    meta: {
      sources: sources.slice(0, 5),
      whatsapp_handoff: null,
      fallback_used: true,
      timed_out: false,
      is_not_found: false,
      provider: "keyword-fallback",
      model: "deterministic"
    }
  };
}
