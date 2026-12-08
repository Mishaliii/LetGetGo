export interface PlanPlaceInput {
  slug: string;
  name: string;
  type: "attraction" | "food" | "leisure" | "transit";
  cost: number;
  cost_label: "Sample" | "Included" | "Editor estimate";
  desc: string;
}

export interface PlanRequest {
  start_location?: string;
  destination?: string;
  multi_stop?: boolean;
  duration_days: number;
  group_type?: "Solo" | "Couple" | "Family" | "Friends";
  pace?: "Relaxed" | "Balanced" | "Active";
  interests?: string[];
  budget_inr?: number;
  destination_places_count?: number;
  destination_places?: PlanPlaceInput[];
}

export interface ItineraryActivity {
  time_slot: "Morning" | "Afternoon" | "Evening";
  title: string;
  description: string;
  destination_slug: string;
  destination_name: string;
  place_slug?: string;
  place_name?: string;
  activity_type: "attraction" | "food" | "leisure" | "transit";
  estimated_cost_inr: number;
  cost_label: "Sample" | "Included" | "Editor estimate";
}

export interface ItineraryTransfer {
  from_location: string;
  to_location: string;
  route_slug?: string;
  estimated_duration: string;
  vehicle_type: string;
  estimated_price_inr: number;
  price_label: "Sample";
}

export interface ItineraryStay {
  destination_slug: string;
  destination_name: string;
  area: string;
  stay_name: string;
  stay_type: string;
  price_per_night_inr: number;
  price_label: "Sample";
}

export interface ItineraryDay {
  day_number: int_or_number;
  title: string;
  destination_name: string;
  destination_slug: string;
  summary: string;
  morning: ItineraryActivity;
  afternoon: ItineraryActivity;
  evening: ItineraryActivity;
  transfer?: ItineraryTransfer;
  stay?: ItineraryStay;
  daily_budget_estimate_inr: number;
}

type int_or_number = number;

export interface PlanResponse {
  title: string;
  summary: string;
  duration_days: number;
  start_location: string;
  group_type: string;
  pace: string;
  interests: string[];
  total_estimated_budget_inr: number;
  budget_label: "Sample" | "Editor estimate";
  days: ItineraryDay[];
  sources_used: string[];
  ai_disclosure: string;
  generated_by: string;
  shortfall_note?: string;
  whatsapp_handoff?: boolean;
  available_place_count?: number;
}

export const MANDATORY_AI_DISCLOSURE =
  "AI-generated itinerary draft — verify opening hours and live availability before booking";

export const PILOT_DESTINATION_DATA: Record<
  string,
  {
    name: string;
    slug: string;
    places: {
      slug: string;
      name: string;
      type: "attraction" | "food" | "leisure" | "transit";
      cost: number;
      cost_label: "Sample" | "Included" | "Editor estimate";
      desc: string;
    }[];
    stay: {
      name: string;
      area: string;
      type: string;
      price: number;
    };
  }
