"""
retriever.py - Database-grounded retrieval across LetGetGo's 5 core travel entities:
  1. destinations
  2. places (attractions & food spots)
  3. stays (real catalogue + labelled demo Sample stays)
  4. transfers (routes + fixed INR vehicle fares)
  5. packages (curated/demo Sample packages)

Enforces AGENTS.md §0c, §3b, & §7:
- Reads only public/curated catalogue rows (never user PII, bookings, or payments).
- Marks every demo/sample price explicitly with "Sample".
- Omits unverified opening hours, phone numbers, and unverified reviews/ratings.
- Returns empty matches for unsupported destinations (e.g. Goa, Paris, Dubai) so /chat
  never guesses or invents inventory.
"""

from __future__ import annotations

import re
import time
from typing import Any, Literal, Optional
import httpx
from pydantic import BaseModel, Field

from app.config import settings

EntityType = Literal["destination", "place", "stay", "transfer", "package"]


class SourceChip(BaseModel):
    id: str
    type: EntityType
    label: str
    href: str
    is_sample: bool = False


class CatalogueRecord(BaseModel):
    id: str
    type: EntityType
    title: str
    destination: str
    destination_slug: str
    area: Optional[str] = None
    place_type: Optional[str] = None
    summary: str
    price_text: Optional[str] = None
    is_sample: bool = False
    href: str
    meta: dict[str, Any] = Field(default_factory=dict)


class QueryIntent(BaseModel):
    dest_slug: Optional[str] = None
    dest_label: Optional[str] = None
    entity_types: set[EntityType] = Field(default_factory=set)
    place_subtypes: set[str] = Field(default_factory=set)
    is_dual_see_eat: bool = False
    implied_min: int = 1
    singular_label: str = "item"
    plural_label: str = "items"


class RetrievalOutcome(BaseModel):
    records: list[CatalogueRecord] = Field(default_factory=list)
    see_records: list[CatalogueRecord] = Field(default_factory=list)
    eat_records: list[CatalogueRecord] = Field(default_factory=list)
    intent: QueryIntent = Field(default_factory=QueryIntent)


class GroundingBundle(BaseModel):
    """Structured catalogue rows forwarded by apps/web or loaded from Supabase."""

    destinations: list[dict[str, Any]] = Field(default_factory=list)
    places: list[dict[str, Any]] = Field(default_factory=list)
    stays: list[dict[str, Any]] = Field(default_factory=list)
    transfers: list[dict[str, Any]] = Field(default_factory=list)
    packages: list[dict[str, Any]] = Field(default_factory=list)
    stays_is_demo: bool = True
    packages_is_demo: bool = True
    transfers_is_demo: bool = True


DESTINATION_ALIASES: dict[str, str] = {
    "munnar": "munnar",
    "kochi": "kochi",
    "fort kochi": "kochi",
    "fort-kochi": "kochi",
    "cochin": "kochi",
    "ernakulam": "kochi",
    "alappuzha": "alappuzha",
    "alleppey": "alappuzha",
    "kuttanad": "alappuzha",
    "wayanad": "wayanad",
    "kalpetta": "wayanad",
    "varkala": "varkala",
    "kumarakom": "kumarakom",
    "vembanad": "kumarakom",
    "kovalam": "kovalam",
    "thekkady": "thekkady",
}

OUT_OF_SCOPE_PLACES = {
    "paris",
    "london",
    "tokyo",
    "dubai",
    "bali",
    "singapore",
    "thailand",
    "maldives",
    "goa",
    "manali",
    "shimla",
    "jaipur",
    "udaipur",
    "ladakh",
    "kashmir",
    "ooty",
    "kodaikanal",
    "coorg",
    "new york",
    "rome",
    "switzerland",
}

