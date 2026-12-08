from enum import Enum
import re
from typing import List, Optional, Tuple
from pydantic import BaseModel, Field


class IntentType(str, Enum):
    FLIGHT = "flight"
    HOTEL = "hotel"
    TRANSFER = "transfer"
    GROUP_TRIP = "group_trip"
    ITINERARY = "itinerary"
    PACKAGE = "package"
    DESTINATION = "destination"
    UNKNOWN = "unknown"


class ExtractedFields(BaseModel):
    origin: Optional[str] = Field(default=None, description="Departure location or airport")
    destination: Optional[str] = Field(default=None, description="Arrival location, stay, or destination")
    departure_date: Optional[str] = Field(default=None, description="Date of departure/start")
    return_date: Optional[str] = Field(default=None, description="Return date")
    people: Optional[int] = Field(default=None, description="Number of travelers/passengers/guests")
    budget: Optional[float] = Field(default=None, description="Budget in INR")
    places: List[str] = Field(default_factory=list, description="Extracted Kerala or global places/stops")


class IntentRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Visitor's search prompt")
    user_locale: Optional[str] = Field(default="en", description="User locale")


class IntentResponse(BaseModel):
    intent: IntentType = Field(..., description="Classified visitor intent")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")
    extracted_fields: ExtractedFields = Field(default_factory=ExtractedFields)
    suggested_pages: List[str] = Field(default_factory=list, description="2-3 suggested fallback pages for low confidence or unknown")
    target_url: str = Field(..., description="Target redirect path with prefilled query parameters")
    reasoning: Optional[str] = Field(default=None, description="Explanation of classification")


KERALA_LOCATIONS = {
    "cochin": "Kochi",
    "kochi": "Kochi",
    "cok": "Kochi",
    "munnar": "Munnar",
    "alleppey": "Alappuzha",
    "alappuzha": "Alappuzha",
    "wayanad": "Wayanad",
    "thekkady": "Thekkady",
    "kumarakom": "Kumarakom",
    "kovalam": "Kovalam",
    "varkala": "Varkala",
    "thiruvananthapuram": "Thiruvananthapuram",
    "trivandrum": "Thiruvananthapuram",
    "trv": "Thiruvananthapuram",
    "kozhikode": "Kozhikode",
    "calicut": "Kozhikode",
    "ccj": "Kozhikode",
    "kannur": "Kannur",
    "cnn": "Kannur",
    "delhi": "Delhi",
    "del": "Delhi",
    "mumbai": "Mumbai",
    "bom": "Mumbai",
    "bangalore": "Bangalore",
    "bengaluru": "Bangalore",
    "blr": "Bangalore",
    "chennai": "Chennai",
    "maa": "Chennai",
    "kerala": "Kerala"
}


def extract_locations_in_order(query_lower: str) -> List[Tuple[int, str]]:
    """Finds all locations and returns them sorted by their first occurrence index."""
    matches = []
    for key, name in KERALA_LOCATIONS.items():
        for m in re.finditer(rf"\b{re.escape(key)}\b", query_lower):
            matches.append((m.start(), name))
    
    # Sort by character position in query
    matches.sort(key=lambda x: x[0])
    
    # Deduplicate preserving order
    ordered_unique = []
    seen = set()
    for _, name in matches:
        if name not in seen:
            seen.add(name)
            ordered_unique.append(name)
    return ordered_unique


def extract_people(query_lower: str) -> Optional[int]:
    match = re.search(r"(\d+)\s*(?:people|person|persons|passengers|friends|members|guests|adults|pax)", query_lower)
    if match:
        return int(match.group(1))
    
    words = {
        "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
        "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10
    }
    for word, num in words.items():
        if re.search(rf"\b{word}\s*(?:people|friends|members|guests|passengers|adults)\b", query_lower):
            return num
    return None


def extract_dates(query_lower: str) -> Tuple[Optional[str], Optional[str]]:
    date_match = re.search(r"\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\b", query_lower)
    dep_date = date_match.group(1) if date_match else None
    
    iso_date = re.search(r"\b(\d{4}-\d{2}-\d{2})\b", query_lower)
    if iso_date:
        dep_date = iso_date.group(1)
        
    return dep_date, None


def extract_budget(query_lower: str) -> Optional[float]:
    budget_match = re.search(r"(?:₹|rs\.?|inr|budget\s*of|under\s*₹?)\s*(\d+(?:,\d+)*(?:\.\d+)?)", query_lower)
    if budget_match:
        val_str = budget_match.group(1).replace(",", "")
        return float(val_str)
    return None


