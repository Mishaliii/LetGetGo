"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  ShieldOff,
  Trash2,
  AlertTriangle,
  X
} from "lucide-react";
import { InlinePhotoUpload } from "../../../../components/inline-photo-upload";
import { deletePhotoAction, moderatePhotoAction } from "./actions";

export interface PhotoTargetOption {
  id: string;
  name: string;
}

export interface PhotoViewRow {
  id: string;
  targetLabel: string;
  storagePath: string;
  previewUrl: string | null;
  altText: string;
  caption: string | null;
  isOwnPhoto: boolean;
  rightsConfirmed: boolean;
  exifStripped: boolean;
  fileSizeBytes: number | null;
  status: "pending" | "published" | "rejected" | "taken_down";
  rejectionReason: string | null;
  photographerCredit: string | null;
  sourceUrl: string | null;
  licenceReference: string | null;
  createdAt: string;
}

interface PhotosClientProps {
  photos: PhotoViewRow[];
  destinations: PhotoTargetOption[];
  places: PhotoTargetOption[];
  activeFilter: "all" | "pending" | "published" | "taken_down" | "rejected";
  isAdmin: boolean;
  loadError: string | null;
}

const FILTERS: Array<{ id: PhotosClientProps["activeFilter"]; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "published", label: "Published" },
  { id: "taken_down", label: "Taken down" },
  { id: "rejected", label: "Rejected" }
];

