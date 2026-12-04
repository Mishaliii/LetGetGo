import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge, WhatsAppButton } from "@letgetgo/ui";
import { getWebSupabaseClient } from "../../lib/catalogue";
import { SAMPLE_PACKAGE_CARDS } from "../../lib/demo-adapter";
import { LabelledPlaceholder } from "../../components/labelled-placeholder";
import { DemoBanner } from "../../components/demo-banner";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";
import { RecentViewItem } from "../../components/recent-view-tracker";
import { getApprovedPhoto } from "../../lib/photo-manifest";
import { MapPin, Sparkles } from "lucide-react";

interface PackagesPageProps {
  searchParams: Promise<{
    loc?: string;
    destination?: string;
    category?: string;
  }>;
}

interface DbPackageRow {
  id: string;
  slug: string;
  title: string;
  destination: string;
  duration_days: number;
  base_price_paise: number;
  description: string;
  status: string;
  hero_image_url?: string | null;
}

interface DisplayPackage {
  id: string;
  title: string;
  destination: string;
  duration: string;
  priceText: string;
  description: string;
  isDemo: boolean;
  heroImageUrl?: string | null;
  targetUrl: string;
}

const LOCATION_SLUG_LABELS: Record<string, string> = {
  alappuzha: "Alappuzha",
  kochi: "Kochi and Fort Kochi",
  "fort-kochi": "Kochi and Fort Kochi",
  "kochi-fort-kochi": "Kochi and Fort Kochi",
  "kochi-and-fort-kochi": "Kochi and Fort Kochi",
  kovalam: "Kovalam",
  kumarakom: "Kumarakom",
  munnar: "Munnar",
  varkala: "Varkala",
  wayanad: "Wayanad"
};

