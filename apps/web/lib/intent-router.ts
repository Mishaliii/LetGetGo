export type IntentType =
  | "flight"
  | "hotel"
  | "transfer"
  | "group_trip"
  | "itinerary"
  | "package"
  | "destination"
  | "unknown";

export interface ExtractedFields {
  origin: string | null;
  destination: string | null;
  departure_date: string | null;
  return_date: string | null;
  people: number | null;
  budget: number | null;
  places: string[];
}

export interface IntentResponse {
  intent: IntentType;
  confidence: number;
  extracted_fields: ExtractedFields;
  suggested_pages: string[];
  target_url: string;
  reasoning?: string;
}

const KERALA_LOCATIONS: Record<string, string> = {
  cochin: "Kochi",
  kochi: "Kochi",
  cok: "Kochi",
  munnar: "Munnar",
  alleppey: "Alappuzha",
  alappuzha: "Alappuzha",
  wayanad: "Wayanad",
  thekkady: "Thekkady",
  kumarakom: "Kumarakom",
  kovalam: "Kovalam",
  varkala: "Varkala",
  thiruvananthapuram: "Thiruvananthapuram",
  trivandrum: "Thiruvananthapuram",
  trv: "Thiruvananthapuram",
  kozhikode: "Kozhikode",
  calicut: "Kozhikode",
  ccj: "Kozhikode",
  kannur: "Kannur",
  cnn: "Kannur",
  delhi: "Delhi",
  del: "Delhi",
  mumbai: "Mumbai",
  bom: "Mumbai",
  bangalore: "Bangalore",
  bengaluru: "Bangalore",
  blr: "Bangalore",
  chennai: "Chennai",
  maa: "Chennai",
  kerala: "Kerala"
};

function extractLocationsInOrder(queryLower: string): string[] {
  const matches: Array<{ pos: number; name: string }> = [];

  for (const [key, name] of Object.entries(KERALA_LOCATIONS)) {
    const regex = new RegExp(`\\b${key}\\b`, "g");
    let match: RegExpExecArray | null;
    while ((match = regex.exec(queryLower)) !== null) {
      matches.push({ pos: match.index, name });
    }
  }

  matches.sort((a, b) => a.pos - b.pos);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const m of matches) {
    if (!seen.has(m.name)) {
      seen.add(m.name);
      result.push(m.name);
    }
  }
  return result;
}

function extractPeople(queryLower: string): number | null {
  const match = queryLower.match(/(\d+)\s*(?:people|person|persons|passengers|friends|members|guests|adults|pax)/);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }

  const words: Record<string, number> = {
    one: 1, two: 2, three: 3, four: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10
  };
  for (const [word, num] of Object.entries(words)) {
    if (new RegExp(`\\b${word}\\s*(?:people|friends|members|guests|passengers|adults)\\b`).test(queryLower)) {
      return num;
    }
  }
  return null;
}

function extractDates(queryLower: string): { depDate: string | null; retDate: string | null } {
  const dateMatch = queryLower.match(/\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\b/);
  const depDate = dateMatch && dateMatch[1] ? dateMatch[1] : null;

  const isoDate = queryLower.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  return {
    depDate: isoDate && isoDate[1] ? isoDate[1] : depDate,
    retDate: null
  };
}

