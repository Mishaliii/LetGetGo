"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { Button, Input, Select, ValidationError } from "@letgetgo/ui";
import {
  createRouteAction,
  toggleRoutePublishAction,
  saveTransferPriceVersionAction
} from "./actions";

interface RouteItem {
  id: string;
  slug: string;
  origin_name: string;
  destination_name: string;
  distance_km: number;
  typical_duration_minutes: number;
  published: boolean;
  status: string;
}

interface VehicleTypeItem {
  id: string;
  code: string;
  name: string;
  passenger_capacity: number;
  luggage_capacity: number;
  is_active: boolean;
}

interface PriceItem {
  id: string;
  route_id: string;
  vehicle_type_id: string;
  base_fare_paise: number;
  toll_included: boolean;
  night_surcharge_paise: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
  included_items: string[];
  excluded_items: string[];
  cancellation_terms: string;
}

interface TransfersClientProps {
  routes: RouteItem[];
  vehicleTypes: VehicleTypeItem[];
  prices: PriceItem[];
}

export function TransfersClient({ routes, vehicleTypes, prices }: TransfersClientProps) {
  const [activeTab, setActiveTab] = useState<"fares" | "routes" | "vehicles">("fares");
  const [showAddRoute, setShowAddRoute] = useState(false);
  const [showAddFare, setShowAddFare] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live Price Preview State
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || "");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicleTypes[0]?.id || "");
  const [previewBaseInr, setPreviewBaseInr] = useState<number>(3600);
  const [previewNightInr, setPreviewNightInr] = useState<number>(0);
  const [previewTolls, setPreviewTolls] = useState<boolean>(true);
  const [previewInclusions, setPreviewInclusions] = useState<string>("Fuel, Driver allowance, Toll charges");
  const [previewExclusions, setPreviewExclusions] = useState<string>("Parking outside route");
  const [previewTerms, setPreviewTerms] = useState<string>("Free cancellation up to 24 hours before pickup.");

  const selectedRoute = routes.find((r) => r.id === selectedRouteId);
  const selectedVehicle = vehicleTypes.find((v) => v.id === selectedVehicleId);
  const totalPreviewInr = previewBaseInr + previewNightInr;

  const routeMap = new Map(routes.map((r) => [r.id, `${r.origin_name} → ${r.destination_name}`]));
  const vehicleMap = new Map(vehicleTypes.map((v) => [v.id, v.name]));

  return (
    <div className="space-y-8">
      {/* Tab Switcher & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mist pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setActiveTab("fares"); setShowAddFare(false); setShowAddRoute(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "fares"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Versioned Fares ({prices.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("routes"); setShowAddFare(false); setShowAddRoute(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "routes"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Transfer Routes ({routes.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("vehicles"); setShowAddFare(false); setShowAddRoute(false); setFormError(null); }}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              activeTab === "vehicles"
                ? "bg-monsoon text-paper font-semibold"
                : "text-ink/70 hover:bg-mist/50"
            }`}
          >
            Vehicle Types ({vehicleTypes.length})
          </button>
        </div>

        <div className="flex gap-2">
          {activeTab === "fares" && (
            <Button
              type="button"
              variant="primary"
              onClick={() => setShowAddFare(!showAddFare)}
              className="bg-laterite hover:bg-laterite/90 text-paper text-xs"
            >
              {showAddFare ? "Close Editor" : "New Fare Version"}
            </Button>
          )}
          {activeTab === "routes" && (
            <Button
              type="button"
              variant="primary"
              onClick={() => setShowAddRoute(!showAddRoute)}
              className="bg-laterite hover:bg-laterite/90 text-paper text-xs"
            >
              {showAddRoute ? "Close Form" : "Create Transfer Route"}
            </Button>
          )}
        </div>
      </div>

      {formError && <ValidationError message={formError} />}

      {/* New Route Form */}
      {showAddRoute && activeTab === "routes" && (
        <form
          action={async (formData) => {
            setIsSubmitting(true);
            setFormError(null);
            const res = await createRouteAction(null, formData);
            setIsSubmitting(false);
            if (!res.success) {
              setFormError(res.error);
            } else {
              setShowAddRoute(false);
            }
          }}
          className="p-6 bg-paper border border-mist rounded-sm space-y-4 max-w-2xl"
        >
          <h3 className="font-display text-lg text-ink font-medium">Create Transfer Route</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Origin Point</label>
              <Input name="origin_name" required placeholder="Cochin International Airport (COK)" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Destination Point</label>
              <Input name="destination_name" required placeholder="Munnar Town" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Route Slug</label>
              <Input name="slug" required placeholder="cochin-airport-to-munnar" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Distance (km)</label>
              <Input name="distance_km" type="number" step="0.1" required placeholder="125.0" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Duration (minutes)</label>
              <Input name="typical_duration_minutes" type="number" required placeholder="250" />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input type="checkbox" id="published" name="published" className="rounded border-mist text-monsoon" />
              <label htmlFor="published" className="text-xs text-ink/80 font-medium">
                Publish immediately to website
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Origin Latitude</label>
              <Input name="origin_lat" type="number" step="any" required placeholder="10.1518" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Origin Longitude</label>
              <Input name="origin_lng" type="number" step="any" required placeholder="76.3930" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Dest Latitude</label>
              <Input name="dest_lat" type="number" step="any" required placeholder="10.0889" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Dest Longitude</label>
              <Input name="dest_lng" type="number" step="any" required placeholder="77.0595" />
            </div>
          </div>
          <Button type="submit" variant="primary" className="bg-laterite text-paper" disabled={isSubmitting}>
            {isSubmitting ? "Creating Route..." : "Save Route"}
          </Button>
        </form>
      )}

      {/* Versioned Fare Editor with Live Customer-Facing Price Breakdown Preview */}
      {showAddFare && activeTab === "fares" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Fare Input Form */}
          <form
            action={async (formData) => {
              setIsSubmitting(true);
              setFormError(null);
              // Calculate paise on submission
              formData.set("base_fare_paise", (previewBaseInr * 100).toString());
              formData.set("night_surcharge_paise", (previewNightInr * 100).toString());
              const res = await saveTransferPriceVersionAction(null, formData);
              setIsSubmitting(false);
              if (!res.success) {
                setFormError(res.error);
              } else {
                setShowAddFare(false);
              }
            }}
            className="lg:col-span-7 p-6 bg-paper border border-mist rounded-sm space-y-4"
          >
            <div className="border-b border-mist pb-3">
              <h3 className="font-display text-lg text-ink font-medium">Version Transfer Fare</h3>
              <p className="text-xs text-ink/60 mt-0.5">
                Saving creates a new fare version and archives the active price. Historical bookings and quotes remain strictly untouched.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Route</label>
                <Select
                  name="route_id"
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  required
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.origin_name} &rarr; {r.destination_name}</option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Vehicle Type</label>
                <Select
                  name="vehicle_type_id"
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  required
                >
                  {vehicleTypes.map((v) => (
                    <option key={v.id} value={v.id}>{v.name} ({v.passenger_capacity} seats)</option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Base Fare (₹ INR)</label>
                <Input
                  type="number"
                  min="0"
                  step="50"
                  value={previewBaseInr}
                  onChange={(e) => setPreviewBaseInr(Number(e.target.value))}
                  required
                />
                <span className="text-[10px] text-ink/50 block mt-0.5">Stored as {previewBaseInr * 100} paise</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Night Surcharge (₹ INR)</label>
                <Input
                  type="number"
                  min="0"
                  step="50"
                  value={previewNightInr}
                  onChange={(e) => setPreviewNightInr(Number(e.target.value))}
                />
                <span className="text-[10px] text-ink/50 block mt-0.5">Applies 10 PM – 6 AM</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="toll_included"
                name="toll_included"
                checked={previewTolls}
                onChange={(e) => setPreviewTolls(e.target.checked)}
                className="rounded border-mist text-monsoon"
              />
              <label htmlFor="toll_included" className="text-xs text-ink/80 font-medium">
                Include Highway Tolls & State Border Taxes in Base Quote
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Included Items (Comma-separated)</label>
              <Input
                name="included_items"
                value={previewInclusions}
                onChange={(e) => setPreviewInclusions(e.target.value)}
                placeholder="Fuel, Driver allowance, Toll charges"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Excluded Items (Comma-separated)</label>
              <Input
                name="excluded_items"
                value={previewExclusions}
                onChange={(e) => setPreviewExclusions(e.target.value)}
                placeholder="Parking outside route, Personal entry tickets"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/80 uppercase mb-1">Cancellation Terms</label>
              <textarea
                name="cancellation_terms"
                rows={2}
                value={previewTerms}
                onChange={(e) => setPreviewTerms(e.target.value)}
                className="w-full bg-paper border border-mist p-2 text-sm rounded focus:outline-none focus:border-ink font-body"
                required
              />
            </div>

            <Button type="submit" variant="primary" className="bg-laterite text-paper" disabled={isSubmitting}>
              {isSubmitting ? "Archiving Old & Versioning..." : "Save & Activate Fare Version"}
            </Button>
          </form>

          {/* Live Customer-Facing Price Breakdown Preview */}
          <div className="lg:col-span-5 p-6 bg-paper border-2 border-monsoon/30 rounded-sm space-y-6">
            <div className="flex items-center justify-between border-b border-mist pb-3">
              <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold">
                Live Customer-Facing Preview
              </span>
              <span className="text-[10px] text-ink/50 uppercase">Page 4 Traveler View</span>
            </div>

            <div>
              <span className="text-xs text-ink/60 uppercase tracking-wider block">Selected Journey</span>
              <h4 className="font-display text-lg text-ink font-semibold">
                {selectedRoute ? `${selectedRoute.origin_name} → ${selectedRoute.destination_name}` : "Route Preview"}
              </h4>
              <p className="text-xs text-ink/60 mt-0.5">
                {selectedRoute?.distance_km} km &bull; Approx {Math.floor((selectedRoute?.typical_duration_minutes || 0) / 60)}h {((selectedRoute?.typical_duration_minutes || 0) % 60)}m
              </p>
            </div>

            <div>
              <span className="text-xs text-ink/60 uppercase tracking-wider block">Vehicle Tier</span>
              <p className="text-sm font-medium text-ink">
                {selectedVehicle?.name} <span className="text-xs text-ink/60">({selectedVehicle?.passenger_capacity} passengers, {selectedVehicle?.luggage_capacity} bags)</span>
              </p>
            </div>

            {/* Total Fare Display */}
            <div className="p-4 bg-mist/30 border border-mist rounded space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-ink/70">Fixed Guaranteed Fare</span>
                <span className="font-display text-3xl font-bold text-ink">
                  ₹{totalPreviewInr.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[11px] text-monsoon font-medium">
                {previewTolls ? "✓ All tolls, fuel & driver allowances fully included" : "Tolls excluded"}
              </p>
            </div>

            {/* Fare Breakdown Details */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-mist/50">
                <span className="text-ink/70">Base Transfer Fare</span>
                <span className="font-mono font-medium">₹{previewBaseInr.toLocaleString("en-IN")}</span>
              </div>
              {previewNightInr > 0 && (
                <div className="flex justify-between py-1 border-b border-mist/50">
                  <span className="text-ink/70">Night Surcharge (10 PM – 6 AM)</span>
                  <span className="font-mono font-medium">₹{previewNightInr.toLocaleString("en-IN")}</span>
                </div>
              )}
            </div>

            {/* Inclusions & Exclusions */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-ink uppercase tracking-wider text-[10px]">What is Included</span>
              <ul className="space-y-1 text-ink/80">
                {previewInclusions.split(",").map((item, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-monsoon shrink-0" aria-hidden="true" />
                    <span>{item.trim()}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cancellation terms */}
            <div className="p-3 bg-mist/20 rounded text-[11px] text-ink/80 leading-relaxed border border-mist/60">
              <span className="font-semibold text-ink block mb-0.5">Cancellation Policy:</span>
              {previewTerms}
            </div>
          </div>
        </div>
      )}

      {/* Versioned Fares Table */}
      {activeTab === "fares" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink font-medium">
              Active Fares & Version History
            </h2>
            <span className="text-xs text-ink/60">Versioned pricing integrity enforced</span>
          </div>

          <div className="border border-mist overflow-x-auto rounded-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
                <tr>
                  <th className="py-3 px-4 font-medium">Route</th>
                  <th className="py-3 px-4 font-medium">Vehicle Tier</th>
                  <th className="py-3 px-4 font-medium">Base Fare</th>
                  <th className="py-3 px-4 font-medium">Night Surcharge</th>
                  <th className="py-3 px-4 font-medium">Tolls</th>
                  <th className="py-3 px-4 font-medium">Validity Window (IST)</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist text-ink/90 text-xs">
                {prices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center text-ink/60">
                      No versioned fares found. Create your first fare version above.
                    </td>
                  </tr>
                ) : (
                  prices.map((p) => (
                    <tr key={p.id} className={`hover:bg-mist/10 ${!p.is_active ? "opacity-60 bg-mist/5" : ""}`}>
                      <td className="py-3 px-4 font-medium text-ink">
                        {routeMap.get(p.route_id) ?? p.route_id.slice(0, 8)}
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {vehicleMap.get(p.vehicle_type_id) ?? p.vehicle_type_id.slice(0, 8)}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        ₹{(p.base_fare_paise / 100).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 font-mono text-ink/70">
                        {p.night_surcharge_paise > 0 ? `₹${(p.night_surcharge_paise / 100).toLocaleString("en-IN")}` : "None"}
                      </td>
                      <td className="py-3 px-4">
                        {p.toll_included ? (
                          <span className="text-monsoon font-medium">Included</span>
                        ) : (
                          <span className="text-ink/60">Excluded</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-ink/70">
                        {new Date(p.valid_from).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}
                        {" &rarr; "}
                        {p.valid_until ? new Date(p.valid_until).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "Active"}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          p.is_active
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : "bg-stone-200 text-stone-600"
                        }`}>
                          {p.is_active ? "Current" : "Archived"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Routes Table */}
      {activeTab === "routes" && (
        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Route Points</th>
                <th className="py-3 px-4 font-medium">Slug</th>
                <th className="py-3 px-4 font-medium">Distance</th>
                <th className="py-3 px-4 font-medium">Duration</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90 text-xs">
              {routes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-ink/60">
                    No routes registered yet.
                  </td>
                </tr>
              ) : (
                routes.map((r) => (
                  <tr key={r.id} className="hover:bg-mist/10">
                    <td className="py-3 px-4 font-medium text-ink">
                      {r.origin_name} &rarr; {r.destination_name}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink/60">{r.slug}</td>
                    <td className="py-3 px-4 font-mono">{r.distance_km} km</td>
                    <td className="py-3 px-4 font-mono">{Math.floor(r.typical_duration_minutes / 60)}h {r.typical_duration_minutes % 60}m</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        r.published
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          : "bg-amber-100 text-amber-900 border border-amber-300"
                      }`}>
                        {r.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleRoutePublishAction(r.id, !r.published)}
                        className={`text-xs font-medium hover:underline ${
                          r.published ? "text-amber-800" : "text-monsoon"
                        }`}
                      >
                        {r.published ? "Unpublish" : "Publish"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Vehicles Table */}
      {activeTab === "vehicles" && (
        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Vehicle Tier</th>
                <th className="py-3 px-4 font-medium">Code</th>
                <th className="py-3 px-4 font-medium">Seats</th>
                <th className="py-3 px-4 font-medium">Luggage Capacity</th>
                <th className="py-3 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90 text-xs">
              {vehicleTypes.map((v) => (
                <tr key={v.id} className="hover:bg-mist/10">
                  <td className="py-3 px-4 font-medium text-ink">{v.name}</td>
                  <td className="py-3 px-4 font-mono text-ink/60">{v.code}</td>
                  <td className="py-3 px-4 font-mono">{v.passenger_capacity} passengers</td>
                  <td className="py-3 px-4 font-mono">{v.luggage_capacity} bags</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
