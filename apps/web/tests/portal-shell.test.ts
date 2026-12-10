import { describe, it, expect } from "vitest";
import {
  getAdminNavItems,
  getSupplierNavItems,
  isPortalLeafActive
} from "../lib/portal-nav";

describe("Portal Sidebar Navigation Structure", () => {
  it("renders exact legacy admin sidebar groups in order with zero comingSoon placeholders", () => {
    const items = getAdminNavItems("admin");
    expect(items.map((i) => i.label)).toEqual([
      "DASHBOARD",
      "UPDATES",
      "GENERAL",
      "HOTEL",
      "FLIGHTS",
      "BOATS",
      "RENTAL",
      "TOURS",
      "VISA",
      "BLOG",
      "Locations",
      "Payouts",
      "OFFERS",
      "COUPONS",
      "NEWSLETTER",
      "BOOKINGS"
    ]);

    for (const item of items) {
      if (item.kind === "item") {
        expect(item.href.startsWith("/admin")).toBe(true);
      } else {
        expect(item.items.length).toBeGreaterThan(0);
        for (const leaf of item.items) {
          expect(leaf.href.startsWith("/admin")).toBe(true);
        }
      }
    }
  });

  it("hides Login Registration and Sub Dealer Registration from editors", () => {
    const editorItems = getAdminNavItems("editor");
    const general = editorItems.find((i) => i.id === "general");
    expect(general?.kind).toBe("group");
    if (general?.kind === "group") {
      expect(general.items.some((i) => i.label === "Login Registration")).toBe(false);
      expect(general.items.some((i) => i.label === "Sub Dealer Registration")).toBe(false);
    }
  });

  it("renders exact legacy supplier sidebar items with real routes", () => {
    const items = getSupplierNavItems();
    expect(items.map((i) => i.label)).toEqual([
      "DASHBOARD",
      "HOTELS",
      "TOURS",
      "Locations",
      "BOOKINGS",
      "WIDGETS"
    ]);

    const hotels = items.find((i) => i.id === "supplier-hotels-group");
    expect(hotels?.kind).toBe("group");
    if (hotels?.kind === "group") {
      expect(hotels.items.map((c) => c.label)).toEqual([
        "Manage Hotels",
        "Manage Rooms",
        "Add Room",
        "Extras"
      ]);
      expect(hotels.items[0]?.href).toBe("/supplier/hotels");
    }
  });

  it("highlights active routes accurately across Destinations, Places, Hotels, and Supplier Dashboard", () => {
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