def classify_intent_rules(query: str) -> IntentResponse:
    q = query.strip().lower()
    places = extract_locations_in_order(q)
    people = extract_people(q)
    dep_date, ret_date = extract_dates(q)
    budget = extract_budget(q)
    
    origin = None
    destination = None

    # Check "from X to Y" or "to Y from X"
    from_to = re.search(r"from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+)", q)
    to_from = re.search(r"to\s+([a-zA-Z\s]+?)\s+from\s+([a-zA-Z\s]+)", q)

    if from_to:
        f_orig = from_to.group(1).strip()
        f_dest = from_to.group(2).strip()
        for key, name in KERALA_LOCATIONS.items():
            if re.search(rf"\b{re.escape(key)}\b", f_orig) and not origin:
                origin = name
            if re.search(rf"\b{re.escape(key)}\b", f_dest) and not destination:
                destination = name
    elif to_from:
        f_dest = to_from.group(1).strip()
        f_orig = to_from.group(2).strip()
        for key, name in KERALA_LOCATIONS.items():
            if re.search(rf"\b{re.escape(key)}\b", f_dest) and not destination:
                destination = name
            if re.search(rf"\b{re.escape(key)}\b", f_orig) and not origin:
                origin = name

    # Fallback to order of appearance
    if not origin and not destination:
        if len(places) >= 2:
            origin = places[0]
            destination = places[1]
        elif len(places) == 1:
            destination = places[0]
    elif not destination and len(places) > 0:
        destination = places[-1]

    # Don't make "Kerala" the specific origin if another exists
    if origin == "Kerala" and len(places) > 1:
        origin = places[1]

    fields = ExtractedFields(
        origin=origin,
        destination=destination,
        departure_date=dep_date,
        return_date=ret_date,
        people=people,
        budget=budget,
        places=places
    )

    # 1. Group Trip Intent
    if re.search(r"\b(group trip|group tour|friends trip|friends|family trip|with friends|trip space|bachelor|bachelorette)\b", q):
        dest_slug = destination.lower() if destination and destination != "Kerala" else (places[0].lower() if places else "kerala")
        target_url = f"/trips?destination={dest_slug}"
        if people:
            target_url += f"&people={people}"
        return IntentResponse(
            intent=IntentType.GROUP_TRIP,
            confidence=0.92,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched group trip keywords and collaboration markers."
        )

    # 2. Transfer / Cab / Road Journey Intent
    if re.search(r"\b(transfer|cab|taxi|driver|car|innova|sedan|pickup|drop|airport cab|road journey|ghat road|airport transfer)\b", q):
        dest_slug = destination.lower() if destination else "munnar"
        orig_slug = origin.lower() if origin else "kochi"
        target_url = f"/transfers?origin={orig_slug}&destination={dest_slug}"
        return IntentResponse(
            intent=IntentType.TRANSFER,
            confidence=0.95,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched ground transfer, taxi, or cab booking markers."
        )

    # 3. Flight Intent
    if re.search(r"\b(flight|fly|airline|plane|air ticket|flights|airport to airport|airfare)\b", q):
        orig_param = origin or "DEL"
        dest_param = destination or "COK"
        target_url = f"/flights?origin={orig_param}&destination={dest_param}"
        if dep_date:
            target_url += f"&date={dep_date}"
        if people:
            target_url += f"&passengers={people}"
        return IntentResponse(
            intent=IntentType.FLIGHT,
            confidence=0.94,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched airline or flight ticket keywords."
        )

    # 4. Hotel / Stay Intent
    if re.search(r"\b(hotel|stay|resort|homestay|room|rooms|accommodation|kettuvallam|houseboat stay|lodging)\b", q):
        dest_slug = destination.lower() if destination else "munnar"
        target_url = f"/stays?destination={dest_slug}"
        if dep_date:
            target_url += f"&checkin={dep_date}"
        if people:
            target_url += f"&guests={people}"
        return IntentResponse(
            intent=IntentType.HOTEL,
            confidence=0.93,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched hotel, stay, homestay, or resort lodging markers."
        )

    # 5. Itinerary Intent
    if re.search(r"\b(\d+\s*day|itinerary|plan|route plan|schedule|day-wise|guide to visit|what to do)\b", q):
        dest_slug = destination.lower() if destination and destination != "Kerala" else (places[0].lower() if places and places[0] != "Kerala" else "kerala")
        target_url = f"/plan?destination={dest_slug}"
        if dep_date:
            target_url += f"&start={dep_date}"
        return IntentResponse(
            intent=IntentType.ITINERARY,
            confidence=0.90,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched day-wise itinerary planning keywords."
        )

    # 6. Package Intent
    if re.search(r"\b(package|tour package|holiday package|honeymoon|all-inclusive|vacation package)\b", q):
        dest_slug = destination.lower() if destination and destination != "Kerala" else (places[0].lower() if places and places[0] != "Kerala" else "kerala")
        target_url = f"/packages?destination={dest_slug}"
        if budget:
            target_url += f"&budget={int(budget)}"
        return IntentResponse(
            intent=IntentType.PACKAGE,
            confidence=0.91,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched curated tour or holiday package markers."
        )

    # 7. Destination Exploration Intent
    if re.search(r"\b(visit|see|sightseeing|explore|guide|attractions|places in|about|weather|best time)\b", q) and len(places) >= 1:
        dest_slug = destination.lower() if destination else places[0].lower()
        target_url = f"/destinations/{dest_slug}" if dest_slug and dest_slug != "kerala" else "/destinations"
        return IntentResponse(
            intent=IntentType.DESTINATION,
            confidence=0.88,
            extracted_fields=fields,
            target_url=target_url,
            reasoning="Matched destination research or exploration intent."
        )

    if len(places) == 1 and len(q.split()) <= 2:
        dest_slug = places[0].lower()
        return IntentResponse(
            intent=IntentType.DESTINATION,
            confidence=0.85,
            extracted_fields=fields,
            target_url=f"/destinations/{dest_slug}" if dest_slug and dest_slug != "kerala" else "/destinations",
            reasoning="Query directly references a verified Kerala destination."
        )

    # 8. Low confidence or Unknown
    return IntentResponse(
        intent=IntentType.UNKNOWN,
        confidence=0.35,
        extracted_fields=fields,
        suggested_pages=["/transfers", "/flights", "/destinations", "/plan"],
        target_url="/",
        reasoning="Ambiguous or unrecognized intent. Presenting 2-3 page options."
    )
