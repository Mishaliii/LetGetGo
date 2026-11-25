"use server";

import { z } from "zod";
import { getWebSupabaseClient } from "../../lib/catalogue";

const ReviewSubmissionSchema = z.object({
  placeId: z.string().uuid("Invalid place ID"),
  bookingId: z.string().uuid("Invalid booking ID").optional().nullable(),
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5, "Rating must be between 1 and 5"),
  title: z.string().max(100, "Title cannot exceed 100 characters").optional().nullable(),
  body: z.string().min(20, "Review must be at least 20 characters").max(1500, "Review cannot exceed 1500 characters"),
  visitedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid date in YYYY-MM-DD format"),
  marketingConsent: z.boolean().optional()
});

const ReviewReportSchema = z.object({
  reviewId: z.string().uuid("Invalid review ID"),
  reason: z.string().min(3, "Please provide a reason for reporting"),
  details: z.string().max(1000, "Details cannot exceed 1000 characters").optional().nullable()
});

export interface ReviewActionResult {
  success: boolean;
  message?: string;
  error?: string;
  isEdit?: boolean;
}

export async function submitPlaceReviewAction(
  data: z.infer<typeof ReviewSubmissionSchema>
): Promise<ReviewActionResult> {
  const parsed = ReviewSubmissionSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid review data"
    };
  }

  const { placeId, bookingId, rating, title, body, visitedOn } = parsed.data;

  // Verify visit date is not in future
  const visitDate = new Date(visitedOn);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (visitDate > today) {
    return {
      success: false,
      error: "Visit date cannot be in the future."
    };
  }

  const supabase = await getWebSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData?.user) {
    return {
      success: false,
      error: "Please sign in to submit a review."
    };
  }

  const userId = authData.user.id;

  // Check if review already exists for this user and place
  const { data: existingReview } = await supabase
    .from("reviews")
    .select("id")
    .eq("place_id", placeId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existingReview) {
    // Update existing review (resets status to pending for re-moderation)
    const { error: updateError } = await supabase
      .from("reviews")
      .update({
        rating,
        title: title || null,
        body,
        visited_on: visitedOn,
        status: "pending"
      })
      .eq("id", existingReview.id);

    if (updateError) {
      return {
        success: false,
        error: updateError.message || "Failed to update review"
      };
    }

    return {
      success: true,
      isEdit: true,
      message: "Your review update has been submitted for editorial moderation."
    };
  }

  // Insert new review
  const { error: insertError } = await supabase.from("reviews").insert({
    place_id: placeId,
    user_id: userId,
    booking_id: bookingId || null,
    rating,
    title: title || null,
    body,
    visited_on: visitedOn,
    status: "pending"
  });

  if (insertError) {
    if (insertError.code === "23505" || insertError.message.includes("unique_place_user_review")) {
      return {
        success: false,
        error: "You have already reviewed this place. You may edit your existing review."
      };
    }
    return {
      success: false,
      error: insertError.message || "Failed to submit review"
    };
  }

  return {
    success: true,
    isEdit: false,
    message: "Thank you! Your review has been submitted for editorial moderation."
  };
}

export async function reportPlaceReviewAction(
  data: z.infer<typeof ReviewReportSchema>
): Promise<ReviewActionResult> {
  const parsed = ReviewReportSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid report data"
    };
  }

  const { reviewId, reason, details } = parsed.data;
  const supabase = await getWebSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData?.user) {
    return {
      success: false,
      error: "Please sign in to report a review."
    };
  }

  const reporterId = authData.user.id;

  const { error: reportError } = await supabase.from("review_reports").insert({
    review_id: reviewId,
    reporter_id: reporterId,
    reason,
    details: details || null,
    status: "open"
  });

  if (reportError) {
    if (reportError.code === "23505" || reportError.message.includes("unique_review_reporter")) {
      return {
        success: false,
        error: "You have already submitted a report for this review."
      };
    }
    return {
      success: false,
      error: reportError.message || "Failed to submit report"
    };
  }

  return {
    success: true,
    message: "Thank you. Our editorial team has received your report and will review it promptly."
  };
}
