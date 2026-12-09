"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@letgetgo/ui";
import {
  Search,
  X,
  ArrowRight,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Navigation,
  Clock
} from "lucide-react";
import type { IntentResponse } from "../lib/intent-router";
import { resolveIntentQuery } from "../lib/intent-search";
import { useVoiceSearch } from "../lib/use-voice-search";
import {
  sortDestinationsByDistance,
  type NearbyDestinationItem,
  type NearbyRankedDestination
} from "../lib/nearby";
import {
  getRecentlyViewedRawSnapshot,
  parseRecentlyViewedJson,
  subscribeRecentlyViewed
} from "../lib/recently-viewed";
import { getApprovedPhotoByPath } from "../lib/photo-manifest";
import { ResponsivePhoto } from "./responsive-photo";

interface LandingHeroSearchProps {
  nearbyDestinations: NearbyDestinationItem[];
}

export function LandingHeroSearch({ nearbyDestinations }: LandingHeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [disambiguation, setDisambiguation] = useState<IntentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Nearby geolocation state (no error/placeholder shown when user refuses)
  const [isLocating, setIsLocating] = useState(false);
  const [nearbyResults, setNearbyResults] = useState<NearbyRankedDestination[]>([]);

  // Recently viewed from browser's own localStorage (hidden when empty)
  const recentRaw = useSyncExternalStore(
    subscribeRecentlyViewed,
    getRecentlyViewedRawSnapshot,
    () => null
  );
  const recentItems = useMemo(() => parseRecentlyViewedJson(recentRaw), [recentRaw]);

  const handleSearch = useCallback(
    async (searchQuery: string) => {
      setErrorMsg("");
      setDisambiguation(null);
      setIsLoading(true);

      const result = await resolveIntentQuery(searchQuery);
      if (result.kind === "redirect" && result.targetUrl) {
        router.push(result.targetUrl);
      } else if (result.kind === "disambiguation" && result.disambiguation) {
        setDisambiguation(result.disambiguation);
      } else if (result.kind === "error") {
        setErrorMsg(result.errorMessage || "Search temporarily busy. Please try again.");
      }
      setIsLoading(false);
    },
    [router]
  );

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      setQuery(transcript);
      void handleSearch(transcript);
    },
    [handleSearch]
  );

  const {
    voiceState,
    lang,
    toggleLanguage,
    isSupported: isVoiceSupported,
    startListening
  } = useVoiceSearch({
    onTranscript: handleVoiceTranscript
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSearch(query);
  };

  const handleNearbyClick = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        try {
          window.sessionStorage.setItem(
            "lgg_visitor_coords",
            JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })
          );
        } catch {
          // ignore storage errors
        }
        const ranked = sortDestinationsByDistance(
          nearbyDestinations,
          pos.coords.latitude,
          pos.coords.longitude,
          4
        );
        setNearbyResults(ranked);
        setIsLocating(false);
      },
      () => {
        // Refused or unavailable: show nothing and no error
        setNearbyResults([]);
        setIsLocating(false);
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  };

  return (
    <section
      aria-label="Home search"
      className="bg-white min-h-[calc(100vh-84px)] flex flex-col justify-center py-12 md:py-16 px-4 sm:px-6 lg:px-8 w-full border-b border-line"
    >
      <h1 className="sr-only">
        LetGetGo - Kerala Travel Planning, Fixed-Price Transfers, Stays &amp; Holiday Packages
      </h1>

      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Centered Shared Logo + Single Search Field on One Row (matching legacy #search) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <Link href="/" className="shrink-0 flex items-center focus:outline-hidden">
            <Logo size="lg" />
          </Link>

          <form
            onSubmit={onSubmit}
            className="w-full max-w-xl relative flex items-center bg-white rounded-full border border-line shadow-xs hover:border-mid-blue focus-within:border-mid-blue focus-within:shadow-md transition-all px-3 py-1.5 gap-1.5"
          >
            <Search className="w-5 h-5 text-ink ml-2 shrink-0" aria-hidden="true" />

            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Where to?"
              className="flex-1 min-w-0 bg-transparent px-2 py-2 text-sm sm:text-base text-ink placeholder:text-ink/70 focus:outline-hidden font-poppins"
              disabled={isLoading}
              aria-label="Search destination or service"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="p-1.5 text-muted hover:text-ink cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {/* Web Speech API Voice Search Controls (hidden cleanly when unsupported) */}
            {isVoiceSupported && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  aria-label={`Voice search language: ${lang === "en-IN" ? "English" : "Malayalam"}. Click to switch`}
                  title={lang === "en-IN" ? "English (click for Malayalam)" : "Malayalam (click for English)"}
                  className="px-2 py-1 rounded-full border border-line bg-ground text-[11px] font-semibold text-navy hover:border-navy transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  {lang === "en-IN" ? "EN" : "ML"}
                </button>

                <button
                  type="button"
                  onClick={startListening}
                  aria-label="Voice search"
                  aria-pressed={voiceState === "listening"}
                  data-voice-state={voiceState}
                  className={`min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                    voiceState === "listening"
                      ? "bg-red text-white animate-pulse motion-reduce:animate-none"
                      : "bg-ground text-navy hover:bg-line/70"
                  }`}
                >
                  {voiceState === "denied" ? (
                    <MicOff className="w-4 h-4 text-red" aria-hidden="true" />
                  ) : (
                    <Mic className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            {/* Search submit 'go' SVG image button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90 active:scale-95 transition-all overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              aria-label="Search"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none text-navy" />
              ) : (
                <Image
                  src="/brand/go-button.svg"
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="w-10 h-10 object-contain"
                />
              )}
            </button>
          </form>
        </div>

        {/* Voice Status Indicator & Validation Message */}
        <div className="max-w-xl mx-auto text-center min-h-[1.25rem]">
          {voiceState === "listening" && (
            <p
              role="status"
              aria-live="polite"
              data-testid="voice-status"
              className="inline-flex items-center gap-2 text-xs font-medium text-red"
            >
              <span className="w-2 h-2 rounded-full bg-red animate-pulse motion-reduce:animate-none" aria-hidden="true" />
              <span>
                {lang === "ml-IN"
                  ? "Listening (Malayalam — മലയാളം)..."
                  : "Listening (English)..."}
              </span>
            </p>
          )}
          {voiceState === "no-speech" && (
            <p
              role="status"
              aria-live="polite"
              data-testid="voice-status"
              className="text-xs font-medium text-muted"
            >
              No speech heard. Please try again.
            </p>
          )}
          {voiceState === "denied" && (
            <p
              role="status"
              aria-live="polite"
              data-testid="voice-status"
              className="text-xs font-medium text-red"
            >
              Microphone permission denied.
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="text-xs text-red">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Low-confidence Disambiguation Suggestions */}
        {disambiguation && (
          <div className="bg-ground border border-line rounded-2xl p-4 max-w-lg mx-auto text-left space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy">
                Suggested places &amp; options for &ldquo;{query}&rdquo;:
              </span>
              <button
                type="button"
                onClick={() => setDisambiguation(null)}
                className="text-xs text-muted hover:text-ink cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Link
                href={`/transfers?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>Transfers</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href={`/stays?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>Stays</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href={`/plan?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>AI Plan</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        )}

        {/* Legacy #search .modal-content Panel: "Nearby" and "Recently viewed" */}
        <div
          data-testid="nearby-recent-panel"
          className="w-full max-w-lg mx-auto bg-white rounded-xl border border-line shadow-sm p-4 sm:p-5 space-y-4 text-left"
        >
          {/* Nearby action + DB results (if granted and coordinates exist) */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleNearbyClick}
              disabled={isLocating}
              className="w-full flex items-center gap-3 text-left py-1.5 rounded-lg text-ink hover:text-navy transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <span className="w-8 h-8 rounded-full bg-ground flex items-center justify-center shrink-0">
                <Navigation className="w-4 h-4 text-navy" aria-hidden="true" />
              </span>
              <span className="text-sm sm:text-base font-semibold text-ink">Nearby</span>
              {isLocating && (
                <Loader2 className="w-4 h-4 text-muted animate-spin ml-auto motion-reduce:animate-none" />
              )}
            </button>

            {nearbyResults.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-line" data-testid="nearby-results">
                {nearbyResults.map((dest) => {
                  const approved = getApprovedPhotoByPath(dest.imageUrl);
                  return (
                    <Link
                      key={dest.id}
                      href={`/destinations/${dest.slug}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-ground transition-colors group"
                    >
                      {approved?.path ? (
                        <div className="w-12 h-12 rounded-md relative overflow-hidden border border-line shrink-0">
                          <ResponsivePhoto
                            src={approved.path}
                            alt={approved.alt || dest.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-md bg-ground border border-line flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4 text-navy" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-ink group-hover:text-navy truncate">
                          {dest.name}
                        </h4>
                        <p className="text-xs text-muted truncate">
                          {dest.district}, Kerala &bull; {dest.distanceKm} km away
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recently viewed (strictly from browser localStorage; hidden completely when empty) */}
          {recentItems.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-line" data-testid="recently-viewed-section">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recently viewed</span>
              </div>

              <div className="space-y-2">
                {recentItems.slice(0, 4).map((item) => {
                  const approved = getApprovedPhotoByPath(item.imageUrl);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-ground transition-colors group"
                    >
                      {approved?.path ? (
                        <div className="w-12 h-12 rounded-md relative overflow-hidden border border-line shrink-0">
                          <ResponsivePhoto
                            src={approved.path}
                            alt={approved.alt || item.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-md bg-ground border border-line flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4 text-navy" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-ink group-hover:text-navy truncate">
                          {item.title}
                        </h4>
                        <p className="text-xs text-muted truncate">{item.subtitle}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
