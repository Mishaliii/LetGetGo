import React from "react";
import { getAdminServerClient, requireOpsAdmin } from "../../lib/auth";
import type { BookingStatus, PaymentStatus } from "@letgetgo/db";

interface BookingRowItem {
  id: string;
  booking_reference: string;
  pickup_datetime_utc: string;
  pickup_address: string;
  dropoff_address: string;
  total_amount_paise: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  driver_id: string | null;
  created_at: string;
}

interface BookingEventItem {
  id: string;
  booking_id: string;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  notes: string | null;
  triggered_by: string | null;
  created_at: string;
}

interface SupportTicketItem {
  id: string;
  subject: string;
  status: string;
  created_at: string;
}

export default async function OpsDashboardPage() {
  await requireOpsAdmin();
  const supabase = await getAdminServerClient();

  // 1. Fetch Bookings Queue
  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, booking_reference, pickup_datetime_utc, pickup_address, dropoff_address, total_amount_paise, status, payment_status, driver_id, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  const bookingList: BookingRowItem[] = (bookings as BookingRowItem[]) || [];

  // 2. Fetch Driver Profiles (Pending verification)
  const { data: pendingDrivers } = await supabase
    .from("driver_profiles")
    .select("id, user_id, experience_years, verification_status, created_at")
    .eq("verification_status", "pending");

  const pendingDriverCount = pendingDrivers?.length || 0;

  // 3. Fetch Support Tickets
  const { data: openTickets } = await supabase
    .from("support_tickets")
    .select("id, subject, status, created_at")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(10);

  const ticketList: SupportTicketItem[] = (openTickets as SupportTicketItem[]) || [];

  // 4. Fetch Recent Booking Events (Audit log)
  const { data: events } = await supabase
    .from("booking_events")
    .select("id, booking_id, from_status, to_status, notes, triggered_by, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  const eventList: BookingEventItem[] = (events as BookingEventItem[]) || [];

  // Compute Queue Metrics
  const pendingBookings = bookingList.filter((b) => b.status === "requested");
  const unpaidConfirmed = bookingList.filter((b) => b.status === "confirmed" && b.payment_status !== "captured");
  const unassignedTrips = bookingList.filter((b) => (b.status === "requested" || b.status === "confirmed") && !b.driver_id);

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <div className="border-b border-mist pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-1 block">
            Page 16 &bull; Real-Time Operations
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-ink font-normal">
            Operational Dispatch Queue
          </h1>
          <p className="font-body text-sm text-ink/70 mt-1 max-w-[60ch]">
            Live operational status across verified transfer bookings, driver fleet assignments, and resolution tickets. Strictly excludes private customer trip expenses.
          </p>
        </div>

        <div className="text-right text-xs text-ink/60">
          <div>Timezone: <span className="font-mono text-ink font-medium">Asia/Kolkata (IST)</span></div>
          <div>Last Synced: <span className="font-mono text-ink font-medium">{new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}</span></div>
        </div>
      </div>

      {/* Operational Queue Metrics Overview - Calm Hairline Rows */}
      <section className="bg-paper border border-mist divide-y divide-mist rounded-sm">
        <div className="p-4 bg-mist/20 flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-semibold text-ink">
            Critical Action Queues
          </span>
          <span className="text-xs text-ink/60">5 active operational gates</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-x divide-mist">
          <div className="p-4">
            <span className="text-xs text-ink/70 block mb-1">Pending Bookings</span>
            <span className="font-display text-2xl md:text-3xl font-medium text-laterite">
              {pendingBookings.length}
            </span>
            <span className="text-[10px] text-ink/50 block mt-1">Requires confirmation</span>
          </div>

          <div className="p-4">
            <span className="text-xs text-ink/70 block mb-1">Unpaid Confirmed</span>
            <span className="font-display text-2xl md:text-3xl font-medium text-ink">
              {unpaidConfirmed.length}
            </span>
            <span className="text-[10px] text-ink/50 block mt-1">Pending payment</span>
          </div>

          <div className="p-4">
            <span className="text-xs text-ink/70 block mb-1">Unassigned Trips</span>
            <span className="font-display text-2xl md:text-3xl font-medium text-laterite">
              {unassignedTrips.length}
            </span>
            <span className="text-[10px] text-ink/50 block mt-1">Needs driver match</span>
          </div>

          <div className="p-4">
            <span className="text-xs text-ink/70 block mb-1">Pending Drivers</span>
            <span className="font-display text-2xl md:text-3xl font-medium text-ink">
              {pendingDriverCount}
            </span>
            <span className="text-[10px] text-ink/50 block mt-1">KYC review</span>
          </div>

          <div className="p-4 col-span-2 sm:col-span-1">
            <span className="text-xs text-ink/70 block mb-1">Open Tickets</span>
            <span className="font-display text-2xl md:text-3xl font-medium text-ink">
              {ticketList.length}
            </span>
            <span className="text-[10px] text-ink/50 block mt-1">Support triage</span>
          </div>
        </div>
      </section>

      {/* Bookings Queue Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-ink font-medium">
            Active Transfer Queue
          </h2>
          <span className="text-xs text-ink/60">
            Showing {bookingList.length} recent bookings
          </span>
        </div>

        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Reference</th>
                <th className="py-3 px-4 font-medium">Pickup (IST)</th>
                <th className="py-3 px-4 font-medium">Route Points</th>
                <th className="py-3 px-4 font-medium">Fare</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink/90">
              {bookingList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-ink/60 text-sm">
                    No bookings currently in queue.
                  </td>
                </tr>
              ) : (
                bookingList.map((b) => (
                  <tr key={b.id} className="hover:bg-mist/10 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-monsoon">
                      {b.booking_reference}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {new Date(b.pickup_datetime_utc).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short"
                      })}
                    </td>
                    <td className="py-3 px-4 text-xs max-w-xs truncate">
                      <span className="text-ink font-medium">{b.pickup_address}</span>
                      <span className="text-ink/40 mx-1">&rarr;</span>
                      <span className="text-ink/80">{b.dropoff_address}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium">
                      ₹{(b.total_amount_paise / 100).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium uppercase tracking-wider ${
                        b.status === "requested" ? "bg-amber-100 text-amber-900 border border-amber-300" :
                        b.status === "confirmed" ? "bg-emerald-100 text-emerald-900 border border-emerald-300" :
                        b.status === "driver_assigned" ? "bg-sky-100 text-sky-900 border border-sky-300" :
                        b.status === "in_progress" ? "bg-indigo-100 text-indigo-900 border border-indigo-300" :
                        b.status === "completed" ? "bg-emerald-50 text-emerald-800" :
                        "bg-mist text-ink/70"
                      }`}>
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {b.driver_id ? (
                        <span className="text-monsoon font-medium">Assigned</span>
                      ) : (
                        <span className="text-laterite font-semibold">Unassigned</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Booking Events Audit Log */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl text-ink font-medium">
              Booking State Machine Audit Log
            </h2>
            <p className="text-xs text-ink/60">
              Verified transitions triggered by customer actions or ops automation.
            </p>
          </div>
          <span className="text-xs text-ink/60">{eventList.length} recent events</span>
        </div>

        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Timestamp (IST)</th>
                <th className="py-3 px-4 font-medium">Booking ID</th>
                <th className="py-3 px-4 font-medium">Transition</th>
                <th className="py-3 px-4 font-medium">Triggered By</th>
                <th className="py-3 px-4 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-xs text-ink/80">
              {eventList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-ink/60">
                    No state transitions logged yet.
                  </td>
                </tr>
              ) : (
                eventList.map((e) => (
                  <tr key={e.id} className="hover:bg-mist/10">
                    <td className="py-2.5 px-4 font-mono text-ink/70">
                      {new Date(e.created_at).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "short",
                        timeStyle: "medium"
                      })}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-monsoon">
                      {e.booking_id.slice(0, 8)}...
                    </td>
                    <td className="py-2.5 px-4 font-medium text-ink">
                      <span className="text-ink/60">{e.from_status ?? "initial"}</span>
                      <span className="mx-1.5 text-laterite">&rarr;</span>
                      <span className="text-monsoon font-semibold">{e.to_status}</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-ink/60">
                      {e.triggered_by ? e.triggered_by.slice(0, 8) : "system"}
                    </td>
                    <td className="py-2.5 px-4 text-ink/70">
                      {e.notes ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Open Support Tickets */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-ink font-medium">
            Support Queue
          </h2>
          <span className="text-xs text-ink/60">{ticketList.length} tickets open</span>
        </div>

        <div className="border border-mist overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
              <tr>
                <th className="py-3 px-4 font-medium">Subject</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Received (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-xs text-ink/80">
              {ticketList.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 px-4 text-center text-ink/60">
                    No unresolved support tickets.
                  </td>
                </tr>
              ) : (
                ticketList.map((t) => (
                  <tr key={t.id} className="hover:bg-mist/10">
                    <td className="py-3 px-4 font-medium text-ink">{t.subject}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-100 text-amber-900 border border-amber-300">
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-ink/60">
                      {new Date(t.created_at).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short"
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
