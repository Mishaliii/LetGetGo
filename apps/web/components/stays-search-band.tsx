"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Users, Search } from "lucide-react";

interface StaysSearchBandProps {
  initialDestination?: string;
  initialCheckin?: string;
  initialCheckout?: string;
  initialGuests?: number;
  initialRooms?: number;
}

const DESTINATION_OPTIONS = [
  { value: "all", label: "All Kerala Destinations" },
  { value: "Munnar", label: "Munnar (Tea Gardens & Hills)" },
  { value: "Kochi", label: "Kochi (Fort Kochi & Harbor)" },
  { value: "Alappuzha", label: "Alappuzha (Backwaters & Canals)" },
  { value: "Wayanad", label: "Wayanad (Mist & Waterfalls)" },
  { value: "Varkala", label: "Varkala (North Cliff & Sea)" },
  { value: "Kumarakom", label: "Kumarakom (Vembanad Lake)" },
  { value: "Kovalam", label: "Kovalam (Lighthouse Beach)" }
];

export function StaysSearchBand({
  initialDestination = "all",
  initialCheckin,
  initialCheckout,
  initialGuests = 2,
  initialRooms = 1
}: StaysSearchBandProps) {
  const router = useRouter();

  const [destination, setDestination] = useState(initialDestination);
  const [checkin, setCheckin] = useState(() => {
    if (initialCheckin) return initialCheckin;
    return new Date().toISOString().split("T")[0]!;
  });
  const [checkout, setCheckout] = useState(() => {
    if (initialCheckout) return initialCheckout;
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split("T")[0]!;
  });
  const [guests, setGuests] = useState(initialGuests);
  const [rooms, setRooms] = useState(initialRooms);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (destination && destination !== "all") query.set("destination", destination);
    if (checkin) query.set("checkin", checkin);
    if (checkout) query.set("checkout", checkout);
    if (guests) query.set("guests", String(guests));
    if (rooms) query.set("rooms", String(rooms));

    router.push(`/stays?${query.toString()}`);
  };

  return (
    <section className="w-full bg-gradient-to-r from-navy via-navy to-red p-4 sm:p-6 shadow-md">
      <div className="max-w-7xl mx-auto">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          {/* 1. Destination */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted flex items-center gap-1.5 uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-red" /> Destination
            </label>
            <select
              value={destination}
              aria-label="Destination"
              onChange={(e) => setDestination(e.target.value)}
              className="w-full h-11 px-3 text-sm font-medium text-navy bg-ground/50 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-navy focus:bg-white transition-all cursor-pointer"
            >
              {DESTINATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Check-in Date */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted flex items-center gap-1.5 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-navy" /> Check-in
            </label>
            <input
              type="date"
              aria-label="Check-in Date"
              value={checkin}
              onChange={(e) => setCheckin(e.target.value)}
              className="w-full h-11 px-3 text-sm font-medium text-navy bg-ground/50 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-navy focus:bg-white transition-all"
            />
          </div>

          {/* 3. Check-out Date */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted flex items-center gap-1.5 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-navy" /> Check-out
            </label>
            <input
              type="date"
              aria-label="Check-out Date"
              value={checkout}
              min={checkin}
              onChange={(e) => setCheckout(e.target.value)}
              className="w-full h-11 px-3 text-sm font-medium text-navy bg-ground/50 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-navy focus:bg-white transition-all"
            />
          </div>

          {/* 4. Guests & Rooms */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted flex items-center gap-1.5 uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-navy" /> Guests &amp; Rooms
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={guests}
                aria-label="Number of Guests"
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full h-11 px-2 text-sm font-medium text-navy bg-ground/50 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-navy focus:bg-white transition-all cursor-pointer"
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
                <option value={6}>6 Guests</option>
              </select>
              <select
                value={rooms}
                aria-label="Number of Rooms"
                onChange={(e) => setRooms(Number(e.target.value))}
                className="w-full h-11 px-2 text-sm font-medium text-navy bg-ground/50 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-navy focus:bg-white transition-all cursor-pointer"
              >
                <option value={1}>1 Room</option>
                <option value={2}>2 Rooms</option>
                <option value={3}>3 Rooms</option>
              </select>
            </div>
          </div>

          {/* 5. Submit Button */}
          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-navy hover:bg-navy/90 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow transition-all focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 active:scale-[0.98]"
            >
              <Search className="w-4 h-4" />
              <span>Search Stays</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
