"use client";

import React, { useState } from "react";
import { Upload, AlertTriangle, CheckCircle2 } from "lucide-react";

export interface InlinePhotoUploadProps {
  targetType: "destination" | "place";
  targetId: string;
  targetLabel: string;
  onUploaded?: () => void;
}

export function InlinePhotoUpload({
  targetType,
  targetId,
  targetLabel,
  onUploaded
}: InlinePhotoUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [isOwnPhoto, setIsOwnPhoto] = useState(true);
  const [photographerCredit, setPhotographerCredit] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [licenceReference, setLicenceReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!file) {
      setFeedback({ type: "error", text: "Select a jpg, png, or webp file (max 8 MB)." });
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setFeedback({ type: "error", text: "Photo must be 8 MB or smaller." });
      return;
    }

    const body = new FormData();
    body.set("file", file);
    body.set("targetType", targetType);
    body.set("targetId", targetId);
    body.set("alt_text", altText);
    body.set("caption", caption);
    body.set("rights_confirmed", rightsConfirmed ? "true" : "false");
    body.set("is_own_photo", isOwnPhoto ? "true" : "false");
    body.set("photographer_credit", photographerCredit);
    body.set("source_url", sourceUrl);
    body.set("licence_reference", licenceReference);

    setSubmitting(true);
    try {
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.error ?? "Upload failed." });
        return;
      }

      setFile(null);
      setAltText("");
      setCaption("");
      setRightsConfirmed(false);
      setPhotographerCredit("");
      setSourceUrl("");
      setLicenceReference("");
      setFeedback({
        type: "success",
        text: "Photo uploaded and EXIF stripped. Status is pending moderation before appearing publicly."
      });
      onUploaded?.();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Network error during upload."
      });
    } finally {
      setSubmitting(false);
    }
  }

  const uid = `${targetType}-${targetId}`;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-ground/60 border border-line rounded-xl p-4 space-y-3"
      aria-label={`Upload photo for ${targetLabel}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-navy uppercase tracking-wider">
          Upload photo for {targetLabel}
        </p>
        <span className="text-[11px] text-muted">jpg, png, webp &middot; max 8 MB</span>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-lg p-3 border text-xs flex items-start gap-2 ${
            feedback.type === "error"
              ? "bg-red/10 border-red text-red"
              : "bg-monsoon/10 border-monsoon text-monsoon"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`photo-file-${uid}`} className="block text-xs font-medium text-ink mb-1">
            Image file *
          </label>
          <input
            id={`photo-file-${uid}`}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={submitting}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-ink file:mr-3 file:rounded-full file:border file:border-line file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-navy hover:file:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>

        <div>
          <label htmlFor={`photo-alt-${uid}`} className="block text-xs font-medium text-ink mb-1">
            Alt text (required) *
          </label>
          <input
            id={`photo-alt-${uid}`}
            type="text"
            required
            disabled={submitting}
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Describe the scene for screen readers"
            className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`photo-caption-${uid}`} className="block text-xs font-medium text-ink mb-1">
          Caption (optional)
        </label>
        <input
          id={`photo-caption-${uid}`}
          type="text"
          disabled={submitting}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Short caption if verified"
          className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        />
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={rightsConfirmed}
            disabled={submitting}
            onChange={(e) => setRightsConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-line text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
          <span>I own the rights to this photo or have a licence</span>
        </label>

        <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={!isOwnPhoto}
            disabled={submitting}
            onChange={(e) => setIsOwnPhoto(!e.target.checked)}
            className="mt-0.5 rounded border-line text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          />
          <span>Third-party / licensed non-own photo (requires photographer, source URL &amp; licence)</span>
        </label>
      </div>

      {!isOwnPhoto && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div>
            <label htmlFor={`photo-credit-${uid}`} className="block text-xs font-medium text-ink mb-1">
              Photographer name *
            </label>
            <input
              id={`photo-credit-${uid}`}
              type="text"
              required={!isOwnPhoto}
              disabled={submitting}
              value={photographerCredit}
              onChange={(e) => setPhotographerCredit(e.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>

          <div>
            <label htmlFor={`photo-url-${uid}`} className="block text-xs font-medium text-ink mb-1">
              Source URL *
            </label>
            <input
              id={`photo-url-${uid}`}
              type="url"
              required={!isOwnPhoto}
              disabled={submitting}
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>

          <div>
            <label htmlFor={`photo-licence-${uid}`} className="block text-xs font-medium text-ink mb-1">
              Licence *
            </label>
            <input
              id={`photo-licence-${uid}`}
              type="text"
              required={!isOwnPhoto}
              disabled={submitting}
              value={licenceReference}
              onChange={(e) => setLicenceReference(e.target.value)}
              placeholder="e.g. Unsplash License, CC BY 4.0"
              className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-navy text-white px-4 py-2 text-xs font-medium hover:bg-navy/90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          {submitting ? "Stripping EXIF & uploading..." : "Upload photo as pending"}
        </button>
      </div>
    </form>
  );
}