DEFAULT_PILOT_BUNDLE = GroundingBundle(
    stays_is_demo=True,
    packages_is_demo=True,
    transfers_is_demo=True,
    destinations=[
        {
            "slug": "kochi",
            "name": "Kochi & Fort Kochi",
            "district": "Ernakulam",
            "tagline": "Historic harbour peninsula, spice quarters & Malabar coast culture",
            "best_time_to_visit": "October to March",
            "how_to_reach_air": "Cochin International Airport (COK), ~37 km from Fort Kochi",
            "how_to_reach_rail": "Ernakulam Junction (ERS) or Ernakulam Town (ERN)",
        },
        {
            "slug": "munnar",
            "name": "Munnar",
            "district": "Idukki",
            "tagline": "High-altitude tea estates, misty mountain ridges & Anamudi foothills",
            "best_time_to_visit": "September to March",
            "how_to_reach_road": "NH 85 from Kochi via Adimali (~130 km)",
            "how_to_reach_air": "Cochin International Airport (COK), ~110 km",
        },
        {
            "slug": "alappuzha",
            "name": "Alappuzha",
            "district": "Alappuzha",
            "tagline": "Emerald paddy fields, narrow backwater canals & lakeside village life",
            "best_time_to_visit": "November to February",
            "how_to_reach_rail": "Alappuzha Railway Station (ALLP)",
        },
        {
            "slug": "wayanad",
            "name": "Wayanad",
            "district": "Wayanad",
            "tagline": "Shaded spice plantations, cloud-topped Western Ghats & misty caves",
        },
        {
            "slug": "varkala",
            "name": "Varkala",
            "district": "Thiruvananthapuram",
            "tagline": "Red laterite coastal cliffs overlooking Arabian Sea swells",
        },
        {
            "slug": "kumarakom",
            "name": "Kumarakom",
            "district": "Kottayam",
            "tagline": "Mangrove bird sanctuaries & serene backwater lagoons on Vembanad",
        },
        {
            "slug": "kovalam",
            "name": "Kovalam",
            "district": "Thiruvananthapuram",
            "tagline": "Crescent rocky coves & striped maritime lighthouse cape",
        },
    ],
    places=[
        {
            "slug": "eravikulam-national-park",
            "destination_slug": "munnar",
            "destination": "Munnar",
            "name": "Eravikulam National Park (Rajamala)",
            "place_type": "attraction",
            "category": "Nature & Wildlife",
            "area": "Kannan Devan Hills",
            "description": "Rolling shola grassland sanctuary protecting endangered Nilgiri Tahr beneath Anamudi peak.",
            "opening_hours": None,
            "opening_hours_verified": False,
        },
        {
            "slug": "mattupetty-dam-lake",
            "destination_slug": "munnar",
            "destination": "Munnar",
            "name": "Mattupetty Dam & Lake",
            "place_type": "attraction",
            "category": "Nature & Lake",
            "area": "Mattupetty Road",
            "description": "Gravity reservoir flanked by misty tea estates and conifer slopes.",
            "opening_hours": None,
            "opening_hours_verified": False,
        },
        {
            "slug": "high-range-tea-kitchen",
            "destination_slug": "munnar",
            "destination": "Munnar",
            "name": "Saravana Tea & Cardamom Kitchen",
            "place_type": "food_spot",
            "category": "Local Food",
            "area": "Munnar Town",
            "cuisine": "Kerala & South Indian vegetarian",
            "signature_dishes": "Appam with vegetable stew, Puttu & Kadala, Cardamom tea",
            "price_band": "₹200 – ₹450 per person (Editor estimate)",
            "description": "Local hillside canteen serving morning appam and estate tea.",
        },
        {
            "slug": "chinese-fishing-nets",
            "destination_slug": "kochi",
            "destination": "Kochi & Fort Kochi",
            "name": "Chinese Fishing Nets & Fort Kochi Promenade",
            "place_type": "attraction",
            "category": "Heritage",
            "area": "Fort Kochi",
            "description": "Cantilevered shore-operated fishing nets along the Fort Kochi harbour channel.",
            "opening_hours": None,
            "opening_hours_verified": False,
        },
        {
            "slug": "fort-kochi-seafood-kitchen",
            "destination_slug": "kochi",
            "destination": "Kochi & Fort Kochi",
            "name": "Fort Kochi Harbour Bistro",
            "place_type": "food_spot",
            "category": "Coastal Dining",
            "area": "Princess Street, Fort Kochi",
            "cuisine": "Malabar & Syrian Christian seafood",
            "signature_dishes": "Karimeen Pollichathu, Kerala prawn curry, Kallappam",
            "price_band": "₹500 – ₹900 per person (Editor estimate)",
            "description": "Casual coastal spot known for banana-leaf wrapped pearl spot fish.",
        },
        {
            "slug": "kuttanad-canals",
            "destination_slug": "alappuzha",
            "destination": "Alappuzha",
            "name": "Kuttanad Backwater Canals",
            "place_type": "attraction",
            "category": "Backwaters",
            "area": "Kuttanad",
            "description": "Below-sea-level paddy dykes and coconut-lined village waterways.",
        },
        {
            "slug": "edakkal-caves",
            "destination_slug": "wayanad",
            "destination": "Wayanad",
            "name": "Edakkal Caves",
            "place_type": "attraction",
            "category": "Heritage & Trek",
            "area": "Ambukuthi Hills",
            "description": "Prehistoric petroglyphs inside natural rock cleft high on Ambukuthi Hill.",
        },
        {
            "slug": "varkala-cliff",
            "destination_slug": "varkala",
            "destination": "Varkala",
            "name": "Varkala North Cliff & Papanasam",
            "place_type": "attraction",
            "category": "Coast",
            "area": "North Cliff",
            "description": "Laterite sea-cliff promenade overlooking Papanasam beach.",
        },
        {
            "slug": "kumarakom-bird-sanctuary",
            "destination_slug": "kumarakom",
            "destination": "Kumarakom",
            "name": "Kumarakom Bird Sanctuary",
            "place_type": "attraction",
            "category": "Wildlife",
            "area": "Vembanad East Bank",
            "description": "Waterside wooded sanctuary along Vembanad Lake for migratory herons and teals.",
        },
        {
            "slug": "lighthouse-beach-kovalam",
            "destination_slug": "kovalam",
            "destination": "Kovalam",
            "name": "Vizhinjam Lighthouse & Cove",
            "place_type": "attraction",
            "category": "Coast",
            "area": "Lighthouse Beach",
            "description": "Curved rocky headland anchored by the red-and-white Vizhinjam Lighthouse.",
        },
    ],
    stays=[
        {
            "slug": "sample-tea-estate-planter-cottage",
            "name": "Sample Tea Estate Planter Cottage",
            "destination": "Munnar",
            "destination_slug": "munnar",
            "area": "Pallivasal",
            "property_type": "Cottage",
            "price_inr_per_night": 5500,
            "is_demo": True,
            "summary": "Hills & tea garden retreat with verified mountain views.",
        },
        {
            "slug": "sample-fort-kochi-heritage-bungalow",
            "name": "Sample Heritage Colonial Bungalow",
            "destination": "Kochi",
            "destination_slug": "kochi",
            "area": "Fort Kochi",
            "property_type": "Heritage Villa",
            "price_inr_per_night": 4800,
            "is_demo": True,
            "summary": "Courtyard colonial bungalow near Princess Street in Fort Kochi.",
        },
        {
            "slug": "sample-kuttanad-backwater-villa",
            "name": "Sample Backwater Canal Villa",
            "destination": "Alappuzha",
            "destination_slug": "alappuzha",
            "area": "Punnamada",
            "property_type": "Backwater Resort",
            "price_inr_per_night": 6200,
            "is_demo": True,
            "summary": "Waterside villa overlooking narrow coconut-lined Kuttanad canals.",
        },
        {
            "slug": "sample-wayanad-spice-ridge-lodge",
            "name": "Sample Spice Plantation Lodge",
            "destination": "Wayanad",
            "destination_slug": "wayanad",
            "area": "Vythiri",
            "property_type": "Eco Lodge",
            "price_inr_per_night": 5200,
            "is_demo": True,
            "summary": "Quiet cardamom & pepper estate lodge surrounded by mist.",
        },
        {
            "slug": "sample-varkala-cliff-retreat",
            "name": "Sample Cliffside Sea Cottage",
            "destination": "Varkala",
            "destination_slug": "varkala",
            "area": "North Cliff",
            "property_type": "Beach Cottage",
            "price_inr_per_night": 4100,
            "is_demo": True,
            "summary": "Walkable coastal cottages just off Varkala North Cliff path.",
        },
        {
            "slug": "sample-kumarakom-lagoon-house",
            "name": "Sample Vembanad Lagoon House",
            "destination": "Kumarakom",
            "destination_slug": "kumarakom",
            "area": "Vembanad Shore",
            "property_type": "Resort",
            "price_inr_per_night": 7400,
            "is_demo": True,
            "summary": "Lagoon-facing suites beside mangrove channels in Kumarakom.",
        },
        {
            "slug": "sample-kovalam-cove-stay",
            "name": "Sample Crescent Cove Stay",
            "destination": "Kovalam",
            "destination_slug": "kovalam",
            "area": "Lighthouse Beach",
            "property_type": "Beach Hotel",
            "price_inr_per_night": 4500,
            "is_demo": True,
            "summary": "Steps from the sandy cove below Vizhinjam Lighthouse.",
        },
    ],
    transfers=[
        {
            "slug": "cok-munnar",
            "origin": "Cochin International Airport (COK)",
            "destination": "Munnar",
            "destination_slug": "munnar",
            "distance_km": 110,
            "duration_minutes": 240,
            "highway": "NH 85 (Kochi-Dhanushkodi Rd)",
            "sedan_inr": 4200,
            "innova_inr": 5800,
            "tempo_inr": 9500,
            "is_demo": True,
        },
        {
            "slug": "cok-alappuzha",
            "origin": "Cochin International Airport (COK)",
            "destination": "Alappuzha",
            "destination_slug": "alappuzha",
            "distance_km": 85,
            "duration_minutes": 150,
            "highway": "NH 66",
            "sedan_inr": 3200,
            "innova_inr": 4500,
            "tempo_inr": 7600,
            "is_demo": True,
        },
        {
            "slug": "cok-kochi",
            "origin": "Cochin International Airport (COK)",
            "destination": "Kochi & Fort Kochi",
            "destination_slug": "kochi",
            "distance_km": 37,
            "duration_minutes": 75,
            "highway": "NH 66 / Container Road",
            "sedan_inr": 1800,
            "innova_inr": 2500,
            "tempo_inr": 4400,
            "is_demo": True,
        },
        {
            "slug": "trv-varkala",
            "origin": "Trivandrum Airport (TRV)",
            "destination": "Varkala",
            "destination_slug": "varkala",
            "distance_km": 42,
            "duration_minutes": 75,
            "highway": "NH 66",
            "sedan_inr": 1900,
            "innova_inr": 2600,
            "tempo_inr": 4600,
            "is_demo": True,
        },
        {
            "slug": "trv-kovalam",
            "origin": "Trivandrum Airport (TRV)",
            "destination": "Kovalam",
            "destination_slug": "kovalam",
            "distance_km": 16,
            "duration_minutes": 35,
            "highway": "Kovalam Bypass",
            "sedan_inr": 1100,
            "innova_inr": 1600,
            "tempo_inr": 2900,
            "is_demo": True,
        },
        {
            "slug": "cok-wayanad",
            "origin": "Calicut / Kochi Corridor",
            "destination": "Wayanad",
            "destination_slug": "wayanad",
            "distance_km": 95,
            "duration_minutes": 180,
            "highway": "NH 766 (Thamarassery Ghat)",
            "sedan_inr": 3800,
            "innova_inr": 5200,
            "tempo_inr": 8800,
            "is_demo": True,
        },
        {
            "slug": "cok-kumarakom",
            "origin": "Cochin International Airport (COK)",
            "destination": "Kumarakom",
            "destination_slug": "kumarakom",
            "distance_km": 78,
            "duration_minutes": 135,
            "highway": "NH 66 / Vaikom Rd",
            "sedan_inr": 3100,
            "innova_inr": 4300,
            "tempo_inr": 7200,
            "is_demo": True,
        },
    ],
    packages=[
        {
            "id": "pkg-munnar-1",
            "title": "Munnar Tea Gardens & Misty Valleys",
            "destination": "Munnar",
            "destination_slug": "munnar",
            "duration": "3 Days / 2 Nights",
            "price_text": "₹ 8,999 Sample",
            "description": "Tea plantation estate walks, Mattupetty vistas & Eravikulam trail.",
            "is_demo": True,
        },
        {
            "id": "pkg-alp-1",
            "title": "Vembanad Houseboat Voyage",
            "destination": "Alappuzha",
            "destination_slug": "alappuzha",
            "duration": "3 Days / 2 Nights",
            "price_text": "₹ 11,499 Sample",
            "description": "Private backwater cruise with traditional Kerala meals.",
            "is_demo": True,
        },
        {
            "id": "pkg-cok-1",
            "title": "Fort Kochi Heritage & Colonial Walk",
            "destination": "Kochi & Fort Kochi",
            "destination_slug": "kochi",
            "duration": "3 Days / 2 Nights",
            "price_text": "₹ 6,499 Sample",
            "description": "Heritage stay and guided walking tour along Fort Kochi harbour.",
            "is_demo": True,
        },
        {
            "id": "pkg-wyd-1",
            "title": "Wayanad Mist & Spice Trail",
            "destination": "Wayanad",
            "destination_slug": "wayanad",
            "duration": "3 Days / 2 Nights",
            "price_text": "₹ 9,800 Sample",
            "description": "Spice estate lodging, Edakkal hills, and forest viewpoints.",
            "is_demo": True,
        },
        {
            "id": "pkg-vrk-1",
            "title": "Varkala Cliff & Coastal Pause",
            "destination": "Varkala",
            "destination_slug": "varkala",
            "duration": "3 Days / 2 Nights",
            "price_text": "₹ 7,400 Sample",
            "description": "Sea-facing cliffside cottages above Papanasam Beach.",
            "is_demo": True,
        },
        {
            "id": "pkg-kum-1",
            "title": "Kumarakom Lagoon & Mangrove Retreat",
            "destination": "Kumarakom",
            "destination_slug": "kumarakom",
            "duration": "2 Days / 1 Night",
            "price_text": "₹ 8,200 Sample",
            "description": "Lakeside resort stay with morning Kumarakom Bird Sanctuary visit.",
            "is_demo": True,
        },
    ],
)

