import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
import type {
  PlaceWithDetails,
  PlaceMediaRow,
  PlaceRatingRow,
  ReviewRow,
  ReviewSubmissionInput,
  ReviewReportInput
} from './types';

export * from './types';

/**
 * Minimum number of published reviews required to display a Bayesian score as a ranked item.
 * When published_review_count < PLACES_MIN_REVIEWS_FOR_BEST, the UI displays "Editor's pick" (if flagged)
 * instead of a ranked numerical rating.
 */
export const DEFAULT_MIN_REVIEWS_FOR_BEST = 5;

export function getMinReviewsForBest(): number {
  if (typeof process !== 'undefined' && process.env && process.env.PLACES_MIN_REVIEWS_FOR_BEST) {
    const parsed = parseInt(process.env.PLACES_MIN_REVIEWS_FOR_BEST, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_MIN_REVIEWS_FOR_BEST;
}

/**
 * Reads published places for a given destination along with their media and ratings view.
 */
export async function getPublishedPlacesByDestination(
  supabase: SupabaseClient<Database>,
  destinationId: string
): Promise<PlaceWithDetails[]> {
  const { data: places, error } = await supabase
    .from('places')
    .select('*')
    .eq('destination_id', destinationId)
    .eq('status', 'published')
    .order('name', { ascending: true });

  if (error || !places || places.length === 0) {
    return [];
  }

  const placeIds = places.map((p) => p.id);

  // Fetch primary media for these places
  const { data: mediaList } = await supabase
    .from('place_media')
    .select('*')
    .in('place_id', placeIds)
    .eq('status', 'published')
    .order('sort_order', { ascending: true });

  // Fetch rating view for these places
  const { data: ratingsList } = await supabase
    .from('place_ratings')
    .select('*')
    .in('place_id', placeIds);

  const mediaByPlace: Record<string, PlaceMediaRow[]> = {};
  for (const item of mediaList || []) {
    if (!item.place_id) continue;
    const list = mediaByPlace[item.place_id] || [];
    list.push(item);
    mediaByPlace[item.place_id] = list;
  }

  const ratingByPlace: Record<string, PlaceRatingRow> = {};
  for (const item of ratingsList || []) {
    ratingByPlace[item.place_id] = item;
  }

  return places.map((place) => {
    const pMedia = mediaByPlace[place.id] || [];
    const primary = pMedia.find((m) => m.is_primary) || pMedia[0] || null;
    return {
      ...place,
      primary_media: primary,
      media: pMedia,
      rating: ratingByPlace[place.id] || null
    };
  });
}

/**
 * Reads single published place by slug and destination ID.
 */
export async function getPublishedPlaceBySlug(
  supabase: SupabaseClient<Database>,
  destinationId: string,
  placeSlug: string
): Promise<PlaceWithDetails | null> {
  const { data: place, error } = await supabase
    .from('places')
    .select('*')
    .eq('destination_id', destinationId)
    .eq('slug', placeSlug)
    .eq('status', 'published')
    .single();

  if (error || !place) {
    return null;
  }

  const [{ data: mediaList }, { data: rating }] = await Promise.all([
    supabase
      .from('place_media')
      .select('*')
      .eq('place_id', place.id)
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
    supabase
      .from('place_ratings')
      .select('*')
      .eq('place_id', place.id)
      .single()
  ]);

  const pMedia = mediaList || [];
  const primary = pMedia.find((m) => m.is_primary) || pMedia[0] || null;

  return {
    ...place,
    primary_media: primary,
    media: pMedia,
    rating: rating || null
  };
}

/**
 * Reads published reviews for a place. Zero raw user rows or IDs are exposed to other users.
 */
export async function getPublishedReviewsForPlace(
  supabase: SupabaseClient<Database>,
  placeId: string
): Promise<ReviewRow[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('place_id', placeId)
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}

/**
 * Submits a new review. Automatically defaults to 'pending' moderation per RLS triggers.
 */
export async function submitReview(
  supabase: SupabaseClient<Database>,
  input: ReviewSubmissionInput
): Promise<{ data: ReviewRow | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      place_id: input.place_id,
      booking_id: input.booking_id || null,
      rating: input.rating,
      title: input.title || null,
      body: input.body,
      visited_on: input.visited_on
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: new Error(error.message) };
  }

  return { data, error: null };
}

/**
 * Reports a review. Restricted to authenticated users, admin-only read.
 */
export async function reportReview(
  supabase: SupabaseClient<Database>,
  input: ReviewReportInput
): Promise<{ success: boolean; error: Error | null }> {
  const { error } = await supabase.from('review_reports').insert({
    review_id: input.review_id,
    reason: input.reason,
    details: input.details || null
  });

  if (error) {
    return { success: false, error: new Error(error.message) };
  }

  return { success: true, error: null };
}
