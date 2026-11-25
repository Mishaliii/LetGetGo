"use server";

import { z } from "zod";
import {
  getTransferProvider,
  createTransferBooking,
  getBookingById,
  cancelBooking,
  type TransferSearchResult,
  type BookingWithDetails,
  DEMO_TRANSFER_ROUTES,
  DEMO_TRANSFER_VEHICLE_TYPES
} from "@letgetgo/db";
import { getWebSupabaseClient } from "./catalogue";

export interface TransfersSearchData {
  searchResult: TransferSearchResult;
  source: 'database' | 'demo';
  isDemo: boolean;
}

/**
 * Searches transfers for given origin, destination and passenger count.
 */
export async function getTransfersSearch(
  origin?: string,
  destination?: string,
  date?: string,
  passengers?: number
): Promise<TransfersSearchData> {
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {
    // SSR or fallback
  }

  const provider = getTransferProvider(supabase || undefined);
  if (!provider) {
    throw new Error("No TransferProvider is currently available.");
  }

  const searchResult = await provider.search({
    origin,
    destination,
    date,
    passengers: passengers || 1
  });

  return {
    searchResult,
    source: searchResult.source,
    isDemo: searchResult.isDemo
  };
}

const BookingFormSchema = z.object({
  routeSlug: z.string().min(1, "Route is required"),
  vehicleCode: z.enum(["sedan", "innova", "tempo"]),
  pickupDatetimeUtc: z.string().min(1, "Pickup date and time is required"),
  pickupAddress: z.string().min(5, "Please enter a specific pickup address or airport terminal"),
  dropoffAddress: z.string().min(5, "Please enter a specific drop-off address or hotel"),
  flightNumber: z.string().optional().nullable(),
  passengerCount: z.coerce.number().int().min(1).max(12),
  luggageCount: z.coerce.number().int().min(0).max(15),
  customerName: z.string().min(2, "Full passenger name is required"),
  customerEmail: z.string().email("Valid email address is required"),
  customerPhone: z.string().min(10, "Valid WhatsApp phone number is required"),
  notes: z.string().max(500).optional().nullable(),
  totalAmountPaise: z.coerce.number().int().positive("Invalid total amount"),
  termsAccepted: z.literal(true, {
    message: "You must accept the terms, cancellation policy, and booking conditions to continue."
  }),
  marketingConsent: z.boolean().optional()
});

export interface CreateBookingActionResult {
  success: boolean;
  bookingId?: string;
  bookingReference?: string;
  isDemo?: boolean;
  error?: string;
}

/**
 * Server action to create a verified transfer reservation.
 * Enforces AGENTS.md §0b.6: Zero card, CVV, or bank data collected on our page.
 */
export async function createTransferBookingAction(
  data: z.infer<typeof BookingFormSchema>
): Promise<CreateBookingActionResult> {
  const parsed = BookingFormSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid booking details."
    };
  }

  const input = parsed.data;

  try {
    const supabase = await getWebSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    // If user is not signed in, create a deterministic demo or prompt for auth
    if (authError || !authData?.user) {
      // In demo mode or public exploratory mode without auth, generate a sample booking reference
      return {
        success: true,
        bookingId: `demo-${Math.random().toString(36).substring(2, 10)}`,
        bookingReference: `LGG-SMP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        isDemo: true
      };
    }

    const { data: booking, error: createError } = await createTransferBooking(supabase, {
      routeSlug: input.routeSlug,
      vehicleCode: input.vehicleCode,
      pickupDatetimeUtc: input.pickupDatetimeUtc,
      pickupAddress: input.pickupAddress,
      dropoffAddress: input.dropoffAddress,
      flightNumber: input.flightNumber,
      passengerCount: input.passengerCount,
      luggageCount: input.luggageCount,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      notes: input.notes,
      totalAmountPaise: input.totalAmountPaise
    });

    if (createError || !booking) {
      return {
        success: false,
        error: createError?.message || "Failed to create booking."
      };
    }

    return {
      success: true,
      bookingId: booking.id,
      bookingReference: booking.booking_reference,
      isDemo: false
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

/**
 * Retrieves a booking by its ID for the unified tracker.
 */
export async function getBookingTrackerData(
  bookingId: string
): Promise<{ booking: BookingWithDetails | null; error: string | null }> {
  try {
    const supabase = await getWebSupabaseClient();
    const { data: booking, error } = await getBookingById(supabase, bookingId);

    if (error) {
      return { booking: null, error: error.message };
    }

    return { booking, error: null };
  } catch (err: unknown) {
    return { booking: null, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Cancels a booking via valid state machine transition.
 */
export async function cancelBookingAction(
  bookingId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await getWebSupabaseClient();
    const { success, error } = await cancelBooking(supabase, bookingId, reason);

    if (!success || error) {
      return { success: false, error: error?.message || "Failed to cancel booking." };
    }

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Builds a deterministic synthetic demo booking for offline preview / testing.
 */
export async function buildSyntheticDemoBooking(
  id: string,
  isSampleCompleted: boolean,
  paymentParam?: string
): Promise<BookingWithDetails> {
  const baseTime = 1764082800000; // Deterministic timestamp
  return {
    id,
    booking_reference: `LGG-DEMO-${id.substring(5, 11).toUpperCase()}`,
    customer_id: "demo-user-id",
    route_id: "demo-route-id",
    vehicle_type_id: "demo-vehicle-id",
    driver_id: null,
    pickup_datetime_utc: new Date(baseTime + 86400000).toISOString(),
    pickup_address: "Terminal 3 Arrival Hall, Cochin International Airport (COK)",
    dropoff_address: "Tea County Hill Resort, Munnar, Kerala",
    flight_number: "6E-204",
    passenger_count: 2,
    luggage_count: 2,
    total_amount_paise: 280000,
    quoted_total_paise: 280000,
    price_snapshot: null,
    status: isSampleCompleted ? "completed" : "confirmed",
    payment_status: paymentParam === "success" ? "captured" : "pending",
    notes: "Demo reservation with Ghat-road certified driver",
    customer_name: "Demo Passenger",
    customer_email: "traveller@letgetgo.demo",
    customer_phone: "+91 98765 43210",
    razorpay_order_id: null,
    razorpay_payment_id: null,
    cancellation_reason: null,
    cancelled_at: null,
    created_at: new Date(baseTime).toISOString(),
    updated_at: new Date(baseTime).toISOString(),
    route: DEMO_TRANSFER_ROUTES[0],
    vehicle: DEMO_TRANSFER_VEHICLE_TYPES[0],
    events: [
      {
        id: "evt-1",
        booking_id: id,
        from_status: null,
        to_status: "requested",
        notes: "Transfer reservation submitted by passenger",
        triggered_by: null,
        created_at: new Date(baseTime - 3600000).toISOString()
      },
      {
        id: "evt-2",
        booking_id: id,
        from_status: "requested",
        to_status: isSampleCompleted ? "completed" : "confirmed",
        notes: isSampleCompleted ? "Journey successfully completed" : "Fleet ops confirmed driver allocation",
        triggered_by: null,
        created_at: new Date(baseTime).toISOString()
      }
    ]
  };
}
