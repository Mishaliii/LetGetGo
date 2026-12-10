import React from "react";
import { ResponsivePhoto } from "./responsive-photo";
import {
  getApprovedPhotoByPath,
  PHOTO_BLUR_DATA_URL
} from "../lib/photo-manifest";

export function LandingCollage({ surface = "ground" }: { surface?: "white" | "ground" } = {}) {
  const houseboatPhoto = getApprovedPhotoByPath("/photos/houseboat-sunset-silhouette.jpg");
  const munnarPhoto = getApprovedPhotoByPath("/photos/munnar-tea-stream.jpg");
  const kovalamPhoto = getApprovedPhotoByPath("/photos/kovalam-lighthouse-bay.jpg");
  // TODO(content): lead to confirm the exact wording and URL for NEXT_PUBLIC_LETGETHOME_URL
  const letGetHomeUrl =
    process.env.NEXT_PUBLIC_LETGETHOME_URL?.trim() || "https://letgethome.com";

  return (
    <section className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 1 Tall Image - Licensed Kumarakom Backwaters */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-line min-h-[360px] lg:min-h-[460px] flex flex-col justify-end p-6 relative overflow-hidden shadow-xs group">
            <ResponsivePhoto
              src={houseboatPhoto?.path || "/photos/houseboat-sunset-silhouette.jpg"}
              alt={houseboatPhoto?.alt || "Houseboat silhouette along Kumarakom backwaters at sunset"}
              fill
              sizes="(max-width: 767px) 360px, (max-width: 1023px) 640px, 520px"
              placeholder="blur"
              blurDataURL={PHOTO_BLUR_DATA_URL}
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
            <div className="relative z-10 bg-white rounded-xl p-4 border border-line shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase font-bold text-navy tracking-wider">
                  Kerala Backwaters
                </span>
                {houseboatPhoto?.credit && (
                  <span className="text-[10px] text-muted">
                    Photo &bull; {houseboatPhoto.credit}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-navy mt-0.5">
                Kumarakom Houseboat Journeys
              </h3>
              <div className="pt-2">
                <a
                  href={letGetHomeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full bg-navy text-white px-4 py-1.5 text-xs font-semibold hover:bg-mid-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  Explore letgethome.com
                </a>
              </div>
            </div>
          </div>

          {/* Right: 2 Stacked Wide Images */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Top Wide: Licensed Munnar Tea Plantation Stream */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs group">
              <ResponsivePhoto
                src={munnarPhoto?.path || "/photos/munnar-tea-stream.jpg"}
                alt={munnarPhoto?.alt || "High-range tea plantation estate with stream in Munnar, Kerala"}
                fill
                sizes="(max-width: 767px) 360px, (max-width: 1023px) 640px, 720px"
                placeholder="blur"
                blurDataURL={PHOTO_BLUR_DATA_URL}
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
              <div className="relative z-10 bg-white rounded-xl p-3 border border-line shadow-xs max-w-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold text-navy tracking-wider">
                    High-Range Highlands
                  </span>
                  {munnarPhoto?.credit && (
                    <span className="text-[10px] text-muted">
                      Photo &bull; {munnarPhoto.credit}
                    </span>
                  )}
                </div>
                <p className="text-xs text-navy font-bold">
                  Munnar Tea Valleys &amp; Mountain Streams
                </p>
                <div className="pt-2">
                  <a
                    href={letGetHomeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full bg-navy text-white px-3.5 py-1 text-[11px] font-semibold hover:bg-mid-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    Explore letgethome.com
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Wide: Licensed Kovalam Lighthouse Bay */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs group">
              <ResponsivePhoto
                src={kovalamPhoto?.path || "/photos/kovalam-lighthouse-bay.jpg"}
                alt={kovalamPhoto?.alt || "Kovalam lighthouse and beach shoreline in Kerala"}
                fill
                sizes="(max-width: 767px) 360px, (max-width: 1023px) 640px, 720px"
                placeholder="blur"
                blurDataURL={PHOTO_BLUR_DATA_URL}
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
              <div className="relative z-10 bg-white rounded-xl p-3 border border-line shadow-xs max-w-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold text-navy tracking-wider">
                    Coastal Shorelines
                  </span>
                  {kovalamPhoto?.credit && (
                    <span className="text-[10px] text-muted">
                      Photo &bull; {kovalamPhoto.credit}
                    </span>
                  )}
                </div>
                <p className="text-xs text-navy font-bold">
                  Kovalam Lighthouse &amp; Seaside Bays
                </p>
                <div className="pt-2">
                  <a
                    href={letGetHomeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full bg-navy text-white px-3.5 py-1 text-[11px] font-semibold hover:bg-mid-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    Explore letgethome.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
