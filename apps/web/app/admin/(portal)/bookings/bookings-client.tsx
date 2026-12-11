"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateAdminBookingStatusAction } from "./actions";

export interface AdminBookingRowView {
  id: string;
  bookingReference: string;
  routeLabel: string;
  status: string;
  paymentStatus: string;
  totalAmountPaise: number;
  createdAtLabel: string;
}

export function AdminBookingsClient({ rows }: { rows: AdminBookingRowView[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState<"pending" | "confirmed" | "cancelled">("pending");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function startEdit(row: AdminBookingRowView) {
    setEditingId(row.id);
    const normalized =
      row.status === "confirmed" || row.status === "cancelled" ? row.status : "pending";
    setNextStatus(normalized);
    setNote("");
    setMessage(null);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setMessage(null);
    startTransition(async () => {
      const res = await updateAdminBookingStatusAction({
        bookingId: editingId,
        status: nextStatus,
        note
      });
      if (!res.ok) {
        setMessage({ kind: "err", text: res.error || "Failed to update booking." });
        return;
      }
      setEditingId(null);
      setNote("");
      setMessage({ kind: "ok", text: "Booking status updated and logged." });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {message ? (
        <div
          role={message.kind === "err" ? "alert" : "status"}
          className={`border px-4 py-2.5 text-xs font-medium ${
            message.kind === "err"
              ? "border-red text-red bg-red/10"
              : "border-line text-navy bg-ground"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      {editingId ? (
        <form onSubmit={handleSave} className="border border-line bg-ground p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy">
            Update Booking Status
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="booking-status-select" className="block text-xs font-medium text-ink mb-1">
                Status
              </label>
              <select
                id="booking-status-select"
                value={nextStatus}
                onChange={(e) =>
                  setNextStatus(e.target.value as "pending" | "confirmed" | "cancelled")
                }
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              >
                <option value="pending">pending</option>
                <option value="confirmed">confirmed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="booking-status-note" className="block text-xs font-medium text-ink mb-1">
                Note
              </label>
              <input
                id="booking-status-note"
                type="text"
                required
                placeholder="Reason for status change..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-navy text-white px-4 py-1.5 text-xs font-medium hover:bg-navy/90 disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save Status"}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="border border-line bg-white text-ink px-4 py-1.5 text-xs font-medium hover:bg-ground"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto border border-line">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
              <th className="py-2.5 px-3 font-semibold">Reference</th>
              <th className="py-2.5 px-3 font-semibold">Route</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold">Total (INR)</th>
              <th className="py-2.5 px-3 font-semibold">Created (IST)</th>
              <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-b border-line last:border-b-0">
                <td className="py-2.5 px-3 font-mono text-xs text-navy font-semibold">
                  {b.bookingReference}
                </td>
                <td className="py-2.5 px-3 text-xs text-muted">{b.routeLabel}</td>
                <td className="py-2.5 px-3 text-xs font-medium text-ink">
                  {b.status} ({b.paymentStatus})
                </td>
                <td className="py-2.5 px-3 text-xs font-semibold tabular-nums">
                  ₹ {Math.round((b.totalAmountPaise ?? 0) / 100).toLocaleString("en-IN")}
                </td>
                <td className="py-2.5 px-3 text-xs text-muted whitespace-nowrap">
                  {b.createdAtLabel}
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => startEdit(b)}
                    className="text-xs font-medium text-navy hover:underline"
                  >
                    Change Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
