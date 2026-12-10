"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Camera,
  AlertTriangle,
  CheckCircle2,
  X
} from "lucide-react";
import {
  deletePlaceAction,
  savePlaceAction,
  togglePlacePublishAction
} from "./actions";
import { InlinePhotoUpload } from "../../../../../../components/inline-photo-upload";
import { PlaceForm, type PlaceFormState } from "../../../../../../components/place-form";

export interface PlaceRow {
  id: string;
  destination_id: string;
  place_type: "attraction" | "food_spot";
  name: string;
  slug: string;
  name_ml: string | null;
  area: string | null;
  description: string | null;
  description_ml: string | null;
  lat: number;
  lng: number;
  source_note: string | null;
  cuisine: string | null;
  signature_dishes: string[] | null;
  price_band: string | null;
  opening_hours: string | null;
  opening_hours_verified_at: string | null;
  editors_pick: boolean;
  status: "draft" | "published" | "archived";
  publishedReviewCount: number;
}

interface PlacesClientProps {
  destination: { id: string; name: string; district: string };
  places: PlaceRow[];
  isAdmin: boolean;
  loadError: string | null;
}

const EMPTY_PLACE_FORM: PlaceFormState = {
  place_type: "attraction",
  name: "",
  slug: "",
  name_ml: "",
  area: "",
  description: "",
  description_ml: "",
  lat: "",
  lng: "",
  source_note: "",
  cuisine: "",
  signature_dishes_text: "",
  price_band: "",
  opening_hours: "",
  opening_hours_verified_at: "",
  editors_pick: false,
  status: "draft"
};

export function PlacesClient({
  destination,
  places,
  isAdmin,
  loadError
}: PlacesClientProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PlaceFormState>(EMPTY_PLACE_FORM);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function openCreate() {
    setForm(EMPTY_PLACE_FORM);
    setFormOpen(true);
    setFeedback(null);
  }

  function openEdit(p: PlaceRow) {
    setForm({
      id: p.id,
      place_type: p.place_type,
      name: p.name,
      slug: p.slug,
      name_ml: p.name_ml ?? "",
      area: p.area ?? "",
      description: p.description ?? "",
      description_ml: p.description_ml ?? "",
      lat: String(p.lat),
      lng: String(p.lng),
      source_note: p.source_note ?? "",
      cuisine: p.cuisine ?? "",
      signature_dishes_text: p.signature_dishes ? p.signature_dishes.join(", ") : "",
      price_band: p.price_band ?? "",
      opening_hours: p.opening_hours ?? "",
      opening_hours_verified_at: p.opening_hours_verified_at
        ? p.opening_hours_verified_at.slice(0, 10)
        : "",
      editors_pick: p.editors_pick,
      status: p.status === "published" ? "published" : "draft"
    });
    setFormOpen(true);
    setFeedback(null);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await savePlaceAction({
        id: form.id,
        destination_id: destination.id,
        place_type: form.place_type,
        name: form.name,
        slug: form.slug,
        name_ml: form.name_ml,
        area: form.area,
        description: form.description,
        description_ml: form.description_ml,
        lat: form.lat,
        lng: form.lng,
        source_note: form.source_note,
        cuisine: form.cuisine,
        signature_dishes_text: form.signature_dishes_text,
        price_band: form.price_band,
        opening_hours: form.opening_hours,
        opening_hours_verified_at: form.opening_hours_verified_at,
        editors_pick: form.editors_pick,
        status: form.status
      });

      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Place saved." });
        setFormOpen(false);
        setForm(EMPTY_PLACE_FORM);
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to save place." });
      }
    });
  }

  function handleTogglePublish(p: PlaceRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await togglePlacePublishAction(p.id, destination.id, p.status !== "published");
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Status updated." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to update status." });
      }
    });
  }

  function handleDelete(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePlaceAction(id, destination.id);
      setConfirmDeleteId(null);
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Place deleted." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to delete place." });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <Link
            href="/admin/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue hover:underline mb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Destinations
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
            Places in {destination.name}
          </h1>
          <p className="text-sm text-muted mt-1">
            Region: {destination.district} &middot; Attractions and food spots. Ratings and review counts are computed automatically from published user reviews and are never editable by hand.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-4 py-2 text-sm font-medium hover:bg-navy/90 shrink-0 whitespace-nowrap self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New place
        </button>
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
          <div className="flex items-start gap-2">
            {feedback.type === "error" ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status message"
            className="p-0.5 rounded hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {formOpen && (
        <PlaceForm
          form={form}
          setForm={setForm}
          isPending={isPending}
          onSubmit={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {!loadError && places.length === 0 ? (
        <div className="bg-white border border-line rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-navy">No places added yet</p>
          <p className="text-xs text-muted mt-1">
            Add an attraction or food spot under {destination.name}.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {places.map((p) => (
            <article
              key={p.id}
              data-testid={`place-card-${p.slug}`}
              className="bg-white border border-line rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-ground border border-line text-navy">
                      {p.place_type === "food_spot" ? "Food spot" : "Attraction"}
                    </span>
                    <h2 className="font-display text-lg font-semibold text-navy">{p.name}</h2>
                    {p.name_ml && <span className="text-sm text-muted">({p.name_ml})</span>}
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                        p.status === "published"
                          ? "bg-monsoon/10 border-monsoon/30 text-monsoon"
                          : "bg-ground border-line text-muted"
                      }`}
                    >
                      {p.status === "published" ? "Published" : "Draft"}
                    </span>
                  </div>

                  <p className="text-xs text-muted">
                    Slug: <span className="text-ink font-medium">{p.slug}</span>
                    {p.area ? ` · Area: ${p.area}` : ""}
                    {` · Point: ${p.lat}, ${p.lng}`}
                    {` · Published reviews: ${p.publishedReviewCount}`}
                  </p>

                  {p.place_type === "food_spot" && (p.cuisine || p.price_band) && (
                    <p className="text-xs text-ink/85">
                      {p.cuisine ? `Cuisine: ${p.cuisine}` : ""}
                      {p.cuisine && p.price_band ? " · " : ""}
                      {p.price_band ? `Price band (Editor estimate): ${p.price_band}` : ""}
                    </p>
                  )}

                  {p.opening_hours && (
                    <p className="text-xs text-muted">
                      Hours: {p.opening_hours} (verified{" "}
                      {p.opening_hours_verified_at?.slice(0, 10) ?? "date missing"})
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(p)}
                    className="rounded-full border border-navy bg-white px-3.5 py-1.5 text-xs font-medium text-navy hover:bg-navy/5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    {p.status === "published" ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadTargetId((cur) => (cur === p.id ? null : p.id))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    Photo
                  </button>

                  {isAdmin &&
                    (confirmDeleteId === p.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(p.id)}
                          className="rounded-full bg-red text-white px-3 py-1.5 text-xs font-medium hover:bg-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-line bg-white px-2.5 py-1.5 text-xs text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-red bg-white px-3 py-1.5 text-xs font-medium text-red hover:bg-red/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    ))}
                </div>
              </div>

              {uploadTargetId === p.id && (
                <InlinePhotoUpload
                  targetType="place"
                  targetId={p.id}
                  targetLabel={p.name}
                  onUploaded={() => router.refresh()}
                />
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
