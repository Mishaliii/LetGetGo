"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { deriveRouteMetadata, recordRecentlyViewed } from "../lib/recently-viewed";
import { getApprovedPhoto } from "../lib/photo-manifest";

/**
 * Passive client recorder saving visited catalogue/search pages into browser localStorage
 * for the landing page's "Recently viewed" panel. Stores zero external or server data.
 */
export function RouteHistoryRecorder() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const meta = deriveRouteMetadata(pathname);
    if (!meta) return;

    const slug = pathname.startsWith("/kerala/") ? pathname.split("/")[2] : null;
    const approved = slug ? getApprovedPhoto(`${slug}-card`) : null;

    recordRecentlyViewed({
      href: pathname,
      title: meta.title,
      subtitle: meta.subtitle,
      imageUrl: approved?.path ?? null
    });
  }, [pathname]);

  return null;
}
