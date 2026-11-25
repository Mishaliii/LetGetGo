import { describe, it, expect } from "vitest";
import { getPublishedDestinationsWithSource, getDestinationBySlugWithSource } from "../lib/catalogue";

describe("Kerala Catalogue Data Source & RLS Read Integration", () => {
  it("retrieves published destinations with data source tag", async () => {
    const result = await getPublishedDestinationsWithSource();
    expect(result).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThanOrEqual(7);
    expect(["database", "fallback"]).toContain(result.source);

    // Verify Kochi is in the results
    const kochi = result.data.find((d) => d.slug === "kochi");
    expect(kochi).toBeDefined();
    expect(kochi?.name).toContain("Kochi");
  });

  it("retrieves destination detail by slug with data source tag", async () => {
    const result = await getDestinationBySlugWithSource("munnar");
    expect(result).toBeDefined();
    expect(result.data).toBeDefined();
    expect(result.data?.slug).toBe("munnar");
    expect(result.data?.name).toBe("Munnar");
    expect(["database", "fallback"]).toContain(result.source);
  });

  it("returns null data for non-existent destination slug", async () => {
    const result = await getDestinationBySlugWithSource("non-existent-paradise-999");
    expect(result.data).toBeNull();
  });
});
