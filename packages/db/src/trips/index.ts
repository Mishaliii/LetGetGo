import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";
import type {
  TripSpaceRow,
  TripDetail,
  TripMemberRow,
  TripItineraryItemRow,
  TripNoteRow,
  TripPollRow
} from "./types";

export * from "./types";

interface RawPollOption {
  id: string;
  poll_id: string;
  label: string;
  created_at: string;
  trip_poll_votes?: { id: string; user_id: string }[];
}

interface RawPoll {
  id: string;
  trip_id: string;
  question: string;
  is_open: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  trip_poll_options?: RawPollOption[];
}

/**
 * Creates a new trip space. The trigger_auto_add_trip_owner_as_member trigger
 * will automatically register the owner as an 'owner' in trip_members.
 */
export async function createTripSpace(
  client: SupabaseClient<Database>,
  params: {
    title: string;
    description?: string;
    destination_corridor?: string;
    duration_days?: number;
    group_size?: number;
    target_budget_inr?: number;
    start_date?: string;
    end_date?: string;
  }
): Promise<TripSpaceRow> {
  const { data: userRes, error: userErr } = await client.auth.getUser();
  if (userErr || !userRes?.user) {
    throw new Error("User must be authenticated to create a trip space.");
  }
  const userId = userRes.user.id;

  const slug = `${params.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Math.random().toString(36).substring(2, 7)}`;

  const insertPayload = {
    slug,
    title: params.title,
    description: params.description || null,
    owner_id: userId,
    destination_corridor: params.destination_corridor || "Central Kerala Corridor",
    duration_days: params.duration_days || 5,
    group_size: params.group_size || 2,
    target_budget_inr: params.target_budget_inr || null,
    start_date: params.start_date || null,
    end_date: params.end_date || null
  };

  const { data, error } = await client
    .from("trip_spaces")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create trip space: ${error?.message || "Unknown error"}`);
  }

  return data as TripSpaceRow;
}

/**
 * Retrieves full details for a trip space, including members, itinerary, notes, polls, and expenses.
 */
export async function getTripSpaceById(
  client: SupabaseClient<Database>,
  tripId: string
): Promise<TripDetail | null> {
  const { data: userRes } = await client.auth.getUser();
  const currentUserId = userRes?.user?.id || null;

  // 1. Fetch trip space (supports UUID id or URL slug)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId);
  const { data: trip, error: tripErr } = await (isUuid
    ? client.from("trip_spaces").select("*").eq("id", tripId)
    : client.from("trip_spaces").select("*").eq("slug", tripId)
  ).single();

  if (tripErr || !trip) {
    return null;
  }

  const resolvedTripId = trip.id;

  // 2. Fetch members
  const { data: members } = await client
    .from("trip_members")
    .select("*, profile:user_id(email, full_name)")
    .eq("trip_id", resolvedTripId)
    .order("joined_at", { ascending: true });

  // 3. Fetch itinerary items
  const { data: itinerary } = await client
    .from("trip_itinerary_items")
    .select("*, booking:booking_id(id, booking_reference, booking_type, status)")
    .eq("trip_id", resolvedTripId)
    .order("day_number", { ascending: true })
    .order("start_time", { ascending: true, nullsFirst: false });

  // 4. Fetch notes
  const { data: notes } = await client
    .from("trip_notes")
    .select("*")
    .eq("trip_id", resolvedTripId)
    .order("created_at", { ascending: false });

  // 5. Fetch polls with options and votes
  const { data: polls } = await client
    .from("trip_polls")
    .select(`
      *,
      trip_poll_options (
        id,
        poll_id,
        label,
        trip_poll_votes (id, user_id)
      )
    `)
    .eq("trip_id", resolvedTripId)
    .order("created_at", { ascending: false });

  // 6. Fetch expenses
  const { data: expenses } = await client
    .from("trip_expenses")
    .select("id, description, amount_paise, paid_by, expense_date")
    .eq("trip_id", resolvedTripId)
    .order("expense_date", { ascending: false });

  // Format polls
  const rawPolls = (polls || []) as unknown as RawPoll[];
  const formattedPolls: TripPollRow[] = rawPolls.map((p) => {
    let userVotedOptionId: string | null = null;
    const options = (p.trip_poll_options || []).map((opt) => {
      const votes = opt.trip_poll_votes || [];
      const hasUserVoted = currentUserId ? votes.some((v) => v.user_id === currentUserId) : false;
      if (hasUserVoted) {
        userVotedOptionId = opt.id;
      }
      return {
        id: opt.id,
        poll_id: opt.poll_id,
        label: opt.label,
        created_at: opt.created_at,
        vote_count: votes.length,
        has_user_voted: hasUserVoted
      };
    });

    return {
      id: p.id,
      trip_id: p.trip_id,
      question: p.question,
      is_open: p.is_open,
      created_by: p.created_by,
      created_at: p.created_at,
      updated_at: p.updated_at,
      options,
      user_voted_option_id: userVotedOptionId
    };
  });

  const memberList: TripMemberRow[] = (members || []) as unknown as TripMemberRow[];
  const currentMember = currentUserId
    ? memberList.find((m) => m.user_id === currentUserId)
    : null;

  const isOwner = trip.owner_id === currentUserId;
  const userRole = isOwner ? "owner" : (currentMember?.role || null);

  let totalEst = 0;
  for (const it of itinerary || []) {
    totalEst += (it as unknown as TripItineraryItemRow).estimated_cost_inr || 0;
  }
  for (const ex of expenses || []) {
    totalEst += Math.round(ex.amount_paise / 100);
  }

  return {
    trip: trip as TripSpaceRow,
    members: memberList,
    itinerary: (itinerary || []) as unknown as TripItineraryItemRow[],
    notes: (notes || []) as unknown as TripNoteRow[],
    polls: formattedPolls,
    expenses: expenses || [],
    total_estimated_inr: totalEst,
    user_role: userRole,
    is_owner: isOwner
  };
}

/**
 * Adds an itinerary stop to a trip space.
 */
export async function addTripItineraryStop(
  client: SupabaseClient<Database>,
  params: {
    trip_id: string;
    day_number: number;
    title: string;
    description?: string;
    location_name?: string;
    destination_slug?: string;
    place_slug?: string;
    activity_type?: string;
    estimated_cost_inr?: number;
    booking_id?: string;
  }
): Promise<TripItineraryItemRow> {
  const { data, error } = await client
    .from("trip_itinerary_items")
    .insert({
      trip_id: params.trip_id,
      day_number: params.day_number,
      title: params.title,
      description: params.description || null,
      location_name: params.location_name || null,
      destination_slug: params.destination_slug || null,
      place_slug: params.place_slug || null,
      activity_type: params.activity_type || "attraction",
      estimated_cost_inr: params.estimated_cost_inr || 0,
      booking_id: params.booking_id || null
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to add itinerary stop: ${error?.message || "Unknown error"}`);
  }

  return data as unknown as TripItineraryItemRow;
}

