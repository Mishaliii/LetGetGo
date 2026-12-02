"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Trash2,
  Star,
  BadgeCheck,
  AlertTriangle,
  X
} from "lucide-react";
import { deleteReviewAction, moderateReviewAction } from "./actions";

export interface ReviewModerationRow {
  id: string;
  placeId: string;
  placeName: string;
  destinationId: string;
  destinationName: string;
  authorLabel: string;
  rating: number;
  title: string | null;
  body: string;
  visitedOn: string;
  verifiedVisit: boolean;
  status: "pending" | "published" | "rejected";
  rejectionReason: string | null;
  openReportCount: number;
  createdAt: string;
}

interface ReviewsClientProps {
  reviews: ReviewModerationRow[];
  counts: {
    pending: number;
    published: number;
    rejected: number;
  };
  activeFilter: "pending" | "published" | "rejected";
  isAdmin: boolean;
  loadError: string | null;
}

const TABS: Array<{ id: ReviewsClientProps["activeFilter"]; label: string }> = [
  { id: "pending", label: "Pending" },
  { id: "published", label: "Published" },
  { id: "rejected", label: "Rejected" }
];

export function ReviewsClient({
  reviews,
  counts,
  activeFilter,
  isAdmin,
  loadError
}: ReviewsClientProps) {
  const router = useRouter();
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handlePublish(reviewId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await moderateReviewAction({
        reviewId,
        decision: "published"
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error ?? "Failed to publish review." });
        return;
      }
      setFeedback({ type: "success", text: res.message ?? "Review published." });
      router.refresh();
    });
  }

  function handleRejectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTargetId) return;
    setFeedback(null);

    startTransition(async () => {
      const res = await moderateReviewAction({
        reviewId: rejectTargetId,
        decision: "rejected",
        reason: reason.trim()
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error ?? "Failed to reject review." });
        return;
      }
      setRejectTargetId(null);
      setReason("");
      setFeedback({ type: "success", text: res.message ?? "Review rejected." });
      router.refresh();
    });
  }

  function handleDelete(reviewId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(reviewId);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error ?? "Failed to delete review." });
        return;
      }
      setConfirmDeleteId(null);
      setFeedback({ type: "success", text: res.message ?? "Review deleted." });
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-4">
        <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">Reviews</h1>
        <p className="text-sm text-muted mt-1">
          Moderate traveller reviews. Author ratings, review text, and visit dates are read-only and
          cannot be edited by staff.
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-red/30 bg-red/5 px-4 py-3 text-sm text-red"
        >
          {loadError}
        </div>
      ) : null}

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red/30 bg-red/5 text-red"
              : "border-navy/25 bg-navy/5 text-navy"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reviews by status">
        {TABS.map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <Link
              key={tab.id}
              href={`/admin/reviews?status=${tab.id}`}
              role="tab"
              aria-selected={active}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                active
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-navy border-line hover:bg-ground"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  active ? "bg-white/20 text-white" : "bg-ground text-muted"
                }`}
              >
                {counts[tab.id]}
              </span>
            </Link>
          );
        })}
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-navy">No {activeFilter} reviews right now.</p>
          <p className="text-xs text-muted mt-1">
            New traveller submissions will appear under Pending before becoming public.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              data-testid={`review-row-${review.id}`}
              className="rounded-xl border border-line bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="inline-flex items-center gap-0.5 text-navy"
                      aria-label={`Rated ${review.rating} out of 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating ? "fill-navy text-navy" : "text-line"
                          }`}
                          aria-hidden={true}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-navy">{review.rating}/5</span>
                    {review.verifiedVisit ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-navy/20 bg-navy/5 px-2.5 py-0.5 text-[11px] font-medium text-navy">
                        <BadgeCheck className="w-3.5 h-3.5" aria-hidden={true} />
                        Visited through LetGetGo
                      </span>
                    ) : null}
                    {review.openReportCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red/25 bg-red/5 px-2.5 py-0.5 text-[11px] font-medium text-red">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden={true} />
                        {review.openReportCount} open report{review.openReportCount > 1 ? "s" : ""}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-muted">
                    Place:{" "}
                    {review.destinationId ? (
                      <Link
                        href={`/admin/destinations/${review.destinationId}/places`}
                        className="font-medium text-navy hover:underline"
                      >
                        {review.placeName} ({review.destinationName})
                      </Link>
                    ) : (
                      <span className="font-medium text-navy">{review.placeName}</span>
                    )}
                    {" · "}Author: {review.authorLabel}
                    {" · "}Visited: {review.visitedOn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {review.status !== "published" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handlePublish(review.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-midblue disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden={true} />
                      Publish
                    </button>
                  ) : null}

                  {review.status !== "rejected" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        setRejectTargetId(review.id);
                        setReason("");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-red/30 bg-white px-3 py-1.5 text-xs font-medium text-red hover:bg-red/5 disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden={true} />
                      Reject
                    </button>
                  ) : null}

                  {isAdmin ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmDeleteId(review.id)}
                      aria-label={`Delete review for ${review.placeName}`}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-red hover:bg-red/5 disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden={true} />
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>

              {review.title ? (
                <h2 className="font-display text-sm font-semibold text-ink">{review.title}</h2>
              ) : null}

              <p className="text-sm text-ink leading-relaxed whitespace-pre-line">{review.body}</p>

              {review.rejectionReason ? (
                <p className="rounded-lg border border-red/20 bg-red/5 px-3 py-2 text-xs text-red">
                  Rejection reason: {review.rejectionReason}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {rejectTargetId ? (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-review-title"
        >
          <form
            onSubmit={handleRejectSubmit}
            className="w-full max-w-md rounded-xl border border-line bg-white p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 id="reject-review-title" className="font-display text-base font-semibold text-navy">
                Reject review
              </h2>
              <button
                type="button"
                onClick={() => setRejectTargetId(null)}
                aria-label="Close reject modal"
                className="p-1 text-muted hover:text-navy rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label htmlFor="review-reject-reason" className="block text-xs font-medium text-navy mb-1">
                Reason for rejection <span className="text-red">*</span>
              </label>
              <textarea
                id="review-reject-reason"
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State why this review cannot be published (e.g. spam, off-topic, abusive wording)."
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTargetId(null)}
                className="rounded-full border border-line bg-white px-4 py-1.5 text-xs font-medium text-navy hover:bg-ground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || reason.trim().length < 3}
                className="rounded-full bg-red px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
              >
                {isPending ? "Rejecting..." : "Confirm rejection"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {confirmDeleteId && isAdmin ? (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-review-title"
        >
          <div className="w-full max-w-md rounded-xl border border-line bg-white p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red shrink-0 mt-0.5" aria-hidden={true} />
              <div>
                <h2 id="delete-review-title" className="font-display text-base font-semibold text-navy">
                  Delete review permanently?
                </h2>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Admin-only action. Prefer rejecting with a clear reason unless removal is required.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-full border border-line bg-white px-4 py-1.5 text-xs font-medium text-navy hover:bg-ground"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(confirmDeleteId)}
                className="rounded-full bg-red px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
              >
                {isPending ? "Deleting..." : "Delete review"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
