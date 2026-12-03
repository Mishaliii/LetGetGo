"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { getMapTileConfig } from "../lib/map-config";

interface MapLibreSingleProps {
  name: string;
  slug: string;
  district?: string;
  coordinates?: [number, number]; // [lng, lat]
  className?: string;
}

const DESTINATION_COORDS: Record<string, [number, number]> = {
  kochi: [76.2673, 9.9312],
  munnar: [77.0595, 10.0889],
  alappuzha: [76.3388, 9.4981],
  alleppey: [76.3388, 9.4981],
  wayanad: [76.083, 11.605],
  varkala: [76.7163, 8.7379],
  kumarakom: [76.4300, 9.6175],
  kovalam: [76.9790, 8.4004]
};

export function MapLibreSingle({
  name,
  slug,
  district,
  coordinates,
  className = ""
}: MapLibreSingleProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  const coords = useMemo<[number, number]>(() => {
    return coordinates || DESTINATION_COORDS[slug.toLowerCase()] || [76.2711, 10.8505];
  }, [coordinates, slug]);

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
                id: "osm-layer",
                type: "raster",
                source: "osm",
                minzoom: 0,
                maxzoom: 19
              }
            ]
          },
          center: coords,
          zoom: 11,
          attributionControl: false
        });

        mapInstance.addControl(
          new maplibre.NavigationControl({ showCompass: false }),
          "top-right"
        );

        mapInstance.on("load", () => {
          if (isCancelled || !mapInstance) return;

          // Custom Marker Element
          const el = document.createElement("div");
          el.className = "destination-marker cursor-pointer";
          el.innerHTML = `
            <div style="background-color: #042859; color: white; padding: 6px 12px; border-radius: 9999px; font-size: 11px; font-weight: 700; font-family: Poppins, sans-serif; box-shadow: 0 4px 12px rgba(4,40,89,0.3); border: 2px solid white; display: flex; align-items: center; gap: 4px;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 9999px; background-color: #d32027;"></span>
              <span>${name}</span>
            </div>
          `;

          new maplibre.Marker({ element: el })
            .setLngLat(coords)
            .addTo(mapInstance);
        });
      } catch {
        if (!isCancelled) {
          setMapError(true);
        }
      }
    }

    return () => {
      isCancelled = true;
      observer?.disconnect();
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch {
          // ignore cleanup issues
        }
      }
    };
  }, [coords, name]);

  if (mapError) {
    return (
      <div
        className={`w-full h-72 rounded-2xl bg-ground border border-line flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <span className="text-xs uppercase tracking-widest text-muted font-mono mb-1">
          Geographic Coordinates &bull; Verified Pilot Point
        </span>
        <h4 className="text-base font-bold text-navy">{name}</h4>
        <p className="text-xs text-ink/70 max-w-sm mt-1">
          GPS Coordinates: {coords[1].toFixed(4)}° N, {coords[0].toFixed(4)}° E {district ? `(${district} District)` : ""}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mapContainerRef}
      className={`w-full h-80 rounded-2xl overflow-hidden border border-line shadow-xs relative ${className}`}
      role="region"
      aria-label={`Interactive map of ${name}`}
    />
  );
}