> = {
  kochi: {
    name: "Kochi & Fort Kochi",
    slug: "kochi",
    places: [
      {
        slug: "chinese-fishing-nets",
        name: "Chinese Fishing Nets & Promenade",
        type: "attraction",
        cost: 0,
        cost_label: "Included",
        desc: "Cantilevered 14th-century fishing installations lining Fort Kochi beach promenade."
      },
      {
        slug: "mattancherry-palace",
        name: "Mattancherry Palace (Dutch Palace)",
        type: "attraction",
        cost: 50,
        cost_label: "Sample",
        desc: "Centuries-old palace featuring traditional Kerala murals depicting Hindu epics."
      },
      {
        slug: "fort-kochi-heritage-walk",
        name: "Princess Street & Heritage Quarters",
        type: "leisure",
        cost: 0,
        cost_label: "Included",
        desc: "Stroll colonial Portuguese, Dutch, and British architectural heritage pathways."
      }
    ],
    stay: {
      name: "Sample Heritage Colonial Bungalow",
      area: "Fort Kochi",
      type: "Heritage Villa",
      price: 4800
    }
  },
  munnar: {
    name: "Munnar",
    slug: "munnar",
    places: [
      {
        slug: "eravikulam-national-park",
        name: "Eravikulam National Park (Rajamala)",
        type: "attraction",
        cost: 200,
        cost_label: "Sample",
        desc: "High altitude shola-grassland sanctuary protecting endangered Nilgiri Tahr."
      },
      {
        slug: "mattupetty-dam-lake",
        name: "Mattupetty Dam & Lake",
        type: "attraction",
        cost: 150,
        cost_label: "Sample",
        desc: "Scenic gravity storage reservoir surrounded by misty tea gardens and hills."
      },
      {
        slug: "kdhp-tea-museum",
        name: "KDHP Tea Museum & Factory Tour",
        type: "attraction",
        cost: 125,
        cost_label: "Sample",
        desc: "Century-old tea processing machinery demonstration and tea tasting session."
      }
    ],
    stay: {
      name: "Sample Tea Estate Planter Cottage",
      area: "Old Munnar",
      type: "Resort",
      price: 5500
    }
  },
  alappuzha: {
    name: "Alappuzha",
    slug: "alappuzha",
    places: [
      {
        slug: "kuttanad-backwater-cruise",
        name: "Kuttanad Canals Day Cruise",
        type: "leisure",
        cost: 1200,
        cost_label: "Sample",
        desc: "Tranquil electric canoe cruise through below-sea-level paddy fields and backwaters."
      },
      {
        slug: "alappuzha-beach-pier",
        name: "Alappuzha Beach & Historic Pier",
        type: "attraction",
        cost: 0,
        cost_label: "Included",
        desc: "150-year-old historic marine sea pier and sunset coastline sands."
      },
      {
        slug: "punnamada-lake-promenade",
        name: "Punnamada Lake Promenade",
        type: "leisure",
        cost: 0,
        cost_label: "Included",
        desc: "Home of the prestigious Nehru Trophy Snake Boat Race venue."
      }
    ],
    stay: {
      name: "Sample Vembanad Waterside Homestay",
      area: "Punnamada",
      type: "Houseboat / Homestay",
      price: 6200
    }
  },
  wayanad: {
    name: "Wayanad",
    slug: "wayanad",
    places: [
      {
        slug: "edakkal-caves",
        name: "Edakkal Caves & Petroglyphs",
        type: "attraction",
        cost: 100,
        cost_label: "Sample",
        desc: "Prehistoric rock cleft engravings and steep hill climb with cloud views."
      },
      {
        slug: "banasura-sagar-dam",
        name: "Banasura Sagar Earthen Dam",
        type: "attraction",
        cost: 80,
        cost_label: "Sample",
        desc: "Largest earthen dam in India with scenic island clusters in the reservoir."
      },
      {
        slug: "pookode-freshwater-lake",
        name: "Pookode Natural Freshwater Lake",
        type: "leisure",
        cost: 50,
        cost_label: "Sample",
        desc: "Idyllic forested lake surrounded by Western Ghats evergreen canopies."
      }
    ],
    stay: {
      name: "Sample Rainforest Eco Lodge",
      area: "Vythiri",
      type: "Resort",
      price: 5200
    }
  },
  varkala: {
    name: "Varkala",
    slug: "varkala",
    places: [
      {
        slug: "varkala-cliff-beach",
        name: "Papanasam Beach & North Cliff",
        type: "attraction",
        cost: 0,
        cost_label: "Included",
        desc: "Unique tertiary sedimentary red laterite cliffs towering over Arabian Sea beaches."
      },
      {
        slug: "janardhana-swamy-temple",
        name: "Janardhana Swamy Historic Temple",
        type: "attraction",
        cost: 0,
        cost_label: "Included",
        desc: "Ancient coastal temple dating back over two millennia overlooking natural springs."
      },
      {
        slug: "varkala-cliff-sunset",
        name: "North Cliff Coastal Promenade",
        type: "leisure",
        cost: 0,
        cost_label: "Included",
        desc: "Cliff-edge pathways lined with artisan cafes and panoramic Arabian sea vistas."
      }
    ],
    stay: {
      name: "Sample Cliffside Seaside Sanctuary",
      area: "North Cliff",
      type: "Resort",
      price: 4200
    }
  },
  kumarakom: {
    name: "Kumarakom",
    slug: "kumarakom",
    places: [
      {
        slug: "kumarakom-bird-sanctuary",
        name: "Kumarakom Bird Sanctuary",
        type: "attraction",
        cost: 100,
        cost_label: "Sample",
        desc: "Vembanad lakeside sanctuary visited by migratory Siberian storks and native herons."
      },
      {
        slug: "vembanad-sunset-drift",
        name: "Vembanad Lake Sunset Cruise",
        type: "leisure",
        cost: 900,
        cost_label: "Sample",
        desc: "Evening boat drift through Kerala's largest freshwater lake."
      },
      {
        slug: "ayurveda-wellness-session",
        name: "Traditional Kerala Herbal Wellness Demo",
        type: "leisure",
        cost: 800,
        cost_label: "Sample",
        desc: "Introduction to regional Ayurvedic botanical gardens and therapeutic traditions."
      }
    ],
    stay: {
      name: "Sample Backwater Lagoon Retreat",
      area: "Vembanad Shoreline",
      type: "Resort",
      price: 6800
    }
  },
  kovalam: {
    name: "Kovalam",
    slug: "kovalam",
    places: [
      {
        slug: "lighthouse-beach",
        name: "Kovalam Lighthouse Beach",
        type: "attraction",
        cost: 30,
        cost_label: "Sample",
        desc: "Curved crescent bay with landmark 30-metre striped marine lighthouse."
      },
      {
        slug: "hawah-beach",
        name: "Hawah Beach & Sunset Point",
        type: "leisure",
        cost: 0,
        cost_label: "Included",
        desc: "Rocky headlands and vibrant evening catamaran shores."
      },
      {
        slug: "samudra-beach-walk",
        name: "Samudra Beach Fishing Village Walk",
        type: "leisure",
        cost: 0,
        cost_label: "Included",
        desc: "Quiet northern beach haven observing active traditional artisanal fisherfolk."
      }
    ],
    stay: {
      name: "Sample Palm Cove Beach Resort",
      area: "Lighthouse Beach Road",
      type: "Resort",
      price: 4900
    }
  }
};