export function PhotosClient({
  photos,
  destinations,
  places,
  activeFilter,
  isAdmin,
  loadError
}: PhotosClientProps) {
  const router = useRouter();
  const [targetType, setTargetType] = useState<"destination" | "place">(
    destinations.length > 0 ? "destination" : "place"
  );
  const [selectedDestId, setSelectedDestId] = useState<string>(destinations[0]?.id ?? "");
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(places[0]?.id ?? "");
  const [actionTarget, setActionTarget] = useState<{
    id: string;
    decision: "rejected" | "taken_down";
  } | null>(null);
  const [reason, setReason] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeTargetId = targetType === "destination" ? selectedDestId : selectedPlaceId;
  const activeTargetLabel =
    (targetType === "destination" ? destinations : places).find((x) => x.id === activeTargetId)
      ?.name ?? "Selected item";

  function handlePublish(mediaId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await moderatePhotoAction({ mediaId, decision: "published" });
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Photo published." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to publish photo." });
      }
    });
  }

  function handleConfirmModeration(e: React.FormEvent) {
    e.preventDefault();
    if (!actionTarget) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await moderatePhotoAction({
        mediaId: actionTarget.id,
        decision: actionTarget.decision,
        reason
      });
      setActionTarget(null);
      setReason("");
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Moderation saved." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Moderation failed." });
      }
    });
  }

  function handleDelete(mediaId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePhotoAction(mediaId);
      setConfirmDeleteId(null);
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Photo deleted." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Delete failed." });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-5">
        <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
          Photos
        </h1>
        <p className="text-sm text-muted mt-1">
          Upload EXIF-stripped photos (jpg, png, webp up to 8 MB), moderate pending submissions, or take down published photos immediately.
        </p>
      </div>

      {loadError && (
        <div role="alert" className="bg-red/10 border border-red text-red rounded-xl p-4 text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-4 border text-sm flex items-start justify-between gap-3 ${
            feedback.type === "error"
              ? "bg-red/10 border-red text-red"
              : "bg-monsoon/10 border-monsoon text-monsoon"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status message"
            className="p-0.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Upload Section */}
      <section className="bg-white border border-line rounded-xl p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-navy">
          Upload new photo
        </h2>

        {destinations.length === 0 && places.length === 0 ? (
          <p className="text-xs text-muted">
            Create a destination or place first before uploading photos.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="upload-target-type" className="block text-xs font-medium text-ink mb-1">
                  Attach to
                </label>
                <select
                  id="upload-target-type"
                  value={targetType}
                  onChange={(e) =>
                    setTargetType(e.target.value === "place" ? "place" : "destination")
                  }
                  className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                >
                  <option value="destination" disabled={destinations.length === 0}>
                    Destination
                  </option>
                  <option value="place" disabled={places.length === 0}>
                    Place
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="upload-target-item" className="block text-xs font-medium text-ink mb-1">
                  {targetType === "destination" ? "Choose destination" : "Choose place"}
                </label>
                {targetType === "destination" ? (
                  <select
                    id="upload-target-item"
                    value={selectedDestId}
                    onChange={(e) => setSelectedDestId(e.target.value)}
                    className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    id="upload-target-item"
                    value={selectedPlaceId}
                    onChange={(e) => setSelectedPlaceId(e.target.value)}
                    className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    {places.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {activeTargetId && (
              <InlinePhotoUpload
                targetType={targetType}
                targetId={activeTargetId}
                targetLabel={activeTargetLabel}
                onUploaded={() => router.refresh()}
              />
            )}
          </>
        )}
      </section>

      {/* Filter Pills */}
      <nav aria-label="Photo status filter" className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const active = activeFilter === f.id;
          return (
            <Link
              key={f.id}
              href={f.id === "all" ? "/admin/photos" : `/admin/photos?status=${f.id}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                active
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-ink border-line hover:bg-ground"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {/* Moderation Reason Prompt */}
      {actionTarget && (
        <form
          onSubmit={handleConfirmModeration}
          className="bg-white border border-red rounded-xl p-4 space-y-3"
        >
          <p className="text-sm font-semibold text-navy">
            {actionTarget.decision === "taken_down"
              ? "Take down photo immediately"
              : "Reject photo submission"}
          </p>
          <div>
            <label htmlFor="photo-moderation-reason" className="block text-xs font-medium text-ink mb-1">
              Reason *
            </label>
            <input
              id="photo-moderation-reason"
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Rights unverified or wrong location"
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-red text-white px-4 py-1.5 text-xs font-medium hover:bg-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {isPending ? "Saving..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActionTarget(null);
                setReason("");
              }}
              className="rounded-full border border-line bg-white px-4 py-1.5 text-xs text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Photo Cards */}
      {!loadError && photos.length === 0 ? (
        <div className="bg-white border border-line rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-navy">No photos found</p>
          <p className="text-xs text-muted mt-1">
            Upload a photo above or switch status filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {photos.map((m) => (
            <article
              key={m.id}
              data-testid={`photo-card-${m.id}`}
              className="bg-white border border-line rounded-xl p-4 flex flex-col sm:flex-row gap-4"
            >
              <div className="relative w-full sm:w-36 h-32 rounded-lg overflow-hidden bg-ground border border-line shrink-0">
                {m.previewUrl ? (
                  <Image
                    src={m.previewUrl}
                    alt={m.altText || "Uploaded photo"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted px-2 text-center">
                    Preview unavailable
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                        m.status === "published"
                          ? "bg-monsoon/10 border-monsoon/30 text-monsoon"
                          : m.status === "pending"
                            ? "bg-ground border-line text-navy"
                            : "bg-red/10 border-red/30 text-red"
                      }`}
                    >
                      {m.status}
                    </span>
                    {m.exifStripped && (
                      <span className="text-[11px] text-muted border border-line rounded-full px-2 py-0.5">
                        EXIF stripped
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-navy truncate">{m.targetLabel}</p>
                  <p className="text-xs text-ink">Alt: {m.altText}</p>
                  <p className="text-[11px] text-muted">
                    {m.isOwnPhoto
                      ? "Own photo"
                      : `${m.photographerCredit ?? "Unknown"} · ${m.licenceReference ?? "No licence"}`}
                  </p>
                  {m.rejectionReason && (
                    <p className="text-[11px] text-red">Note: {m.rejectionReason}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line/70">
                  {m.status !== "published" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handlePublish(m.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-monsoon bg-white px-3 py-1 text-xs font-medium text-monsoon hover:bg-monsoon/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Publish
                    </button>
                  )}

                  {(m.status === "published" || m.status === "pending") && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        setActionTarget({ id: m.id, decision: "taken_down" });
                        setReason("");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-red bg-white px-3 py-1 text-xs font-medium text-red hover:bg-red/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                      Takedown
                    </button>
                  )}

                  {m.status === "pending" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        setActionTarget({ id: m.id, decision: "rejected" });
                        setReason("");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Reject
                    </button>
                  )}

                  {isAdmin &&
                    (confirmDeleteId === m.id ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(m.id)}
                        className="rounded-full bg-red text-white px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(m.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-red bg-white px-3 py-1 text-xs font-medium text-red hover:bg-red/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
