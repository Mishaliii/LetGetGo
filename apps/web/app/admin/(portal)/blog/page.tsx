import { requireAdminPortalUser } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await requireAdminPortalUser();
  const service = getSupabaseServiceClient();

  const { data, error } = await service
    .from("journal_articles")
    .select("id, slug, title, subtitle, status, published_at, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  const rows = data ?? [];

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          Blog Posts
        </h1>
        <span className="text-xs text-muted tabular-nums">{rows.length} rows</span>
      </div>

      {error ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-4 text-xs">
          {error.message}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted py-4">
          No journal articles stored in the database yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Title</th>
                <th className="py-2.5 px-3 font-semibold">Slug</th>
                <th className="py-2.5 px-3 font-semibold">Subtitle</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post) => (
                <tr key={post.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3 font-medium text-ink">{post.title}</td>
                  <td className="py-2.5 px-3 font-mono text-xs text-muted">{post.slug}</td>
                  <td className="py-2.5 px-3 text-xs text-muted">{post.subtitle || "—"}</td>
                  <td className="py-2.5 px-3 text-xs font-semibold text-navy">{post.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