const DESTINATION_ALIASES_PLAN: Record<string, string> = {
  kochi: "kochi",
  "fort kochi": "kochi",
  "fort-kochi": "kochi",
  cochin: "kochi",
  munnar: "munnar",
  alappuzha: "alappuzha",
  alleppey: "alappuzha",
  wayanad: "wayanad",
  varkala: "varkala",
  kumarakom: "kumarakom",
  kovalam: "kovalam"
};

export function resolvePlannerDestinationSlug(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;
  if (DESTINATION_ALIASES_PLAN[cleaned] && PILOT_DESTINATION_DATA[DESTINATION_ALIASES_PLAN[cleaned]]) {
    return DESTINATION_ALIASES_PLAN[cleaned];
  }
  for (const [alias, slug] of Object.entries(DESTINATION_ALIASES_PLAN)) {
    if (cleaned.includes(alias) && PILOT_DESTINATION_DATA[slug]) {
      return slug;
    }
  }
  return null;
}

const DESTINATION_DEFAULT_INTERESTS: Record<string, string[]> = {
  kovalam: ["Beaches"],
  munnar: ["Hills & Tea"],
  alappuzha: ["Backwaters"],
  kumarakom: ["Backwaters"],
  varkala: ["Beaches"],
  wayanad: ["Hills & Tea", "Wildlife"],
  kochi: ["Heritage & Food"]
};

export function defaultInterestsForDestination(raw?: string | null): string[] {
  const slug = resolvePlannerDestinationSlug(raw);
  if (slug && DESTINATION_DEFAULT_INTERESTS[slug]) {
    return [...DESTINATION_DEFAULT_INTERESTS[slug]];
  }
  return ["Backwaters", "Hills & Tea"];
}

