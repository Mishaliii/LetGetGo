import { describe, it, expect } from "vitest";
import {
  destinationSchema,
  placeSchema,
  placeMediaSchema
} from "../lib/validations/catalogue";

describe("Catalogue Zod Validations", () => {
  it("validates valid destination input", () => {
    const valid = {
      name: "Munnar",
      slug: "munnar",
      district: "Idukki",
      tagline: "High-altitude tea hills",
      description: "Serene mountain ridges in the Western Ghats.",
      hero_image_url: "https://letgetgo.com/images/munnar.jpg",
      status: "published" as const
    };

    const result = destinationSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("fails destination when slug contains uppercase or invalid characters", () => {
    const invalid = {
      name: "Munnar",
      slug: "Munnar Tea",
      district: "Idukki"
    };

    const result = destinationSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates place input requiring source_reference for editorial integrity", () => {
    const valid = {
      destination_id: "11111111-1111-4111-8111-111111111111",
      name: "Eravikulam National Park",
      slug: "eravikulam-national-park",
      category: "Nature & Wildlife",
      lat: 10.15,
      lng: 77.06,
      source_reference: "Kerala Forest Dept Gazette 2026"
    };

    const result = placeSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("rejects place when source_reference is missing or too short", () => {
    const invalid = {
      destination_id: "11111111-1111-4111-8111-111111111111",
      name: "Eravikulam National Park",
      slug: "eravikulam-national-park",
      category: "Nature & Wildlife",
      lat: 10.15,
      lng: 77.06,
      source_reference: ""
    };

    const result = placeSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates place media requiring photographer_credit and licence_reference", () => {
    const valid = {
      place_id: "22222222-2222-4222-8222-222222222222",
      storage_path: "places/eravikulam-view.jpg",
      caption: "Rolling green slopes of Rajamala",
      is_primary: true,
      photographer_credit: "Arun Varma / LetGetGo Archive",
      licence_reference: "Company Owned & Verified"
    };

    const result = placeMediaSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("rejects place media when licence_reference is omitted", () => {
    const invalid = {
      place_id: "22222222-2222-4222-8222-222222222222",
      storage_path: "places/eravikulam-view.jpg",
      photographer_credit: "Arun Varma",
      licence_reference: ""
    };

    const result = placeMediaSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});
