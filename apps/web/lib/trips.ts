"use server";

import { z } from "zod";
import {
  createTripSpace,
  getTripSpaceById,
  addTripItineraryStop,
  deleteTripItineraryStop,
  addTripNote,
  deleteTripNote,
  createTripPoll,
  voteTripPoll,
  type TripDetail,
  type TripSpaceRow,
  type TripMemberRow,
  type TripItineraryItemRow,
  type TripNoteRow,
  type TripPollRow
} from "@letgetgo/db";
import { getWebSupabaseClient } from "./catalogue";

const CreateTripSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title too long"),
  description: z.string().max(500).optional(),
  destinationCorridor: z.string().min(2, "Corridor is required").default("Central Kerala Corridor (Kochi - Munnar - Alappuzha)"),
  durationDays: z.coerce.number().int().min(1, "Duration must be at least 1 day").max(30, "Duration cannot exceed 30 days").default(5),
  groupSize: z.coerce.number().int().min(1, "Group size must be at least 1").max(50, "Group size max 50").default(4),
  targetBudgetInr: z.coerce.number().int().positive("Budget must be positive").optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  dpdpConsent: z.literal(true, {
    message: "You must agree to group itinerary collaboration and data processing under DPDP guidelines."
  })
});

export type CreateTripInput = z.infer<typeof CreateTripSchema>;

export interface CreateTripActionResult {
  success: boolean;
  tripId?: string;
  slug?: string;
  isDemo?: boolean;
  requireAuth?: boolean;
  error?: string;
}

export interface GetTripActionResult {
  success: boolean;
  tripDetail: TripDetail | null;
  isDemo: boolean;
  source: "database" | "demo";
  error?: string;
}

/**
 * Builds a realistic synthetic demo trip for unauthenticated visitors or demo exploration.
 * Follows AGENTS.md §0b, §0c, §3: Kerala places only, INR prices only, "Editor estimate" labels.
 */