export function generateLocalDeterministicItinerary(request: PlanRequest): PlanResponse {
  const startCode = (request.start_location || "COK").toUpperCase().trim();
  const daysCount = Math.max(1, Math.min(14, request.duration_days || 5));
  const groupType = request.group_type || "Couple";
  const pace = request.pace || "Balanced";
  const explicitMultiStop = Boolean(request.multi_stop);
  let requestedDestSlug = resolvePlannerDestinationSlug(request.destination);
  const interests =
    request.interests && request.interests.length > 0
      ? request.interests
      : defaultInterestsForDestination(requestedDestSlug || request.destination);
  if (!requestedDestSlug && !explicitMultiStop && interests.length > 0) {
    for (const item of interests) {
      const candidate = resolvePlannerDestinationSlug(item);
      if (candidate) {
        requestedDestSlug = candidate;
        break;
      }
    }
  }

  let vehicleType = "Sedan";
  let vehicleMult = 1.0;
  const gt = groupType.toLowerCase();
  if (gt.includes("friend") || gt.includes("group")) {
    vehicleType = "Tempo Traveller";
    vehicleMult = 1.8;
  } else if (gt.includes("family")) {
    vehicleType = "Premium Innova";
    vehicleMult = 1.35;
  }

  let sequence = ["kochi", "munnar", "alappuzha", "kumarakom", "varkala", "kovalam"];
  let originLabel = "Cochin International Airport (COK)";

  if (startCode.includes("TRV") || startCode.includes("TRIVANDRUM") || startCode.includes("THIRUVANANTHAPURAM")) {
    sequence = ["kovalam", "varkala", "alappuzha", "kumarakom", "kochi", "munnar"];
    originLabel = "Trivandrum International Airport (TRV)";
  } else if (startCode.includes("CCJ") || startCode.includes("CALICUT") || startCode.includes("CNN")) {
    sequence = ["wayanad", "kochi", "munnar", "alappuzha"];
    originLabel = "Calicut International Airport (CCJ)";
  }

  const destKeys: string[] = [];
  const hasExplicitDbPlaces =
    Boolean(requestedDestSlug && !explicitMultiStop) &&
    (typeof request.destination_places_count === "number" || Array.isArray(request.destination_places));

  const scopedDestInfo = requestedDestSlug ? PILOT_DESTINATION_DATA[requestedDestSlug] : null;
  const scopedPlaces: PlanPlaceInput[] =
    requestedDestSlug && Array.isArray(request.destination_places)
      ? request.destination_places
      : scopedDestInfo?.places || [];
  const scopedPlaceCount =
    typeof request.destination_places_count === "number"
      ? request.destination_places_count
      : scopedPlaces.length;
  const isSparseSingleDest = Boolean(requestedDestSlug && !explicitMultiStop && scopedPlaceCount < 3);

  if (requestedDestSlug && !explicitMultiStop) {
    const targetDayCount = isSparseSingleDest
      ? Math.min(daysCount, Math.ceil(scopedPlaceCount / 3))
      : daysCount;
    for (let i = 0; i < targetDayCount; i++) {
      destKeys.push(requestedDestSlug);
    }
  } else {
    for (let i = 0; i < daysCount; i++) {
      const k = sequence[i % sequence.length];
      if (k) destKeys.push(k);
    }
  }

  const days: ItineraryDay[] = [];
  let totalBudget = 0;
  const sourcesSet = new Set<string>();
  const usedPlacesByDest: Record<string, Set<string>> = {};

  for (let idx = 0; idx < destKeys.length; idx++) {
    const dayNum = idx + 1;
    const destKey = destKeys[idx] || "kochi";
    const destInfo = PILOT_DESTINATION_DATA[destKey] || PILOT_DESTINATION_DATA.kochi!;
    sourcesSet.add(`LetGetGo Verified Pilot Catalogue: ${destInfo.name}`);

    if (!usedPlacesByDest[destKey]) {
      usedPlacesByDest[destKey] = new Set<string>();
    }
    const usedSlugs = usedPlacesByDest[destKey]!;

    const candidatePlaces =
      hasExplicitDbPlaces && requestedDestSlug === destKey
        ? scopedPlaces
        : destInfo.places;

    const takeUnusedPlace = () => {
      const next = candidatePlaces.find((p) => !usedSlugs.has(p.slug));
      if (!next) return null;
      usedSlugs.add(next.slug);
      return next;
    };

    let transferObj: ItineraryTransfer | undefined = undefined;
    const prevKey = idx > 0 ? destKeys[idx - 1] : undefined;
    if (dayNum === 1) {
      const basePrice = destKey === "munnar" ? 3850 : 1450;
      transferObj = {
        from_location: originLabel,
        to_location: destInfo.name,
        route_slug: `transfer-day-${dayNum}`,
        estimated_duration: destKey === "munnar" ? "3 hrs 45 mins" : "1 hr 15 mins",
        vehicle_type: vehicleType,
        estimated_price_inr: Math.round(basePrice * vehicleMult),
        price_label: "Sample"
      };
    } else if (prevKey && destKey !== prevKey) {
      const prevDest = (prevKey && PILOT_DESTINATION_DATA[prevKey]?.name) || "Previous Destination";
      const basePrice = destKey === "munnar" || prevDest.includes("Munnar") ? 4200 : 2800;
      transferObj = {
        from_location: prevDest,
        to_location: destInfo.name,
        route_slug: `transfer-day-${dayNum}`,
        estimated_duration: prevDest.includes("Munnar") ? "4 hrs 15 mins" : "2 hrs 30 mins",
        vehicle_type: vehicleType,
        estimated_price_inr: Math.round(basePrice * vehicleMult),
        price_label: "Sample"
      };
    }

    const mPlace = takeUnusedPlace();
    const aPlace = takeUnusedPlace();
    const ePlace = takeUnusedPlace();

    const morning: ItineraryActivity = mPlace
      ? {
          time_slot: "Morning",
          title: `Explore ${mPlace.name}`,
          description: mPlace.desc,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          place_slug: mPlace.slug,
          place_name: mPlace.name,
          activity_type: mPlace.type,
          estimated_cost_inr: mPlace.cost,
          cost_label: mPlace.cost_label
        }
      : {
          time_slot: "Morning",
          title: "Free day",
          description: `Unscheduled morning to rest or wander around ${destInfo.name} at your own pace.`,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          activity_type: "leisure",
          estimated_cost_inr: 0,
          cost_label: "Included"
        };

    const afternoon: ItineraryActivity = aPlace
      ? {
          time_slot: "Afternoon",
          title: `Visit ${aPlace.name}`,
          description: aPlace.desc,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          place_slug: aPlace.slug,
          place_name: aPlace.name,
          activity_type: aPlace.type,
          estimated_cost_inr: aPlace.cost,
          cost_label: aPlace.cost_label
        }
      : {
          time_slot: "Afternoon",
          title: "Free day",
          description: `Open afternoon in ${destInfo.name} with zero fixed stops—ideal for rest or café breaks.`,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          activity_type: "leisure",
          estimated_cost_inr: 0,
          cost_label: "Included"
        };

    const evening: ItineraryActivity = ePlace
      ? {
          time_slot: "Evening",
          title: `Sunset at ${ePlace.name}`,
          description: ePlace.desc,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          place_slug: ePlace.slug,
          place_name: ePlace.name,
          activity_type: ePlace.type,
          estimated_cost_inr: ePlace.cost,
          cost_label: ePlace.cost_label
        }
      : {
          time_slot: "Evening",
          title: "Rest and local food",
          description: `Relaxed evening for rest and local food around ${destInfo.name}.`,
          destination_slug: destInfo.slug,
          destination_name: destInfo.name,
          activity_type: "food",
          estimated_cost_inr: 0,
          cost_label: "Included"
        };

    const stayObj: ItineraryStay = {
      destination_slug: destInfo.slug,
      destination_name: destInfo.name,
      area: destInfo.stay.area,
      stay_name: destInfo.stay.name,
      stay_type: destInfo.stay.type,
      price_per_night_inr: destInfo.stay.price,
      price_label: "Sample"
    };

    let dailyEst = morning.estimated_cost_inr + afternoon.estimated_cost_inr + evening.estimated_cost_inr;
    dailyEst += stayObj.price_per_night_inr;
    if (transferObj) {
      dailyEst += transferObj.estimated_price_inr;
    }
    totalBudget += dailyEst;

    days.push({
      day_number: dayNum,
      title: `Day ${dayNum}: Discover ${destInfo.name}`,
      destination_name: destInfo.name,
      destination_slug: destInfo.slug,
      summary: `Immerse in ${destInfo.name}'s signature highlights with a ${pace.toLowerCase()} pace.`,
      morning,
      afternoon,
      evening,
      transfer: transferObj,
      stay: stayObj,
      daily_budget_estimate_inr: dailyEst
    });
  }

  const resolvedInterests =
    interests.length > 0
      ? interests
      : defaultInterestsForDestination(requestedDestSlug || undefined);
  const interestStr = resolvedInterests.join(", ");

  const shortfallNote =
    isSparseSingleDest && scopedDestInfo
      ? `We have only ${scopedPlaceCount} ${scopedPlaceCount === 1 ? "place" : "places"} for ${scopedDestInfo.name} so far. Ask our local desk on WhatsApp for more`
      : undefined;

  const title =
    requestedDestSlug && !explicitMultiStop && scopedDestInfo
      ? `${days.length > 0 ? `${days.length}-Day ` : ""}${scopedDestInfo.name} ${interestStr} Itinerary`
      : `${daysCount}-Day Kerala ${interestStr} Itinerary`;

  return {
    title,
    summary: `A personalized ${pace.toLowerCase()}-pace ${
      requestedDestSlug && !explicitMultiStop && scopedDestInfo
        ? scopedDestInfo.name
        : "Kerala"
    } journey curated for a ${groupType.toLowerCase()} starting from ${originLabel}. Features verified pilot stops, sample stays, and fixed transfers.`,
    duration_days: days.length > 0 ? days.length : daysCount,
    start_location: originLabel,
    group_type: groupType,
    pace,
    interests: resolvedInterests,
    total_estimated_budget_inr: totalBudget,
    budget_label: "Sample",
    days,
    sources_used: Array.from(sourcesSet).sort(),
    ai_disclosure: MANDATORY_AI_DISCLOSURE,
    generated_by: "deterministic-fallback",
    shortfall_note: shortfallNote,
    whatsapp_handoff: isSparseSingleDest,
    available_place_count: requestedDestSlug && !explicitMultiStop ? scopedPlaceCount : undefined
  };
}
