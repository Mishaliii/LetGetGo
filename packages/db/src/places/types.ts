import type { Database } from '../types/database';

export type PlaceRow = Database['public']['Tables']['places']['Row'];
export type PlaceInsert = Database['public']['Tables']['places']['Insert'];
export type PlaceUpdate = Database['public']['Tables']['places']['Update'];

export type PlaceMediaRow = Database['public']['Tables']['place_media']['Row'];
export type PlaceMediaInsert = Database['public']['Tables']['place_media']['Insert'];
export type PlaceMediaUpdate = Database['public']['Tables']['place_media']['Update'];

export type ReviewRow = Database['public']['Tables']['reviews']['Row'];
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert'];
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update'];

export type ReviewReportRow = Database['public']['Tables']['review_reports']['Row'];
export type ReviewReportInsert = Database['public']['Tables']['review_reports']['Insert'];

export type PlaceRatingRow = Database['public']['Views']['place_ratings']['Row'];

export interface PlaceWithDetails extends PlaceRow {
  primary_media?: PlaceMediaRow | null;
  media?: PlaceMediaRow[];
  rating?: PlaceRatingRow | null;
}

export interface ReviewSubmissionInput {
  place_id: string;
  booking_id?: string | null;
  rating: number;
  title?: string | null;
  body: string;
  visited_on: string; // YYYY-MM-DD
}

export interface ReviewReportInput {
  review_id: string;
  reason: string;
  details?: string | null;
}
