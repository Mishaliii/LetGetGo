import { z } from "zod";

export const routeSchema = z.object({
  slug: z.string().min(2, "Valid route slug is required").regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  origin_name: z.string().min(2, "Origin name is required"),
  destination_name: z.string().min(2, "Destination name is required"),
  origin_lat: z.coerce.number().min(-90).max(90),
  origin_lng: z.coerce.number().min(-180).max(180),
  dest_lat: z.coerce.number().min(-90).max(90),
  dest_lng: z.coerce.number().min(-180).max(180),
  distance_km: z.coerce.number().positive("Distance in km must be positive"),
  typical_duration_minutes: z.coerce.number().int().positive("Duration in minutes must be positive"),
  published: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft")
});

export const vehicleTypeSchema = z.object({
  code: z.string().min(2, "Vehicle code (e.g., sedan, innova) is required"),
  name: z.string().min(2, "Display name is required"),
  passenger_capacity: z.coerce.number().int().min(1, "Passenger capacity must be at least 1"),
  luggage_capacity: z.coerce.number().int().min(0, "Luggage capacity must be 0 or more"),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
  description: z.string().optional().nullable()
});

export const transferPriceSchema = z.object({
  route_id: z.string().uuid("Route ID is required"),
  vehicle_type_id: z.string().uuid("Vehicle Type ID is required"),
  base_fare_paise: z.coerce.number().int().min(0, "Base fare in paise cannot be negative"),
  toll_included: z.boolean().default(true),
  night_surcharge_paise: z.coerce.number().int().min(0, "Night surcharge in paise cannot be negative").default(0),
  valid_from: z.string().datetime().optional(),
  valid_until: z.string().datetime().optional().nullable(),
  included_items: z.array(z.string()).min(1, "At least one included item must be specified"),
  excluded_items: z.array(z.string()).default([]),
  cancellation_terms: z.string().min(5, "Cancellation terms must be clearly stated")
});

export type RouteInput = z.infer<typeof routeSchema>;
export type VehicleTypeInput = z.infer<typeof vehicleTypeSchema>;
export type TransferPriceInput = z.infer<typeof transferPriceSchema>;
