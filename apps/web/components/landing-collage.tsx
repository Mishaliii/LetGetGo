import React from "react";
import Image from "next/image";

export function LandingCollage({ surface = "ground" }: { surface?: "white" | "ground" } = {}) {
  return (
    <section className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 1 Tall Image - Licensed Alappuzha Backwaters */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-line min-h-[360px] lg:min-h-[460px] flex flex-col justify-end p-6 relative overflow-hidden shadow-xs group">
            <Image
              src="/photos/houseboat-sunset-silhouette.jpg"
              alt="Houseboat silhouette along Vembanad backwaters at sunset"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
            <div className="relative z-10 bg-white/95 backdrop-blur-xs rounded-xl p-4 border border-line shadow-xs">
              <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                Kerala Backwaters
              </span>
              <h3 className="text-base font-bold text-navy mt-0.5">
                Vembanad Houseboat Journeys
              </h3>
              <p className="text-xs text-ink/80 mt-1">
                Authentic canoe trails, palm-fringed canals, and peaceful sunset cruises in Alappuzha.
              </p>
            </div>
          </div>

          {/* Right: 2 Stacked Wide Images */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Top Wide: Licensed Munnar Tea Plantation Stream */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs group">
              <Image
                src="/photos/munnar-tea-stream.jpg"
                alt="High-range tea plantation estate with stream in Munnar"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
              <div className="relative z-10 bg-white/95 backdrop-blur-xs rounded-xl p-3 border border-line shadow-xs max-w-md">
                <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                  High-Range Highlands
                </span>
                <p className="text-xs text-navy font-bold">
                  Munnar Tea Valleys &amp; Mountain Streams
                </p>
                <p className="text-[11px] text-ink/80">
                  Cool mist routes, sprawling estates, and fresh mountain breezes.
                </p>
              </div>
            </div>

            {/* Bottom Wide: Licensed Kovalam Lighthouse Bay */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs group">
              <Image
                src="/photos/kovalam-lighthouse-bay.jpg"
                alt="Kovalam lighthouse and beach shoreline"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent pointer-events-none" />
              <div className="relative z-10 bg-white/95 backdrop-blur-xs rounded-xl p-3 border border-line shadow-xs max-w-md">
                <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                  Coastal Shorelines
                </span>
                <p className="text-xs text-navy font-bold">
                  Kovalam Lighthouse &amp; Seaside Bays
                </p>
                <p className="text-[11px] text-ink/80">
                  Curved golden bays, lighthouse promenade walks, and catamaran sunset views.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
