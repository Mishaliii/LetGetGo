import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Package,
  Building2,
  CarFront,
  CalendarCheck2,
  Camera,
  ArrowLeft
} from "lucide-react";
import { requireAdminPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

const SECTION_META: Record<
  string,
  {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  }
> = {
  destinations: {
    title: "Destinations and places",
    description: "Manage Kerala destinations, attractions, and food spots.",
    icon: MapPin
  },
  packages: {
    title: "Packages",
    description: "Create and curate multi-day Kerala travel packages.",
    icon: Package
  },
  stays: {
    title: "Stays",
    description: "Manage partner properties, rooms, and verified stay listings.",
    icon: Building2
  },
  "cars-and-transfers": {
    title: "Cars and transfers",
    description: "Configure fixed-price transfer routes, vehicles, and fares.",
    icon: CarFront
  },
  bookings: {
    title: "Bookings",
    description: "Review and confirm customer booking requests.",
    icon: CalendarCheck2
  },
  photos: {
    title: "Photos",
    description: "Moderate editorial and traveller photos for destinations and places.",
    icon: Camera
  }
};

export default async function AdminSectionPlaceholderPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdminPortalUser();
  const { slug } = await params;
  const meta = SECTION_META[slug];

  if (!meta) {
    notFound();
  }

  const Icon = meta.icon;

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-4">
        <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
          {meta.title}
        </h1>
        <p className="text-sm text-muted mt-1">{meta.description}</p>
      </div>

      <section className="bg-white border border-line rounded-xl p-6 sm:p-8 max-w-xl">
        <div className="w-11 h-11 rounded-lg bg-ground border border-line text-navy flex items-center justify-center mb-4">
          <Icon className="w-5 h-5" aria-hidden={true} />
        </div>

        <h2 className="font-display text-lg font-semibold text-navy">
          Coming in the next slice
        </h2>
        <p className="text-sm text-muted mt-2 leading-relaxed">
          This workspace is queued for the next admin build slice. Only Dashboard and Users management are active in Slice C12a.
        </p>

        <div className="mt-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden={true} />
            Return to Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
