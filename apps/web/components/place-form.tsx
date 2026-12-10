"use client";

import React from "react";
import { X } from "lucide-react";

export interface PlaceFormState {
  id?: string;
  place_type: "attraction" | "food_spot";
  name: string;
  slug: string;
  name_ml: string;
  area: string;
  description: string;
  description_ml: string;
  lat: string;
  lng: string;
  source_note: string;
  cuisine: string;
  signature_dishes_text: string;
  price_band: string;
  opening_hours: string;
  opening_hours_verified_at: string;
  editors_pick: boolean;
  status: "draft" | "published";
}

interface PlaceFormProps {
  form: PlaceFormState;
  setForm: React.Dispatch<React.SetStateAction<PlaceFormState>>;
  isPending: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function PlaceForm({
  form,
  setForm,
  isPending,
  onSubmit,
  onCancel
}: PlaceFormProps) {
  const isFood = form.place_type === "food_spot";

  return (
    <form
      onSubmit={onSubmit}
      aria-label={form.id ? "Edit place" : "Create place"}
      className="bg-white border border-line rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="font-display text-lg font-semibold text-navy">
          {form.id ? "Edit place" : "Create place"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close place form"
          className="p-1 rounded border border-line text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="place-type" className="block text-xs font-medium text-ink mb-1">
            Place type *
          </label>
          <select
            id="place-type"
            disabled={isPending}
            value={form.place_type}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                place_type: e.target.value === "food_spot" ? "food_spot" : "attraction"
              }))
            }
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <option value="attraction">Attraction</option>
            <option value="food_spot">Food spot</option>
          </select>
        </div>

        <div>
          <label htmlFor="place-name" className="block text-xs font-medium text-ink mb-1">
            Name (English) *
          </label>
          <input
            id="place-name"
            type="text"
            required
            disabled={isPending}
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-name-ml" className="block text-xs font-medium text-ink mb-1">
            Malayalam name
          </label>
          <input
            id="place-name-ml"
            type="text"
            disabled={isPending}
            value={form.name_ml}
            onChange={(e) => setForm((p) => ({ ...p, name_ml: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-slug" className="block text-xs font-medium text-ink mb-1">
            Slug *
          </label>
          <input
            id="place-slug"
            type="text"
            required
            disabled={isPending}
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-area" className="block text-xs font-medium text-ink mb-1">
            Area / Locality
          </label>
          <input
            id="place-area"
            type="text"
            disabled={isPending}
            value={form.area}
            onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="place-lat" className="block text-xs font-medium text-ink mb-1">
              Latitude *
            </label>
            <input
              id="place-lat"
              type="text"
              required
              inputMode="decimal"
              disabled={isPending}
              value={form.lat}
              onChange={(e) => setForm((p) => ({ ...p, lat: e.target.value }))}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
          <div>
            <label htmlFor="place-lng" className="block text-xs font-medium text-ink mb-1">
              Longitude *
            </label>
            <input
              id="place-lng"
              type="text"
              required
              inputMode="decimal"
              disabled={isPending}
              value={form.lng}
              onChange={(e) => setForm((p) => ({ ...p, lng: e.target.value }))}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="place-desc" className="block text-xs font-medium text-ink mb-1">
            Short description (English)
          </label>
          <textarea
            id="place-desc"
            rows={2}
            disabled={isPending}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-desc-ml" className="block text-xs font-medium text-ink mb-1">
            Short description (Malayalam)
          </label>
          <textarea
            id="place-desc-ml"
            rows={2}
            disabled={isPending}
            value={form.description_ml}
            onChange={(e) => setForm((p) => ({ ...p, description_ml: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>
      </div>

      {isFood && (
        <div className="bg-ground/50 border border-line rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="place-cuisine" className="block text-xs font-medium text-ink mb-1">
              Cuisine
            </label>
            <input
              id="place-cuisine"
              type="text"
              disabled={isPending}
              value={form.cuisine}
              onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))}
              placeholder="e.g. Malabar seafood"
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>

          <div>
            <label htmlFor="place-dishes" className="block text-xs font-medium text-ink mb-1">
              Signature dishes (comma-separated)
            </label>
            <input
              id="place-dishes"
              type="text"
              disabled={isPending}
              value={form.signature_dishes_text}
              onChange={(e) => setForm((p) => ({ ...p, signature_dishes_text: e.target.value }))}
              placeholder="e.g. Appam, Fish Moilee"
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>

          <div>
            <label htmlFor="place-price-band" className="block text-xs font-medium text-ink mb-1">
              Price band (shown as Editor estimate)
            </label>
            <input
              id="place-price-band"
              type="text"
              disabled={isPending}
              value={form.price_band}
              onChange={(e) => setForm((p) => ({ ...p, price_band: e.target.value }))}
              placeholder="e.g. ₹400–₹800 for two"
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="place-hours" className="block text-xs font-medium text-ink mb-1">
            Opening hours (only if verified)
          </label>
          <input
            id="place-hours"
            type="text"
            disabled={isPending}
            value={form.opening_hours}
            onChange={(e) => setForm((p) => ({ ...p, opening_hours: e.target.value }))}
            placeholder="e.g. 09:00–17:30 IST"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-hours-date" className="block text-xs font-medium text-ink mb-1">
            Opening hours verification date
          </label>
          <input
            id="place-hours-date"
            type="date"
            disabled={isPending}
            value={form.opening_hours_verified_at}
            onChange={(e) => setForm((p) => ({ ...p, opening_hours_verified_at: e.target.value }))}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor="place-source-note" className="block text-xs font-medium text-ink mb-1">
            Source note
          </label>
          <input
            id="place-source-note"
            type="text"
            disabled={isPending}
            value={form.source_note}
            onChange={(e) => setForm((p) => ({ ...p, source_note: e.target.value }))}
            placeholder="Editorial source or field visit date"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-line">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              disabled={isPending}
              checked={form.editors_pick}
              onChange={(e) => setForm((p) => ({ ...p, editors_pick: e.target.checked }))}
              className="rounded border-line text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
            <span>Editor&apos;s pick (until 5 published reviews exist)</span>
          </label>

          <div className="flex items-center gap-2">
            <label htmlFor="place-status" className="text-xs font-medium text-ink">
              Status:
            </label>
            <select
              id="place-status"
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
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-navy text-white px-5 py-2 text-xs font-medium hover:bg-navy/90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            {isPending ? "Saving..." : form.id ? "Save place" : "Create place"}
          </button>
        </div>
      </div>
    </form>
  );
}
