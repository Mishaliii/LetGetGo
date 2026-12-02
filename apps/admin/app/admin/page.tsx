import Link from "next/link";
import {
  Users,
  MapPin,
  Package,
  Building2,
  CarFront,
  CalendarCheck2,
  AlertTriangle,
  ArrowRight
} from "lucide-react";
import { requireAdminPortalUser } from "../../lib/auth";
import { getSupabaseServiceClient } from "../../lib/supabase-admin";

export const dynamic = "force-dynamic";

interface MetricResult {
  key: string;
  label: string;
  value: number | null;
  note: string;
  href?: string;
  icon: "users" | "destinations" | "packages" | "stays" | "routes" | "bookings";
  error?: string;
}

function MetricIcon({ name }: { name: MetricResult["icon"] }) {
  const cls = "w-5 h-5 text-navy";
  switch (name) {
    case "users":
      return <Users className={cls} aria-hidden="true" />;
    case "destinations":
      return <MapPin className={cls} aria-hidden="true" />;
    case "packages":
      return <Package className={cls} aria-hidden="true" />;
    case "stays":
      return <Building2 className={cls} aria-hidden="true" />;
    case "routes":
      return <CarFront className={cls} aria-hidden="true" />;
    case "bookings":
      return <CalendarCheck2 className={cls} aria-hidden="true" />;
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

    // Supabase GoTrue includes `total` on listUsers response when available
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

    const [usersRes, destinationsRes, staysRes, routesRes, bookingsRes] = await Promise.all([
      fetchAuthUserCount(),
      service.from("destinations").select("id", { count: "exact", head: true }),
      service
        .from("supplier_listings")
        .select("id", { count: "exact", head: true })
        .eq("listing_type", "stay"),
      service.from("transfer_routes").select("id", { count: "exact", head: true }),
      service.from("bookings").select("id", { count: "exact", head: true })
    ]);

    metrics = [
      {
        key: "users",
        label: "Users",
        value: usersRes.count,
        note:
          usersRes.error
            ? "Failed to load"
            : usersRes.count === 0
              ? "No registered users yet"
              : "Total registered accounts",
        href: session.role === "admin" ? "/admin/users" : undefined,
        icon: "users",
        error: usersRes.error
      },
      {
        key: "destinations",
        label: "Destinations",
        value: destinationsRes.error ? null : (destinationsRes.count ?? 0),
        note:
          destinationsRes.error
            ? "Failed to load"
            : (destinationsRes.count ?? 0) === 0
              ? "No destinations in database"
              : "Active & draft destinations",
        href: "/admin/section/destinations",
        icon: "destinations",
        error: destinationsRes.error?.message
      },
      {
        key: "packages",
        label: "Packages",
        value: 0,
        note: "No packages table yet (next slice)",
        href: "/admin/section/packages",
        icon: "packages"
      },
      {
        key: "stays",
        label: "Stays",
        value: staysRes.error ? null : (staysRes.count ?? 0),
        note:
          staysRes.error
            ? "Failed to load"
            : (staysRes.count ?? 0) === 0
              ? "No stays in database yet"
              : "Supplier stay listings",
        href: "/admin/section/stays",
        icon: "stays",
        error: staysRes.error?.message
      },
      {
        key: "routes",
        label: "Transfer routes",
        value: routesRes.error ? null : (routesRes.count ?? 0),
        note:
          routesRes.error
            ? "Failed to load"
            : (routesRes.count ?? 0) === 0
              ? "No transfer routes in database"
              : "Configured transfer routes",
        href: "/admin/section/cars-and-transfers",
        icon: "routes",
        error: routesRes.error?.message
      },
      {
        key: "bookings",
        label: "Bookings",
        value: bookingsRes.error ? null : (bookingsRes.count ?? 0),
        note:
          bookingsRes.error
            ? "Failed to load"
            : (bookingsRes.count ?? 0) === 0
              ? "No bookings yet"
              : "Total booking requests",
        href: "/admin/section/bookings",
        icon: "bookings",
        error: bookingsRes.error?.message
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
            Dashboard
          </h1>
          <p className="text-sm text-muted mt-1">
            Live database counts across users, Kerala destinations, transfers, and bookings.
          </p>
        </div>

        <div className="text-xs text-muted bg-white border border-line rounded-full px-3.5 py-1.5 self-start sm:self-auto">
          Signed in as <span className="font-medium text-ink">{session.email}</span> ({session.role})
        </div>
      </div>

      {!serviceAvailable && (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red rounded-xl p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">Unable to load dashboard metrics</p>
            <p className="text-xs mt-1">{serviceErrorMessage}</p>
          </div>
        </div>
      )}

      {serviceAvailable && metricErrors.length > 0 && (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red rounded-xl p-4 flex items-start gap-3"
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
        <section aria-label="Platform database counts">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map((item) => (
              <div
                key={item.key}
                className="bg-white border border-line rounded-xl p-5 flex flex-col justify-between gap-4"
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
                  <div className="w-10 h-10 rounded-lg bg-ground border border-line flex items-center justify-center shrink-0">
                    <MetricIcon name={item.icon} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-line/70">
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