_CACHE: dict[str, Any] = {"ts": 0.0, "bundle": None}


DESTINATION_LABELS: dict[str, str] = {
    "kochi": "Kochi & Fort Kochi",
    "munnar": "Munnar",
    "alappuzha": "Alappuzha",
    "wayanad": "Wayanad",
    "varkala": "Varkala",
    "kumarakom": "Kumarakom",
    "kovalam": "Kovalam",
    "thekkady": "Thekkady",
}


def normalize_list_spacing(text: str) -> str:
    """Joins comma-separated lists with ', ' while preserving numeric thousands (e.g. 5,500)."""
    if not text:
        return ""
    spaced = re.sub(r",(?!\s|\d)", ", ", text)
    return re.sub(r"\s{2,}", " ", spaced).strip()


def clean_catalogue_text(text: str) -> str:
    """Removes internal TODO tags, stray leading dots on lines, and repeated punctuation."""
    if not text:
        return ""
    cleaned = re.sub(r"TODO\([^)]*\):?\s*[^.]*\.?", "", text, flags=re.IGNORECASE)
    cleaned = re.sub(r"(?m)^\s*[.;:,]+\s*", "", cleaned)
    cleaned = re.sub(r"\.\s*\.+", ".", cleaned)
    cleaned = re.sub(r"\s+([.,;:])", r"\1", cleaned)
    cleaned = normalize_list_spacing(cleaned)
    return re.sub(r"\s{2,}", " ", cleaned).strip()