function extractBudget(queryLower: string): number | null {
  // Support "under 15000", "under 15k", "budget 20000", "below 15k", "within 25000", "₹15,000", "15000 inr", "15000 rs"
  const kMatch = queryLower.match(/(?:under|below|budget\s*(?:of)?|within|max(?:imum)?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMatch && kMatch[1]) {
    return Math.round(parseFloat(kMatch[1]) * 1000);
  }

  const match = queryLower.match(/(?:under|below|budget\s*(?:of)?|within|max(?:imum)?|₹|rs\.?|inr)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
  if (match && match[1]) {
    return parseFloat(match[1].replace(/,/g, ""));
  }

  const trailingCurrency = queryLower.match(/\b(\d+(?:,\d+)*)\s*(?:k\b|inr|rs\.?|rupees)/i);
  if (trailingCurrency && trailingCurrency[1]) {
    const val = parseFloat(trailingCurrency[1].replace(/,/g, ""));
    if (trailingCurrency[0].toLowerCase().includes("k")) {
      return Math.round(val * 1000);
    }
    return val;
  }

  return null;
}

/**
 * Fast, deterministic in-process intent router fallback.
 * Always available even if the Python AI service is unreachable or times out.
 */
export function classifyIntentLocally(query: string): IntentResponse {
  const q = query.trim().toLowerCase();
  const places = extractLocationsInOrder(q);
  const people = extractPeople(q);
  const { depDate, retDate } = extractDates(q);
  const budget = extractBudget(q);

  let origin: string | null = null;
  let destination: string | null = null;

  const fromTo = q.match(/from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+)/);
  const toFrom = q.match(/to\s+([a-zA-Z\s]+?)\s+from\s+([a-zA-Z\s]+)/);

  if (fromTo && fromTo[1] && fromTo[2]) {
    const fOrig = fromTo[1].trim();
    const fDest = fromTo[2].trim();
    for (const [key, name] of Object.entries(KERALA_LOCATIONS)) {
      if (new RegExp(`\\b${key}\\b`).test(fOrig) && !origin) origin = name;
      if (new RegExp(`\\b${key}\\b`).test(fDest) && !destination) destination = name;
    }
  } else if (toFrom && toFrom[1] && toFrom[2]) {
    const fDest = toFrom[1].trim();
    const fOrig = toFrom[2].trim();
    for (const [key, name] of Object.entries(KERALA_LOCATIONS)) {
      if (new RegExp(`\\b${key}\\b`).test(fDest) && !destination) destination = name;
      if (new RegExp(`\\b${key}\\b`).test(fOrig) && !origin) origin = name;
    }
  }

  if (!origin && !destination) {
    if (places.length >= 2) {
      origin = places[0] ?? null;
      destination = places[1] ?? null;
    } else if (places.length === 1) {
      destination = places[0] ?? null;
    }
  } else if (!destination && places.length > 0) {
    destination = places[places.length - 1] ?? null;
  }

  if (origin === "Kerala" && places.length > 1) {
    origin = places[1] ?? null;
  }

  const fields: ExtractedFields = {
    origin: origin ?? null,
    destination: destination ?? null,
    departure_date: depDate ?? null,
    return_date: retDate ?? null,
    people: people ?? null,
    budget: budget ?? null,
    places
  };

  // 1. Group Trip
  if (/\b(group trip|group tour|friends trip|friends|family trip|with friends|trip space|bachelor|bachelorette)\b/.test(q)) {
    const destSlug = destination && destination !== "Kerala" ? destination.toLowerCase() : (places[0]?.toLowerCase() || "kerala");
    let target = `/trips?destination=${destSlug}`;
    if (people) target += `&people=${people}`;
    return {
      intent: "group_trip",
      confidence: 0.92,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: target,
      reasoning: "Matched group trip keywords and collaboration markers."
    };
  }

  // 2. Transfer / Cab
  if (/\b(transfer|cab|taxi|driver|car|innova|sedan|pickup|drop|airport cab|road journey|ghat road|airport transfer)\b/.test(q)) {
    const destSlug = destination ? destination.toLowerCase() : "munnar";
    const origSlug = origin ? origin.toLowerCase() : "kochi";
    return {
      intent: "transfer",
      confidence: 0.95,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: `/transfers?origin=${origSlug}&destination=${destSlug}`,
      reasoning: "Matched ground transfer, taxi, or cab booking markers."
    };
  }

  // 3. Flight
  if (/\b(flight|fly|airline|plane|air ticket|flights|airport to airport|airfare)\b/.test(q)) {
    const origParam = origin || "DEL";
    const destParam = destination || "COK";
    let target = `/flights?origin=${origParam}&destination=${destParam}`;
    if (depDate) target += `&date=${encodeURIComponent(depDate)}`;
    if (people) target += `&passengers=${people}`;
    return {
      intent: "flight",
      confidence: 0.94,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: target,
      reasoning: "Matched airline or flight ticket keywords."
    };
  }

  // 4. Hotel / Stay
  if (/\b(hotel|stay|resort|homestay|room|rooms|accommodation|kettuvallam|houseboat stay|lodging)\b/.test(q)) {
    const destSlug = destination ? destination.toLowerCase() : "munnar";
    let target = `/stays?destination=${destSlug}`;
    if (depDate) target += `&checkin=${encodeURIComponent(depDate)}`;
    if (people) target += `&guests=${people}`;
    return {
      intent: "hotel",
      confidence: 0.93,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: target,
      reasoning: "Matched hotel, stay, homestay, or resort lodging markers."
    };
  }

  // 5. Itinerary
  if (
    /\b(\d+\s*day|itinerary|plan|route plan|schedule|day-wise|guide to visit|what to do|trip to|travel to)\b/.test(q) ||
    (budget !== null && destination !== null)
  ) {
    const destSlug = destination && destination !== "Kerala" ? destination.toLowerCase() : (places[0] && places[0] !== "Kerala" ? places[0].toLowerCase() : "kerala");
    let target = `/plan?destination=${destSlug}`;
    if (budget !== null) target += `&budget=${Math.round(budget)}`;
    if (depDate) target += `&start=${encodeURIComponent(depDate)}`;
    return {
      intent: "itinerary",
      confidence: 0.90,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: target,
      reasoning: "Matched day-wise itinerary planning or budget travel query."
    };
  }

  // 6. Package
  if (/\b(package|tour package|holiday package|honeymoon|all-inclusive|vacation package)\b/.test(q)) {
    const destSlug = destination && destination !== "Kerala" ? destination.toLowerCase() : (places[0] && places[0] !== "Kerala" ? places[0].toLowerCase() : "kerala");
    let target = `/packages?destination=${destSlug}`;
    if (budget) target += `&budget=${Math.round(budget)}`;
    return {
      intent: "package",
      confidence: 0.91,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: target,
      reasoning: "Matched curated tour or holiday package markers."
    };
  }

  // 7. Destination Exploration
  if (/\b(visit|see|sightseeing|explore|guide|attractions|places in|about|weather|best time)\b/.test(q) && places.length >= 1) {
    const targetPlace = destination || places[0];
    const destSlug = targetPlace ? targetPlace.toLowerCase() : "";
    return {
      intent: "destination",
      confidence: 0.88,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: destSlug && destSlug !== "kerala" ? `/destinations/${destSlug}` : "/destinations",
      reasoning: "Matched destination research or exploration intent."
    };
  }

  if (places.length === 1 && q.split(/\s+/).length <= 2) {
    const targetPlace = places[0];
    const destSlug = targetPlace ? targetPlace.toLowerCase() : "";
    return {
      intent: "destination",
      confidence: 0.85,
      extracted_fields: fields,
      suggested_pages: [],
      target_url: destSlug && destSlug !== "kerala" ? `/destinations/${destSlug}` : "/destinations",
      reasoning: "Query directly references a verified Kerala destination."
    };
  }

  // 8. Unknown / Low Confidence
  return {
    intent: "unknown",
    confidence: 0.35,
    extracted_fields: fields,
    suggested_pages: ["/transfers", "/flights", "/destinations", "/plan"],
    target_url: "/",
    reasoning: "Ambiguous or unrecognized intent. Presenting 2-3 page options."
  };
}
