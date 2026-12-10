"use client";

import React, { useState } from "react";
import { Button, Input, Select, ValidationError } from "@letgetgo/ui";
import {
  createDestinationAction,
  updateDestinationStatusAction,
  createPlaceAction,
  updatePlaceStatusAction,
  addPlaceMediaAction
} from "./actions";

interface DestinationItem {
  id: string;
  slug: string;
  name: string;
  district: string;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
}

interface PlaceItem {
  id: string;
  destination_id: string;
  slug: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  status: "draft" | "published" | "archived";
  source_reference: string | null;
  fact_checked_at: string | null;
  created_at: string;
}

interface PlaceMediaItem {
  id: string;
  place_id: string;
  storage_path: string;
  caption: string | null;
  is_primary: boolean;
  photographer_credit: string | null;
  licence_reference: string | null;
  created_at: string;
}

interface CatalogueClientProps {
  destinations: DestinationItem[];
  places: PlaceItem[];
  media: PlaceMediaItem[];
}

export function CatalogueClient({ destinations, places, media }: CatalogueClientProps) {
  const [activeTab, setActiveTab] = useState<"destinations" | "places" | "media">("destinations");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper mapping for destination names
  const destMap = new Map(destinations.map((d) => [d.id, d.name]));
  const placeMap = new Map(places.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-8">
      {/* Tab Switcher & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mist pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setActiveTab("destinations"); setShowAddForm(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "destinations"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Destinations ({destinations.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("places"); setShowAddForm(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "places"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Places ({places.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("media"); setShowAddForm(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "media"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Media Attachments ({media.length})
          </button>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-laterite hover:bg-laterite/90 text-paper text-xs"
        >
          {showAddForm ? "Close Form" : `Add New ${activeTab === "destinations" ? "Destination" : activeTab === "places" ? "Place" : "Media"}`}
        </Button>
      </div>

      {/* Form Error Banner */}
      {formError && <ValidationError message={formError} />}

      {/* Create Forms */}
      {showAddForm && activeTab === "destinations" && (
        <form
          action={async (formData) => {
            setIsSubmitting(true);
            setFormError(null);
            const res = await createDestinationAction(null, formData);
            setIsSubmitting(false);
            if (!res.success) {
              setFormError(res.error);
            } else {
              setShowAddForm(false);
            }
          }}
          className="p-6 bg-paper border border-mist rounded-sm space-y-4 max-w-2xl"
        >
          <h3 className="font-display text-lg text-ink font-medium">Create Destination</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Name</label>
              <Input name="name" required placeholder="e.g. Munnar" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Slug</label>
              <Input name="slug" required placeholder="munnar" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">District</label>
              <Input name="district" required placeholder="Idukki" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Status</label>
              <Select name="status" defaultValue="draft">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Tagline</label>
            <Input name="tagline" placeholder="High-altitude tea estates and mist-covered ridges" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Description</label>
            <textarea
              name="description"
              rows={3}
              placeholder="Editorial summary of this Kerala travel destination..."
              className="w-full bg-paper border border-mist p-2 text-sm rounded focus:outline-none focus:border-ink font-body"
            />
          </div>
          <Button type="submit" variant="primary" className="bg-laterite text-paper" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Destination"}
          </Button>
        </form>
      )}

      {showAddForm && activeTab === "places" && (
        <form
          action={async (formData) => {
            setIsSubmitting(true);
            setFormError(null);
            const res = await createPlaceAction(null, formData);
            setIsSubmitting(false);
            if (!res.success) {
              setFormError(res.error);
            } else {
              setShowAddForm(false);
            }
          }}
          className="p-6 bg-paper border border-mist rounded-sm space-y-4 max-w-2xl"
        >
          <h3 className="font-display text-lg text-ink font-medium">Create Place</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Destination</label>
              <Select name="destination_id" required>
                <option value="">Select Destination</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.district})</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Place Name</label>
              <Input name="name" required placeholder="e.g. Eravikulam National Park" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Slug</label>
              <Input name="slug" required placeholder="eravikulam-national-park" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Category</label>
              <Select name="category" defaultValue="Nature & Wildlife">
                <option value="Nature & Wildlife">Nature & Wildlife</option>
                <option value="Heritage & Culture">Heritage & Culture</option>
                <option value="Backwaters & Lakes">Backwaters & Lakes</option>
                <option value="Tea & Spice Plantation">Tea & Spice Plantation</option>
                <option value="Beaches & Coastal">Beaches & Coastal</option>
                <option value="Culinary & Dining">Culinary & Dining</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Latitude</label>
              <Input name="lat" type="number" step="any" required placeholder="10.1500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Longitude</label>
              <Input name="lng" type="number" step="any" required placeholder="77.0600" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Source Reference / Citation</label>
              <Input name="source_reference" required placeholder="Kerala Tourism Dept Gazette / Wildlife Warden 2026 Verification" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="fact_checked" name="fact_checked" className="rounded border-mist text-monsoon" />
            <label htmlFor="fact_checked" className="text-xs text-ink/80 font-medium">
              Verified & Fact-Checked (Timestamps this entry under editorial policy)
            </label>
          </div>
          <Button type="submit" variant="primary" className="bg-laterite text-paper" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Place"}
          </Button>
        </form>
      )}

      {showAddForm && activeTab === "media" && (
        <form
          action={async (formData) => {
            setIsSubmitting(true);
            setFormError(null);
            const res = await addPlaceMediaAction(null, formData);
            setIsSubmitting(false);
            if (!res.success) {
              setFormError(res.error);
            } else {
              setShowAddForm(false);
            }
          }}
          className="p-6 bg-paper border border-mist rounded-sm space-y-4 max-w-2xl"
        >
          <h3 className="font-display text-lg text-ink font-medium">Add Place Media</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Place</label>
              <Select name="place_id" required>
                <option value="">Select Place</option>
                {places.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Storage Path / URL</label>
              <Input name="storage_path" required placeholder="places/eravikulam-main.jpg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Photographer Credit</label>
              <Input name="photographer_credit" required placeholder="K. R. Nambiar / LetGetGo Field Media" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Licence Reference</label>
              <Input name="licence_reference" required placeholder="Company Owned &bull; Direct Rights" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Caption</label>
            <Input name="caption" placeholder="Anamudi peak emerging through morning mist" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_primary" name="is_primary" className="rounded border-mist text-monsoon" />
            <label htmlFor="is_primary" className="text-xs text-ink/80 font-medium">
              Primary Hero Image
            </label>
          </div>
          <Button type="submit" variant="primary" className="bg-laterite text-paper" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Media Attachment"}
          </Button>
        </form>
      )}

      {/* Destinations Table */}
      {activeTab === "destinations" && (
        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Destination</th>
                <th className="py-3 px-4 font-medium">Slug</th>
                <th className="py-3 px-4 font-medium">District</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90">
              {destinations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-ink/60">
                    No destinations in catalogue yet.
                  </td>
                </tr>
              ) : (
                destinations.map((d) => (
                  <tr key={d.id} className="hover:bg-mist/10">
                    <td className="py-3 px-4 font-medium text-ink">{d.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-ink/60">{d.slug}</td>
                    <td className="py-3 px-4 text-xs">{d.district}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        d.status === "published" ? "bg-emerald-100 text-emerald-900 border border-emerald-300" :
                        d.status === "archived" ? "bg-stone-200 text-stone-700" :
                        "bg-amber-100 text-amber-900 border border-amber-300"
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="flex gap-2">
                        {d.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => updateDestinationStatusAction(d.id, "published")}
                            className="text-monsoon hover:underline font-medium"
                          >
                            Publish
                          </button>
                        )}
                        {d.status === "published" && (
                          <button
                            type="button"
                            onClick={() => updateDestinationStatusAction(d.id, "draft")}
                            className="text-amber-800 hover:underline font-medium"
                          >
                            Unpublish
                          </button>
                        )}
                        {d.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => updateDestinationStatusAction(d.id, "archived")}
                            className="text-ink/50 hover:underline"
                          >
                            Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Places Table */}
      {activeTab === "places" && (
        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Place</th>
                <th className="py-3 px-4 font-medium">Destination</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Fact-Checked</th>
                <th className="py-3 px-4 font-medium">Source Reference</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90 text-xs">
              {places.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-ink/60">
                    No places in catalogue yet.
                  </td>
                </tr>
              ) : (
                places.map((p) => (
                  <tr key={p.id} className="hover:bg-mist/10">
                    <td className="py-3 px-4 font-medium text-ink">{p.name}</td>
                    <td className="py-3 px-4 text-ink/70">{destMap.get(p.destination_id) ?? "Unknown"}</td>
                    <td className="py-3 px-4 text-ink/60">{p.category}</td>
                    <td className="py-3 px-4">
                      {p.fact_checked_at ? (
                        <span className="text-monsoon font-medium">
                          ✓ Verified
                        </span>
                      ) : (
                        <span className="text-amber-800 font-medium">
                          Pending Review
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-ink/60 max-w-xs truncate">
                      {p.source_reference ?? "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        p.status === "published" ? "bg-emerald-100 text-emerald-900 border border-emerald-300" :
                        p.status === "archived" ? "bg-stone-200 text-stone-700" :
                        "bg-amber-100 text-amber-900 border border-amber-300"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        {p.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => updatePlaceStatusAction(p.id, "published")}
                            className="text-monsoon hover:underline font-medium"
                          >
                            Publish
                          </button>
                        )}
                        {p.status === "published" && (
                          <button
                            type="button"
                            onClick={() => updatePlaceStatusAction(p.id, "draft")}
                            className="text-amber-800 hover:underline font-medium"
                          >
                            Unpublish
                          </button>
                        )}
                        {p.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => updatePlaceStatusAction(p.id, "archived")}
                            className="text-ink/50 hover:underline"
                          >
                            Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Media Attachments Table */}
      {activeTab === "media" && (
        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Place</th>
                <th className="py-3 px-4 font-medium">Storage Path</th>
                <th className="py-3 px-4 font-medium">Caption</th>
                <th className="py-3 px-4 font-medium">Photographer Credit</th>
                <th className="py-3 px-4 font-medium">Licence</th>
                <th className="py-3 px-4 font-medium">Hero</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90 text-xs">
              {media.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-ink/60">
                    No media items recorded yet.
                  </td>
                </tr>
              ) : (
                media.map((m) => (
                  <tr key={m.id} className="hover:bg-mist/10">
                    <td className="py-3 px-4 font-medium text-ink">{placeMap.get(m.place_id) ?? m.place_id.slice(0, 8)}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-ink/70">{m.storage_path}</td>
                    <td className="py-3 px-4 text-ink/60">{m.caption ?? "—"}</td>
                    <td className="py-3 px-4 text-ink/80 font-medium">{m.photographer_credit ?? "—"}</td>
                    <td className="py-3 px-4 text-ink/60">{m.licence_reference ?? "—"}</td>
                    <td className="py-3 px-4">
                      {m.is_primary ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-monsoon text-paper">
                          Primary
                        </span>
                      ) : (
                        <span className="text-ink/40">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