def first_clean_sentence(text: str, max_len: int = 180) -> str:
    cleaned = clean_catalogue_text(text)
    if not cleaned:
        return ""
    m = re.match(r"^(.+?[.!?])(?:\s+|$)", cleaned)
    sentence = m.group(1).strip() if m else cleaned
    if len(sentence) > max_len:
        sentence = sentence[: max_len - 1].rstrip(" ,;:") + "…"
    return sentence


def _extract_destination_slug(query_lower: str) -> Optional[str]:
    for alias, slug in DESTINATION_ALIASES.items():
        if re.search(rf"\b{re.escape(alias)}\b", query_lower):
            return slug
    return None


def _mentions_out_of_scope_place(query_lower: str) -> Optional[str]:
    for outside in OUT_OF_SCOPE_PLACES:
        if re.search(rf"\b{re.escape(outside)}\b", query_lower):
            return outside.title()
    return None


def _detect_requested_types(query_lower: str) -> set[EntityType]:
    return detect_query_intent(query_lower).entity_types


def detect_query_intent(query_lower: str) -> QueryIntent:
    """Strict intent detector scoping chat retrieval to the exact asked entity type(s)."""
    q = (query_lower or "").strip().lower()
    dest_slug = _extract_destination_slug(q)
    dest_label = DESTINATION_LABELS.get(dest_slug) if dest_slug else None

    entity_types: set[EntityType] = set()
    place_subtypes: set[str] = set()

    wants_stay = bool(
        re.search(r"\b(?:stays?|hotels?|resorts?|villas?|cottages?|rooms?|lodges?|accommodation)\b", q)
    )
    wants_transfer = bool(
        re.search(r"\b(?:transfers?|cabs?|taxis?|cars?|airport|pickup|drop|cok|trv|driver)\b", q)
    )
    wants_package = bool(
        re.search(r"\b(?:packages?|itinerar(?:y|ies)|tours?|trip\s*plan|holidays?)\b", q)
    )
    wants_food = bool(
        re.search(r"\b(?:eat|food(?:\s+spots?)?|restaurants?|eater(?:y|ies)|cafes?|dining|dishes?|seafood|canteen|where to eat)\b", q)
    )
    wants_see = bool(
        re.search(r"\b(?:see|attractions?|sightseeing|things to do|places to see|landmarks?|beaches?|sanctuar(?:y|ies)|caves?|parks?|museum|waterfalls?|viewpoints?|lakes?)\b", q)
        or (re.search(r"\bvisit\b", q) and not re.search(r"\b(?:best\s+)?time\s+to\s+visit\b", q))
    )
    wants_overview = bool(
        re.search(r"\b(?:overview|best time|season|how to reach|known for|tell me about|about)\b", q)
    )

    if wants_stay:
        entity_types.add("stay")
    if wants_transfer:
        entity_types.add("transfer")
    if wants_package:
        entity_types.add("package")
    if wants_food:
        entity_types.add("place")
        place_subtypes.add("food_spot")
    if wants_see:
        entity_types.add("place")
        place_subtypes.add("attraction")

    # Overview only applies when the visitor didn't explicitly narrow to food/see/stay/transfer/package
    if wants_overview and not entity_types:
        entity_types.add("destination")
    elif not entity_types and dest_slug:
        # Plain destination question e.g. "Munnar" or "Kochi & Fort Kochi?"
        entity_types.add("destination")

    is_dual_see_eat = "attraction" in place_subtypes and "food_spot" in place_subtypes

    # Detect implied quantity (explicit count or plural noun)
    num_match = re.search(
        r"\b(\d+)\s+(?:food\s+spots?|restaurants?|attractions?|places|stays?|hotels?|transfers?|packages?)\b",
        q,
    )
    implied_min = 1
    if num_match:
        implied_min = max(2, int(num_match.group(1)))
    elif re.search(
        r"\b(?:food\s+spots|restaurants|eateries|cafes|attractions|places to see|stays|hotels|resorts|transfers|packages)\b",
        q,
    ):
        implied_min = 2

    singular_label = "item"
    plural_label = "items"
    if entity_types == {"place"} and place_subtypes == {"food_spot"}:
        singular_label, plural_label = "food spot", "food spots"
    elif entity_types == {"place"} and place_subtypes == {"attraction"}:
        singular_label, plural_label = "attraction", "attractions"
    elif entity_types == {"stay"}:
        singular_label, plural_label = "stay", "stays"
    elif entity_types == {"transfer"}:
        singular_label, plural_label = "transfer", "transfers"
    elif entity_types == {"package"}:
        singular_label, plural_label = "package", "packages"
    elif entity_types == {"destination"}:
        singular_label, plural_label = "destination guide", "destination guides"

    return QueryIntent(
        dest_slug=dest_slug,
        dest_label=dest_label,
        entity_types=entity_types,
        place_subtypes=place_subtypes,
        is_dual_see_eat=is_dual_see_eat,
        implied_min=implied_min,
        singular_label=singular_label,
        plural_label=plural_label,
    )


