"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { PillButton } from "@letgetgo/ui";
import { PHOTO_BLUR_DATA_URL } from "../../../../../lib/photo-manifest";
import {
  Compass,
  MapPin,
  Clock,
  Sparkles,
  Star,
  Flag,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  X
} from "lucide-react";
import type { DestinationRow, PlaceWithDetails, ReviewRow } from "../../../../../lib/catalogue";
import { submitPlaceReviewAction, reportPlaceReviewAction } from "../../../actions";

const MapLibreSingle = dynamic(
  () => import("../../../../../components/maplibre-single").then((m) => m.MapLibreSingle),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 rounded-2xl bg-ground border border-line animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted font-mono">Loading place map...</span>
      </div>
    )
  }
);

function cleanPlaceText(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/\s*TODO\(content\):[^.]*\.?/gi, "").trim();
}

interface PlaceDetailClientProps {
  destination: DestinationRow;
  place: PlaceWithDetails;
  initialReviews: ReviewRow[];
  currentUser?: { id: string; email?: string } | null;
  userExistingReview?: ReviewRow | null;
  bookingId?: string | null;
  basePath?: string;
}

export function PlaceDetailClient({
  destination,
  place,
  initialReviews,
  currentUser = null,
  userExistingReview = null,
  bookingId = null,
  basePath = "/destinations"
}: PlaceDetailClientProps) {
  const [reviews] = useState<ReviewRow[]>(initialReviews);

  // Review Form State
  const [rating, setRating] = useState<number>(userExistingReview?.rating || 5);
  const [title, setTitle] = useState<string>(userExistingReview?.title || "");
  const [body, setBody] = useState<string>(userExistingReview?.body || "");
  const [visitedOn, setVisitedOn] = useState<string>(
    userExistingReview?.visited_on || new Date().toISOString().split("T")[0] || ""
  );
  const [marketingConsent, setMarketingConsent] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formMessage, setFormMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Report Modal State
  const [reportingReviewId, setReportingReviewId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>("Misleading or inaccurate content");
  const [reportDetails, setReportDetails] = useState<string>("");
  const [reporting, setReporting] = useState<boolean>(false);
  const [reportStatus, setReportStatus] = useState<{ [reviewId: string]: string }>({});

  const reviewCount = place.rating?.published_review_count || reviews.length || 0;
  const showBayesian = reviewCount >= 5 && place.rating?.bayesian_score;
  const showEditorsPick = place.editors_pick && reviewCount < 5;

  const primaryPhoto =
    place.primary_media ||
    place.media?.find((m) => m.is_primary) ||
    place.media?.[0] ||
    null;

  const todayStr = new Date().toISOString().split("T")[0];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMessage(null);

    if (body.trim().length < 20) {
      setFormMessage({
        type: "error",
        text: "Please write at least 20 characters in your review body."
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPlaceReviewAction({
        placeId: place.id,
        bookingId: bookingId || undefined,
        rating,
        title: title.trim() || undefined,
        body: body.trim(),
        visitedOn,
        marketingConsent
      });

      if (res.success) {
        setFormMessage({
          type: "success",
          text: res.message || "Thank you! Your review has been submitted for editorial moderation."
        });
        // Clear body if it was a new review
        if (!res.isEdit) {
          setTitle("");
          setBody("");
        }
      } else {
        setFormMessage({
          type: "error",
          text: res.error || "Failed to submit review. Please try again."
        });
      }
    } catch {
      setFormMessage({
        type: "error",
        text: "An unexpected error occurred. Please try again."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingReviewId) return;

    setReporting(true);
    try {
      const res = await reportPlaceReviewAction({
        reviewId: reportingReviewId,
        reason: reportReason,
        details: reportDetails.trim() || undefined
      });

      if (res.success) {
        setReportStatus((prev) => ({
          ...prev,
          [reportingReviewId]: res.message || "Report submitted"
        }));
        setReportingReviewId(null);
        setReportDetails("");
      } else {
        setReportStatus((prev) => ({
          ...prev,
          [reportingReviewId]: res.error || "Failed to submit report"
        }));
      }
    } catch {
      setReportStatus((prev) => ({
        ...prev,
        [reportingReviewId]: "An unexpected error occurred"
      }));
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="w-full space-y-10 pb-16 font-poppins">
      {/* Back Navigation Bar */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href={`${basePath}/${destination.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-navy hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {destination.name}</span>
          </Link>
          <span className="text-[11px] font-mono text-muted uppercase tracking-wider hidden sm:inline-block">
            {destination.name} &bull; {place.place_type === "food_spot" ? "Food Spot" : "Attraction"}
          </span>
        </div>
      </div>

      {/* Place Hero Section */}
      <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-8 md:py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4 max-w-[62ch]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-navy font-semibold font-mono bg-ground px-2.5 py-1 rounded-md border border-line">
                {place.category || (place.place_type === "food_spot" ? "Culinary Spot" : "Attraction")}
              </span>
              {showEditorsPick && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-red bg-red/10 px-2.5 py-1 rounded-md border border-red/20">
                  <Sparkles className="w-3.5 h-3.5 text-red" />
                  <span>Editor&apos;s pick</span>
                </span>
              )}
              {place.area && (
                <span className="text-xs text-muted font-mono flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-muted" />
                  <span>{place.area}, {destination.name}</span>
                </span>
              )}
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy leading-tight">
                {place.name}
              </h1>
              {place.name_ml && (
                <span className="text-base sm:text-lg text-muted block font-normal mt-1">
                  {place.name_ml}
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {cleanPlaceText(place.description) || "Details coming soon"}
            </p>
            {cleanPlaceText(place.description_ml) && (
              <p
                data-testid="place-description-ml"
                className="text-sm text-muted leading-relaxed pt-1"
              >
                {cleanPlaceText(place.description_ml)}
              </p>
            )}

            {cleanPlaceText(place.source_note) || place.source_reference ? (
              <div
                data-testid="place-source-note"
                className="text-[11px] font-mono text-muted bg-ground px-3 py-2 rounded-xl border border-line inline-block"
              >
                <span>
                  Source: {cleanPlaceText(place.source_note) || place.source_reference}
                </span>
                {(place.source_note || "").toLowerCase().includes("openstreetmap") && (
                  <span className="block text-[10px] text-ink/80 mt-0.5">
                    Map data OpenStreetMap contributors
                  </span>
                )}
              </div>
            ) : (
              <div
                data-testid="place-source-note"
                className="text-[11px] font-mono text-muted bg-ground px-3 py-2 rounded-xl border border-line inline-block"
              >
                <span>Source: Details coming soon</span>
              </div>
            )}

            {/* Food Spot Attributes */}
            {place.place_type === "food_spot" && (
              <div className="bg-ground rounded-2xl p-4 border border-line space-y-2 text-xs">
                {place.price_band && (
                  <div className="font-mono">
                    <span className="text-muted">Editor estimate:</span>{" "}
                    <strong className="text-navy font-bold">{place.price_band}</strong>
                  </div>
                )}
                {place.cuisine && (
                  <div className="font-mono text-muted">
                    Cuisine: <strong className="text-ink font-semibold">{place.cuisine}</strong>
                  </div>
                )}
                {place.signature_dishes && place.signature_dishes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[11px] text-muted font-mono">Signature:</span>
                    {place.signature_dishes.map((dish) => (
                      <span
                        key={dish}
                        className="bg-white border border-line px-2 py-0.5 rounded-full text-[11px] text-ink"
                      >
                        {dish}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Verified Opening Hours (only when hours + verification date + verified flag are present) */}
            {place.opening_hours_verified &&
            place.opening_hours_verified_at &&
            place.opening_hours ? (
              <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-900 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                <Clock className="w-3.5 h-3.5 text-emerald-800" />
                <span>Verified Operating Hours: {place.opening_hours}</span>
                <span className="text-emerald-700 text-[10px]">
                  (checked {new Date(place.opening_hours_verified_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })})
                </span>
              </div>
            ) : (
              <div
                data-testid="place-hours-coming-soon"
                className="inline-flex items-center gap-2 text-xs font-mono text-muted bg-ground px-3 py-1.5 rounded-lg border border-line"
              >
                <Clock className="w-3.5 h-3.5 text-muted" />
                <span>Operating hours: Details coming soon</span>
              </div>
            )}
          </div>

          {/* Primary Editorial Media Container */}
          <div className="lg:col-span-5 w-full space-y-4">
            <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden bg-ground border border-line shadow-xs">
              {primaryPhoto ? (
                <>
                  <Image
                    src={primaryPhoto.storage_path}
                    alt={primaryPhoto.alt_text || primaryPhoto.caption || place.name}
                    fill
                    priority
                    placeholder="blur"
                    blurDataURL={PHOTO_BLUR_DATA_URL}
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs space-y-1">
                    <span className="font-semibold block text-sm">
                      {primaryPhoto.caption || place.name}
                    </span>
                    <span className="text-[10px] text-white/85 font-mono block">
                      {primaryPhoto.source_note ||
                        primaryPhoto.photographer_credit ||
                        "Verified place photo"}
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-ground">
                  <span className="text-[10px] uppercase tracking-widest text-muted font-mono font-semibold">
                    Editorial Photography
                  </span>
                  <p className="text-xs text-muted max-w-xs">
                    Details coming soon
                  </p>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery (Editorial Only) */}
            {place.media && place.media.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {place.media.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="relative h-16 rounded-lg overflow-hidden bg-ground border border-line"
                  >
                    <Image
                      src={m.storage_path}
                      alt={m.alt_text || m.caption || place.name}
                      fill
                      placeholder="blur"
                      blurDataURL={PHOTO_BLUR_DATA_URL}
                      sizes="120px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Place Coordinates MapLibre Map */}
      {typeof place.lat === "number" &&
        typeof place.lng === "number" &&
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lng) && (
          <section
            data-testid="place-map-section"
            className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-navy">
                <MapPin className="w-4 h-4 text-red" aria-hidden="true" />
                <h2 className="text-lg font-bold text-navy">Location on Map</h2>
              </div>
              <span className="text-[11px] font-mono text-muted">
                {place.lat.toFixed(4)}, {place.lng.toFixed(4)} &bull; Map data OpenStreetMap contributors
              </span>
            </div>
            <div className="h-72 rounded-2xl overflow-hidden border border-line">
              <MapLibreSingle
                name={place.name}
                slug={place.slug}
                district={destination.district}
                coordinates={[place.lng, place.lat]}
              />
            </div>
          </section>
        )}

      {/* Reviews & Moderated Ratings Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-8">
        <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
              Community Dossier
            </span>
            <h2 className="text-2xl font-bold text-navy">
              Ratings &amp; Reviews
            </h2>
          </div>

          {/* Rating Summary (Strictly Zero Fake Ratings rule) */}
          <div className="flex items-center gap-3">
            {showBayesian ? (
              <div className="bg-white border border-line px-4 py-2 rounded-2xl shadow-xs flex items-center gap-2">
                <Star className="w-5 h-5 fill-red text-red" />
                <div>
                  <div className="text-base font-bold text-navy leading-none">
                    {place.rating!.bayesian_score} <span className="text-xs text-muted font-normal">/ 5</span>
                  </div>
                  <div className="text-[10px] text-muted font-mono">
                    Bayesian rank ({reviewCount} reviews)
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-line px-4 py-2 rounded-2xl shadow-xs text-xs font-mono text-muted">
                No reviews yet
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-6">
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating ? "fill-red text-red" : "text-line"
                              }`}
                            />
                          ))}
                          <span className="text-xs font-mono font-bold text-navy ml-1">
                            {rev.rating}.0
                          </span>
                        </div>
                        {rev.title && (
                          <h4 className="text-sm font-bold text-navy">
                            {rev.title}
                          </h4>
                        )}
                        {rev.verified_visit && (
                          <span
                            data-testid="verified-visit-badge"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>Visited through LetGetGo</span>
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-mono text-muted">
                        Visited {new Date(rev.visited_on).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
                      {rev.body}
                    </p>

                    <div className="pt-2 border-t border-line flex items-center justify-between text-[11px]">
                      <span className="text-muted font-mono">
                        Published editorial review
                      </span>

                      {/* Report Action Button */}
                      <div className="flex items-center gap-2">
                        {reportStatus[rev.id] ? (
                          <span className="text-[10px] text-emerald-700 font-mono flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{reportStatus[rev.id]}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!currentUser) {
                                setFormMessage({
                                  type: "error",
                                  text: "Please sign in to report a review."
                                });
                                return;
                              }
                              setReportingReviewId(rev.id);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red rounded-xs font-mono"
                          >
                            <Flag className="w-3 h-3" />
                            <span>Report</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-line p-10 text-center space-y-3">
                <Compass className="w-8 h-8 text-muted mx-auto" />
                <h4 className="text-lg font-bold text-navy">No reviews yet</h4>
                <p className="text-xs text-ink/70 leading-relaxed max-w-md mx-auto">
                  Ratings on LetGetGo are published only after editorial moderation. Be the first traveller to submit a verified visit report for {place.name}.
                </p>
              </div>
            )}
          </div>

          {/* Review Submission Form / Sign In CTA */}
          {!currentUser ? (
            <div className="lg:col-span-5 bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4 text-center sticky top-20">
              <div className="w-12 h-12 bg-ground rounded-full flex items-center justify-center mx-auto text-navy">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted font-mono block">
                  Verified Reviews
                </span>
                <h3 className="text-lg font-bold text-navy">
                  Sign in to Leave a Review
                </h3>
                <p className="text-xs text-ink/70 leading-relaxed max-w-sm mx-auto">
                  Reviews on LetGetGo are accepted only from verified registered accounts. Sign in to share your experience at {place.name}.
                </p>
              </div>
              <div className="pt-2">
                <Link href={`/login?redirect=${basePath}/${destination.slug}/places/${place.slug}`}>
                  <PillButton variant="primary" size="md" className="w-full font-semibold shadow-xs">
                    Sign In to Review
                  </PillButton>
                </Link>
              </div>
              <p className="text-[10px] text-muted font-mono">
                Moderated per AGENTS.md editorial integrity rules.
              </p>
            </div>
          ) : (
            <div className="lg:col-span-5 bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6 sticky top-20">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted font-mono block mb-1">
                  {userExistingReview ? "Existing Submission" : "Field Observation"}
                </span>
                <h3 className="text-lg font-bold text-navy">
                  {userExistingReview ? "Edit Your Review" : "Write a Review"}
                </h3>
                <p className="text-xs text-ink/70 mt-1 leading-relaxed">
                  {userExistingReview
                    ? `You previously reviewed this place on ${userExistingReview.visited_on} (Status: ${userExistingReview.status}). Updating your review will submit it for editorial re-moderation.`
                    : "Reviews are moderated by our editorial team before publication. One review per verified visit."}
                </p>
              </div>

              {formMessage && (
                <div
                  className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
                    formMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                      : "bg-red/10 text-red border border-red/20"
                  }`}
                >
                  {formMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red shrink-0 mt-0.5" />
                  )}
                  <span>{formMessage.text}</span>
                </div>
              )}

              {bookingId && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Linked to Completed Booking</span>
                    <span className="text-[11px] text-emerald-800">
                      Booking ref <code className="font-mono font-bold">{bookingId.substring(0, 8)}...</code> verified. &quot;Visited through LetGetGo&quot; badge will be awarded automatically upon moderation.
                    </span>
                  </div>
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Star Rating Selector */}
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Rating (1 to 5 Stars) *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRating(starVal)}
                        className="p-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                        aria-label={`Rate ${starVal} star${starVal > 1 ? "s" : ""}`}
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            starVal <= rating ? "fill-red text-red" : "text-line hover:text-red/50"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-mono font-bold text-navy ml-2">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                {/* Title Input */}
                <div>
                  <label htmlFor="review-title" className="block text-xs font-semibold text-navy mb-1">
                    Title (Optional)
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Scenic views and excellent traditional snacks"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink transition-all"
                  />
                </div>

                {/* Body Textarea */}
                <div>
                  <div className="flex justify-between items-baseline mb-1">
                    <label htmlFor="review-body" className="block text-xs font-semibold text-navy">
                      Your Review (20–1500 characters) *
                    </label>
                    <span className="text-[10px] font-mono text-muted">
                      {body.length} / 1500
                    </span>
                  </div>
                  <textarea
                    id="review-body"
                    required
                    rows={4}
                    minLength={20}
                    maxLength={1500}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Describe your visit, accessibility notes, highlights, and practical recommendations for travellers..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink transition-all leading-relaxed"
                  />
                </div>

                {/* Visited Date Picker */}
                <div>
                  <label htmlFor="review-date" className="block text-xs font-semibold text-navy mb-1">
                    Date of Visit *
                  </label>
                  <input
                    id="review-date"
                    type="date"
                    required
                    max={todayStr}
                    value={visitedOn}
                    onChange={(e) => setVisitedOn(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink transition-all font-mono"
                  />
                </div>

                {/* DPDP Marketing Consent Checkbox */}
                <div className="flex items-start gap-2 pt-1">
                  <input
                    id="marketing-consent"
                    type="checkbox"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="mt-0.5 rounded border-line text-navy focus:ring-navy h-3.5 w-3.5"
                  />
                  <label htmlFor="marketing-consent" className="text-[11px] text-ink/70 leading-normal select-none">
                    I agree to receive travel updates and editorial insights from LetGetGo (DPDP compliant; optional).
                  </label>
                </div>

                {/* Notice & Submit Action */}
                <div className="pt-2">
                  <PillButton
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full font-semibold shadow-xs"
                    disabled={submitting || body.trim().length < 20}
                  >
                    {submitting
                      ? "Submitting for Moderation..."
                      : userExistingReview
                      ? "Update Review"
                      : "Submit Review"}
                  </PillButton>
                  <p className="text-[10px] text-muted text-center mt-2 font-mono">
                    Moderated per AGENTS.md editorial integrity rules.
                  </p>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Report Modal Dialog */}
      {reportingReviewId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-line shadow-lg space-y-4">
            <div className="flex justify-between items-center border-b border-line pb-3">
              <h4 className="text-base font-bold text-navy flex items-center gap-2">
                <Flag className="w-4 h-4 text-red" />
                <span>Report Review</span>
              </h4>
              <button
                type="button"
                onClick={() => setReportingReviewId(null)}
                className="text-muted hover:text-navy p-1 rounded-sm focus-visible:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Reason for Report *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                >
                  <option value="Misleading or inaccurate content">Misleading or inaccurate content</option>
                  <option value="Commercial advertisement or spam">Commercial advertisement or spam</option>
                  <option value="Inappropriate or abusive language">Inappropriate or abusive language</option>
                  <option value="Not a genuine traveller visit">Not a genuine traveller visit</option>
                  <option value="Other concern">Other concern</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Details (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide any additional context for the editorial moderation team..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <PillButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReportingReviewId(null)}
                  disabled={reporting}
                >
                  Cancel
                </PillButton>
                <PillButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={reporting}
                >
                  {reporting ? "Submitting Report..." : "Submit Report"}
                </PillButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
