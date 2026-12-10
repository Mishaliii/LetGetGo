import Link from "next/link";
import { requireSupplierPortalUser } from "../../../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function SupplierModuleEmptyPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireSupplierPortalUser();
  const { slug } = await params;

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink capitalize">
        {slug.replace(/-/g, " ")}
      </h1>
      <div className="border border-line bg-ground p-4 text-sm text-ink">
        <p>No separate database table exists for this legacy supplier section yet.</p>
        <p className="text-xs text-muted mt-1">
          Use Manage Hotels or Manage Tours to create and manage your inventory.
        </p>
      </div>
      <Link
        href="/supplier"
        className="inline-flex items-center border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
