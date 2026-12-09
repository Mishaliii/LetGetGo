import { describe, it, expect } from "vitest";
import {
  getAdminNavItems,
  getSupplierNavItems,
  isPortalLeafActive
} from "../lib/portal-nav";

describe("Portal Sidebar Navigation Structure", () => {
  it("renders exact admin sidebar groups in legacy order with coming-soon items having no href", () => {
    const items = getAdminNavItems("admin");
    expect(items.map((i) => i.label)).toEqual([
      "Dashboard",
      "Users and Roles",
      "Locations",
      "Stays",
      "Flights",
      "Cars and Transfers",
      "Packages",
      "Offers",
      "Coupons",
      "Newsletter",
      "Bookings",
      "Settings"
    ]);

    const locations = items.find((i) => i.id === "locations");
    expect(locations?.kind).toBe("group");
    if (locations?.kind === "group") {
      expect(locations.items.map((c) => c.label)).toEqual([
        "Destinations",
        "Places",
        "Photos",
        "Reviews"
      ]);
      expect(locations.items.every((c) => Boolean(c.href))).toBe(true);
    }

    const flights = items.find((i) => i.id === "flights");
    expect(flights?.kind).toBe("group");
    if (flights?.kind === "group") {
      expect(flights.items.map((c) => c.label)).toEqual([
        "Routes",
        "Airports",
        "Airlines"
      ]);
      expect(flights.items.every((c) => c.comingSoon && c.sampleBadge && !c.href)).toBe(true);
    }

    const comingSoonLabels = [
      "Stays",
      "Packages",
      "Offers",
      "Coupons",
      "Newsletter",
      "Bookings",
      "Settings"
    ];
    for (const label of comingSoonLabels) {
      const entry = items.find((i) => i.label === label);
      expect(entry?.kind).toBe("item");
      if (entry?.kind === "item") {
        expect(entry.comingSoon).toBe(true);
        expect(entry.href).toBeUndefined();
      }
    }

    const transfers = items.find((i) => i.id === "cars-transfers");
    expect(transfers?.kind).toBe("item");
    if (transfers?.kind === "item") {
      expect(transfers.href).toBe("/admin/transfers");
    }
  });

  it("hides Users and Roles from editors", () => {
    const editorItems = getAdminNavItems("editor");
    expect(editorItems.some((i) => i.label === "Users and Roles")).toBe(false);
  });

  it("renders exact supplier sidebar items with only Dashboard live and the rest Coming soon", () => {
    const items = getSupplierNavItems();
    expect(items.map((i) => i.label)).toEqual([
      "Dashboard",
      "Hotels",
      "Tours",
      "Locations",
      "Bookings",
      "Widgets"
    ]);

    const dashboard = items[0];
    expect(dashboard?.kind).toBe("item");
    if (dashboard?.kind === "item") {
      expect(dashboard.href).toBe("/supplier");
      expect(dashboard.comingSoon).toBeUndefined();
    }

    for (const entry of items.slice(1)) {
      expect(entry.kind).toBe("item");
      if (entry.kind === "item") {
        expect(entry.comingSoon).toBe(true);
        expect(entry.href).toBeUndefined();
      }
    }
  });

  it("highlights active routes accurately across Destinations, Places, Photos, Reviews, and Supplier Dashboard", () => {
    const adminItems = getAdminNavItems("admin");
    const locations = adminItems.find((i) => i.id === "locations");
    if (locations?.kind !== "group") throw new Error("Missing locations group");

    const destinationsLeaf = locations.items.find((i) => i.id === "destinations")!;
    const placesLeaf = locations.items.find((i) => i.id === "places")!;

    expect(isPortalLeafActive(destinationsLeaf, "/admin/destinations")).toBe(true);
    expect(isPortalLeafActive(placesLeaf, "/admin/destinations")).toBe(false);

    expect(isPortalLeafActive(destinationsLeaf, "/admin/destinations/abc/places")).toBe(false);
    expect(isPortalLeafActive(placesLeaf, "/admin/destinations/abc/places")).toBe(true);

    const supplierDash = getSupplierNavItems()[0]!;
    if (supplierDash.kind !== "item") throw new Error("Missing supplier dashboard");
    expect(isPortalLeafActive(supplierDash, "/supplier")).toBe(true);
  });
});