def asks_unverified_attribute(query_lower: str) -> Optional[str]:
    """Detects requests for facts that must never be invented when missing in DB."""
    if re.search(r"\b(?:opening hours|timings|open at|close at|closing time|what time does)\b", query_lower):
        return "opening_hours"
    if re.search(r"\b(?:phone number|contact number|call them|mobile number|telephone)\b", query_lower):
        return "phone_number"
    if re.search(r"\b(?:star rating|review score|how many stars|tripadvisor rating|google rating|customer reviews)\b", query_lower):
        return "reviews"
    return None


async def fetch_supabase_bundle() -> Optional[GroundingBundle]:
    """Queries read-only published public catalogue tables via Supabase REST if configured."""
    url = (settings.next_public_supabase_url or "").strip().rstrip("/")
    key = settings.resolved_supabase_anon_key
    if not url or not key or "your-project.supabase.co" in url:
        return None

    now = time.monotonic()
    if _CACHE["bundle"] is not None and (now - _CACHE["ts"]) < 60.0:
        return _CACHE["bundle"]

    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Accept": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            dest_res, place_res, route_res = await (
                client.get(
                    f"{url}/rest/v1/destinations",
                    params={
                        "select": "id,slug,name,district,tagline,description,best_time_to_visit,how_to_reach_road,how_to_reach_rail,how_to_reach_air",
                        "status": "eq.published",
                    },
                    headers=headers,
                ),
                client.get(
                    f"{url}/rest/v1/places",
                    params={
                        "select": "id,destination_id,slug,name,area,category,place_type,description,cuisine,signature_dishes,price_band,opening_hours,opening_hours_verified,source_note",
                        "status": "eq.published",
                    },
                    headers=headers,
                ),
                client.get(
                    f"{url}/rest/v1/transfer_routes",
                    params={"select": "id,slug,origin_name,destination_name,distance_km,typical_duration_minutes"},
                    headers=headers,
                ),
            )
            dests = dest_res.json() if dest_res.status_code == 200 else []
            places = place_res.json() if place_res.status_code == 200 else []
            routes = route_res.json() if route_res.status_code == 200 else []

            if not isinstance(dests, list) or len(dests) == 0:
                return None

            dest_by_id = {d["id"]: d for d in dests if isinstance(d, dict) and d.get("id")}
            normalized_places: list[dict[str, Any]] = []
            for p in places if isinstance(places, list) else []:
                parent = dest_by_id.get(p.get("destination_id"))
                normalized_places.append(
                    {
                        **p,
                        "destination_slug": parent.get("slug", "") if parent else "",
                        "destination": parent.get("name", "Kerala") if parent else "Kerala",
                    }
                )

            merged = GroundingBundle(
                destinations=dests,
                places=normalized_places,
                stays=DEFAULT_PILOT_BUNDLE.stays,
                transfers=DEFAULT_PILOT_BUNDLE.transfers,
                packages=DEFAULT_PILOT_BUNDLE.packages,
                stays_is_demo=(settings.hotel_provider.lower() == "demo"),
                packages_is_demo=True,
                transfers_is_demo=(len(routes) == 0),
            )
            _CACHE["ts"] = now
            _CACHE["bundle"] = merged
            return merged
    except Exception:
        return None


