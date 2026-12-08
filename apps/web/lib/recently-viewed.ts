export interface RecentlyViewedItem {
  href: string;
  title: string;
  subtitle: string;
  imageUrl?: string | null;
  viewedAt: number;
}

const STORAGE_KEY = "lgg:recently-viewed:v1";
const MAX_ITEMS = 6;

export function parseRecentlyViewedJson(raw: string | null): RecentlyViewedItem[] {
  try {
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is RecentlyViewedItem =>
        Boolean(entry) &&
        typeof entry.href === "string" &&
        entry.href.startsWith("/") &&
        typeof entry.title === "string" &&
        entry.title.trim().length > 0 &&
        typeof entry.subtitle === "string"
    );
  } catch {
    return [];
  }
}

export function getRecentlyViewedRawSnapshot(): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function subscribeRecentlyViewed(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("lgg:recent-view", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("lgg:recent-view", callback);
  };
}

export function readRecentlyViewed(storage?: Pick<Storage, "getItem"> | null): RecentlyViewedItem[] {
  try {
    const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
    if (!store) return [];
    return parseRecentlyViewedJson(store.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(
  item: Omit<RecentlyViewedItem, "viewedAt">,
  storage?: Pick<Storage, "getItem" | "setItem"> | null
): RecentlyViewedItem[] {
  try {
    const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
    if (!store) return [];
    const existing = readRecentlyViewed(store).filter((entry) => entry.href !== item.href);
    const updated: RecentlyViewedItem[] = [
      {
        href: item.href,
        title: item.title,
        subtitle: item.subtitle,
        imageUrl: item.imageUrl ?? null,
        viewedAt: Date.now()
      },
      ...existing
    ].slice(0, MAX_ITEMS);
    store.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("lgg:recent-view"));
    }
    return updated;
  } catch {
    return [];
  }
}

const IGNORED_PATH_PREFIXES = [
  "/",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/account",
  "/auth",
  "/design"
];

export function deriveRouteMetadata(pathname: string): { title: string; subtitle: string; imageUrl?: string } | null {
  if (!pathname || pathname === "/") return null;
  if (IGNORED_PATH_PREFIXES.some((prefix) => prefix !== "/" && pathname.startsWith(prefix))) {
    return null;
  }

  if (pathname.startsWith("/destinations/") || pathname.startsWith("/kerala/")) {
    const slug = pathname.split("/")[2] || "";
    const formatted = slug
      .split("-")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    if (!formatted) return null;
    return {
      title: formatted,
      subtitle: "Kerala Destination",
      imageUrl: `/photos/${slug}-card.jpg`
    };
  }

  if (pathname === "/destinations" || pathname === "/kerala") {
    return { title: "Kerala Destinations", subtitle: "Destination Directory" };
  }
  if (pathname.startsWith("/packages")) {
    return { title: "Kerala Packages", subtitle: "Holiday Itineraries" };
  }
  if (pathname.startsWith("/transfers")) {
    return { title: "Car Services & Transfers", subtitle: "Fixed-Fare Routes" };
  }
  if (pathname.startsWith("/stays")) {
    return { title: "Kerala Stays", subtitle: "Stays & Villas" };
  }
  if (pathname.startsWith("/flights")) {
    return { title: "Flights to Kerala", subtitle: "Flight Search" };
  }
  if (pathname.startsWith("/plan")) {
    return { title: "Trip Planner", subtitle: "Custom Kerala Route" };
  }

  return null;
}
