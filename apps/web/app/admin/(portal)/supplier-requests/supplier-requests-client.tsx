"use client";

import React, { useState, useTransition } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@letgetgo/ui";
import {
  approveSupplierApplicationAction,
  rejectSupplierApplicationAction
} from "./actions";

export interface SupplierApplicationView {
  id: string;
  user_id: string;
  email: string;
  business_name: string;
  phone: string;
  type: "hotel" | "tour";
  location: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export function SupplierRequestsClient({
  initialRows
}: {
  initialRows: SupplierApplicationView[];
}) {
  const [rows, setRows] = useState<SupplierApplicationView[]>(initialRows);
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleRows =
    filter === "pending" ? rows.filter((row) => row.status === "pending") : rows;

  function handleApprove(id: string) {
    setStatusMessage(null);
    setErrorMessage(null);
    startTransition(async () => {
      const res = await approveSupplierApplicationAction(id);
      if (!res.ok) {
        setErrorMessage(res.message);
        return;
      }
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status: "approved" } : row))
      );
      setStatusMessage(res.message);
    });
  }

  function handleReject(id: string) {
    setStatusMessage(null);
    setErrorMessage(null);
    startTransition(async () => {
      const res = await rejectSupplierApplicationAction(id);
      if (!res.ok) {
        setErrorMessage(res.message);
        return;
      }
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status: "rejected" } : row))
      );
      setStatusMessage(res.message);
    });
  }

  function handleExportCsv() {
    const header = ["Business Name", "Email", "Phone", "Type", "Location", "Status", "Created At"];
    const lines = [
      header.join(","),
      ...visibleRows.map((row) =>
        [
          row.business_name,
          row.email,
          row.phone,
          row.type,
          row.location,
          row.status,
          row.created_at
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      )
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "supplier-requests.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          Supplier Requests
        </h1>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`px-3 py-1.5 border ${
              filter === "pending"
                ? "border-navy bg-navy text-white font-semibold"
                : "border-line bg-white text-ink hover:bg-ground"
            }`}
          >
            Pending ({rows.filter((r) => r.status === "pending").length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 border ${
              filter === "all"
                ? "border-navy bg-navy text-white font-semibold"
                : "border-line bg-white text-ink hover:bg-ground"
            }`}
          >
            All ({rows.length})
          </button>
        </div>
      </div>

      {/* Legacy Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-ground border border-line px-3 py-2">
        <span className="text-xs text-muted">
          Review partner applications and grant supplier portal access.
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 border border-line bg-white px-3 py-1.5 text-xs text-ink hover:bg-ground"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border border-line bg-white px-3 py-1.5 text-xs text-ink hover:bg-ground"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export into CSV</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div role="status" className="border border-line bg-ground px-4 py-2.5 text-xs text-navy font-medium">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="border border-red/30 bg-ground px-4 py-2.5 text-xs text-red font-medium">
          {errorMessage}
        </div>
      )}

      <div className="overflow-x-auto border border-line">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-ground border-b border-line text-muted uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3 font-semibold">Business</th>
              <th className="py-2.5 px-3 font-semibold">Email</th>
              <th className="py-2.5 px-3 font-semibold">Phone</th>
              <th className="py-2.5 px-3 font-semibold">Type</th>
              <th className="py-2.5 px-3 font-semibold">Location</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-3 text-center text-muted">
                  No {filter === "pending" ? "pending " : ""}supplier requests found.
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.id} className="hover:bg-ground/60">
                  <td className="py-2.5 px-3 font-medium text-ink">{row.business_name}</td>
                  <td className="py-2.5 px-3 text-ink">{row.email || "—"}</td>
                  <td className="py-2.5 px-3 font-mono text-muted">{row.phone}</td>
                  <td className="py-2.5 px-3 uppercase font-mono text-[11px] text-ink">
                    {row.type}
                  </td>
                  <td className="py-2.5 px-3 text-ink">{row.location}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 border text-[10px] font-mono uppercase ${
                        row.status === "approved"
                          ? "border-navy text-navy bg-ground"
                          : row.status === "rejected"
                            ? "border-red text-red bg-ground"
                            : "border-line text-ink bg-white"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {row.status === "pending" ? (
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleApprove(row.id)}
                          className="bg-navy hover:bg-navy/90 text-white text-xs px-3 py-1 h-auto"
                        >
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleReject(row.id)}
                          className="border-red text-red hover:bg-ground text-xs px-3 py-1 h-auto"
                        >
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-muted">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