def _format_record_from_bundle(bundle: GroundingBundle) -> list[CatalogueRecord]:
    records: list[CatalogueRecord] = []

    for d in bundle.destinations:
        slug = str(d.get("slug") or "")
        name = str(d.get("name") or slug)
        if not slug:
            continue
        extras = []
        if d.get("district"):
            extras.append(f"{d['district']} district")
        if d.get("best_time_to_visit"):
            extras.append(f"Best time: {d['best_time_to_visit']}")
        if d.get("how_to_reach_air"):
            extras.append(f"Air: {d['how_to_reach_air']}")
        if d.get("how_to_reach_rail"):
            extras.append(f"Rail: {d['how_to_reach_rail']}")
        if d.get("how_to_reach_road"):
            extras.append(f"Road: {d['how_to_reach_road']}")
        sentence = first_clean_sentence(str(d.get("tagline") or d.get("description") or ""))
        extra_str = "; ".join(extras)
        combined = clean_catalogue_text(f"{sentence} {extra_str}".strip())
        records.append(
            CatalogueRecord(
                id=f"dest:{slug}",
                type="destination",
                title=name,
                destination=name,
                destination_slug=slug,
                area=f"{d['district']} District" if d.get("district") else name,
                summary=combined or f"Kerala destination guide for {name}.",
                is_sample=False,
                href=f"/destinations/{slug}",
                meta=d,
            )
        )

    for p in bundle.places:
        slug = str(p.get("slug") or "")
        dslug = str(p.get("destination_slug") or "")
        if not slug or not dslug:
            continue
        ptype = str(p.get("place_type") or "attraction")
        dest_name = str(p.get("destination") or DESTINATION_LABELS.get(dslug) or dslug.title())
        raw_area = str(p.get("area") or "").strip()
        area_label = (
            f"{raw_area}, {dest_name}"
            if raw_area and raw_area.lower() != dest_name.lower()
            else dest_name
        )
        one_sent = first_clean_sentence(str(p.get("description") or ""))
        details: list[str] = [one_sent] if one_sent else []
        if ptype == "food_spot":
            food_bits: list[str] = []
            if p.get("cuisine"):
                food_bits.append(f"Cuisine: {normalize_list_spacing(str(p['cuisine']))}")
            if p.get("signature_dishes"):
                food_bits.append(f"Dishes: {normalize_list_spacing(str(p['signature_dishes']))}")
            if food_bits:
                details.append(" | ".join(food_bits))
        if p.get("opening_hours_verified") and p.get("opening_hours"):
            details.append(f"Verified hours: {clean_catalogue_text(str(p['opening_hours']))}")

        price_val: Optional[str] = None
        if p.get("price_band"):
            pb = clean_catalogue_text(str(p["price_band"]))
            price_val = pb if "Editor estimate" in pb else f"{pb} (Editor estimate)"

        records.append(
            CatalogueRecord(
                id=f"place:{dslug}:{slug}",
                type="place",
                title=str(p.get("name") or slug),
                destination=dest_name,
                destination_slug=dslug,
                area=area_label,
                place_type=ptype,
                summary="\n".join(x for x in details if x) or str(p.get("name") or slug),
                price_text=price_val,
                is_sample=False,
                href=f"/destinations/{dslug}/places/{slug}",
                meta=p,
            )
        )

    for s in bundle.stays:
        slug = str(s.get("slug") or "")
        if not slug:
            continue
        is_demo = bool(s.get("is_demo", bundle.stays_is_demo))
        inr = s.get("price_inr_per_night")
        price_str = None
        if isinstance(inr, (int, float)) and inr > 0:
            price_str = f"₹{int(inr):,}/night ({'Sample' if is_demo else 'Catalogue'})"
        elif s.get("price_text"):
            pt = clean_catalogue_text(str(s["price_text"]))
            price_str = pt if (not is_demo or "Sample" in pt) else f"{pt} Sample"

        dest = str(s.get("destination") or "Kerala")
        dslug = str(s.get("destination_slug") or _extract_destination_slug(dest.lower()) or "munnar")
        area_name = str(s.get("area") or "").strip()
        area_label = f"{area_name}, {dest}" if area_name and area_name.lower() != dest.lower() else dest
        one_sent = first_clean_sentence(str(s.get("summary") or f"{s.get('property_type', 'Stay')} in {area_label}."))
        records.append(
            CatalogueRecord(
                id=f"stay:{slug}",
                type="stay",
                title=str(s.get("name") or slug),
                destination=dest,
                destination_slug=dslug,
                area=area_label,
                summary=one_sent,
                price_text=price_str,
                is_sample=is_demo,
                href=f"/stays/{slug}",
                meta=s,
            )
        )

    for t in bundle.transfers:
        slug = str(t.get("slug") or "")
        if not slug:
            continue
        is_demo = bool(t.get("is_demo", bundle.transfers_is_demo))
        dest = str(t.get("destination") or "Kerala")
        dslug = str(t.get("destination_slug") or _extract_destination_slug(dest.lower()) or "munnar")
        sedan = t.get("sedan_inr")
        innova = t.get("innova_inr")
        suffix = " (Sample)" if is_demo else ""
        fares = []
        if sedan:
            fares.append(f"Sedan ₹{int(sedan):,}{suffix}")
        if innova:
            fares.append(f"Innova ₹{int(innova):,}{suffix}")
        price_str = ", ".join(fares) if fares else None
        dist = t.get("distance_km")
        dur = t.get("duration_minutes")
        summary = f"Fixed-price road transfer from {t.get('origin', 'Airport')} to {dest}"
        if dist and dur:
            summary += f" (~{dist} km, ~{dur} mins)"
        summary += "."
        records.append(
            CatalogueRecord(
                id=f"transfer:{slug}",
                type="transfer",
                title=f"{t.get('origin', 'Airport')} → {dest}",
                destination=dest,
                destination_slug=dslug,
                area=f"{t.get('origin', 'Airport')} to {dest}",
                summary=summary,
                price_text=price_str,
                is_sample=is_demo,
                href=f"/transfers?route={slug}",
                meta=t,
            )
        )

    for pkg in bundle.packages:
        pid = str(pkg.get("id") or pkg.get("title") or "")
        if not pid:
            continue
        is_demo = bool(pkg.get("is_demo", pkg.get("isDemo", bundle.packages_is_demo)))
        dest = str(pkg.get("destination") or pkg.get("category") or "Kerala")
        dslug = str(pkg.get("destination_slug") or _extract_destination_slug(dest.lower()) or "munnar")
        raw_price = pkg.get("price_text") or pkg.get("priceText")
        price_str = None
        if raw_price:
            pt = clean_catalogue_text(str(raw_price))
            price_str = pt if (not is_demo or "Sample" in pt) else f"{pt} Sample"
        dur_str = str(pkg.get("duration") or "").strip()
        desc_str = first_clean_sentence(str(pkg.get("description") or ""))
        summary = clean_catalogue_text(f"{dur_str} package. {desc_str}" if dur_str else desc_str)
        records.append(
            CatalogueRecord(
                id=f"package:{pid}",
                type="package",
                title=str(pkg.get("title") or pid),
                destination=dest,
                destination_slug=dslug,
                area=dest,
                summary=summary,
                price_text=price_str,
                is_sample=is_demo,
                href=str(pkg.get("targetUrl") or f"/packages?loc={dslug}"),
                meta=pkg,
            )
        )

    return records


