import { describe, it, expect } from "vitest";
import { classifyIntentLocally } from "../lib/intent-router";

describe("Web Intent Router (Local Fast Fallback)", () => {
  it("classifies transfer queries correctly", () => {
    const result = classifyIntentLocally("Taxi from Cochin airport to Munnar tomorrow for 2 people");
    expect(result.intent).toBe("transfer");
    expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    expect(result.extracted_fields.origin?.toLowerCase()).toContain("kochi");
    expect(result.extracted_fields.destination?.toLowerCase()).toContain("munnar");
    expect(result.extracted_fields.people).toBe(2);
    expect(result.target_url).toContain("/transfers");
    expect(result.target_url).toContain("origin=kochi");
    expect(result.target_url).toContain("destination=munnar");
  });

  it("classifies flight queries correctly", () => {
    const result = classifyIntentLocally("Find flights from DEL to COK on December 15th");
    expect(result.intent).toBe("flight");
    expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    expect(result.extracted_fields.origin?.toLowerCase()).toContain("delhi");
    expect(result.extracted_fields.destination?.toLowerCase()).toContain("kochi");
    expect(result.target_url).toContain("/flights");
  });

  it("classifies hotel and stay queries correctly", () => {
    const result = classifyIntentLocally("Boutique tea plantation resort in Munnar for 3 nights");
    expect(result.intent).toBe("hotel");
    expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    expect(result.extracted_fields.destination?.toLowerCase()).toContain("munnar");
    expect(result.target_url).toContain("/hotels");
  });

  it("classifies itinerary and trip planning queries", () => {
    const result = classifyIntentLocally("Plan a 5-day Kerala trip for 2 adults under 50000");
    expect(result.intent).toBe("itinerary");
    expect(result.extracted_fields.people).toBe(2);
    expect(result.extracted_fields.budget).toBe(50000);
    expect(result.target_url).toContain("/plan");
  });

  it("classifies group trip queries", () => {
    const result = classifyIntentLocally("Group trip to Varkala with 8 friends");
    expect(result.intent).toBe("group_trip");
    expect(result.extracted_fields.people).toBe(8);
    expect(result.target_url).toContain("/trips");
  });

  it("returns unknown for unclassifiable or conversational queries", () => {
    const result = classifyIntentLocally("Good morning how are you today");
    expect(result.intent).toBe("unknown");
    expect(result.confidence).toBeLessThan(0.7);
    expect(result.suggested_pages.length).toBeGreaterThanOrEqual(2);
    expect(result.target_url).toBe("/");
  });
});