function formatLocationTitle(raw: string): string {
  const normalizedKey = raw
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (LOCATION_SLUG_LABELS[normalizedKey]) {
    return LOCATION_SLUG_LABELS[normalizedKey];
  }

  return raw
    .replace(/[-_]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && lower === "and") return "and";
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const params = await searchParams;
  const rawLoc = (params.loc || params.destination || params.category || "").trim();
  const displayLoc = rawLoc ? formatLocationTitle(rawLoc) : "";

  // Read-only query for real published database rows
  let dbPackages: DbPackageRow[] = [];
  try {
    const supabase = await getWebSupabaseClient();
    const { data, error } = await supabase
      .from("packages" as unknown as "destinations")
      .select("id, slug, title, destination, duration_days, base_price_paise, description, status, hero_image_url")
      .eq("status", "published");

    if (!error && Array.isArray(data)) {
      dbPackages = data as unknown as DbPackageRow[];
    }
  } catch {
    dbPackages = [];
  }

  // Use database packages if available; otherwise use the shared SAMPLE_PACKAGE_CARDS (labelled Sample)
  const packagesList: DisplayPackage[] =
    dbPackages.length > 0
      ? dbPackages.map((pkg) => {
          const destSlug = pkg.destination
            .toLowerCase()
            .replace(/&/g, "and")
            .split(/\s+/)[0] || "kerala";
          const fallbackPhoto =
            getApprovedPhoto(`${destSlug}-card`)?.path ||
            getApprovedPhoto(`${destSlug}-hero`)?.path ||
            getApprovedPhoto("kochi-card")?.path ||
            null;
          return {
            id: pkg.id,
            title: pkg.title,
            destination: pkg.destination,
            duration: `${pkg.duration_days} Days`,
            priceText: `₹ ${(pkg.base_price_paise / 100).toLocaleString("en-IN")}`,
            description: pkg.description,
            isDemo: false,
            heroImageUrl: pkg.hero_image_url || fallbackPhoto,
            targetUrl: `/plan?destination=${encodeURIComponent(pkg.destination)}`
          };
        })
      : SAMPLE_PACKAGE_CARDS.map((pkg) => ({
          id: pkg.id,
          title: pkg.title,
          destination: pkg.category,
          duration: pkg.duration || "4 Days / 3 Nights",
          priceText: pkg.priceText,
          description: pkg.description,
          isDemo: true,
          heroImageUrl: pkg.imageUrl || null,
          targetUrl: `/plan?destination=${encodeURIComponent(pkg.category)}`
        }));

  // Filter by location query if provided (using both raw query and canonical Title Case match)
  const filteredPackages = rawLoc
    ? packagesList.filter((p) => {
        const destLower = p.destination.toLowerCase();
        const titleLower = p.title.toLowerCase();
        const rawLower = rawLoc.replace(/[-_]+/g, " ").toLowerCase();
        const displayLower = displayLoc.toLowerCase();
        return (
          destLower.includes(displayLower) ||
          destLower.includes(rawLower) ||
          titleLower.includes(displayLower) ||
          titleLower.includes(rawLower)
        );
      })
    : packagesList;

  const recentHref = rawLoc ? `/packages?loc=${encodeURIComponent(rawLoc)}` : "/packages";
  const recentTitle =
    filteredPackages.length === 1
      ? filteredPackages[0]!.title
      : displayLoc
      ? `${displayLoc} Packages`
      : "Kerala Holiday Packages";
  const recentSubtitle =
    filteredPackages.length === 1
      ? `${filteredPackages[0]!.destination}, Kerala`
      : filteredPackages[0]?.title || "Curated Kerala Packages";
  const recentImage = filteredPackages[0]?.heroImageUrl || null;

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins selection:bg-navy selection:text-white">
      <RecentViewItem
        href={recentHref}
        title={recentTitle}
        subtitle={recentSubtitle}
        imageUrl={recentImage}
      />
      <Header variant="inner" />
      <CategoryPills activeCategory="Packages" />
      {packagesList.some((p) => p.isDemo) && (
        <DemoBanner itemType="package fares or availability" />
      )}

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
        {/* Header Breadcrumb & Title */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy">Holiday Packages</Badge>
            <span className="text-xs text-muted font-medium">Fixed-price transfers + sample stays</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy">
            {displayLoc ? `Kerala Packages: ${displayLoc}` : "Kerala Holiday Packages"}
          </h1>
          <p className="text-xs sm:text-sm text-muted max-w-2xl leading-relaxed">
            Sample travel packages combining fixed-price road transfers, stays, and local experiences across Kerala.
          </p>
        </div>

        {/* Packages Grid: Real DB rows or Sample Packages (labelled Sample) */}
        {filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                data-testid="package-card"
                className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="w-full aspect-4/3 relative">
                  <LabelledPlaceholder
                    title={pkg.title}
                    category={pkg.destination}
                    caption={`${pkg.destination}, Kerala`}
                    src={pkg.heroImageUrl}
                    isDemo={pkg.isDemo}
                    aspect="h-full"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <MapPin className="w-3.5 h-3.5 text-red shrink-0" />
                      <span>{pkg.destination} • {pkg.duration}</span>
                    </div>
                    <h2 className="text-base font-bold text-navy leading-snug">
                      {pkg.title}
                    </h2>
                    <p className="text-xs text-muted line-clamp-2">
                      {pkg.description}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-line flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted block">From</span>
                      <span className="text-sm font-bold text-navy font-mono">
                        {pkg.priceText}
                      </span>
                    </div>
                    <Link
                      href={pkg.targetUrl}
                      className="px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors"
                    >
                      Plan Trip
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty message appears only when there are really zero matches */
          <div className="bg-ground rounded-2xl border border-line p-8 sm:p-10 text-center space-y-4 max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-navy/10 text-navy flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 text-navy" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg sm:text-xl font-bold text-navy">
                More packages coming. Ask Local Desk.
              </h2>
              <p className="text-xs sm:text-sm text-muted max-w-md mx-auto leading-relaxed">
                For customized private itineraries, our Kerala desk coordinates drivers and stays directly on WhatsApp.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <WhatsAppButton
                options={{
                  phoneNumber: "+919400000000",
                  message: displayLoc
                    ? `Hello LetGetGo team, I am inquiring about available tour packages for ${displayLoc}.`
                    : "Hello LetGetGo team, I am inquiring about available Kerala tour packages."
                }}
                variant="primary"
                size="md"
                label="Ask Local Desk on WhatsApp"
                className="w-full sm:w-auto rounded-full shadow-xs"
              />
              <Link
                href="/plan"
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-line bg-white text-navy text-xs font-semibold hover:border-navy transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Build Custom Plan with AI</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      <ContextualWhatsApp pageContext="inquiring about Kerala holiday packages" />
      <Footer />
    </div>
  );
}
