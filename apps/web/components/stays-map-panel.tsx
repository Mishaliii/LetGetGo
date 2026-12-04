"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { HotelProperty } from "@letgetgo/db";
import { getMapTileConfig } from "../lib/map-config";
import { ExternalLink, MapPin } from "lucide-react";

export interface StaysMapPanelProps {
  properties: HotelProperty[];
  selectedPropertyId: string;
  queryString: string;
  onSelectProperty: (id: string) => void;
  isVisibleOnMobile?: boolean;
}

export function StaysMapPanel({
  properties,
  selectedPropertyId,
  queryString,
  onSelectProperty,
  isVisibleOnMobile = false
}: StaysMapPanelProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  const selectedProperty =
    properties.find((p) => p.id === selectedPropertyId) || properties[0] || null;

  const focusLat = selectedProperty?.location.lat ?? 10.15;
  const focusLng = selectedProperty?.location.lng ?? 76.5;
  const externalMapsUrl = `https://www.openstreetmap.org/?mlat=${focusLat}&mlon=${focusLng}#map=10/${focusLat}/${focusLng}`;

  useEffect(() => {
    let mapInstance: any = null;
    let isCancelled = false;
    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    if (!mapContainerRef.current || properties.length === 0) return;

    const tryInit = () => {
      const el = mapContainerRef.current;
      if (!el || isCancelled || mapInstance) return;
      if (el.clientWidth === 0 && el.clientHeight === 0) return;
      initMap();
    };

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (mapInstance) {
          try {
            mapInstance.resize();
          } catch {
            // Safe resize
          }
        } else {
          tryInit();
        }
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            tryInit();
            if (mapInstance) observer?.disconnect();
          }
        },
        { rootMargin: "200px" }
      );
      observer.observe(mapContainerRef.current);
    } else {
      tryInit();
    }

    async function initMap() {
      if (!mapContainerRef.current || isCancelled) return;
      try {
        const [maplibre] = await Promise.all([
          import("maplibre-gl"),
          import("maplibre-gl/dist/maplibre-gl.css")
        ]);
        if (isCancelled) return;

        if (
          typeof window !== "undefined" &&
          typeof (maplibre as any).setWorkerUrl === "function"
        ) {
          (maplibre as any).setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        }

        const { tileUrl, attribution } = getMapTileConfig();
        const bounds = new maplibre.LngLatBounds();
        for (const p of properties) {
          bounds.extend([p.location.lng, p.location.lat]);
        }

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
          center: [focusLng, focusLat],
          zoom: 8
        });

        if (properties.length > 1) {
          mapInstance.fitBounds(bounds, { padding: 48, maxZoom: 12 });
        }
        mapInstance.addControl(
          new maplibre.NavigationControl({ showCompass: false }),
          "top-right"
        );

        properties.forEach((prop) => {
          const el = document.createElement("button");
          el.type = "button";
          el.setAttribute("aria-label", `${prop.name} ₹${prop.startingPriceInr}`);
          const active = prop.id === (selectedProperty?.id || "");
          el.className = `px-2 py-0.5 rounded-full text-[11px] font-bold font-mono shadow border transition-transform cursor-pointer ${
            active
              ? "bg-red text-white border-white scale-110 z-10"
              : "bg-navy text-white border-white hover:scale-105"
          }`;
          el.textContent = `₹${prop.startingPriceInr.toLocaleString("en-IN")}`;
          el.addEventListener("click", () => onSelectProperty(prop.id));

          new maplibre.Marker({ element: el })
            .setLngLat([prop.location.lng, prop.location.lat])
            .addTo(mapInstance);
        });
      } catch {
        setMapError(true);
      }
    }

    return () => {
      isCancelled = true;
      observer?.disconnect();
      resizeObserver?.disconnect();
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch {
          // Safe cleanup
        }
      }
    };
  }, [properties, selectedProperty?.id, focusLat, focusLng, onSelectProperty, isVisibleOnMobile]);

  return (
    <div className="bg-white rounded-md border border-line shadow-xs overflow-hidden space-y-0">
      <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-navy">
          <MapPin className="w-4 h-4 text-red shrink-0" aria-hidden="true" />
          <span>{`${properties.length} ${properties.length === 1 ? "stay" : "stays"} on map`}</span>
        </div>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <span>Open in Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {mapError || properties.length === 0 ? (
        <div className="h-72 bg-ground/40 p-5 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-xs text-muted max-w-xs">
            {properties.length === 0
              ? "No stay pins match your current filters."
              : "Map tiles unavailable in this environment. Select a stay below or open external maps."}
          </p>
          {properties.length > 0 && (
            <div className="flex flex-wrap gap-1.5 justify-center">
              {properties.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProperty(p.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer ${
                    p.id === selectedProperty?.id
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-ink border-line"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="relative w-full h-80 sm:h-96 bg-ground/30">
          <div ref={mapContainerRef} data-testid="stays-maplibre" className="w-full h-full" />
        </div>
      )}

      {selectedProperty && (
        <div className="p-4 border-t border-line bg-white space-y-2 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-navy text-sm">{selectedProperty.name}</h3>
              <p className="text-muted text-[11px]">{selectedProperty.location.address}</p>
            </div>
            <span className="font-mono font-bold text-red shrink-0">
              ₹{selectedProperty.startingPriceInr.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-muted">
              {selectedProperty.cancellationPolicy.summary}
            </span>
            <Link
              href={`/stays/${selectedProperty.slug}${queryString ? `?${queryString}` : ""}`}
              className="text-xs font-semibold text-blue hover:underline shrink-0"
            >
              View Stay
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