class CatalogueRetriever:
    """Scores and selects grounded catalogue rows strictly matching user intent."""

    async def retrieve_with_intent(
        self,
        query: str,
        *,
        external_bundle: GroundingBundle | None = None,
        limit: int = 4,
    ) -> RetrievalOutcome:
        q_lower = (query or "").strip().lower()
        intent = detect_query_intent(q_lower)
        if not q_lower:
            return RetrievalOutcome(intent=intent)

        # Out-of-scope destinations strictly return 0 rows (never guess Kerala fallback)
        if _mentions_out_of_scope_place(q_lower) and not intent.dest_slug:
            return RetrievalOutcome(intent=intent)

        bundle = external_bundle
        if bundle is None:
            bundle = await fetch_supabase_bundle()
        if bundle is None:
            bundle = DEFAULT_PILOT_BUNDLE

        all_records = _format_record_from_bundle(bundle)
        unverified_attr = asks_unverified_attribute(q_lower)

        tokens = [
            tok for tok in re.findall(r"[a-z0-9]{3,}", q_lower)
            if tok not in {"what", "where", "when", "which", "about", "tell", "show", "give", "much", "cost", "price", "from", "with", "near", "best", "good", "kerala", "have", "does", "there", "please", "need", "want"}
        ]

        def passes_unverified_filter(rec: CatalogueRecord) -> bool:
            if unverified_attr == "opening_hours":
                return bool(rec.meta.get("opening_hours_verified") and rec.meta.get("opening_hours"))
            if unverified_attr == "phone_number":
                return bool(rec.meta.get("phone_number"))
            if unverified_attr == "reviews":
                return (rec.meta.get("published_review_count") or 0) > 0
            return True

        scored: list[tuple[int, CatalogueRecord]] = []
        for rec in all_records:
            # Strict destination scope when user named a destination
            if intent.dest_slug:
                if rec.destination_slug != intent.dest_slug:
                    continue

            # Strict entity-type scope: NEVER pad with unrelated types when asked type is known
            if intent.entity_types:
                if rec.type not in intent.entity_types:
                    continue
                if rec.type == "place" and intent.place_subtypes:
                    rec_pt = rec.place_type or str(rec.meta.get("place_type") or "attraction")
                    if rec_pt not in intent.place_subtypes:
                        continue

            if not passes_unverified_filter(rec):
                continue

            score = 0
            haystack = f"{rec.title} {rec.destination} {rec.area or ''} {rec.summary} {rec.price_text or ''}".lower()
            if intent.dest_slug and rec.destination_slug == intent.dest_slug:
                score += 6
            if intent.entity_types and rec.type in intent.entity_types:
                score += 6
            for tok in tokens:
                if tok in rec.title.lower():
                    score += 4
                elif tok in haystack:
                    score += 2
            if not intent.dest_slug and "kerala" in q_lower:
                score += 2

            if score >= 3:
                scored.append((score, rec))

        scored.sort(key=lambda item: item[0], reverse=True)
        cap = min(4, max(1, limit))

        if intent.is_dual_see_eat:
            see_records = [
                r for _, r in scored if (r.place_type or r.meta.get("place_type")) == "attraction"
            ][:2]
            eat_records = [
                r for _, r in scored if (r.place_type or r.meta.get("place_type")) == "food_spot"
            ][:2]
            combined = (see_records + eat_records)[:cap]
            return RetrievalOutcome(
                records=combined,
                see_records=see_records,
                eat_records=eat_records,
                intent=intent,
            )

        matched = [rec for _, rec in scored[:cap]]
        return RetrievalOutcome(records=matched, intent=intent)

    async def retrieve(
        self,
        query: str,
        *,
        external_bundle: GroundingBundle | None = None,
        limit: int = 4,
    ) -> list[CatalogueRecord]:
        outcome = await self.retrieve_with_intent(
            query,
            external_bundle=external_bundle,
            limit=limit,
        )
        return outcome.records


def records_to_sources(records: list[CatalogueRecord]) -> list[SourceChip]:
    seen: set[str] = set()
    chips: list[SourceChip] = []
    for rec in records[:4]:
        if rec.href in seen:
            continue
        seen.add(rec.href)
        chips.append(
            SourceChip(
                id=rec.id,
                type=rec.type,
                label=f"{rec.title} (Sample)" if rec.is_sample and "sample" not in rec.title.lower() else rec.title,
                href=rec.href,
                is_sample=rec.is_sample,
            )
        )
    return chips[:4]
