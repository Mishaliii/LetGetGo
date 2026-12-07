"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getMapTileConfig } from "../lib/map-config";

export interface DestinationPlacePin {
  id: string;
  slug: string;
  name: string;
  name_ml?: string | null;
  category: string;
  place_type: "attraction" | "food_spot";
  lat: number;
  lng: number;
}

interface MapLibrePlacesMapProps {
  destinationName: string;
  destinationSlug: string;
  centerCoords?: [number, number] | null; // [lng, lat]
  places: DestinationPlacePin[];
  basePath?: string;
}

const DESTINATION_CENTER_COORDS: Record<string, [number, number]> = {
  kochi: [76.2673, 9.9312],
  "fort-kochi": [76.2421, 9.9658],
  munnar: [77.0595, 10.0889],
  alappuzha: [76.3388, 9.4981],
  wayanad: [76.083, 11.605],
  varkala: [76.7163, 8.7379],
  kumarakom: [76.43, 9.6175],
  kovalam: [76.979, 8.4004]
};

export function MapLibrePlacesMap({
  destinationName,
  destinationSlug,
  centerCoords,
  places,
  basePath = "/destinations"
}: MapLibrePlacesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  const pins = useMemo(
    () =>
      places.filter(
        (p) =>
          typeof p.lat === "number" &&
          typeof p.lng === "number" &&
          Number.isFinite(p.lat) &&
          Number.isFinite(p.lng) &&
          !(p.lat === 0 && p.lng === 0)
      ),
    [places]
  );

  const fallbackCenter = useMemo<[number, number]>(() => {
    if (centerCoords && Number.isFinite(centerCoords[0]) && Number.isFinite(centerCoords[1])) {
      return centerCoords;
    }
    if (pins.length > 0) {
      return [pins[0]!.lng, pins[0]!.lat];
    }
    return DESTINATION_CENTER_COORDS[destinationSlug.toLowerCase()] || [76.2711, 10.8505];
  }, [centerCoords, pins, destinationSlug]);

  useEffect(() => {
    let mapInstance: any = null;
    let isCancelled = false;
    let observer: IntersectionObserver | null = null;

    if (!containerRef.current) return;

    const startInit = () => {
      if (!isCancelled && !mapInstance) {
        initMap();
      }
    };

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            observer?.disconnect();
            startInit();
          }
        },
        { rootMargin: "200px" }
      );
      observer.observe(containerRef.current);
    } else {
      startInit();
    }

    async function initMap() {
      if (!containerRef.current || isCancelled) return;
      try {
        const [maplibre] = await Promise.all([
          import("maplibre-gl"),
          import("maplibre-gl/dist/maplibre-gl.css")
        ]);
        if (isCancelled || !containerRef.current) return;

        if (
          typeof window !== "undefined" &&
          typeof (maplibre as any).setWorkerUrl === "function"
        ) {
          (maplibre as any).setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        }

        const { tileUrl, attribution } = getMapTileConfig();

        mapInstance = new maplibre.Map({
          container: containerRef.current,
          style: {
            version: 8,
            sources: {
              osm: {
                type: "raster",
                tiles: [tileUrl],
                tileSize: 256,
                attribution
              }
            },
            layers: [
              {
                id: "osm-layer",
                type: "raster",
                source: "osm",
                minzoom: 0,
                maxzoom: 19
              }
            ]
          },
          center: fallbackCenter,
          zoom: pins.length > 1 ? 11 : 12,
          attributionControl: false
        });

        mapInstance.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        // Destination center marker
        const destMarkerEl = document.createElement("div");
        destMarkerEl.className =
          "w-4 h-4 rounded-full bg-navy border-2 border-white shadow-md";
        destMarkerEl.title = destinationName;
        new maplibre.Marker({ element: destMarkerEl })
          .setLngLat(fallbackCenter)
          .addTo(mapInstance);

        if (pins.length > 0) {
          const bounds = new maplibre.LngLatBounds();
          bounds.extend(fallbackCenter);

          for (const pin of pins) {
            const el = document.createElement("button");
            el.type = "button";
            el.className = `w-3.5 h-3.5 rounded-full border-2 border-white shadow cursor-pointer ${
              pin.place_type === "food_spot" ? "bg-red" : "bg-mid-blue"
            }`;
            el.setAttribute("aria-label", pin.name);

            const popupNode = document.createElement("div");
            popupNode.className = "p-1.5 text-xs space-y-1 font-poppins";
            const strong = document.createElement("strong");
            strong.className = "block text-navy";
            strong.textContent = pin.name;
            const meta = document.createElement("span");
            meta.className = "block text-[11px] text-muted";
            meta.textContent = pin.category;
            const link = document.createElement("a");
            link.href = `${basePath}/${destinationSlug}/places/${pin.slug}`;
            link.className = "text-navy underline text-[11px] font-semibold inline-block";
            link.textContent = "Open place details";
            popupNode.append(strong, meta, link);

            const popup = new maplibre.Popup({ offset: 12 }).setDOMContent(popupNode);
            new maplibre.Marker({ element: el })
              .setLngLat([pin.lng, pin.lat])
              .setPopup(popup)
              .addTo(mapInstance);

            bounds.extend([pin.lng, pin.lat]);
          }

          if (pins.length > 1) {
            mapInstance.fitBounds(bounds, { padding: 48, maxZoom: 13 });
          }
        }
      } catch {
        setMapError(true);
      }
    }

    return () => {
      isCancelled = true;
      if (observer) observer.disconnect();
      if (mapInstance) mapInstance.remove();
    };
  }, [basePath, destinationName, destinationSlug, fallbackCenter, pins]);

  return (
    <div
      data-testid="destination-places-map"
      className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs"
    >
      {mapError ? (
        <div className="p-6 text-xs text-muted space-y-2 bg-ground/40">
          <div className="flex items-center gap-2 text-navy font-bold">
            <MapPin className="w-4 h-4 text-red" aria-hidden="true" />
            <span>{destinationName} Coordinates</span>
          </div>
          <p className="font-mono">
            {fallbackCenter[1].toFixed(4)}, {fallbackCenter[0].toFixed(4)}
          </p>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-80 sm:h-96 bg-ground" />
      )}

      <div className="px-4 py-2.5 bg-ground/60 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
        <span>
          {pins.length} published {pins.length === 1 ? "place" : "places"} pinned
        </span>
        {pins.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            {pins.slice(0, 4).map((pin) => (
              <Link
                key={pin.id}
                href={`${basePath}/${destinationSlug}/places/${pin.slug}`}
                className="text-navy font-medium hover:underline truncate max-w-[160px]"
              >
                {pin.name}
              </Link>
            ))}
          </div>
        )}
        <span className="font-mono">Map data OpenStreetMap contributors</span>
      </div>
    </div>
  );
}
