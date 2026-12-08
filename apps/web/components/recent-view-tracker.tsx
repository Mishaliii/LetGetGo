"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { deriveRouteMetadata, recordRecentlyViewed } from "../lib/recently-viewed";
import { getApprovedPhoto } from "../lib/photo-manifest";

/**
 * Item-detail pages that record their own name and photo via <RecentViewItem />
 * so RouteHistoryRecorder preserves item-level titles instead of overwriting them.
 */
export function hasItemLevelRecentTracker(pathname: string): boolean {
  if (!pathname) return false;
  const parts = pathname.split("/").filter(Boolean);
  if ((parts[0] === "destinations" || parts[0] === "kerala") && parts.length >= 2) return true;
  if (parts[0] === "stays" && parts.length === 2 && parts[1] !== "confirmation") return true;
  if (parts[0] === "packages") return true;
  return false;
}

/**
 * Passive client recorder saving visited catalogue/search pages into browser localStorage
 * for the landing page's "Recently viewed" panel. Stores zero external or server data.
 */
export function RouteHistoryRecorder() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || hasItemLevelRecentTracker(pathname)) return;
    const meta = deriveRouteMetadata(pathname);
    if (!meta) return;

    recordRecentlyViewed({
      href: pathname,
      title: meta.title,
      subtitle: meta.subtitle,
      imageUrl: meta.imageUrl ?? null
    });
  }, [pathname]);

  return null;
}

export interface RecentViewItemProps {
  href: string;
  title: string;
  subtitle: string;
  imageUrl?: string | null;
}

/**
 * Records a specific destination, stay, or package page with its own name and photo
 * in the visitor's local browser "Recently viewed" history.
 */
export function RecentViewItem({ href, title, subtitle, imageUrl = null }: RecentViewItemProps) {
  useEffect(() => {
    if (!href || !title) return;
    const slug =
      href.startsWith("/destinations/") || href.startsWith("/kerala/")
        ? href.split("/")[2]?.split("?")[0]
        : null;
    const resolvedImage =
      imageUrl || (slug ? getApprovedPhoto(`${slug}-card`)?.path ?? getApprovedPhoto(`${slug}-hero`)?.path : null);

    recordRecentlyViewed({
      href,
      title,
      subtitle,
      imageUrl: resolvedImage ?? null
    });
  }, [href, title, subtitle, imageUrl]);

  return null;
}
