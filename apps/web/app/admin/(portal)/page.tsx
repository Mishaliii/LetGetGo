import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  ImageIcon,
  MapPin,
  Star,
  Users
} from "lucide-react";
import { requireAdminPortalUser } from "../../../lib/auth";
import { getSupabaseServiceClient } from "../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

interface MetricResult {
  key: string;
  label: string;
  value: number | null;
  note: string;
  href?: string;
  icon: "destinations" | "places" | "photos" | "reviews" | "users";
  error?: string;
}

function MetricIcon({ name }: { name: MetricResult["icon"] }) {
  const cls = "w-5 h-5 text-navy";
  switch (name) {
    case "destinations":
      return <MapPin className={cls} aria-hidden="true" />;
    case "places":
      return <Compass className={cls} aria-hidden="true" />;
    case "photos":
      return <ImageIcon className={cls} aria-hidden="true" />;
    case "reviews":
      return <Star className={cls} aria-hidden="true" />;
    case "users":
      return <Users className={cls} aria-hidden="true" />;
  }
}

async function fetchAuthUserCount(): Promise<{ count: number | null; error?: string }> {
  try {
    const service = getSupabaseServiceClient();
    const { data, error } = await service.auth.admin.listUsers({
      page: 1,
      perPage: 1
    });

    if (error) {
      return { count: null, error: error.message };
    }

    const totalValue =
      typeof (data as { total?: unknown }).total === "number"
        ? (data as { total: number }).total
        : data.users.length;

    return { count: totalValue };
  } catch (err) {
    return {
      count: null,
      error: err instanceof Error ? err.message : "Could not load users count"
    };
  }
}

export default async function AdminDashboardPage() {
  const session = await requireAdminPortalUser();

  let serviceAvailable = true;
  let serviceErrorMessage: string | null = null;
  let metrics: MetricResult[] = [];

  try {
    const service = getSupabaseServiceClient();

    const [destinationsRes, placesRes, photosWaitingRes, reviewsWaitingRes, usersRes] =
      await Promise.all([
        service.from("destinations").select("id", { count: "exact", head: true }),
        service.from("places").select("id", { count: "exact", head: true }),
        service
          .from("place_media")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        service
          .from("reviews")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        fetchAuthUserCount()
      ]);

    metrics = [
      {
        key: "destinations",
        label: "Destinations",
        value: destinationsRes.error ? null : (destinationsRes.count ?? 0),
        note: destinationsRes.error
          ? "Failed to load"
          : (destinationsRes.count ?? 0) === 0
            ? "No destinations in database"
            : "Published and draft destinations",
        href: "/admin/destinations",
        icon: "destinations",
        error: destinationsRes.error?.message
      },
      {
        key: "places",
        label: "Places",
        value: placesRes.error ? null : (placesRes.count ?? 0),
        note: placesRes.error
          ? "Failed to load"
          : (placesRes.count ?? 0) === 0
            ? "No places in database"
            : "Attractions and food spots",
        href: "/admin/destinations",
        icon: "places",
        error: placesRes.error?.message
      },
      {
        key: "photos-waiting",
        label: "Photos waiting",
        value: photosWaitingRes.error ? null : (photosWaitingRes.count ?? 0),
        note: photosWaitingRes.error
          ? "Failed to load"
          : (photosWaitingRes.count ?? 0) === 0
            ? "No photos waiting for review"
            : "Pending photo moderation",
        href: "/admin/photos",
        icon: "photos",
        error: photosWaitingRes.error?.message
      },
      {
        key: "reviews-waiting",
        label: "Reviews waiting",
        value: reviewsWaitingRes.error ? null : (reviewsWaitingRes.count ?? 0),
        note: reviewsWaitingRes.error
          ? "Failed to load"
          : (reviewsWaitingRes.count ?? 0) === 0
            ? "No reviews waiting for review"
            : "Pending review moderation",
        href: "/admin/reviews",
        icon: "reviews",
        error: reviewsWaitingRes.error?.message
      },
      {
        key: "users",
        label: "Users",
        value: usersRes.count,
        note: usersRes.error
          ? "Failed to load"
          : usersRes.count === 0
            ? "No registered users yet"
            : "Total registered accounts",
        href: session.role === "admin" ? "/admin/users" : undefined,
        icon: "users",
        error: usersRes.error
      }
    ];
  } catch (err) {
    serviceAvailable = false;
    serviceErrorMessage =
      err instanceof Error
        ? err.message
        : "Unable to connect to Supabase to load dashboard counts.";
  }

  const metricErrors = metrics.filter((m) => Boolean(m.error));
  const greeting = session.role === "admin" ? "Hi Admin!" : "Hi Editor!";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-navy">
          Dashboard
        </h1>
        <p className="text-xs text-muted">
          Signed in as <span className="font-medium text-ink">{session.email}</span>
        </p>
      </div>

      {/* Legacy 2-card overview row */}
      <section aria-label="Welcome and tools" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-line p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{greeting}</h2>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Manage Kerala destinations, attractions, food spots, traveller photo approvals, review moderation, and fixed-price transfers from this workspace.
            </p>
          </div>

          <div className="pt-3 border-t border-line flex flex-wrap gap-3">
            <Link
              href="/admin/destinations"
              className="inline-flex items-center gap-2 bg-ink text-white px-4 py-2 text-xs font-medium hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Open Destinations
            </Link>
            <Link
              href="/admin/photos"
              className="inline-flex items-center gap-2 border border-line bg-white text-ink px-4 py-2 text-xs font-medium hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Moderation Queues
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-line p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Management Tools</h2>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Quick links to active modules backed by Supabase. Sections marked Soon show an honest empty state until their database tables ship.
            </p>
          </div>

          <ul className="space-y-2 text-xs border-t border-line pt-3">
            <li>
              <Link href="/admin/photos" className="text-blue hover:underline font-medium">
                Photos moderation queue
              </Link>
            </li>
            <li>
              <Link href="/admin/reviews" className="text-blue hover:underline font-medium">
                Reviews moderation queue
              </Link>
            </li>
            <li>
              <Link href="/admin/transfers" className="text-blue hover:underline font-medium">
                Cars and Transfers pricing
              </Link>
            </li>
            {session.role === "admin" ? (
              <li>
                <Link href="/admin/users" className="text-blue hover:underline font-medium">
                  Users and Roles directory
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      {!serviceAvailable && (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">Unable to load dashboard counts</p>
            <p className="text-xs mt-1">{serviceErrorMessage}</p>
          </div>
        </div>
      )}

      {serviceAvailable && metricErrors.length > 0 && (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs">
            <p className="font-semibold">Some database counts could not be fetched</p>
            <p className="mt-0.5">
              Affected sections: {metricErrors.map((m) => m.label).join(", ")}
            </p>
          </div>
        </div>
      )}

      {serviceAvailable && (
        <section aria-label="Live database counts">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {metrics.map((item) => (
              <div
                key={item.key}
                className="bg-white border border-line p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                      {item.label}
                    </p>
                    <p
                      data-testid={`metric-count-${item.key}`}
                      className="font-display text-3xl font-semibold text-navy mt-2 tabular-nums"
                    >
                      {item.value === null ? "—" : item.value}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded bg-ground border border-line flex items-center justify-center shrink-0">
                    <MetricIcon name={item.icon} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-line">
                  <span className={`text-xs ${item.error ? "text-red" : "text-muted"}`}>
                    {item.note}
                  </span>

                  {item.href && (
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue hover:underline shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      Open
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