export async function buildSyntheticDemoTrip(idOrSlug?: string, overrides?: Partial<TripDetail>): Promise<TripDetail> {
  const tripId = idOrSlug || "demo-kerala-corridor-trip";
  const slug = tripId.startsWith("demo-") ? tripId : `demo-${tripId}`;

  const defaultTrip: TripSpaceRow = {
    id: tripId,
    slug,
    title: "Central Kerala Highlights: Kochi, Munnar & Alappuzha",
    description: "Collaborative group trip exploring Fort Kochi heritage, Munnar tea hills, and Alappuzha backwaters.",
    destination_corridor: "Central Kerala Corridor (Kochi - Munnar - Alappuzha)",
    duration_days: 5,
    group_size: 4,
    target_budget_inr: 48000,
    start_date: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 86400000 * 12).toISOString().slice(0, 10),
    owner_id: "demo-user-organizer",
    invite_code: "KERALA26",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const members: TripMemberRow[] = [
    {
      id: "demo-member-1",
      trip_id: tripId,
      user_id: "demo-user-organizer",
      role: "owner",
      joined_at: new Date().toISOString(),
      profile: {
        email: "organizer@letgetgo.demo",
        full_name: "Rahul M. (Organizer)"
      }
    },
    {
      id: "demo-member-2",
      trip_id: tripId,
      user_id: "demo-user-2",
      role: "editor",
      joined_at: new Date().toISOString(),
      profile: {
        email: "priya@letgetgo.demo",
        full_name: "Priya S."
      }
    },
    {
      id: "demo-member-3",
      trip_id: tripId,
      user_id: "demo-user-3",
      role: "viewer",
      joined_at: new Date().toISOString(),
      profile: {
        email: "arun@letgetgo.demo",
        full_name: "Arun K."
      }
    }
  ];

  const itinerary: TripItineraryItemRow[] = [
    {
      id: "demo-stop-1",
      trip_id: tripId,
      day_number: 1,
      title: "Airport Pickup & Transfer to Fort Kochi",
      description: "Fixed-price verified airport transfer from COK Terminal 3 to Fort Kochi heritage precinct.",
      location_name: "Cochin International Airport (COK)",
      destination_slug: "kochi",
      place_slug: "fort-kochi-beach",
      activity_type: "transit",
      estimated_cost_inr: 1850,
      start_time: "10:30",
      end_time: "12:00",
      booking_id: "demo-booking-transfer-1",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: {
        id: "demo-booking-transfer-1",
        booking_reference: "LGG-TRF-COK-KOC",
        booking_type: "transfer",
        status: "confirmed"
      }
    },
    {
      id: "demo-stop-2",
      trip_id: tripId,
      day_number: 1,
      title: "Chinese Fishing Nets & Spice Market Walk",
      description: "Sunset walk along Fort Kochi promenade and historic Jew Town spice warehouses.",
      location_name: "Fort Kochi Promenade",
      destination_slug: "kochi",
      place_slug: "chinese-fishing-nets",
      activity_type: "sightseeing",
      estimated_cost_inr: 400,
      start_time: "16:00",
      end_time: "18:30",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-3",
      trip_id: tripId,
      day_number: 2,
      title: "Scenic Ghat Road Drive to Munnar",
      description: "Morning departure through Neriamangalam forest bridge, Cheeyappara Falls, and tea terrace viewpoints.",
      location_name: "Kochi to Munnar Ghat Corridor",
      destination_slug: "munnar",
      place_slug: "cheeyappara-waterfalls",
      activity_type: "transit",
      estimated_cost_inr: 3850,
      start_time: "08:00",
      end_time: "12:30",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-4",
      trip_id: tripId,
      day_number: 2,
      title: "Tea Museum & CTC Processing Tour",
      description: "Interactive historical tea factory demonstration at KDHP Nullatanni Estate.",
      location_name: "Tata Tea Museum",
      destination_slug: "munnar",
      place_slug: "tea-museum-munnar",
      activity_type: "sightseeing",
      estimated_cost_inr: 600,
      start_time: "14:30",
      end_time: "16:30",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-5",
      trip_id: tripId,
      day_number: 3,
      title: "Eravikulam National Park Safari",
      description: "Early morning eco-bus safari along Rajamalai slopes to spot Nilgiri Tahr and shola grasslands.",
      location_name: "Eravikulam National Park",
      destination_slug: "munnar",
      place_slug: "eravikulam-national-park",
      activity_type: "sightseeing",
      estimated_cost_inr: 800,
      start_time: "07:30",
      end_time: "11:00",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-6",
      trip_id: tripId,
      day_number: 4,
      title: "Transfer to Alappuzha Punnamada Jetty",
      description: "Descent from tea hills to Vembanad lake waters.",
      location_name: "Alappuzha Backwaters",
      destination_slug: "alappuzha",
      place_slug: "punnamada-lake",
      activity_type: "transit",
      estimated_cost_inr: 4200,
      start_time: "08:30",
      end_time: "13:00",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-7",
      trip_id: tripId,
      day_number: 4,
      title: "Backwater Canoe Cruise & Toddy Shop Lunch",
      description: "Narrow canal canoe glide through Kainakary village followed by traditional Karimeen pollichathu.",
      location_name: "Kainakary Canals",
      destination_slug: "alappuzha",
      place_slug: "alappuzha-beach-pier",
      activity_type: "meal",
      estimated_cost_inr: 1600,
      start_time: "14:00",
      end_time: "17:00",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    },
    {
      id: "demo-stop-8",
      trip_id: tripId,
      day_number: 5,
      title: "Return Transfer to Cochin International Airport",
      description: "Final highway transfer from Alappuzha to COK departures.",
      location_name: "Cochin International Airport (COK)",
      destination_slug: "kochi",
      place_slug: null,
      activity_type: "transit",
      estimated_cost_inr: 2750,
      start_time: "10:00",
      end_time: "12:30",
      booking_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      booking: null
    }
  ];

  const notes: TripNoteRow[] = [
    {
      id: "demo-note-1",
      trip_id: tripId,
      author_id: "demo-user-organizer",
      title: "Packing & Clothing Tips",
      content: "Munnar gets chilly in evenings (14–18°C), so pack light fleece/jacket. For backwaters and Fort Kochi, breathable cottons and mosquito repellent are recommended.",
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      author_email: "organizer@letgetgo.demo"
    },
    {
      id: "demo-note-2",
      trip_id: tripId,
      author_id: "demo-user-2",
      title: "Culinary Must-Try Wishlist",
      content: "Fort Kochi: Malabar Biryani & Appam with stew. Munnar: Fresh cardamom tea & hill honey. Alappuzha: Pearl spot (Karimeen) fish fry and coconut water.",
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      author_email: "priya@letgetgo.demo"
    }
  ];

  const polls: TripPollRow[] = [
    {
      id: "demo-poll-1",
      trip_id: tripId,
      question: "Which Alappuzha boating experience should we book?",
      is_open: true,
      created_by: "demo-user-organizer",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_voted_option_id: "demo-opt-1",
      options: [
        {
          id: "demo-opt-1",
          poll_id: "demo-poll-1",
          label: "Narrow canal country canoe cruise (silent, reaches quiet villages)",
          created_at: new Date().toISOString(),
          vote_count: 2,
          has_user_voted: true
        },
        {
          id: "demo-opt-2",
          poll_id: "demo-poll-1",
          label: "Private 4-bedroom traditional Kettuvallam day cruise",
          created_at: new Date().toISOString(),
          vote_count: 1,
          has_user_voted: false
        }
      ]
    }
  ];

  const expenses = [
    {
      id: "demo-exp-1",
      description: "Airport Transfer to Fort Kochi (Advance)",
      amount_paise: 185000,
      paid_by: "Rahul M.",
      expense_date: new Date().toISOString().slice(0, 10)
    },
    {
      id: "demo-exp-2",
      description: "Eravikulam Entry Tickets (4 adults)",
      amount_paise: 80000,
      paid_by: "Priya S.",
      expense_date: new Date().toISOString().slice(0, 10)
    }
  ];

  const totalEstimated = itinerary.reduce((sum, item) => sum + (item.estimated_cost_inr || 0), 0);

  return {
    trip: overrides?.trip || defaultTrip,
    members: overrides?.members || members,
    itinerary: overrides?.itinerary || itinerary,
    notes: overrides?.notes || notes,
    polls: overrides?.polls || polls,
    expenses: overrides?.expenses || expenses,
    total_estimated_inr: totalEstimated,
    user_role: "owner",
    is_owner: true
  };
}

