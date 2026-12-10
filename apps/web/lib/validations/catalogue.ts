import { z } from "zod";

export const destinationSchema = z.object({
  name: z.string().min(2, "Destination name is required"),
  slug: z.string().min(2, "Valid slug is required").regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  district: z.string().min(2, "District is required"),
  tagline: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  hero_image_url: z.string().url("Must be a valid URL").optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft")
});

export const destinationStatusSchema = z.object({
  id: z.string().uuid("Invalid destination ID"),
  status: z.enum(["draft", "published", "archived"])
});

export const placeSchema = z.object({
  destination_id: z.string().uuid("Destination is required"),
  name: z.string().min(2, "Place name is required"),
  slug: z.string().min(2, "Valid slug is required").regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  category: z.string().min(2, "Category is required"),
  lat: z.coerce.number().min(-90).max(90, "Latitude must be between -90 and 90"),
  lng: z.coerce.number().min(-180).max(180, "Longitude must be between -180 and 180"),
  address: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  source_reference: z.string().min(3, "Source reference or citation is required for editorial integrity"),
  fact_checked_at: z.string().datetime().optional().nullable()
});

export const placeStatusSchema = z.object({
  id: z.string().uuid("Invalid place ID"),
  status: z.enum(["draft", "published", "archived"])
});

export const placeMediaSchema = z.object({
  place_id: z.string().uuid("Place is required"),
  storage_path: z.string().min(1, "Storage path is required"),
  caption: z.string().optional().nullable(),
  is_primary: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
  photographer_credit: z.string().min(2, "Photographer credit is required"),
  licence_reference: z.string().min(2, "Licence reference (e.g., Unsplash, CC-BY, Company Owned) is required")
});

export type DestinationInput = z.infer<typeof destinationSchema>;
export type PlaceInput = z.infer<typeof placeSchema>;
export type PlaceMediaInput = z.infer<typeof placeMediaSchema>;
