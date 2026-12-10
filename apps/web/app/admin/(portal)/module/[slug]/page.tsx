import Link from "next/link";
import { requireAdminPortalUser } from "../../../../../lib/auth";

export const dynamic = "force-dynamic";

const MODULE_DESCRIPTIONS: Record<string, { title: string; detail: string }> = {
  updates: {
    title: "System Updates",
    detail: "No system updates table is present in the database yet."
  },
  "general-settings": {
    title: "General Settings",
    detail: "Site configuration lives in environment variables; no settings table exists in the database yet."
  },
  currencies: {
    title: "Currencies",
    detail: "All pricing is currently fixed in INR (integer paise). Multi-currency tables are not in the schema yet."
  },
  "payment-gateways": {
    title: "Payment Gateways",
    detail: "Razorpay keys are configured in environment variables; no gateway settings table exists yet."
  },
  "social-connections": {
    title: "Social Connections",
    detail: "No OAuth/social settings table is present in the database yet."
  },
  widget: {
    title: "Widget Settings",
    detail: "No admin widget configuration table is present in the database yet."
  },
  "homepage-sliders": {
    title: "Homepage Sliders",
    detail: "Public hero photos are governed via apps/web/public/photos/manifest.json and docs/photo-log.csv."
  },
  "email-templates": {
    title: "Email Templates",
    detail: "Transactional emails run through Resend; no template editor table exists yet."
  },
  "sms-settings": {
    title: "SMS API Settings",
    detail: "No SMS provider settings table exists in the database yet."
  },
  backup: {
    title: "Database Backup",
    detail: "Database backups are managed through Supabase Project Backups."
  },
  "ban-ip": {
    title: "IP Access Rules",
    detail: "No IP ban table exists; user deactivation is managed under Login Registration."
  },
  "hotel-rooms": {
    title: "Hotel Rooms",
    detail: "No separate rooms table is present in Supabase; stay listings are managed under Hotels."
  },
  "hotel-extras": {
    title: "Hotel Extras",
    detail: "No hotel extras table is present in the database yet."
  },
  "hotel-settings": {
    title: "Hotel Settings",
    detail: "Hotel provider mode (demo or partner) is selected via HOTEL_PROVIDER."
  },
  "flight-settings": {
    title: "Flight Settings",
    detail: "Flight provider mode (demo or partner) is selected via FLIGHT_PROVIDER."
  },
  "flight-countries": {
    title: "Flight Countries",
    detail: "No countries reference table is present in the database yet."
  },
  "boats-add": {
    title: "Add Boat",
    detail: "Manage activity and houseboat listings under Boats."
  },
  "boats-extras": {
    title: "Boat Extras",
    detail: "No boat extras table is present in the database yet."
  },
  "boats-settings": {
    title: "Boat Settings",
    detail: "No boat settings table is present in the database yet."
  },
  "rental-extras": {
    title: "Rental Extras",
    detail: "Fixed-price transfer inclusions and fares are managed under Rental."
  },
  "rental-settings": {
    title: "Rental Settings",
    detail: "Transfer provider mode is configured via TRANSFER_PROVIDER."
  },
  "tours-extras": {
    title: "Tours Extras",
    detail: "No tour extras table is present in the database yet."
  },
  "tours-settings": {
    title: "Tours Settings",
    detail: "No tour settings table is present in the database yet."
  },
  "visa-settings": {
    title: "Visa Settings",
    detail: "No visa settings table is present in the database yet."
  },
  "visa-bookings": {
    title: "Visa Bookings",
    detail: "No visa bookings table is present in the database yet."
  },
  "blog-categories": {
    title: "Blog Categories",
    detail: "Article categories are stored as a text column on journal_articles under Blog -> Posts."
  },
  "blog-settings": {
    title: "Blog Settings",
    detail: "No blog settings table is present in the database yet."
  },
  offers: {
    title: "Offers",
    detail: "No dedicated offers table is present in the database yet."
  },
  coupons: {
    title: "Coupons",
    detail: "No coupons table is present in the database yet."
  },
  newsletter: {
    title: "Newsletter",
    detail: "No newsletter subscribers table is present in the database yet."
  }
};

export default async function AdminModuleEmptyPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdminPortalUser();
  const { slug } = await params;
  const info = MODULE_DESCRIPTIONS[slug] ?? {
    title: slug.replace(/-/g, " "),
    detail: "No database table exists for this legacy module yet."
  };

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink capitalize">
        {info.title}
      </h1>

      <div className="border border-line bg-ground p-4 text-sm text-ink">
        <p>{info.detail}</p>
        <p className="text-xs text-muted mt-2">
          No placeholder records or fake counts are displayed here.
        </p>
      </div>

      <div>
        <Link
          href="/admin"
          className="inline-flex items-center border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