/**
 * Creates a new trip space or returns demo preview if unauthenticated/in demo mode.
 */
export async function createTripSpaceAction(
  rawInput: CreateTripInput
): Promise<CreateTripActionResult> {
  const parsed = CreateTripSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid trip space parameters."
    };
  }

  const input = parsed.data;

  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {
    // SSR fallback
  }

  if (!supabase) {
    // Generate demo trip slug
    const demoSlug = `demo-${input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    return {
      success: true,
      tripId: demoSlug,
      slug: demoSlug,
      isDemo: true
    };
  }

  const { data: userRes } = await supabase.auth.getUser();
  if (!userRes?.user) {
    // User not authenticated: provide demo preview slug
    const demoSlug = `demo-${input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    return {
      success: true,
      tripId: demoSlug,
      slug: demoSlug,
      isDemo: true,
      requireAuth: true
    };
  }

  try {
    const created = await createTripSpace(supabase, {
      title: input.title,
      description: input.description,
      destination_corridor: input.destinationCorridor,
      duration_days: input.durationDays,
      group_size: input.groupSize,
      target_budget_inr: input.targetBudgetInr || undefined,
      start_date: input.startDate || undefined,
      end_date: input.endDate || undefined
    });

    return {
      success: true,
      tripId: created.id,
      slug: created.slug,
      isDemo: false
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to create trip space."
    };
  }
}

/**
 * Fetches trip details for /trip/[id]
 */
export async function getTripSpaceAction(
  idOrSlug: string
): Promise<GetTripActionResult> {
  if (idOrSlug.startsWith("demo-")) {
    const demoTrip = await buildSyntheticDemoTrip(idOrSlug);
    return {
      success: true,
      tripDetail: demoTrip,
      isDemo: true,
      source: "demo"
    };
  }

  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {
    // fallback
  }

  if (!supabase) {
    const demoTrip = await buildSyntheticDemoTrip(idOrSlug);
    return {
      success: true,
      tripDetail: demoTrip,
      isDemo: true,
      source: "demo"
    };
  }

  try {
    const tripDetail = await getTripSpaceById(supabase, idOrSlug);
    if (!tripDetail) {
      // Fallback to demo trip if not found in db
      const demoTrip = await buildSyntheticDemoTrip(idOrSlug);
      return {
        success: true,
        tripDetail: demoTrip,
        isDemo: true,
        source: "demo"
      };
    }

    return {
      success: true,
      tripDetail,
      isDemo: false,
      source: "database"
    };
  } catch (err: any) {
    const demoTrip = await buildSyntheticDemoTrip(idOrSlug);
    return {
      success: true,
      tripDetail: demoTrip,
      isDemo: true,
      source: "demo",
      error: err?.message
    };
  }
}

