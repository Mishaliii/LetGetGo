import { requireAdminPortalUser } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { ReviewsClient, type ReviewModerationRow } from "./reviews-client";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = ["pending", "published", "rejected"] as const;
type ReviewStatusFilter = (typeof ALLOWED_STATUSES)[number];

export default async function AdminReviewsPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await requireAdminPortalUser();
  const { status: rawStatus = "pending" } = await searchParams;
  const activeFilter: ReviewStatusFilter = (ALLOWED_STATUSES as readonly string[]).includes(
    rawStatus
  )
    ? (rawStatus as ReviewStatusFilter)
    : "pending";

  let reviews: ReviewModerationRow[] = [];
  const counts: Record<ReviewStatusFilter, number> = {
    pending: 0,
    published: 0,
    rejected: 0
  };
  let loadError: string | null = null;

  try {
    const service = getSupabaseServiceClient();

    const [reviewsRes, placesRes, destsRes, reportsRes] = await Promise.all([
      service
        .from("reviews")
        .select(
          "id, place_id, user_id, rating, title, body, visited_on, verified_visit, status, rejection_reason, created_at"
        )
        .order("created_at", { ascending: false }),
      service.from("places").select("id, name, destination_id"),
      service.from("destinations").select("id, name"),
      service.from("review_reports").select("review_id, status").eq("status", "open")
    ]);

    if (reviewsRes.error) throw new Error(reviewsRes.error.message);
    if (placesRes.error) throw new Error(placesRes.error.message);
    if (destsRes.error) throw new Error(destsRes.error.message);

    const destMap = new Map((destsRes.data ?? []).map((d) => [d.id, d.name]));
    const placeMap = new Map(
      (placesRes.data ?? []).map((p) => [
        p.id,
        {
          name: p.name,
          destinationId: p.destination_id,
          destinationName: destMap.get(p.destination_id) ?? "Destination"
        }
      ])
    );

    const openReportsMap = new Map<string, number>();
    for (const report of reportsRes.data ?? []) {
      openReportsMap.set(report.review_id, (openReportsMap.get(report.review_id) ?? 0) + 1);
    }

    const allReviews = reviewsRes.data ?? [];
    for (const row of allReviews) {
      if (row.status === "pending" || row.status === "published" || row.status === "rejected") {
        counts[row.status] += 1;
      }
    }

    const filtered = allReviews.filter((r) => r.status === activeFilter);
    const userIds = Array.from(new Set(filtered.map((r) => r.user_id)));

    const profileMap = new Map<string, string>();
    if (userIds.length > 0) {
      const { data: profilesData } = await service
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", userIds);

      for (const p of profilesData ?? []) {
        if (p.display_name && p.display_name.trim().length > 0) {
          profileMap.set(p.user_id, p.display_name.trim());
        }
      }
    }

    reviews = filtered.map((r) => {
      const placeInfo = placeMap.get(r.place_id);
      return {
        id: r.id,
        placeId: r.place_id,
        placeName: placeInfo?.name ?? "Place",
        destinationId: placeInfo?.destinationId ?? "",
        destinationName: placeInfo?.destinationName ?? "Destination",
        authorLabel: profileMap.get(r.user_id) ?? `Traveller #${r.user_id.slice(0, 6)}`,
        rating: r.rating,
        title: r.title,
        body: r.body,
        visitedOn: r.visited_on,
        verifiedVisit: r.verified_visit,
        status: r.status,
        rejectionReason: r.rejection_reason,
        openReportCount: openReportsMap.get(r.id) ?? 0,
        createdAt: r.created_at
      };
    });
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load reviews.";
  }

  return (
    <ReviewsClient
      reviews={reviews}
      counts={counts}
      activeFilter={activeFilter}
      isAdmin={session.role === "admin"}
      loadError={loadError}
    />
  );
}
