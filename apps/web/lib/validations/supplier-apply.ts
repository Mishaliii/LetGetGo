import { z } from "zod";

export const supplierApplicationSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters.")
    .max(120, "Business name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{6,14}$/, "Phone number must be in E.164 format (e.g. +919876543210)."),
  type: z.enum(["hotel", "tour"], {
    message: "Select hotel or tour."
  }),
  location: z
    .string()
    .trim()
    .min(2, "Location is required.")
    .max(120, "Location is too long."),
  consent: z.literal(true, {
    message: "Please accept the supplier application consent."
  })
});

export type SupplierApplicationInput = z.infer<typeof supplierApplicationSchema>;
