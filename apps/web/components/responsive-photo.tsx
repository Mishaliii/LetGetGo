"use client";

import React from "react";
import Image, { type ImageProps } from "next/image";

const LOCAL_PHOTO_RE = /^\/photos\/(?!_responsive\/)([^/?#]+)\.(jpe?g|png|webp)$/i;

/**
 * Returns a pre-generated 640w + 1280w srcSet for local files in public/photos/.
 * External/Supabase URLs return undefined and continue using standard next/image.
 */
export function getResponsivePhotoSrcSet(src: ImageProps["src"]): string | undefined {
  if (typeof src !== "string") return undefined;
  const match = src.match(LOCAL_PHOTO_RE);
  if (!match || !match[1]) return undefined;
  const stem = match[1];
  return `/photos/_responsive/${stem}-640w.jpg 640w, /photos/_responsive/${stem}-1280w.jpg 1280w`;
}

export function isLocalResponsivePhoto(src: ImageProps["src"]): boolean {
  return typeof src === "string" && LOCAL_PHOTO_RE.test(src);
}

export type ResponsivePhotoProps = Omit<ImageProps, "srcSet"> & {
  src: ImageProps["src"];
};

/**
 * Shared photo wrapper that serves pre-generated static 640px/1280px variants
 * with srcSet, sizes, unoptimized next/image, and blur placeholder support so
 * cold serverless deployments do not stall on /_next/image.
 */
export function ResponsivePhoto({
  src,
  alt,
  unoptimized,
  ...rest
}: ResponsivePhotoProps) {
  const srcSet = getResponsivePhotoSrcSet(src);
  const useDirectStatic = Boolean(srcSet) || Boolean(unoptimized);

  return (
    <Image
      src={src}
      alt={alt}
      unoptimized={useDirectStatic}
      {...(srcSet ? { srcSet } : {})}
      {...rest}
    />
  );
}