/**
 * Deletes an itinerary stop from a trip space.
 */
export async function deleteTripItineraryStop(
  client: SupabaseClient<Database>,
  itemId: string
): Promise<void> {
  const { error } = await client
    .from("trip_itinerary_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    throw new Error(`Failed to delete itinerary stop: ${error.message}`);
  }
}

/**
 * Adds a collaborative note to a trip space.
 */
export async function addTripNote(
  client: SupabaseClient<Database>,
  params: {
    trip_id: string;
    title: string;
    content: string;
  }
): Promise<TripNoteRow> {
  const { data: userRes, error: userErr } = await client.auth.getUser();
  if (userErr || !userRes?.user) {
    throw new Error("Must be authenticated to add a note.");
  }

  const { data, error } = await client
    .from("trip_notes")
    .insert({
      trip_id: params.trip_id,
      author_id: userRes.user.id,
      title: params.title,
      content: params.content
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to add note: ${error?.message || "Unknown error"}`);
  }

  return data as unknown as TripNoteRow;
}

/**
 * Deletes a collaborative note from a trip space.
 */
export async function deleteTripNote(
  client: SupabaseClient<Database>,
  noteId: string
): Promise<void> {
  const { error } = await client
    .from("trip_notes")
    .delete()
    .eq("id", noteId);

  if (error) {
    throw new Error(`Failed to delete note: ${error.message}`);
  }
}

/**
 * Creates a voting poll with options in a trip space.
 */
export async function createTripPoll(
  client: SupabaseClient<Database>,
  params: {
    trip_id: string;
    question: string;
    options: string[];
  }
): Promise<TripPollRow> {
  const { data: userRes, error: userErr } = await client.auth.getUser();
  if (userErr || !userRes?.user) {
    throw new Error("Must be authenticated to create a poll.");
  }

  const { data: poll, error: pollErr } = await client
    .from("trip_polls")
    .insert({
      trip_id: params.trip_id,
      question: params.question,
      created_by: userRes.user.id
    })
    .select("*")
    .single();

  if (pollErr || !poll) {
    throw new Error(`Failed to create poll: ${pollErr?.message || "Unknown error"}`);
  }

  const optionInserts = params.options.map((opt) => ({
    poll_id: poll.id,
    label: opt
  }));

  const { data: optionsData, error: optErr } = await client
    .from("trip_poll_options")
    .insert(optionInserts)
    .select("*");

  if (optErr) {
    throw new Error(`Failed to create poll options: ${optErr.message}`);
  }

  return {
    ...poll,
    options: (optionsData || []).map((o) => ({
      ...o,
      vote_count: 0,
      has_user_voted: false
    })),
    user_voted_option_id: null
  };
}

/**
 * Casts or changes a member's vote in a trip poll.
 */
export async function voteTripPoll(
  client: SupabaseClient<Database>,
  params: {
    poll_id: string;
    option_id: string;
  }
): Promise<void> {
  const { data: userRes, error: userErr } = await client.auth.getUser();
  if (userErr || !userRes?.user) {
    throw new Error("Must be authenticated to vote.");
  }

  // Delete previous vote for this user on this poll
  await client
    .from("trip_poll_votes")
    .delete()
    .eq("poll_id", params.poll_id)
    .eq("user_id", userRes.user.id);

  // Insert new vote
  const { error } = await client
    .from("trip_poll_votes")
    .insert({
      poll_id: params.poll_id,
      option_id: params.option_id,
      user_id: userRes.user.id
    });

  if (error) {
    throw new Error(`Failed to cast vote: ${error.message}`);
  }
}
