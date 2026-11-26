import type { Database, TripMemberRole } from "../types/database";

export type TripSpaceRow = Database["public"]["Tables"]["trip_spaces"]["Row"] & {
  destination_corridor?: string | null;
  duration_days?: number | null;
  group_size?: number | null;
  target_budget_inr?: number | null;
};

export type TripMemberRow = Database["public"]["Tables"]["trip_members"]["Row"] & {
  profile?: {
    email?: string | null;
    full_name?: string | null;
  } | null;
};

export type TripItineraryItemRow = Database["public"]["Tables"]["trip_itinerary_items"]["Row"] & {
  destination_slug?: string | null;
  place_slug?: string | null;
  activity_type?: string | null;
  estimated_cost_inr?: number | null;
  booking_id?: string | null;
  booking?: {
    id: string;
    booking_reference: string;
    booking_type: string;
    status: string;
  } | null;
};

export interface TripNoteRow {
  id: string;
  trip_id: string;
  author_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  author_email?: string | null;
}

export type TripPollRow = Database["public"]["Tables"]["trip_polls"]["Row"] & {
  options: (Database["public"]["Tables"]["trip_poll_options"]["Row"] & {
    vote_count: number;
    has_user_voted?: boolean;
  })[];
  user_voted_option_id?: string | null;
};

export interface TripDetail {
  trip: TripSpaceRow;
  members: TripMemberRow[];
  itinerary: TripItineraryItemRow[];
  notes: TripNoteRow[];
  polls: TripPollRow[];
  expenses: {
    id: string;
    description: string;
    amount_paise: number;
    paid_by: string;
    expense_date: string;
  }[];
  total_estimated_inr: number;
  user_role: TripMemberRole | "owner" | null;
  is_owner: boolean;
}