/**
 * Adds an itinerary stop to a trip space.
 */
export async function addItineraryStopAction(params: {
  tripId: string;
  dayNumber: number;
  title: string;
  description?: string;
  locationName?: string;
  destinationSlug?: string;
  placeSlug?: string;
  activityType?: "transit" | "sightseeing" | "meal" | "stay" | "other";
  estimatedCostInr?: number;
  bookingId?: string;
}): Promise<{ success: boolean; error?: string }> {
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {
    // fallback
  }

  if (!supabase || params.tripId.startsWith("demo-")) {
    return { success: true };
  }

  try {
    await addTripItineraryStop(supabase, {
      trip_id: params.tripId,
      day_number: params.dayNumber,
      title: params.title,
      description: params.description,
      location_name: params.locationName,
      destination_slug: params.destinationSlug,
      place_slug: params.placeSlug,
      activity_type: params.activityType,
      estimated_cost_inr: params.estimatedCostInr,
      booking_id: params.bookingId
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to add stop." };
  }
}

/**
 * Deletes an itinerary stop.
 */
export async function deleteItineraryStopAction(stopId: string): Promise<{ success: boolean; error?: string }> {
  if (stopId.startsWith("demo-")) {
    return { success: true };
  }
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {}
  if (!supabase) return { success: true };

  try {
    await deleteTripItineraryStop(supabase, stopId);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to remove stop." };
  }
}

/**
 * Adds a collaborative note to the trip space.
 */
export async function addTripNoteAction(params: {
  tripId: string;
  title: string;
  content: string;
}): Promise<{ success: boolean; note?: TripNoteRow; error?: string }> {
  if (params.tripId.startsWith("demo-")) {
    const demoNote: TripNoteRow = {
      id: `demo-note-${Date.now()}`,
      trip_id: params.tripId,
      author_id: "demo-user",
      title: params.title,
      content: params.content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author_email: "traveler@letgetgo.demo"
    };
    return { success: true, note: demoNote };
  }

  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {}
  if (!supabase) return { success: false, error: "Database unavailable." };

  try {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes?.user) {
      return { success: false, error: "Please sign in to post notes." };
    }

    const note = await addTripNote(supabase, {
      trip_id: params.tripId,
      title: params.title,
      content: params.content
    });
    return { success: true, note };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to save note." };
  }
}

/**
 * Deletes a collaborative note.
 */
export async function deleteTripNoteAction(noteId: string): Promise<{ success: boolean; error?: string }> {
  if (noteId.startsWith("demo-")) return { success: true };
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {}
  if (!supabase) return { success: true };

  try {
    await deleteTripNote(supabase, noteId);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to remove note." };
  }
}

/**
 * Creates a collaborative voting poll.
 */
export async function createTripPollAction(params: {
  tripId: string;
  question: string;
  options: string[];
}): Promise<{ success: boolean; error?: string }> {
  if (params.tripId.startsWith("demo-")) return { success: true };
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {}
  if (!supabase) return { success: false, error: "Database unavailable." };

  try {
    await createTripPoll(supabase, {
      trip_id: params.tripId,
      question: params.question,
      options: params.options
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to create poll." };
  }
}

/**
 * Casts a vote on a poll option.
 */
export async function voteTripPollAction(params: {
  pollId: string;
  optionId: string;
}): Promise<{ success: boolean; error?: string }> {
  if (params.pollId.startsWith("demo-")) return { success: true };
  let supabase = null;
  try {
    supabase = await getWebSupabaseClient();
  } catch {}
  if (!supabase) return { success: false, error: "Database unavailable." };

  try {
    await voteTripPoll(supabase, {
      poll_id: params.pollId,
      option_id: params.optionId
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to cast vote." };
  }
}
