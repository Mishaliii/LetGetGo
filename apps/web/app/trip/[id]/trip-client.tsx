"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  Compass,
  MapPin,
  Clock,
  Car,
  Camera,
  Utensils,
  Home,
  CheckCircle2,
  Plus,
  Trash2,
  Share2,
  Vote,
  FileText,
  IndianRupee,
  ShieldCheck,
  AlertCircle,
  MessageCircle,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { Badge } from "@letgetgo/ui";
import type {
  TripDetail,
  TripItineraryItemRow,
  TripNoteRow,
  TripPollRow
} from "@letgetgo/db";
import {
  addItineraryStopAction,
  deleteItineraryStopAction,
  addTripNoteAction,
  deleteTripNoteAction,
  createTripPollAction,
  voteTripPollAction
} from "../../../lib/trips";

interface TripSpaceClientProps {
  tripDetail: TripDetail;
  isDemo: boolean;
  source: "database" | "demo";
  currentUserId: string | null;
  currentUserEmail: string | null;
  initialTab?: string;
}

export function TripSpaceClient({
  tripDetail: initialTripDetail,
  isDemo: _isDemo,
  source,
  currentUserId,
  currentUserEmail,
  initialTab = "itinerary"
}: TripSpaceClientProps) {
  const [tripDetail, setTripDetail] = useState<TripDetail>(initialTripDetail);
  const [activeTab, setActiveTab] = useState<"itinerary" | "notes" | "polls" | "expenses" | "members">(
    (initialTab as any) || "itinerary"
  );
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");

  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  // Modal / Form states
  const [isAddStopOpen, setIsAddStopOpen] = useState(false);
  const [newStopDay, setNewStopDay] = useState(1);
  const [newStopTitle, setNewStopTitle] = useState("");
  const [newStopLocation, setNewStopLocation] = useState("");
  const [newStopActivityType, setNewStopActivityType] = useState<"transit" | "sightseeing" | "meal" | "stay">("sightseeing");
  const [newStopCost, setNewStopCost] = useState<number | undefined>(500);
  const [newStopDesc, setNewStopDesc] = useState("");
  const [isSavingStop, setIsSavingStop] = useState(false);

  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  const [isAddPollOpen, setIsAddPollOpen] = useState(false);
  const [newPollQuestion, setNewPollQuestion] = useState("");
  const [newPollOptions, setNewPollOptions] = useState<string[]>(["Option 1", "Option 2"]);
  const [isSavingPoll, setIsSavingPoll] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);

  const trip = tripDetail.trip;
  const duration = trip.duration_days || 5;

  const handleCopyInvite = () => {
    const inviteText = trip.invite_code
      ? `Join my Kerala trip "${trip.title}" on LetGetGo using invite code: ${trip.invite_code}`
      : `View our shared Kerala trip on LetGetGo: ${window.location.href}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteText);
      setCopyStatus("Invite copied!");
      setTimeout(() => setCopyStatus(null), 3000);
    }
  };

  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStopTitle.trim()) return;

    setIsSavingStop(true);
    setActionError(null);

    const tempId = `temp-stop-${Date.now()}`;
    const newStop: TripItineraryItemRow = {
      id: tempId,
      trip_id: trip.id,
      day_number: newStopDay,
      title: newStopTitle.trim(),
      description: newStopDesc.trim() || null,
      location_name: newStopLocation.trim() || null,
      destination_slug: null,
      place_slug: null,
      activity_type: newStopActivityType,
      estimated_cost_inr: newStopCost || 0,
      start_time: null,
      end_time: null,
      booking_id: null,
      booking: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setTripDetail((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, newStop].sort((a, b) => (a.day_number || 1) - (b.day_number || 1)),
      total_estimated_inr: prev.total_estimated_inr + (newStop.estimated_cost_inr || 0)
    }));

    const res = await addItineraryStopAction({
      tripId: trip.id,
      dayNumber: newStopDay,
      title: newStopTitle.trim(),
      description: newStopDesc.trim() || undefined,
      locationName: newStopLocation.trim() || undefined,
      activityType: newStopActivityType,
      estimatedCostInr: newStopCost
    });

    setIsSavingStop(false);
    if (!res.success) {
      setActionError(res.error || "Failed to persist stop to database.");
    } else {
      setIsAddStopOpen(false);
      setNewStopTitle("");
      setNewStopLocation("");
      setNewStopDesc("");
    }
  };

  const handleDeleteStop = async (stopId: string) => {
    const stopToDelete = tripDetail.itinerary.find((s) => s.id === stopId);
    setTripDetail((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter((s) => s.id !== stopId),
      total_estimated_inr: Math.max(0, prev.total_estimated_inr - (stopToDelete?.estimated_cost_inr || 0))
    }));

    await deleteItineraryStopAction(stopId);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteContent.trim()) return;

    setIsSavingNote(true);
    setActionError(null);

    const tempNote: TripNoteRow = {
      id: `temp-note-${Date.now()}`,
      trip_id: trip.id,
      author_id: currentUserId || "guest",
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author_email: currentUserEmail || "organizer@letgetgo.demo"
    };

    setTripDetail((prev) => ({
      ...prev,
      notes: [tempNote, ...prev.notes]
    }));

    const res = await addTripNoteAction({
      tripId: trip.id,
      title: newNoteTitle.trim(),
      content: newNoteContent.trim()
    });

    setIsSavingNote(false);
    if (!res.success) {
      setActionError(res.error || "Failed to persist note.");
    } else {
      setIsAddNoteOpen(false);
      setNewNoteTitle("");
      setNewNoteContent("");
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    setTripDetail((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId)
    }));
    await deleteTripNoteAction(noteId);
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = newPollOptions.filter((o) => o.trim().length > 0);
    if (!newPollQuestion.trim() || validOptions.length < 2) return;

    setIsSavingPoll(true);
    setActionError(null);

    const tempPollId = `temp-poll-${Date.now()}`;
    const tempPoll: TripPollRow = {
      id: tempPollId,
      trip_id: trip.id,
      question: newPollQuestion.trim(),
      is_open: true,
      created_by: currentUserId || "guest",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      options: validOptions.map((label, idx) => ({
        id: `temp-opt-${idx}-${Date.now()}`,
        poll_id: tempPollId,
        label: label.trim(),
        created_at: new Date().toISOString(),
        vote_count: 0,
        has_user_voted: false
      }))
    };

    setTripDetail((prev) => ({
      ...prev,
      polls: [tempPoll, ...prev.polls]
    }));

    const res = await createTripPollAction({
      tripId: trip.id,
      question: newPollQuestion.trim(),
      options: validOptions
    });

    setIsSavingPoll(false);
    if (!res.success) {
      setActionError(res.error || "Failed to persist poll.");
    } else {
      setIsAddPollOpen(false);
      setNewPollQuestion("");
      setNewPollOptions(["Option 1", "Option 2"]);
    }
  };

  const handleVote = async (pollId: string, optionId: string) => {
    setTripDetail((prev) => {
      const updatedPolls = prev.polls.map((p) => {
        if (p.id !== pollId) return p;
        const alreadyVotedOption = p.options.find((o) => o.has_user_voted);
        const options = p.options.map((opt) => {
          if (opt.id === optionId) {
            return {
              ...opt,
              vote_count: opt.has_user_voted ? opt.vote_count : opt.vote_count + 1,
              has_user_voted: true
            };
          }
          if (alreadyVotedOption && opt.id === alreadyVotedOption.id) {
            return {
              ...opt,
              vote_count: Math.max(0, opt.vote_count - 1),
              has_user_voted: false
            };
          }
          return { ...opt, has_user_voted: false };
        });

        return {
          ...p,
          options,
          user_voted_option_id: optionId
        };
      });

      return { ...prev, polls: updatedPolls };
    });

    await voteTripPollAction({ pollId, optionId });
  };

  const filteredItinerary =
    selectedDay === "all"
      ? tripDetail.itinerary
      : tripDetail.itinerary.filter((item) => (item.day_number || 1) === selectedDay);

  const getActivityIcon = (type?: string | null) => {
    switch (type) {
      case "transit":
        return <Car className="w-4 h-4 text-blue-600" />;
      case "meal":
        return <Utensils className="w-4 h-4 text-amber-600" />;
      case "stay":
        return <Home className="w-4 h-4 text-emerald-600" />;
      default:
        return <Camera className="w-4 h-4 text-navy" />;
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hi LetGetGo Team, I'm coordinating our group trip: "${trip.title}" (${duration} days in Kerala). Invite code: ${trip.invite_code || "KERALA26"}. Can you verify transfer availability and itinerary recommendations?`
  );

  return (
    <div className="space-y-6">
      {/* Dev Data Source Indicator Banner */}
      <div className="bg-white border border-line rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              source === "database" ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          <span className="font-medium text-navy">
            {source === "database"
              ? "Connected: Remote Supabase dev DB (trip_spaces, trip_itinerary_items, trip_notes, trip_polls)"
              : "Demo mode: sample collaborative trip space"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <span>{currentUserId ? `Logged in: ${currentUserEmail}` : "Guest Mode"}</span>
          <span className="text-line">|</span>
          <span className="bg-ground border border-line px-2 py-0.5 rounded text-[11px] font-semibold text-navy">
            Role: {tripDetail.user_role || "Viewer"}
          </span>
        </div>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-red-700 underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Trip Overview Header Card */}
      <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="navy">Group Trip Space</Badge>
            {trip.destination_corridor && (
              <span className="text-xs text-muted font-medium flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-navy" />
                <span>{trip.destination_corridor}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyInvite}
              className="px-3.5 py-1.5 rounded-full border border-line bg-white hover:bg-ground text-navy text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              {copyStatus ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">{copyStatus}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-navy" />
                  <span>Invite Friends {trip.invite_code && `(${trip.invite_code})`}</span>
                </>
              )}
            </button>

            <Link
              href="/trip/new"
              className="px-3.5 py-1.5 rounded-full bg-navy hover:bg-navy/90 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Trip</span>
            </Link>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
            {trip.title}
          </h1>
          {trip.description && (
            <p className="text-sm text-muted leading-relaxed max-w-3xl">
              {trip.description}
            </p>
          )}
        </div>

        {/* Trip Meta Strip */}
        <div className="pt-2 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-muted border-t border-line">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-navy" />
            <span className="font-semibold text-navy">{duration} Days</span>
            {trip.start_date && (
              <span>
                &bull; {new Date(trip.start_date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                {trip.end_date && ` - ${new Date(trip.end_date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-navy" />
            <span>{trip.group_size || tripDetail.members.length} Travelers</span>
          </div>

          <div className="flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-navy" />
            <span>Target:</span>
            <span className="font-semibold text-navy">
              ₹{(trip.target_budget_inr || 45000).toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-slate-800 font-semibold bg-ground px-1.5 py-0.5 rounded border border-line">
              Editor estimate
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-navy">Est. Itinerary Total:</span>
            <span className="font-bold text-navy">
              ₹{tripDetail.total_estimated_inr.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-slate-800 font-semibold bg-ground px-1.5 py-0.5 rounded border border-line">
              Sample
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-line pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab("itinerary")}
          className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === "itinerary"
              ? "bg-white border-t border-x border-line text-navy shadow-xs -mb-[1px]"
              : "text-muted hover:text-navy hover:bg-white/50"
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Day-by-Day Itinerary</span>
          <span className="text-[11px] bg-ground px-1.5 py-0.2 rounded-full font-medium">
            {tripDetail.itinerary.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("notes")}
          className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === "notes"
              ? "bg-white border-t border-x border-line text-navy shadow-xs -mb-[1px]"
              : "text-muted hover:text-navy hover:bg-white/50"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Group Notes</span>
          <span className="text-[11px] bg-ground px-1.5 py-0.2 rounded-full font-medium">
            {tripDetail.notes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("polls")}
          className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === "polls"
              ? "bg-white border-t border-x border-line text-navy shadow-xs -mb-[1px]"
              : "text-muted hover:text-navy hover:bg-white/50"
          }`}
        >
          <Vote className="w-4 h-4" />
          <span>Voting Polls</span>
          <span className="text-[11px] bg-ground px-1.5 py-0.2 rounded-full font-medium">
            {tripDetail.polls.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("expenses")}
          className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === "expenses"
              ? "bg-white border-t border-x border-line text-navy shadow-xs -mb-[1px]"
              : "text-muted hover:text-navy hover:bg-white/50"
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>Shared Expenses</span>
        </button>

        <button
          onClick={() => setActiveTab("members")}
          className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === "members"
              ? "bg-white border-t border-x border-line text-navy shadow-xs -mb-[1px]"
              : "text-muted hover:text-navy hover:bg-white/50"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Members ({tripDetail.members.length})</span>
        </button>
      </div>

      {/* Tab 1: Day-by-Day Itinerary */}
      {activeTab === "itinerary" && (
        <div className="space-y-6">
          {/* Day Selector & Add Stop Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-xl border border-line shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setSelectedDay("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDay === "all"
                    ? "bg-navy text-white"
                    : "bg-ground text-navy hover:bg-line"
                }`}
              >
                All Days
              </button>
              {Array.from({ length: duration }).map((_, idx) => {
                const dayNum = idx + 1;
                return (
                  <button
                    key={dayNum}
                    onClick={() => setSelectedDay(dayNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedDay === dayNum
                        ? "bg-navy text-white"
                        : "bg-ground text-navy hover:bg-line"
                    }`}
                  >
                    Day {dayNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsAddStopOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Stop</span>
            </button>
          </div>

          {/* Add Stop Inline Modal */}
          {isAddStopOpen && (
            <div className="p-5 rounded-2xl bg-white border-2 border-navy shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-navy">Add Activity or Transfer Stop</h3>
                <button
                  onClick={() => setIsAddStopOpen(false)}
                  className="text-xs text-muted hover:text-navy font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleAddStop} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted uppercase">Day Number</label>
                    <select
                      value={newStopDay}
                      onChange={(e) => setNewStopDay(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                    >
                      {Array.from({ length: duration }).map((_, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          Day {idx + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted uppercase">Activity Type</label>
                    <select
                      value={newStopActivityType}
                      onChange={(e) => setNewStopActivityType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                    >
                      <option value="sightseeing">Sightseeing / Attraction</option>
                      <option value="transit">Road Transfer / Transit</option>
                      <option value="meal">Meal / Culinary Spot</option>
                      <option value="stay">Stay Check-in</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted uppercase">Est. Cost (INR)</label>
                    <input
                      type="number"
                      step={100}
                      value={newStopCost || ""}
                      onChange={(e) => setNewStopCost(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                      placeholder="e.g. 1500"
                      className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted uppercase">Stop Title *</label>
                    <input
                      type="text"
                      required
                      value={newStopTitle}
                      onChange={(e) => setNewStopTitle(e.target.value)}
                      placeholder="e.g. Visit Tea Museum or Cochin Airport Pickup"
                      className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted uppercase">Location Name</label>
                    <input
                      type="text"
                      value={newStopLocation}
                      onChange={(e) => setNewStopLocation(e.target.value)}
                      placeholder="e.g. Fort Kochi Promenade or Munnar Town"
                      className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted uppercase">Notes / Guidance</label>
                  <input
                    type="text"
                    value={newStopDesc}
                    onChange={(e) => setNewStopDesc(e.target.value)}
                    placeholder="e.g. Timings, entry ticket requirements, or meeting point"
                    className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddStopOpen(false)}
                    className="px-4 py-2 rounded-lg border border-line text-xs font-semibold text-muted hover:text-navy"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingStop}
                    className="px-5 py-2 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold"
                  >
                    {isSavingStop ? "Saving..." : "Add to Itinerary"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Stops List */}
          {filteredItinerary.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-line space-y-3">
              <Compass className="w-8 h-8 text-muted mx-auto" />
              <p className="font-semibold text-navy">No activities scheduled for this day</p>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Add an attraction, meal stop, or airport/road transfer to organize this day&apos;s schedule.
              </p>
              <button
                onClick={() => setIsAddStopOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Add Activity</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItinerary.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-white rounded-xl border border-line p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-2xs hover:border-navy/40 transition-all"
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-ground border border-line flex items-center justify-center shrink-0 mt-0.5">
                      {getActivityIcon(item.activity_type)}
                    </div>

                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-navy bg-ground border border-line px-2 py-0.5 rounded-full">
                          Day {item.day_number || 1}
                        </span>

                        {item.start_time && (
                          <span className="text-[11px] text-muted flex items-center gap-1">
                            <Clock className="w-3 h-3 text-muted" />
                            <span>
                              {item.start_time}
                              {item.end_time && ` - ${item.end_time}`}
                            </span>
                          </span>
                        )}

                        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-800 bg-ground px-1.5 py-0.5 rounded">
                          {item.activity_type || "activity"}
                        </span>

                        {/* Linked Booking Pill */}
                        {item.booking ? (
                          <Link
                            href={`/bookings/${item.booking.id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full hover:bg-emerald-100 transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Booking: {item.booking.booking_reference}</span>
                            <ExternalLink className="w-2.5 h-2.5 text-emerald-600" />
                          </Link>
                        ) : item.activity_type === "transit" ? (
                          <Link
                            href="/transfers"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy bg-ground border border-line px-2 py-0.5 rounded-full hover:bg-line transition-colors"
                          >
                            <Car className="w-3 h-3 text-navy" />
                            <span>Book verified transfer</span>
                            <ChevronRight className="w-2.5 h-2.5" />
                          </Link>
                        ) : null}
                      </div>

                      <h2 className="text-base font-bold text-navy">{item.title}</h2>

                      {item.location_name && (
                        <p className="text-xs text-muted flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-navy" />
                          {item.destination_slug && item.place_slug ? (
                            <Link
                              href={`/destinations/${item.destination_slug}/places/${item.place_slug}`}
                              className="hover:text-navy hover:underline transition-colors font-medium"
                            >
                              {item.location_name}
                            </Link>
                          ) : (
                            <span>{item.location_name}</span>
                          )}
                        </p>
                      )}

                      {item.description && (
                        <p className="text-xs text-muted leading-relaxed pt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Price & Actions Strip */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-line">
                    <div className="text-right">
                      <div className="text-sm font-bold text-navy">
                        ₹{(item.estimated_cost_inr || 0).toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10px] text-slate-800 font-semibold bg-ground px-1.5 py-0.5 rounded border border-line inline-block mt-0.5">
                        Editor estimate
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteStop(item.id)}
                      className="p-1.5 text-muted hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove activity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Group Notes */}
      {activeTab === "notes" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-navy">Shared Trip Notes & Wishlists</h3>
              <p className="text-xs text-muted">
                Collaborative notes, packing reminders, and culinary bucket lists visible to all trip members.
              </p>
            </div>

            <button
              onClick={() => setIsAddNoteOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Note</span>
            </button>
          </div>

          {/* Add Note Modal */}
          {isAddNoteOpen && (
            <div className="p-5 rounded-2xl bg-white border-2 border-navy shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-navy">Create Shared Note</h4>
                <button
                  onClick={() => setIsAddNoteOpen(false)}
                  className="text-xs text-muted hover:text-navy font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleAddNote} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Note Title (e.g. Packing Essentials or Sunset Spot Ideas)"
                  className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                />

                <textarea
                  rows={3}
                  required
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Type note details for your group..."
                  className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                />

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddNoteOpen(false)}
                    className="px-4 py-1.5 rounded-lg border border-line text-xs font-semibold text-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingNote}
                    className="px-5 py-1.5 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold"
                  >
                    {isSavingNote ? "Posting..." : "Post Note"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notes Grid */}
          {tripDetail.notes.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-line space-y-3">
              <FileText className="w-8 h-8 text-muted mx-auto" />
              <p className="font-semibold text-navy">No notes created yet</p>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Share packing tips, dining spots to try, or meeting points with your group.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tripDetail.notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-white rounded-xl border border-line p-5 space-y-2 shadow-2xs hover:border-navy/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-navy">{note.title}</h4>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-muted hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-muted leading-relaxed whitespace-pre-wrap">
                      {note.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-line text-[11px] text-muted flex items-center justify-between">
                    <span>By {note.author_email || "Member"}</span>
                    <span>
                      {new Date(note.created_at).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric"
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Interactive Voting Polls */}
      {activeTab === "polls" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-navy">Group Decision Polls</h3>
              <p className="text-xs text-muted">
                Vote on stays, activities, or boat types to reach fast group consensus.
              </p>
            </div>

            <button
              onClick={() => setIsAddPollOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Poll</span>
            </button>
          </div>

          {/* Add Poll Modal */}
          {isAddPollOpen && (
            <div className="p-5 rounded-2xl bg-white border-2 border-navy shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-navy">New Decision Poll</h4>
                <button
                  onClick={() => setIsAddPollOpen(false)}
                  className="text-xs text-muted hover:text-navy font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleCreatePoll} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newPollQuestion}
                  onChange={(e) => setNewPollQuestion(e.target.value)}
                  placeholder="Question (e.g. Which houseboat option fits our budget?)"
                  className="w-full px-3 py-2 rounded-lg border border-line text-xs font-medium"
                />

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-muted uppercase">Options (Min 2)</label>
                  {newPollOptions.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => {
                        const next = [...newPollOptions];
                        next[idx] = e.target.value;
                        setNewPollOptions(next);
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="w-full px-3 py-1.5 rounded-lg border border-line text-xs font-medium"
                    />
                  ))}
                  {newPollOptions.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setNewPollOptions([...newPollOptions, `Option ${newPollOptions.length + 1}`])}
                      className="text-xs text-navy font-semibold flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add another option</span>
                    </button>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddPollOpen(false)}
                    className="px-4 py-1.5 rounded-lg border border-line text-xs font-semibold text-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPoll}
                    className="px-5 py-1.5 rounded-lg bg-navy hover:bg-navy/90 text-white text-xs font-semibold"
                  >
                    {isSavingPoll ? "Creating..." : "Launch Poll"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Polls List */}
          {tripDetail.polls.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-line space-y-3">
              <Vote className="w-8 h-8 text-muted mx-auto" />
              <p className="font-semibold text-navy">No group polls yet</p>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Create a poll to decide between stays, departure timings, or experiences.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tripDetail.polls.map((poll) => {
                const totalVotes = poll.options.reduce((sum, o) => sum + (o.vote_count || 0), 0);
                return (
                  <div
                    key={poll.id}
                    className="bg-white rounded-xl border border-line p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            Active Poll
                          </span>
                          <span className="text-xs text-muted">{totalVotes} Total Votes</span>
                        </div>
                        <h4 className="text-base font-bold text-navy mt-1.5">{poll.question}</h4>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {poll.options.map((option) => {
                        const pct = totalVotes > 0 ? Math.round(((option.vote_count || 0) / totalVotes) * 100) : 0;
                        const isUserChoice = option.has_user_voted || poll.user_voted_option_id === option.id;

                        return (
                          <div
                            key={option.id}
                            className={`p-3 rounded-xl border transition-all ${
                              isUserChoice
                                ? "border-navy bg-ground shadow-2xs"
                                : "border-line bg-white hover:border-navy/40"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                              <span className="font-medium text-navy flex items-center gap-1.5">
                                {isUserChoice && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <span>{option.label}</span>
                              </span>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-bold text-navy">
                                  {option.vote_count} votes ({pct}%)
                                </span>
                                <button
                                  onClick={() => handleVote(poll.id, option.id)}
                                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                                    isUserChoice
                                      ? "bg-navy text-white"
                                      : "bg-white border border-line text-navy hover:bg-ground"
                                  }`}
                                >
                                  {isUserChoice ? "Voted" : "Vote"}
                                </button>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-ground h-2 rounded-full overflow-hidden border border-line">
                              <div
                                className="bg-navy h-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Shared INR Expense & Budget Summary */}
      {activeTab === "expenses" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-line p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-navy">Shared Group Expense Tracker</h3>
            <p className="text-xs text-muted leading-relaxed">
              Track planned versus committed expenses across road transfers, stays, and experiences. All prices are in Indian Rupees (INR).
            </p>

            {/* Zero card data compliance note per AGENTS.md §0b.6 */}
            <div className="p-3.5 rounded-xl bg-ground border border-line flex items-start gap-2.5 text-xs text-muted">
              <ShieldCheck className="w-4 h-4 text-navy shrink-0 mt-0.5" />
              <span>
                <strong>Zero Card Storage:</strong> LetGetGo never collects or stores credit cards, CVVs, or bank logins. Fixed-price verified transfers and stays are confirmed via WhatsApp/UPI or Razorpay Checkout overlay.
              </span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-line bg-ground space-y-1">
                <span className="text-xs text-muted font-medium">Target Budget</span>
                <div className="text-xl font-extrabold text-navy">
                  ₹{(trip.target_budget_inr || 45000).toLocaleString("en-IN")}
                </div>
                <span className="text-[10px] text-slate-800 font-semibold bg-white px-1.5 py-0.5 rounded border border-line inline-block">
                  Editor estimate
                </span>
              </div>

              <div className="p-4 rounded-xl border border-line bg-ground space-y-1">
                <span className="text-xs text-muted font-medium">Itinerary Estimated Total</span>
                <div className="text-xl font-extrabold text-navy">
                  ₹{tripDetail.total_estimated_inr.toLocaleString("en-IN")}
                </div>
                <span className="text-[10px] text-slate-800 font-semibold bg-white px-1.5 py-0.5 rounded border border-line inline-block">
                  Sample
                </span>
              </div>

              <div className="p-4 rounded-xl border border-line bg-ground space-y-1">
                <span className="text-xs text-muted font-medium">Per Traveler Est.</span>
                <div className="text-xl font-extrabold text-navy">
                  ₹{Math.round(tripDetail.total_estimated_inr / (trip.group_size || 4)).toLocaleString("en-IN")}
                </div>
                <span className="text-[10px] text-slate-800 font-semibold bg-white px-1.5 py-0.5 rounded border border-line inline-block">
                  Based on {trip.group_size || 4} travelers
                </span>
              </div>
            </div>
          </div>

          {/* Logged Shared Expenses Table */}
          <div className="bg-white rounded-2xl border border-line p-6 space-y-4 shadow-xs">
            <h4 className="font-bold text-sm text-navy">Logged Advance Bookings &amp; Expenses</h4>
            <div className="divide-y divide-line">
              {tripDetail.expenses.map((exp) => (
                <div key={exp.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-navy">{exp.description}</p>
                    <p className="text-muted text-[11px]">Paid by {exp.paid_by} &bull; {exp.expense_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-navy">₹{(exp.amount_paise / 100).toLocaleString("en-IN")}</p>
                    <span className="text-[10px] text-slate-800 font-semibold bg-ground px-1.5 py-0.2 rounded border border-line">
                      Sample
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Members & Permissions */}
      {activeTab === "members" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-line p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-navy">Trip Members &amp; Permissions</h3>
                <p className="text-xs text-muted">
                  Organizers manage days and bookings; editors can post notes and vote; viewers have read-only access.
                </p>
              </div>

              <button
                onClick={handleCopyInvite}
                className="px-3.5 py-1.5 rounded-full border border-line bg-white hover:bg-ground text-navy text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 text-navy" />
                <span>Share Invite Code</span>
              </button>
            </div>

            <div className="divide-y divide-line">
              {tripDetail.members.map((member) => (
                <div key={member.id} className="py-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center font-bold text-xs uppercase">
                      {(member.profile?.full_name || member.profile?.email || "M")[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-navy">
                        {member.profile?.full_name || member.profile?.email || "Group Traveler"}
                      </p>
                      <p className="text-[11px] text-muted">
                        Joined {new Date(member.joined_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      member.role === "owner"
                        ? "bg-navy text-white border-navy"
                        : member.role === "editor"
                        ? "bg-ground text-navy border-line"
                        : "bg-white text-muted border-line"
                    }`}
                  >
                    {member.role === "owner" ? "Trip Organizer (Owner)" : member.role === "editor" ? "Editor" : "Viewer"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating / Contextual Mobile WhatsApp Coordination Button */}
      <div className="fixed bottom-6 right-6 z-40 sm:hidden">
        <a
          href={`https://wa.me/919447000000?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-lg flex items-center gap-2 transition-all active:scale-95"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>Coordinate on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
