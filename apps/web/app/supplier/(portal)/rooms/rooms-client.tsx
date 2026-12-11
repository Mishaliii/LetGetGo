"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Trash2 } from "lucide-react";
import {
  createSupplierRoomAction,
  deleteSupplierRoomAction,
  updateSupplierRoomAction
} from "./actions";

export interface SupplierRoomRowView {
  id: string;
  listingId: string;
  listingTitle: string;
  name: string;
  pricePaise: number;
  capacity: number;
  count: number;
}

export interface SupplierListingOption {
  id: string;
  title: string;
}

export function SupplierRoomsClient({
  rooms,
  listings,
  initialShowAdd,
  loadError
}: {
  rooms: SupplierRoomRowView[];
  listings: SupplierListingOption[];
  initialShowAdd: boolean;
  loadError: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showAdd, setShowAdd] = useState(initialShowAdd);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [listingId, setListingId] = useState(listings[0]?.id ?? "");
  const [name, setName] = useState("");
  const [priceInr, setPriceInr] = useState("2500");
  const [capacity, setCapacity] = useState("2");
  const [count, setCount] = useState("1");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function startEdit(room: SupplierRoomRowView) {
    setEditingId(room.id);
    setShowAdd(false);
    setListingId(room.listingId);
    setName(room.name);
    setPriceInr(String(Math.round(room.pricePaise / 100)));
    setCapacity(String(room.capacity));
    setCount(String(room.count));
    setMsg(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const payload = {
      listingId,
      name,
      priceInr: Number(priceInr),
      capacity: Number(capacity),
      count: Number(count)
    };

    startTransition(async () => {
      const res = editingId
        ? await updateSupplierRoomAction(editingId, payload)
        : await createSupplierRoomAction(payload);

      if (!res.ok) {
        setMsg({ kind: "err", text: res.error || "Could not save room." });
        return;
      }

      setName("");
      setShowAdd(false);
      setEditingId(null);
      setMsg({ kind: "ok", text: editingId ? "Room updated." : "Room added." });
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setMsg(null);
    startTransition(async () => {
      const res = await deleteSupplierRoomAction(id);
      if (!res.ok) {
        setMsg({ kind: "err", text: res.error || "Could not delete room." });
        return;
      }
      setMsg({ kind: "ok", text: "Room deleted." });
      router.refresh();
    });
  }

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          Manage Rooms
        </h1>
        <span className="text-xs text-muted tabular-nums">{rooms.length} rooms</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-ground border border-line px-3 py-2">
        <button
          type="button"
          disabled={listings.length === 0}
          onClick={() => {
            setEditingId(null);
            setShowAdd((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 bg-navy text-white px-3.5 py-1.5 text-xs font-medium hover:bg-navy/90 disabled:opacity-50"
        >
          <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Room</span>
        </button>
        {listings.length === 0 ? (
          <span className="text-xs text-muted">
            Create a hotel listing under Manage Hotels first to add rooms.
          </span>
        ) : null}
      </div>

      {loadError ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-3 text-xs">
          {loadError}
        </div>
      ) : null}

      {msg ? (
        <div
          role={msg.kind === "err" ? "alert" : "status"}
          className={`border px-3 py-2 text-xs ${
            msg.kind === "err"
              ? "border-red text-red bg-red/10"
              : "border-line text-navy bg-ground"
          }`}
        >
          {msg.text}
        </div>
      ) : null}

      {(showAdd || editingId) && listings.length > 0 ? (
        <form onSubmit={handleSubmit} className="border border-line bg-ground p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy">
            {editingId ? "Edit Room" : "New Room"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label htmlFor="room-listing" className="block text-xs font-medium text-ink mb-1">
                Hotel Listing
              </label>
              <select
                id="room-listing"
                value={listingId}
                onChange={(e) => setListingId(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="room-name" className="block text-xs font-medium text-ink mb-1">
                Room Name
              </label>
              <input
                id="room-name"
                type="text"
                required
                placeholder="Deluxe Valley Room"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="room-price" className="block text-xs font-medium text-ink mb-1">
                Price (INR)
              </label>
              <input
                id="room-price"
                type="number"
                min={0}
                required
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="room-capacity" className="block text-xs font-medium text-ink mb-1">
                Capacity
              </label>
              <input
                id="room-capacity"
                type="number"
                min={1}
                max={20}
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="room-count" className="block text-xs font-medium text-ink mb-1">
                Rooms Count
              </label>
              <input
                id="room-count"
                type="number"
                min={1}
                max={500}
                required
                value={count}
                onChange={(e) => setCount(e.target.value)}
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
              {isPending ? "Saving..." : editingId ? "Update Room" : "Save Room"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAdd(false);
                setEditingId(null);
              }}
              className="border border-line bg-white text-ink px-4 py-1.5 text-xs font-medium hover:bg-ground"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {rooms.length === 0 ? (
        <div className="border border-line p-6 text-sm text-muted">
          No rooms created yet.
        </div>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Room Name</th>
                <th className="py-2.5 px-3 font-semibold">Hotel Listing</th>
                <th className="py-2.5 px-3 font-semibold">Price (INR)</th>
                <th className="py-2.5 px-3 font-semibold">Capacity</th>
                <th className="py-2.5 px-3 font-semibold">Count</th>
                <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3 font-medium text-ink">{r.name}</td>
                  <td className="py-2.5 px-3 text-xs text-muted">{r.listingTitle}</td>
                  <td className="py-2.5 px-3 text-xs font-semibold tabular-nums">
                    ₹ {Math.round(r.pricePaise / 100).toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-ink">{r.capacity} guests</td>
                  <td className="py-2.5 px-3 text-xs text-ink">{r.count}</td>
                  <td className="py-2.5 px-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => startEdit(r)}
                      className="text-xs font-medium text-ink hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(r.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red hover:underline"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
