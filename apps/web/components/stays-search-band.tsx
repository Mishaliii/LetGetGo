"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Users } from "lucide-react";

interface StaysSearchBandProps {
  initialDestination?: string;
  initialCheckin?: string;
  initialCheckout?: string;
  initialGuests?: number;
  initialRooms?: number;
}

const SUGGESTED_LOCATIONS = [
  "Munnar",
  "Kochi",
  "Alappuzha",
  "Wayanad",
  "Varkala",
  "Kumarakom",
  "Kovalam"
];

export function StaysSearchBand({
  initialDestination = "",
  initialCheckin,
  initialCheckout,
  initialGuests = 2,
  initialRooms = 1
}: StaysSearchBandProps) {
  const router = useRouter();

  const [destination, setDestination] = useState(
    initialDestination === "all" ? "" : initialDestination
  );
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
    const trimmed = destination.trim();
    if (trimmed && trimmed.toLowerCase() !== "all") {
      query.set("destination", trimmed);
    }
    if (checkin) query.set("checkin", checkin);
    if (checkout) query.set("checkout", checkout);
    if (guests) query.set("guests", String(guests));
    if (rooms) query.set("rooms", String(rooms));

    const queryStr = query.toString();
    router.push(queryStr ? `/stays?${queryStr}` : "/stays");
  };

  return (
    <section
      aria-label="Stays search"
      className="w-full bg-gradient-brand text-white py-5 sm:py-7 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-light text-white tracking-tight text-center">
          Stays
        </h1>

        <form
          onSubmit={handleSearch}
          className="w-full bg-white text-ink rounded-2xl lg:rounded-full p-2 sm:p-2.5 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.15fr_auto] gap-2 items-center"
        >
          {/* Destination or Hotel Name */}
          <div className="flex items-center gap-2 px-3 py-1.5 sm:border-r border-line">
            <MapPin className="w-4 h-4 text-mid-blue shrink-0" aria-hidden="true" />
            <input
              type="text"
              list="stays-destination-suggestions"
              aria-label="Enter a hotel name or Destination"
              placeholder="Enter a hotel name or Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full text-sm text-ink placeholder:text-muted bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-blue rounded-sm"
            />
            <datalist id="stays-destination-suggestions">
              {SUGGESTED_LOCATIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          {/* Check-in Date */}
          <div className="flex items-center gap-2 px-3 py-1.5 lg:border-r border-line">
            <Calendar className="w-4 h-4 text-navy shrink-0 hidden sm:block" aria-hidden="true" />
            <input
              type="date"
              aria-label="Check-in Date"
              value={checkin}
              onChange={(e) => setCheckin(e.target.value)}
              className="w-full text-xs sm:text-sm text-ink bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-blue rounded-sm"
            />
          </div>

          {/* Check-out Date */}
          <div className="flex items-center gap-2 px-3 py-1.5 lg:border-r border-line">
            <Calendar className="w-4 h-4 text-navy shrink-0 hidden sm:block" aria-hidden="true" />
            <input
              type="date"
              aria-label="Check-out Date"
              value={checkout}
              min={checkin}
              onChange={(e) => setCheckout(e.target.value)}
              className="w-full text-xs sm:text-sm text-ink bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-blue rounded-sm"
            />
          </div>

          {/* Guests & Rooms */}
          <div className="flex items-center gap-2 px-3 py-1.5">
            <Users className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />
            <select
              value={guests}
              aria-label="Number of Guests"
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-1/2 text-xs sm:text-sm text-ink bg-transparent outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-blue rounded-sm"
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
              className="w-1/2 text-xs sm:text-sm text-ink bg-transparent outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-blue rounded-sm"
            >
              <option value={1}>1 Room</option>
              <option value={2}>2 Rooms</option>
              <option value={3}>3 Rooms</option>
            </select>
          </div>

          {/* Blue Search Button */}
          <button
            type="submit"
            className="w-full lg:w-auto h-10 sm:h-11 px-7 rounded-full bg-blue hover:bg-blue/90 text-white font-bold text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
