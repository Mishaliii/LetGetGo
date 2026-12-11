"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileDown, PlusCircle, Printer, Trash2 } from "lucide-react";
import {
  createPortalListingAction,
  deletePortalListingsAction,
  togglePortalListingStatusAction,
  updatePortalListingAction
} from "../lib/listings-actions";

export interface ListingRowView {
  id: string;
  title: string;
  listingType: "stay" | "transfer" | "package" | "activity";
  status: string;
  destinationName: string | null;
  createdAt: string;
}

export interface DestinationOption {
  id: string;
  name: string;
}

interface ListingsManagerClientProps {
  portal: "admin" | "supplier";
  heading: string;
  defaultListingType: "stay" | "package" | "activity";
  rows: ListingRowView[];
  destinations: DestinationOption[];
  loadError: string | null;
}

function formatKolkataDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeZone: "Asia/Kolkata"
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ListingsManagerClient({
  portal,
  heading,
  defaultListingType,
  rows,
  destinations,
  loadError
}: ListingsManagerClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showAdd, setShowAdd] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDestinationId, setEditDestinationId] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function startEdit(row: ListingRowView) {
    setEditingId(row.id);
    setEditTitle(row.title);
    const matchedDest = destinations.find((d) => d.name === row.destinationName);
    setEditDestinationId(matchedDest?.id ?? "");
    setStatusMsg(null);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setStatusMsg(null);
    startTransition(async () => {
      const res = await updatePortalListingAction(portal, editingId, {
        title: editTitle,
        destinationId: editDestinationId
      });
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error || "Could not update listing." });
        return;
      }
      setEditingId(null);
      setStatusMsg({ kind: "ok", text: "Listing updated." });
      router.refresh();
    });
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleExportCsv() {
    const header = "ID,Title,Type,Destination,Status,Created\n";
    const lines = rows.map((r) =>
      [r.id, r.title, r.listingType, r.destinationName ?? "", r.status, r.createdAt]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob([header + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${portal}-${defaultListingType}-listings.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    startTransition(async () => {
      const res = await createPortalListingAction(portal, {
        title,
        listingType: defaultListingType,
        destinationId,
        status
      });
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error || "Could not create listing." });
        return;
      }
      setTitle("");
      setDestinationId("");
      setShowAdd(false);
      setStatusMsg({ kind: "ok", text: "Listing created." });
      router.refresh();
    });
  }

  function handleToggleStatus(row: ListingRowView) {
    const nextStatus = row.status === "published" ? "draft" : "published";
    setStatusMsg(null);
    startTransition(async () => {
      const res = await togglePortalListingStatusAction(portal, row.id, nextStatus);
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error || "Failed updating status." });
        return;
      }
      setStatusMsg({ kind: "ok", text: `Updated status to ${nextStatus}.` });
      router.refresh();
    });
  }

  function handleDeleteSelected(idsToDelete?: string[]) {
    const targetIds = idsToDelete ?? selectedIds;
    if (targetIds.length === 0) return;
    setStatusMsg(null);
    startTransition(async () => {
      const res = await deletePortalListingsAction(portal, targetIds);
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error || "Delete failed." });
        return;
      }
      setSelectedIds([]);
      setStatusMsg({ kind: "ok", text: "Selected listing(s) deleted." });
      router.refresh();
    });
  }

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">{heading}</h1>

      {/* Legacy dark-tinted action bar matching Hotel.html */}
      <div className="bg-ink/10 border border-line p-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-1.5 bg-navy text-white px-3 py-1.5 text-xs font-medium hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Add</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 border border-ink/40 bg-white text-ink px-3 py-1.5 text-xs font-medium hover:bg-ground"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border border-ink/40 bg-white text-ink px-3 py-1.5 text-xs font-medium hover:bg-ground"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export into CSV</span>
          </button>

          <button
            type="button"
            disabled={selectedIds.length === 0 || isPending}
            onClick={() => handleDeleteSelected()}
            className="inline-flex items-center gap-1.5 border border-red text-red bg-white px-3 py-1.5 text-xs font-medium hover:bg-red/10 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete Selected</span>
          </button>
        </div>
      </div>

      {statusMsg ? (
        <div
          role={statusMsg.kind === "err" ? "alert" : "status"}
          className={`border px-4 py-2.5 text-xs ${
            statusMsg.kind === "err"
              ? "border-red bg-red/10 text-red"
              : "border-navy/30 bg-ground text-navy"
          }`}
        >
          {statusMsg.text}
        </div>
      ) : null}

      {loadError ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-4 text-xs">
          {loadError}
        </div>
      ) : null}

      {showAdd ? (
        <form onSubmit={handleCreate} className="border border-line bg-ground p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy">
            Create New Listing
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="listing-title" className="block text-xs font-medium text-ink mb-1">
                Title *
              </label>
              <input
                id="listing-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Munnar Highland Stay"
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="listing-dest" className="block text-xs font-medium text-ink mb-1">
                Destination
              </label>
              <select
                id="listing-dest"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              >
                <option value="">Unassigned</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="listing-status" className="block text-xs font-medium text-ink mb-1">
                Status
              </label>
              <select
                id="listing-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-navy text-white px-4 py-1.5 text-xs font-medium hover:bg-navy/90 disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save Listing"}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="border border-line bg-white text-ink px-4 py-1.5 text-xs font-medium hover:bg-ground"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {editingId ? (
        <form onSubmit={handleSaveEdit} className="border border-line bg-ground p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy">Edit Listing</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-listing-title" className="block text-xs font-medium text-ink mb-1">
                Title
              </label>
              <input
                id="edit-listing-title"
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="edit-listing-dest" className="block text-xs font-medium text-ink mb-1">
                Destination
              </label>
              <select
                id="edit-listing-dest"
                value={editDestinationId}
                onChange={(e) => setEditDestinationId(e.target.value)}
                className="w-full border border-line bg-white px-3 py-1.5 text-sm text-ink"
              >
                <option value="">Unassigned</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-navy text-white px-4 py-1.5 text-xs font-medium hover:bg-navy/90 disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Update Listing"}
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

      {rows.length === 0 ? (
        <div className="border border-line p-6 text-sm text-muted">
          No listings stored in the database yet. Click <strong>Add</strong> above to create a listing.
        </div>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 w-8">
                  <span className="sr-only">Select</span>
                </th>
                <th className="py-2.5 px-3 font-semibold">Title</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">Destination</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Created</th>
                <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.title}`}
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleSelect(row.id)}
                    />
                  </td>
                  <td className="py-2.5 px-3 font-medium text-ink">{row.title}</td>
                  <td className="py-2.5 px-3 text-xs uppercase text-muted">{row.listingType}</td>
                  <td className="py-2.5 px-3 text-xs text-muted">
                    {row.destinationName || "—"}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-semibold text-navy">{row.status}</td>
                  <td className="py-2.5 px-3 text-xs text-muted whitespace-nowrap">
                    {formatKolkataDate(row.createdAt)}
                  </td>
                  <td className="py-2.5 px-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => startEdit(row)}
                      className="text-xs font-medium text-ink hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleStatus(row)}
                      className="text-xs font-medium text-blue hover:underline"
                    >
                      {row.status === "published"
                        ? "Unpublish"
                        : portal === "admin"
                          ? "Approve"
                          : "Publish"}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDeleteSelected([row.id])}
                      className="text-xs font-medium text-red hover:underline"
                    >
                      Delete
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
