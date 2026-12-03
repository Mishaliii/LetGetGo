"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DestinationRow } from "../lib/catalogue";
import { getMapTileConfig } from "../lib/map-config";

interface MapLibreOverviewProps {
  destinations: DestinationRow[];
  selectedSlug?: string;
  onSelectDestination?: (slug: string) => void;
}

// Static coordinates for key Kerala pilot destinations (lng, lat)
const COORDS_MAP: Record<string, [number, number]> = {
  kochi: [76.2673, 9.9312],
  munnar: [77.0595, 10.0889],
  alappuzha: [76.3388, 9.4981],
  alleppey: [76.3388, 9.4981],
  wayanad: [76.083, 11.605],
  varkala: [76.7163, 8.7379],
  kumarakom: [76.4300, 9.6175],
  kovalam: [76.9790, 8.4004]
};

// Kerala geographical bounding box: [Southwest [lng, lat], Northeast [lng, lat]]
const KERALA_BOUNDS: [[number, number], [number, number]] = [
  [74.85, 8.25], // SW (Arabian Sea off Kovalam / Thiruvananthapuram)
  [77.45, 12.85] // NE (High ranges / Kasaragod border)
];

export function MapLibreOverview({
  destinations,
  selectedSlug,
  onSelectDestination
}: MapLibreOverviewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    let mapInstance: any = null;
    let isCancelled = false;
    let observer: IntersectionObserver | null = null;

    if (!mapContainerRef.current) return;

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            observer?.disconnect();
            initMap();
          }
        },
        { rootMargin: "200px" }
      );
      observer.observe(mapContainerRef.current);
    } else {
      initMap();
    }

    async function initMap() {
      if (!mapContainerRef.current || isCancelled) return;

      try {
        const [maplibre] = await Promise.all([
          import("maplibre-gl"),
          import("maplibre-gl/dist/maplibre-gl.css")
        ]);

        if (isCancelled) return;

        // Serve worker locally from public folder to eliminate CDN dependency and CSP issues
        if (typeof window !== "undefined" && typeof (maplibre as any).setWorkerUrl === "function") {
          (maplibre as any).setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        }

        const { tileUrl, attribution } = getMapTileConfig();

        mapInstance = new maplibre.Map({
          container: mapContainerRef.current,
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
                id: "osm-tiles",
                type: "raster",
                source: "osm",
                minzoom: 0,
                maxzoom: 19
              }
            ]
          },
          center: [76.35, 10.35], // Exact geographic center of Kerala
          zoom: 7.0,
          bounds: KERALA_BOUNDS,
          fitBoundsOptions: { padding: 24, maxZoom: 8 }
        });

        mapInstance.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        // Add markers for destinations
        destinations.forEach((dest) => {
          const coords = COORDS_MAP[dest.slug.toLowerCase()] || [76.5, 10.0];
          const el = document.createElement("div");
          el.className = "cursor-pointer group flex flex-col items-center";

          const pin = document.createElement("div");
          pin.className =
            dest.slug === selectedSlug
              ? "w-4 h-4 rounded-full bg-laterite border-2 border-paper shadow-lg ring-4 ring-laterite/30"
              : "w-3 h-3 rounded-full bg-monsoon border border-paper shadow hover:scale-125 transition-transform";

          const label = document.createElement("span");
          label.className =
            "mt-1 text-[10px] font-semibold bg-paper/90 px-1.5 py-0.5 rounded shadow text-ink whitespace-nowrap border border-mist";
          label.innerText = dest.name;

          el.appendChild(pin);
          el.appendChild(label);

          el.addEventListener("click", () => {
            if (onSelectDestination) {
              onSelectDestination(dest.slug);
            }
          });

          new maplibre.Marker({ element: el })
            .setLngLat(coords)
            .addTo(mapInstance);
        });
      } catch {
        setMapError(true);
      }
    }

    // Clean up MapLibre GL instance on unmount
    return () => {
      isCancelled = true;
      observer?.disconnect();
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch {
          // Cleanup safe
        }
      }
    };
  }, [destinations, selectedSlug, onSelectDestination]);

  if (mapError) {
    return (
      <div className="w-full h-80 sm:h-96 bg-ground border border-line rounded-xl p-6 flex flex-col justify-center items-center text-center">
        <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2">
          Kerala Route Map
        </span>
        <p className="text-sm text-ink/70 max-w-sm mb-4">
          Interactive map preview available in supported browser environments.
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {destinations.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDestination && onSelectDestination(d.slug)}
              className="text-xs px-2.5 py-1 bg-white hover:bg-ground rounded text-ink border border-line"
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-line shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm border border-line px-2.5 py-1 rounded text-[10px] text-ink/70">
        MapLibre GL &bull; Kerala Road Network
      </div>
    </div>
  );
}
