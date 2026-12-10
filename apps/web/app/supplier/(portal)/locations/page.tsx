import { getAdminServerClient, requireSupplierPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function SupplierLocationsPage() {
  await requireSupplierPortalUser();
  const supabase = await getAdminServerClient();

  const { data, error } = await supabase
    .from("destinations")
    .select("id, slug, name, district, status")
    .eq("status", "published")
    .order("name", { ascending: true });

  const rows = data ?? [];

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          Locations
        </h1>
        <span className="text-xs text-muted tabular-nums">{rows.length} published</span>
      </div>

      {error ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-4 text-xs">
          {error.message}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted py-4">No published Kerala destinations found.</p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Destination</th>
                <th className="py-2.5 px-3 font-semibold">District</th>
                <th className="py-2.5 px-3 font-semibold">Slug</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3 font-medium text-ink">{d.name}</td>
                  <td className="py-2.5 px-3 text-xs text-muted">{d.district || "—"}</td>
                  <td className="py-2.5 px-3 font-mono text-xs text-muted">{d.slug}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
