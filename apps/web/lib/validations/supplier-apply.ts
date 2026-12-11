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
    .regex(/^\d{10}$/, "Enter a 10-digit Indian mobile number."),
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

export function toIndianE164(tenDigits: string): string {
  const digits = tenDigits.trim().replace(/\D/g, "");
  return `+91${digits}`;
}
