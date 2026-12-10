"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Camera,
  CheckCircle2,
  AlertTriangle,
  X
} from "lucide-react";
import {
  deleteDestinationAction,
  saveDestinationAction,
  toggleDestinationPublishAction
} from "./actions";
import { InlinePhotoUpload } from "../../../../components/inline-photo-upload";

export interface DestinationRow {
  id: string;
  name: string;
  slug: string;
  name_ml: string | null;
  district: string;
  description: string | null;
  description_ml: string | null;
  lat: number | null;
  lng: number | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  updated_at: string;
  placeCount: number;
}

interface DestinationsClientProps {
  destinations: DestinationRow[];
  query: string;
  isAdmin: boolean;
  loadError: string | null;
}

interface DestinationFormState {
  id?: string;
  name: string;
  slug: string;
  name_ml: string;
  district: string;
  description: string;
  description_ml: string;
  lat: string;
  lng: string;
  status: "draft" | "published";
}

const EMPTY_FORM: DestinationFormState = {
  name: "",
  slug: "",
  name_ml: "",
  district: "",
  description: "",
  description_ml: "",
  lat: "",
  lng: "",
  status: "draft"
};

export function DestinationsClient({
  destinations,
  query,
  isAdmin,
  loadError
}: DestinationsClientProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(query);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<DestinationFormState>(EMPTY_FORM);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setFeedback(null);
  }

  function openEdit(d: DestinationRow) {
    setForm({
      id: d.id,
      name: d.name,
      slug: d.slug,
      name_ml: d.name_ml ?? "",
      district: d.district,
      description: d.description ?? "",
      description_ml: d.description_ml ?? "",
      lat: d.lat !== null ? String(d.lat) : "",
      lng: d.lng !== null ? String(d.lng) : "",
      status: d.status === "published" ? "published" : "draft"
    });
    setFormOpen(true);
    setFeedback(null);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchInput.trim();
    router.push(trimmed ? `/admin/destinations?q=${encodeURIComponent(trimmed)}` : "/admin/destinations");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveDestinationAction({
        id: form.id,
        name: form.name,
        slug: form.slug,
        name_ml: form.name_ml,
        district: form.district,
        description: form.description,
        description_ml: form.description_ml,
        lat: form.lat,
        lng: form.lng,
        status: form.status
      });
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Destination saved." });
        setFormOpen(false);
        setForm(EMPTY_FORM);
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to save destination." });
      }
    });
  }

  function handleTogglePublish(d: DestinationRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleDestinationPublishAction(d.id, d.status !== "published");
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
      const res = await deleteDestinationAction(id);
      setConfirmDeleteId(null);
      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Destination deleted." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to delete destination." });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
            Destinations and places
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage Kerala destinations. Leave unfilled fields empty so the public site shows &ldquo;Details coming soon&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <label htmlFor="dest-search" className="sr-only">
                Search destinations
              </label>
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="dest-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, slug, region"
                className="w-full rounded-full border border-line bg-white pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>
            <button
              type="submit"
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Search
            </button>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  router.push("/admin/destinations");
                }}
                className="rounded-full border border-line bg-white px-3 py-2 text-xs text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                Clear
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-4 py-2 text-sm font-medium hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New destination
          </button>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="bg-red/10 border border-red text-red rounded-xl p-4 text-sm flex items-start gap-2.5">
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
        <form
          onSubmit={handleSave}
          aria-label={form.id ? "Edit destination" : "Create destination"}
          className="bg-white border border-line rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-display text-lg font-semibold text-navy">
              {form.id ? "Edit destination" : "Create destination"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close destination form"
              className="p-1 rounded border border-line text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dest-name" className="block text-xs font-medium text-ink mb-1">
                Name (English) *
              </label>
              <input
                id="dest-name"
                type="text"
                required
                disabled={isPending}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-name-ml" className="block text-xs font-medium text-ink mb-1">
                Malayalam name
              </label>
              <input
                id="dest-name-ml"
                type="text"
                disabled={isPending}
                value={form.name_ml}
                onChange={(e) => setForm((p) => ({ ...p, name_ml: e.target.value }))}
                placeholder="മലയാളം പേര്"
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-slug" className="block text-xs font-medium text-ink mb-1">
                Slug *
              </label>
              <input
                id="dest-slug"
                type="text"
                required
                disabled={isPending}
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
                placeholder="e.g. fort-kochi"
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-region" className="block text-xs font-medium text-ink mb-1">
                Region / District *
              </label>
              <input
                id="dest-region"
                type="text"
                required
                disabled={isPending}
                value={form.district}
                onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                placeholder="e.g. Ernakulam"
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-lat" className="block text-xs font-medium text-ink mb-1">
                Map latitude (optional)
              </label>
              <input
                id="dest-lat"
                type="text"
                inputMode="decimal"
                disabled={isPending}
                value={form.lat}
                onChange={(e) => setForm((p) => ({ ...p, lat: e.target.value }))}
                placeholder="e.g. 9.9658"
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-lng" className="block text-xs font-medium text-ink mb-1">
                Map longitude (optional)
              </label>
              <input
                id="dest-lng"
                type="text"
                inputMode="decimal"
                disabled={isPending}
                value={form.lng}
                onChange={(e) => setForm((p) => ({ ...p, lng: e.target.value }))}
                placeholder="e.g. 76.2421"
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dest-desc" className="block text-xs font-medium text-ink mb-1">
                Short description (English)
              </label>
              <textarea
                id="dest-desc"
                rows={3}
                disabled={isPending}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>

            <div>
              <label htmlFor="dest-desc-ml" className="block text-xs font-medium text-ink mb-1">
                Short description (Malayalam)
              </label>
              <textarea
                id="dest-desc-ml"
                rows={3}
                disabled={isPending}
                value={form.description_ml}
                onChange={(e) => setForm((p) => ({ ...p, description_ml: e.target.value }))}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2">
              <label htmlFor="dest-status" className="text-xs font-medium text-ink">
                Status:
              </label>
              <select
                id="dest-status"
                disabled={isPending}
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value === "published" ? "published" : "draft" }))
                }
                className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-full bg-navy text-white px-5 py-2 text-xs font-medium hover:bg-navy/90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                {isPending ? "Saving..." : form.id ? "Save destination" : "Create destination"}
              </button>
            </div>
          </div>
        </form>
      )}

      {!loadError && destinations.length === 0 ? (
        <div className="bg-white border border-line rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-navy">No destinations found</p>
          <p className="text-xs text-muted mt-1">
            {query ? `No destinations matched "${query}".` : "Create a destination to start adding places and photos."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {destinations.map((d) => (
            <article
              key={d.id}
              data-testid={`destination-card-${d.slug}`}
              className="bg-white border border-line rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold text-navy">
                      {d.name}
                    </h2>
                    {d.name_ml && <span className="text-sm text-muted">({d.name_ml})</span>}
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                        d.status === "published"
                          ? "bg-monsoon/10 border-monsoon/30 text-monsoon"
                          : "bg-ground border-line text-muted"
                      }`}
                    >
                      {d.status === "published" ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    Slug: <span className="text-ink font-medium">{d.slug}</span> &middot; Region:{" "}
                    <span className="text-ink font-medium">{d.district}</span>
                    {d.lat !== null && d.lng !== null ? ` · Point: ${d.lat}, ${d.lng}` : ""}
                  </p>
                  {d.description ? (
                    <p className="text-xs text-ink/80 line-clamp-2 pt-0.5">{d.description}</p>
                  ) : (
                    <p className="text-xs text-muted italic pt-0.5">
                      No description entered (public site displays &ldquo;Details coming soon&rdquo;).
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/admin/destinations/${d.id}/places`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ground border border-line px-3.5 py-1.5 text-xs font-medium text-navy hover:bg-line/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    Places ({d.placeCount})
                  </Link>

                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(d)}
                    className="rounded-full border border-navy bg-white px-3.5 py-1.5 text-xs font-medium text-navy hover:bg-navy/5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    {d.status === "published" ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadTargetId((cur) => (cur === d.id ? null : d.id))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    Photo
                  </button>

                  {isAdmin &&
                    (confirmDeleteId === d.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(d.id)}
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
                        onClick={() => setConfirmDeleteId(d.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-red bg-white px-3 py-1.5 text-xs font-medium text-red hover:bg-red/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    ))}
                </div>
              </div>

              {uploadTargetId === d.id && (
                <InlinePhotoUpload
                  targetType="destination"
                  targetId={d.id}
                  targetLabel={d.name}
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
