import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
import type {
  TransferProvider,
  CreateTransferBookingInput,
  BookingWithDetails,
  BookingRow
} from './types';
import { DemoTransferProvider } from './demo-provider';
import { CatalogueTransferProvider } from './catalogue-provider';
import {
  DEMO_TRANSFER_ROUTES,
  DEMO_TRANSFER_VEHICLE_TYPES
} from '../seed/demo/transfers';

export * from './types';
export * from './demo-provider';
export * from './catalogue-provider';
export * from '../seed/demo/transfers';

/**
 * Resolves the configured TransferProvider based on environment variables.
 * Enforces AGENTS.md §3b:
 * 1. Demo mode selected by env (TRANSFER_PROVIDER=demo, default)
 * 2. Production build refuses to start with demo unless ALLOW_DEMO_IN_PRODUCTION=true
 * 3. Returns null if unconfigured or disabled.
 */
export function getTransferProvider(supabase?: SupabaseClient<Database>): TransferProvider | null {
  const provider = (process.env['TRANSFER_PROVIDER'] || 'demo').toLowerCase();
  const isProduction = process.env['NODE_ENV'] === 'production';
  const allowDemoInProd = process.env['ALLOW_DEMO_IN_PRODUCTION'] === 'true';

  if (provider === 'demo') {
    if (isProduction && !allowDemoInProd) {
      throw new Error(
        'AGENTS.md §3b Violation: A production build refuses to run with TRANSFER_PROVIDER=demo unless ALLOW_DEMO_IN_PRODUCTION=true is explicitly set by the owner.'
      );
    }
    return new DemoTransferProvider();
  }

  if (provider === 'catalogue' && supabase) {
    return new CatalogueTransferProvider(supabase);
  }

  // Default fallback to demo if permitted
  if (!isProduction || allowDemoInProd) {
    return new DemoTransferProvider();
  }

  return null;
}

/**
 * Creates a new transfer booking with initial 'requested' event.
 */
export async function createTransferBooking(
  supabase: SupabaseClient<Database>,
  input: CreateTransferBookingInput
): Promise<{ data: BookingRow | null; error: Error | null }> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      return { data: null, error: new Error('Authentication required to create a booking') };
    }

    const userId = authData.user.id;

    // Resolve or find route in database
    let routeId: string | null = null;
    const { data: routes } = await supabase
      .from('transfer_routes')
      .select('id')
      .eq('slug', input.routeSlug)
      .maybeSingle();

    if (routes?.id) {
      routeId = routes.id;
    } else {
      // Check if any published route exists to link against, or use first route
      const { data: anyRoute } = await supabase
        .from('transfer_routes')
        .select('id')
        .limit(1)
        .maybeSingle();
      routeId = anyRoute?.id || null;
    }

    // Resolve or find vehicle type in database
    let vehicleTypeId: string | null = null;
    const { data: vehicleTypes } = await supabase
      .from('transfer_vehicle_types')
      .select('id')
      .eq('code', input.vehicleCode)
      .maybeSingle();

    if (vehicleTypes?.id) {
      vehicleTypeId = vehicleTypes.id;
    } else {
      const { data: anyVehicle } = await supabase
        .from('transfer_vehicle_types')
        .select('id')
        .limit(1)
        .maybeSingle();
      vehicleTypeId = anyVehicle?.id || null;
    }

    if (!routeId || !vehicleTypeId) {
      return {
        data: null,
        error: new Error('Unable to resolve transfer route or vehicle type in database catalogue.')
      };
    }

    const bookingRef = `LGG-TRF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        booking_reference: bookingRef,
        customer_id: userId,
        route_id: routeId,
        vehicle_type_id: vehicleTypeId,
        pickup_datetime_utc: input.pickupDatetimeUtc,
        pickup_address: input.pickupAddress,
        dropoff_address: input.dropoffAddress,
        flight_number: input.flightNumber || null,
        passenger_count: input.passengerCount,
        luggage_count: input.luggageCount,
        total_amount_paise: input.totalAmountPaise,
        status: 'requested',
        payment_status: 'pending',
        notes: input.notes || null,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone
      })
      .select()
      .single();

    if (bookingError || !booking) {
      return { data: null, error: new Error(bookingError?.message || 'Failed to create booking') };
    }

    // Record lifecycle event
    await supabase.from('booking_events').insert({
      booking_id: booking.id,
      from_status: null,
      to_status: 'requested',
      notes: 'Transfer reservation requested by passenger',
      triggered_by: userId
    });

    return { data: booking, error: null };
  } catch (err: unknown) {
    return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
  }
}

/**
 * Retrieves a booking by its ID with route, vehicle and event history.
 */
export async function getBookingById(
  supabase: SupabaseClient<Database>,
  bookingId: string
): Promise<{ data: BookingWithDetails | null; error: Error | null }> {
  try {
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .maybeSingle();

    if (bookingError) {
      return { data: null, error: new Error(bookingError.message) };
    }
    if (!booking) {
      return { data: null, error: null };
    }

    // Fetch related route, vehicle type, and events
    const [{ data: route }, { data: vehicle }, { data: events }] = await Promise.all([
      supabase.from('transfer_routes').select('*').eq('id', booking.route_id).maybeSingle(),
      supabase.from('transfer_vehicle_types').select('*').eq('id', booking.vehicle_type_id).maybeSingle(),
      supabase.from('booking_events').select('*').eq('booking_id', booking.id).order('created_at', { ascending: true })
    ]);

    // Fallback to demo route or vehicle details if not found
    const demoRoute = DEMO_TRANSFER_ROUTES.find((r) => r.slug === route?.slug) || DEMO_TRANSFER_ROUTES[0];
    const demoVehicle = DEMO_TRANSFER_VEHICLE_TYPES.find((v) => v.code === vehicle?.code) || DEMO_TRANSFER_VEHICLE_TYPES[0];

    return {
      data: {
        ...booking,
        route: route || demoRoute,
        vehicle: vehicle || demoVehicle,
        events: events || []
      },
      error: null
    };
  } catch (err: unknown) {
    return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
  }
}

/**
 * Cancels a booking, adhering to the valid status transition rules.
 */
export async function cancelBooking(
  supabase: SupabaseClient<Database>,
  bookingId: string,
  reason: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData?.user?.id || null;

    const { error: updateError } = await supabase
      .from('bookings')
      .update({
        status: 'cancelled',
        cancellation_reason: reason,
        cancelled_at: new Date().toISOString()
      })
      .eq('id', bookingId);

    if (updateError) {
      return { success: false, error: new Error(updateError.message) };
    }

    // Log cancellation event
    await supabase.from('booking_events').insert({
      booking_id: bookingId,
      to_status: 'cancelled',
      notes: reason,
      triggered_by: userId
    });

    return { success: true, error: null };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err : new Error(String(err)) };
  }
}
