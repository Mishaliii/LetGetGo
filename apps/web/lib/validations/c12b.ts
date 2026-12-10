import { z } from "zod";

const emptyToNull = z
  .string()
  .trim()
  .transform((v) => (v.length === 0 ? null : v));

const optionalText = emptyToNull.nullable().optional().transform((v) => v ?? null);

const optionalCoordinate = (min: number, max: number, label: string) =>
  z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === null || val === undefined) return null;
      const str = String(val).trim();
      if (!str) return null;
      const num = Number(str);
      return Number.isFinite(num) ? num : NaN;
    })
    .refine((v) => v === null || (!Number.isNaN(v) && v >= min && v <= max), {
      message: `${label} must be between ${min} and ${max}`
    });

export const destinationFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2, "Destination name must be at least 2 characters").max(120),
    slug: z
      .string()
      .trim()
      .min(2, "Slug must be at least 2 characters")
      .max(100)
      .regex(/^[a-z0-9-]+$/, "Slug may contain only lowercase letters, numbers, and hyphens"),
    name_ml: optionalText,
    district: z.string().trim().min(2, "Region is required").max(100),
    description: optionalText,
    description_ml: optionalText,
    lat: optionalCoordinate(-90, 90, "Latitude"),
    lng: optionalCoordinate(-180, 180, "Longitude"),
    status: z.enum(["draft", "published"]).default("draft")
  })
  .superRefine((val, ctx) => {
    const hasLat = val.lat !== null;
    const hasLng = val.lng !== null;
    if (hasLat !== hasLng) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lat"],
        message: "Provide both latitude and longitude together, or leave both empty."
      });
    }
  });

export const placeFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    destination_id: z.string().uuid("Valid destination is required"),
    place_type: z.enum(["attraction", "food_spot"]),
    name: z.string().trim().min(2, "Place name must be at least 2 characters").max(140),
    slug: z
      .string()
      .trim()
      .min(2, "Slug must be at least 2 characters")
      .max(120)
      .regex(/^[a-z0-9-]+$/, "Slug may contain only lowercase letters, numbers, and hyphens"),
    name_ml: optionalText,
    area: optionalText,
    description: optionalText,
    description_ml: optionalText,
    lat: z.coerce
      .number({ message: "Latitude must be a valid number" })
      .min(-90, "Latitude must be >= -90")
      .max(90, "Latitude must be <= 90"),
    lng: z.coerce
      .number({ message: "Longitude must be a valid number" })
      .min(-180, "Longitude must be >= -180")
      .max(180, "Longitude must be <= 180"),
    source_note: optionalText,
    cuisine: optionalText,
    signature_dishes_text: optionalText,
    price_band: optionalText,
    opening_hours: optionalText,
    opening_hours_verified_at: z
      .union([z.string(), z.null(), z.undefined()])
      .transform((val) => {
        const s = typeof val === "string" ? val.trim() : "";
        return s.length === 0 ? null : s;
      }),
    editors_pick: z.boolean().default(false),
    status: z.enum(["draft", "published"]).default("draft")
  })
  .superRefine((val, ctx) => {
    if (val.opening_hours && !val.opening_hours_verified_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["opening_hours_verified_at"],
        message: "Opening hours can only be saved together with a verification date."
      });
    }
    if (val.opening_hours_verified_at) {
      const parsed = Date.parse(val.opening_hours_verified_at);
      if (Number.isNaN(parsed)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["opening_hours_verified_at"],
          message: "Verification date must be a valid date."
        });
      }
    }
  });

export const photoUploadMetaSchema = z
  .object({
    targetType: z.enum(["destination", "place"]),
    targetId: z.string().uuid("Choose a valid destination or place"),
    alt_text: z.string().trim().min(3, "Alt text is required (at least 3 characters)").max(240),
    caption: optionalText,
    caption_ml: optionalText,
    rights_confirmed: z.literal(true, {
      error: "You must confirm that you own the rights to this photo or hold a licence."
    }),
    is_own_photo: z.boolean(),
    photographer_credit: optionalText,
    source_url: optionalText,
    licence_reference: optionalText
  })
  .superRefine((val, ctx) => {
    if (!val.is_own_photo) {
      if (!val.photographer_credit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["photographer_credit"],
          message: "Photographer name is required for non-own photos."
        });
      }
      if (!val.source_url) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["source_url"],
          message: "Source URL is required for non-own photos."
        });
      } else {
        try {
          const url = new URL(val.source_url);
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error("Invalid protocol");
          }
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["source_url"],
            message: "Source URL must be a valid http:// or https:// URL."
          });
        }
      }
      if (!val.licence_reference) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["licence_reference"],
          message: "Licence name/reference is required for non-own photos."
        });
      }
    }
  });

export const mediaModerationSchema = z
  .object({
    mediaId: z.string().uuid("Invalid media identifier"),
    decision: z.enum(["published", "rejected", "taken_down"]),
    reason: optionalText
  })
  .superRefine((val, ctx) => {
    if ((val.decision === "rejected" || val.decision === "taken_down") && !val.reason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "Please provide a moderation reason."
      });
    }
  });

export const reviewModerationSchema = z
  .object({
    reviewId: z.string().uuid("Invalid review identifier"),
    decision: z.enum(["published", "rejected"]),
    reason: optionalText
  })
  .superRefine((val, ctx) => {
    if (val.decision === "rejected" && !val.reason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "Please provide a reason when rejecting a review."
      });
    }
  });

export function parseSignatureDishes(input: string | null): string[] | null {
  if (!input) return null;
  const items = input
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : null;
}
