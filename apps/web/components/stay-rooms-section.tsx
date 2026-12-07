"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Users, BedDouble, Filter } from "lucide-react";
import {
  calculateStayPrice,
  type HotelProperty,
  type RoomOption
} from "@letgetgo/db";
import { LabelledPlaceholder } from "./labelled-placeholder";
import { getApprovedPhotoByPath } from "../lib/photo-manifest";

interface StayRoomsSectionProps {
  property: HotelProperty;
  checkin: string;
  checkout: string;
  guests: number;
  nights: number;
  selectedRoomId: string;
  onSelectRoom: (roomId: string) => void;
}

export function StayRoomsSection({
  property,
  checkin,
  checkout,
  guests,
  nights,
  selectedRoomId,
  onSelectRoom
}: StayRoomsSectionProps) {
  const [filterBreakfast, setFilterBreakfast] = useState(false);
  const [filterGroupSize, setFilterGroupSize] = useState(false);

  const hasBreakfastFilter = property.rooms.some((r) =>
    r.inclusions.some((inc) => inc.toLowerCase().includes("breakfast"))
  );
  const hasGroupFilter = property.rooms.some((r) => r.capacityGuests >= 3);

  const filteredRooms = useMemo(() => {
    return property.rooms.filter((r) => {
      if (
        filterBreakfast &&
        !r.inclusions.some((inc) => inc.toLowerCase().includes("breakfast"))
      ) {
        return false;
      }
      if (filterGroupSize && r.capacityGuests < 3) {
        return false;
      }
      return true;
    });
  }, [property.rooms, filterBreakfast, filterGroupSize]);

  const fallbackImg = property.media[0]?.url || property.heroImage;
  const fallbackManifest = getApprovedPhotoByPath(fallbackImg);

  return (
    <div className="space-y-5" data-testid="panel-rooms">
      <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-navy">Select your room</h2>
            <p className="text-xs text-muted mt-0.5">
              {filteredRooms.length} room {filteredRooms.length === 1 ? "type" : "types"} for{" "}
              {nights} {nights === 1 ? "night" : "nights"} &bull; {guests}{" "}
              {guests === 1 ? "guest" : "guests"}. GST (12%) shown in total at checkout.
            </p>
          </div>
          {(filterBreakfast || filterGroupSize) && (
            <button
              type="button"
              onClick={() => {
                setFilterBreakfast(false);
                setFilterGroupSize(false);
              }}
              className="text-xs font-semibold text-navy hover:underline cursor-pointer self-start"
            >
              Clear all
            </button>
          )}
        </div>

        {(hasBreakfastFilter || hasGroupFilter) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-muted inline-flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              Filter room options by:
            </span>
            {hasBreakfastFilter && (
              <button
                type="button"
                aria-pressed={filterBreakfast}
                onClick={() => setFilterBreakfast((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  filterBreakfast
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-navy border-line hover:bg-ground"
                }`}
              >
                Free Breakfast
              </button>
            )}
            {hasGroupFilter && (
              <button
                type="button"
                aria-pressed={filterGroupSize}
                onClick={() => setFilterGroupSize((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  filterGroupSize
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-navy border-line hover:bg-ground"
                }`}
              >
                3+ Guests Capacity
              </button>
            )}
          </div>
        )}
      </div>

      {filteredRooms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-8 text-center space-y-3 shadow-xs">
          <p className="text-sm font-bold text-navy">
            No room types match your active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterBreakfast(false);
              setFilterGroupSize(false);
            }}
            className="px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold cursor-pointer"
          >
            Reset Room Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRooms.map((room: RoomOption, index: number) => {
            const roomPrice = calculateStayPrice(room, nights, 1);
            const isSelected = room.id === selectedRoomId;
            const roomPhotoUrl = property.media[index % property.media.length]?.url || fallbackImg;
            const roomManifest = getApprovedPhotoByPath(roomPhotoUrl) || fallbackManifest;
            const bookHref = `/stays/${property.slug}/book?room=${encodeURIComponent(
              room.id
            )}&checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(
              checkout
            )}&guests=${guests}`;

            return (
              <article
                key={room.id}
                data-testid={`room-card-${room.id}`}
                onClick={() => onSelectRoom(room.id)}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs transition-all ${
                  isSelected ? "border-navy ring-1 ring-navy/25" : "border-line"
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-3 h-40 md:h-36 rounded-xl overflow-hidden bg-ground">
                    <LabelledPlaceholder
                      title={room.name}
                      category="Room"
                      src={roomPhotoUrl}
                      alt={roomManifest?.alt || room.name}
                      isDemo={property.isDemo}
                      aspect="h-full"
                      sizes="(max-width: 768px) 100vw, 260px"
                    />
                  </div>

                  <div className="md:col-span-6 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-navy">{room.name}</h3>
                      {property.isDemo && (
                        <span className="px-2 py-0.5 rounded bg-red/10 text-red text-[10px] font-bold">
                          Sample
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{room.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-ink pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                        Up to {room.capacityGuests} guests
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                        {room.bedType}
                      </span>
                      <span className="text-muted font-medium">
                        {room.availableRooms} {room.availableRooms === 1 ? "room" : "rooms"} listed
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {room.inclusions.map((inc) => (
                        <span
                          key={inc}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-ground text-navy border border-line/60"
                        >
                          {inc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-line pt-3 md:pt-0 md:pl-4">
                    <div className="text-left md:text-right">
                      <div className="flex items-baseline gap-1 md:justify-end">
                        <span className="text-xl font-bold text-navy">
                          &#8377;{room.pricePerNightInr.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-muted">/ night</span>
                      </div>
                      <p className="text-[11px] text-muted">
                        Total with 12% GST: &#8377;
                        {roomPrice.totalInr.toLocaleString("en-IN")} ({nights}n)
                      </p>
                      <p className="text-[10px] text-muted mt-0.5">
                        {property.cancellationPolicy.refundableUntilHours > 0
                          ? `Refundable up to ${property.cancellationPolicy.refundableUntilHours}h prior`
                          : "See cancellation terms"}
                      </p>
                    </div>
                    <Link
                      href={bookHref}
                      data-testid={`book-room-${room.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-6 py-2.5 rounded-full bg-gradient-brand text-white text-xs font-bold tracking-wide uppercase shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
