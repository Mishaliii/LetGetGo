import { getWebSupabaseClient } from "./catalogue";

export interface AccountProfile {
  userId: string;
  email: string;
  displayName: string;
  phoneE164: string;
  locale: "en" | "ml";
}

export interface AccountBookingItem {
  id: string;
  bookingReference: string;
  routeLabel: string;
  vehicleLabel: string;
  pickupFormattedIst: string;
  totalAmountInr: number;
  status: string;
  paymentStatus: string;
}

export interface AccountTripItem {
  id: string;
  slug: string;
  title: string;
  corridor: string;
  dateLabel: string;
  isOwner: boolean;
}

export interface AccountSavedPlanItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export interface AccountPageData {
  profile: AccountProfile;
  bookings: AccountBookingItem[];
  trips: AccountTripItem[];
  savedPlans: AccountSavedPlanItem[];
}

export interface BookingPrefillProfile {
  name: string;
  email: string;
  phone: string;
}

function formatUtcToIst(isoUtc: string): string {
  try {
    const dt = new Date(isoUtc);
    if (Number.isNaN(dt.getTime())) return isoUtc;
    return (
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(dt) + " IST"
    );
  } catch {
    return isoUtc;
  }
}

/**
 * Loads only the signed-in user's saved profile (for booking form prefill).
 * Returns empty strings when unauthenticated or when fields were not saved.
 */
export async function getSignedInBookingPrefill(): Promise<BookingPrefillProfile> {
  try {
    const supabase = await getWebSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return { name: "", email: "", phone: "" };
    }

    const { data: profileRow } = await supabase
      .from("profiles")
      .select("display_name, phone_e164")
      .eq("user_id", user.id)
      .maybeSingle();

    const metaName =
      typeof user.user_metadata?.display_name === "string"
        ? user.user_metadata.display_name.trim()
        : "";

    return {
      name: (profileRow?.display_name || metaName || "").trim(),
      email: (user.email || "").trim(),
      phone: (profileRow?.phone_e164 || "").trim()
    };
  } catch {
    return { name: "", email: "", phone: "" };
  }
}

/**
 * Loads the authenticated user's real profile, bookings, and trip spaces from Supabase (RLS enforced).
 * Returns null if no authenticated user exists.
 */
export async function getAccountPageData(): Promise<AccountPageData | null> {
  const supabase = await getWebSupabaseClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const [{ data: profileRow }, { data: bookingRows }, { data: tripRows }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("user_id, display_name, phone_e164, locale")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("bookings")
        .select(
          "id, booking_reference, route_id, vehicle_type_id, pickup_datetime_utc, total_amount_paise, status, payment_status"
        )
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("trip_spaces")
        .select("id, slug, title, destination_corridor, start_date, end_date, owner_id")
        .order("created_at", { ascending: false })
    ]);

  const rawBookings = bookingRows || [];
  const routeIds = Array.from(new Set(rawBookings.map((b) => b.route_id)));
  const vehicleIds = Array.from(new Set(rawBookings.map((b) => b.vehicle_type_id)));

  const [routesRes, vehiclesRes] = await Promise.all([
    routeIds.length > 0
      ? supabase
          .from("transfer_routes")
          .select("id, origin_name, destination_name")
          .in("id", routeIds)
      : Promise.resolve({ data: [] as Array<{ id: string; origin_name: string; destination_name: string }> }),
    vehicleIds.length > 0
      ? supabase
          .from("transfer_vehicle_types")
          .select("id, name")
          .in("id", vehicleIds)
      : Promise.resolve({ data: [] as Array<{ id: string; name: string }> })
  ]);

  const routeMap = new Map(
    (routesRes.data || []).map((r) => [r.id, `${r.origin_name} to ${r.destination_name}`])
  );
  const vehicleMap = new Map((vehiclesRes.data || []).map((v) => [v.id, v.name]));

  const bookings: AccountBookingItem[] = rawBookings.map((b) => ({
    id: b.id,
    bookingReference: b.booking_reference,
    routeLabel: routeMap.get(b.route_id) || "Kerala Transfer",
    vehicleLabel: vehicleMap.get(b.vehicle_type_id) || "Transfer Vehicle",
    pickupFormattedIst: formatUtcToIst(b.pickup_datetime_utc),
    totalAmountInr: Math.round(b.total_amount_paise / 100),
    status: b.status,
    paymentStatus: b.payment_status
  }));

  const trips: AccountTripItem[] = (tripRows || []).map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    corridor: t.destination_corridor || "Kerala Group Trip",
    dateLabel:
      t.start_date && t.end_date
        ? `${t.start_date} to ${t.end_date}`
        : t.start_date || "Dates flexible",
    isOwner: t.owner_id === user.id
  }));

  const metaName =
    typeof user.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name.trim()
      : "";
  const savedDisplayName = (profileRow?.display_name || metaName || "").trim();

  return {
    profile: {
      userId: user.id,
      email: (user.email || "").trim(),
      displayName: savedDisplayName,
      phoneE164: (profileRow?.phone_e164 || "").trim(),
      locale: profileRow?.locale === "ml" ? "ml" : "en"
    },
    bookings,
    trips,
    savedPlans: []
  };
}
