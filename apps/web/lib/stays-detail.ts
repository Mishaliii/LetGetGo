"use server";

import { z } from "zod";
import {
  buildNearbyLandmarksFromCoordinates,
  type HotelProperty,
  type NearbyLandmark
} from "@letgetgo/db";
import { getWebSupabaseClient } from "./catalogue";

export interface RealStayRequestResult {
  success: boolean;
  requiresAuth?: boolean;
  requestRef?: string;
  ticketId?: string;
  error?: string;
}

const realStayRequestSchema = z.object({
  propertySlug: z.string().min(1),
  propertyName: z.string().min(1),
  roomId: z.string().min(1),
  roomName: z.string().min(1),
  sellerName: z.string().min(1),
  checkin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
  checkout: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  guests: z.number().int().min(1).max(12),
  totalInr: z.number().int().positive(),
  guestName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(/^\+?[1-9]\d{9,14}$/),
  specialRequests: z.string().max(300).optional(),
  acceptTerms: z.literal(true),
  marketingConsent: z.boolean().optional()
});

export type RealStayRequestInput = z.infer<typeof realStayRequestSchema>;

/**
 * Fetches published Kerala places in the property's destination from Supabase and computes
 * true Haversine distances in km from the stay's real coordinates.
 * Returns an empty array if Supabase is unavailable or no published places with coordinates exist.
 */
export async function getStayNearbyLandmarks(
  property: Pick<HotelProperty, "destination" | "location" | "landmarks">
): Promise<NearbyLandmark[]> {
  if (property.landmarks && property.landmarks.length > 0) {
    return property.landmarks;
  }

  try {
    const supabase = await getWebSupabaseClient();
    const { data: destRows } = await supabase
      .from("destinations")
      .select("id, name, slug")
      .eq("status", "published");

    const needle = property.destination.trim().toLowerCase();
    const matchedDest = (destRows || []).find(
      (d) =>
        d.name.toLowerCase().includes(needle) ||
        d.slug.toLowerCase().includes(needle) ||
        needle.includes(d.slug.toLowerCase())
    );

    if (!matchedDest) {
      return [];
    }

    const { data: places } = await supabase
      .from("places")
      .select("id, name, area, place_type, lat, lng")
      .eq("destination_id", matchedDest.id)
      .eq("status", "published")
      .not("lat", "is", null)
      .not("lng", "is", null);

    return buildNearbyLandmarksFromCoordinates(property.location, places || [], 5);
  } catch {
    return [];
  }
}

/**
 * Submits a real-mode stay reservation enquiry through the existing authenticated
 * support_tickets request pipeline (zero schema migrations required).
 */
export async function submitRealStayRequestAction(
  input: RealStayRequestInput
): Promise<RealStayRequestResult> {
  const parsed = realStayRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check all required booking fields."
    };
  }

  const data = parsed.data;

  try {
    const supabase = await getWebSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData?.user) {
      return {
        success: false,
        requiresAuth: true,
        error: "Please sign in to submit a real stay booking request."
      };
    }

    const requestRef = `LGG-STAY-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const messageLines = [
      `Reference: ${requestRef}`,
      `Property: ${data.propertyName} (${data.propertySlug})`,
      `Room: ${data.roomName} (${data.roomId})`,
      `Seller: ${data.sellerName}`,
      `Dates: ${data.checkin} to ${data.checkout}`,
      `Guests: ${data.guests}`,
      `Indicative Total: INR ${data.totalInr.toLocaleString("en-IN")}`,
      `Primary Guest: ${data.guestName}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      `Marketing Opt-in: ${data.marketingConsent ? "Yes" : "No"}`,
      data.specialRequests ? `Special Requests: ${data.specialRequests}` : null
    ]
      .filter(Boolean)
      .join("\n");

    const { data: ticket, error: insertError } = await supabase
      .from("support_tickets")
      .insert({
        user_id: authData.user.id,
        booking_id: null,
        subject: `Stay Booking Request ${requestRef}: ${data.propertyName}`,
        message: messageLines,
        status: "open"
      })
      .select("id")
      .single();

    if (insertError || !ticket) {
      return {
        success: false,
        error: insertError?.message || "Could not submit your stay request. Please try again."
      };
    }

    return {
      success: true,
      requestRef,
      ticketId: ticket.id
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to submit stay booking request."
    };
  }
}
