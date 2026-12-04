"use client";

import React from "react";
import { DEMO_AIRPORTS, type FlightOffer } from "@letgetgo/db";
import { Info, Luggage, Plane, Plus, Trash2 } from "lucide-react";

export interface PassengerFormEntry {
  gender: "" | "male" | "female";
  firstName: string;
  lastName: string;
  showFrequentFlyer: boolean;
  frequentFlyerNumber: string;
}

export interface PassengerFieldErrors {
  gender?: string;
  firstName?: string;
  lastName?: string;
}

export interface FlightBookingTravellersProps {
  offer: FlightOffer;
  passengers: PassengerFormEntry[];
  errors: PassengerFieldErrors[];
  onPassengerChange: (
    index: number,
    updates: Partial<PassengerFormEntry>
  ) => void;
  onPassengerBlur: (
    index: number,
    field: "gender" | "firstName" | "lastName"
  ) => void;
  onAddPassenger: () => void;
  onRemovePassenger: (index: number) => void;
}

export function FlightBookingTravellers({
  offer,
  passengers,
  errors,
  onPassengerChange,
  onPassengerBlur,
  onAddPassenger,
  onRemovePassenger
}: FlightBookingTravellersProps) {
  const originCity = DEMO_AIRPORTS[offer.origin]?.city || offer.origin;
  const destCity = DEMO_AIRPORTS[offer.destination]?.city || offer.destination;

  return (
    <section
      aria-label="Traveller Details"
      className="bg-white rounded-md border border-line shadow-xs overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-line">
        <h2 className="text-base font-bold text-navy">Traveller Details</h2>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {passengers.map((passenger, idx) => {
          const paxErr = errors[idx] || {};
          return (
            <div
              key={idx}
              data-testid={`passenger-block-${idx + 1}`}
              className="space-y-4 pb-6 border-b border-line last:border-b-0 last:pb-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-ink">
                    {`Passenger ${idx + 1}`}
                  </h3>
                  <span className="text-sm font-light text-muted">(Adult)</span>
                  <span
                    className="inline-flex items-center gap-1 text-[11px] text-muted"
                    title="Name must match government-issued photo ID"
                  >
                    <Info className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only">
                      Name must match government-issued photo ID
                    </span>
                  </span>
                </div>

                {passengers.length > 1 && idx > 0 && (
                  <button
                    type="button"
                    onClick={() => onRemovePassenger(idx)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              {/* Male / Female radio buttons */}
              <fieldset className="space-y-1.5">
                <legend className="sr-only">
                  {`Passenger ${idx + 1} gender`}
                </legend>
                <div className="flex items-center gap-5">
                  <label
                    htmlFor={`passenger-${idx}-male`}
                    className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer"
                  >
                    <input
                      id={`passenger-${idx}-male`}
                      type="radio"
                      name={`passenger-${idx}-gender`}
                      value="male"
                      checked={passenger.gender === "male"}
                      onChange={() =>
                        onPassengerChange(idx, { gender: "male" })
                      }
                      onBlur={() => onPassengerBlur(idx, "gender")}
                      className="w-4 h-4 accent-navy cursor-pointer"
                    />
                    <span>Male</span>
                  </label>
                  <label
                    htmlFor={`passenger-${idx}-female`}
                    className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer"
                  >
                    <input
                      id={`passenger-${idx}-female`}
                      type="radio"
                      name={`passenger-${idx}-gender`}
                      value="female"
                      checked={passenger.gender === "female"}
                      onChange={() =>
                        onPassengerChange(idx, { gender: "female" })
                      }
                      onBlur={() => onPassengerBlur(idx, "gender")}
                      className="w-4 h-4 accent-navy cursor-pointer"
                    />
                    <span>Female</span>
                  </label>
                </div>
                {paxErr.gender && (
                  <p
                    id={`passenger-${idx}-gender-error`}
                    className="text-xs text-red font-medium"
                  >
                    {paxErr.gender}
                  </p>
                )}
              </fieldset>

              {/* First name(s) & Surname inputs (never prefilled, no sample names) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`passenger-${idx}-firstName`}
                    className="block text-xs font-medium text-ink mb-1"
                  >
                    First name(s) *
                  </label>
                  <input
                    id={`passenger-${idx}-firstName`}
                    name={`passengers.${idx}.firstName`}
                    type="text"
                    autoComplete="given-name"
                    placeholder="Enter first / given name"
                    value={passenger.firstName}
                    onChange={(e) =>
                      onPassengerChange(idx, { firstName: e.target.value })
                    }
                    onBlur={() => onPassengerBlur(idx, "firstName")}
                    aria-invalid={Boolean(paxErr.firstName)}
                    aria-describedby={
                      paxErr.firstName
                        ? `passenger-${idx}-firstName-error`
                        : undefined
                    }
                    className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-ink outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue ${
                      paxErr.firstName
                        ? "border-red"
                        : "border-line focus:border-navy"
                    }`}
                  />
                  {paxErr.firstName && (
                    <p
                      id={`passenger-${idx}-firstName-error`}
                      className="text-xs text-red mt-1 font-medium"
                    >
                      {paxErr.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`passenger-${idx}-lastName`}
                    className="block text-xs font-medium text-ink mb-1"
                  >
                    Surname *
                  </label>
                  <input
                    id={`passenger-${idx}-lastName`}
                    name={`passengers.${idx}.lastName`}
                    type="text"
                    autoComplete="family-name"
                    placeholder="Enter surname / family name"
                    value={passenger.lastName}
                    onChange={(e) =>
                      onPassengerChange(idx, { lastName: e.target.value })
                    }
                    onBlur={() => onPassengerBlur(idx, "lastName")}
                    aria-invalid={Boolean(paxErr.lastName)}
                    aria-describedby={
                      paxErr.lastName
                        ? `passenger-${idx}-lastName-error`
                        : undefined
                    }
                    className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-ink outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue ${
                      paxErr.lastName
                        ? "border-red"
                        : "border-line focus:border-navy"
                    }`}
                  />
                  {paxErr.lastName && (
                    <p
                      id={`passenger-${idx}-lastName-error`}
                      className="text-xs text-red mt-1 font-medium"
                    >
                      {paxErr.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Optional Frequent Flyer Toggle */}
              <div className="space-y-3">
                <label
                  htmlFor={`passenger-${idx}-ff-toggle`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm text-ink cursor-pointer"
                >
                  <input
                    id={`passenger-${idx}-ff-toggle`}
                    type="checkbox"
                    checked={passenger.showFrequentFlyer}
                    onChange={(e) =>
                      onPassengerChange(idx, {
                        showFrequentFlyer: e.target.checked
                      })
                    }
                    className="w-4 h-4 accent-navy cursor-pointer"
                  />
                  <span>Add frequent flyer number (optional)</span>
                </label>

                {passenger.showFrequentFlyer && (
                  <div className="bg-ground/60 border border-line rounded-md p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-ink font-medium">
                      <Plane className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                      <span>Are you part of a frequent flyer program? (optional)</span>
                    </div>
                    <div>
                      <label
                        htmlFor={`passenger-${idx}-ff-number`}
                        className="block text-xs font-medium text-ink mb-1"
                      >
                        Frequent flyer number:
                      </label>
                      <input
                        id={`passenger-${idx}-ff-number`}
                        name={`passengers.${idx}.frequentFlyerNumber`}
                        type="text"
                        placeholder="Membership number (optional)"
                        value={passenger.frequentFlyerNumber}
                        onChange={(e) =>
                          onPassengerChange(idx, {
                            frequentFlyerNumber: e.target.value
                          })
                        }
                        className="w-full sm:w-72 px-3 py-2 text-xs rounded-md border border-line bg-white text-ink outline-none focus-visible:ring-2 focus-visible:ring-blue"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Check-in baggage block from provider */}
              <div className="rounded-md border border-line bg-ground/35 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-navy">
                  <Luggage className="w-4 h-4 text-navy" aria-hidden="true" />
                  <span>
                    {offer.baggage?.checkin?.trim()
                      ? "Check-in baggage included"
                      : "Check-in baggage rules"}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white border border-line rounded-md p-3">
                  <div>
                    <span className="font-mono font-bold text-navy mr-2">
                      {offer.airlineCode}
                    </span>
                    <span className="font-medium text-ink">
                      {`${originCity} (${offer.origin}) → ${destCity} (${offer.destination})`}
                    </span>
                  </div>
                  <div className="text-muted">
                    {offer.baggage?.checkin?.trim() ? (
                      <span>
                        <strong className="text-navy">Included:</strong>{" "}
                        {offer.baggage.checkin}
                      </span>
                    ) : (
                      <span>Not provided by this fare</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-5 py-3.5 border-t border-line bg-ground/25">
        <button
          type="button"
          onClick={onAddPassenger}
          disabled={passengers.length >= 9}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-brand px-5 py-2 text-xs font-bold text-white hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add another adult</span>
        </button>
      </div>
    </section>
  );
}
