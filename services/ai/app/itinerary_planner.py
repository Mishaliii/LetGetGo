"""
itinerary_planner.py - Kerala Itinerary Planning & Streaming Module for LetGetGo AI Service.
Enforces AGENTS.md §0, §0b, §0c, §3, §3b, and §7:
- Zero fake hotel/flight prices or unverified claims.
- Strictly uses "Editor estimate" and "Sample" labels.
- Fictional sample stay names only (e.g. "Sample Tea Estate Bungalow").
- Real pilot destinations and places only.
- Mandatory AI disclosure notice.
- Seamless deterministic fallback when LLM API keys are absent.
"""

from typing import List, Optional
import json
import asyncio
from pydantic import BaseModel, Field

# Real Kerala pilot destinations matching @letgetgo/db launch catalogue
PILOT_DESTINATIONS = {
    "kochi": {
        "slug": "kochi",
        "name": "Kochi & Fort Kochi",
        "district": "Ernakulam",
        "places": [
            {
                "slug": "chinese-fishing-nets",
                "name": "Chinese Fishing Nets & Promenade",
                "type": "attraction",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Cantilevered 14th-century fishing installations lining Fort Kochi beach promenade."
            },
            {
                "slug": "mattancherry-palace",
                "name": "Mattancherry Palace (Dutch Palace)",
                "type": "attraction",
                "cost": 50,
                "cost_label": "Sample",
                "desc": "Centuries-old palace featuring traditional Kerala murals depicting Hindu epics."
            },
            {
                "slug": "fort-kochi-heritage-walk",
                "name": "Princess Street & Heritage Quarters",
                "type": "leisure",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Stroll colonial Portuguese, Dutch, and British architectural heritage pathways."
            },
            {
                "slug": "malabar-coastal-dining",
                "name": "Fort Kochi Seafood & Syrian Christian Bistro",
                "type": "food",
                "cost": 650,
                "cost_label": "Sample",
                "desc": "Authentic Kerala karimeen pollichathu and appam with stew."
            }
        ],
        "sample_stay": {
            "name": "Sample Heritage Colonial Bungalow",
            "area": "Fort Kochi",
            "type": "Heritage Villa",
            "price_inr": 4800,
            "label": "Sample"
        }
    },
    "munnar": {
        "slug": "munnar",
        "name": "Munnar",
        "district": "Idukki",
        "places": [
            {
                "slug": "eravikulam-national-park",
                "name": "Eravikulam National Park (Rajamala)",
                "type": "attraction",
                "cost": 200,
                "cost_label": "Sample",
                "desc": "High altitude shola-grassland sanctuary protecting endangered Nilgiri Tahr."
            },
            {
                "slug": "mattupetty-dam-lake",
                "name": "Mattupetty Dam & Lake",
                "type": "attraction",
                "cost": 150,
                "cost_label": "Sample",
                "desc": "Scenic gravity storage reservoir surrounded by misty tea gardens and hills."
            },
            {
                "slug": "kdhp-tea-museum",
                "name": "KDHP Tea Museum & Factory Tour",
                "type": "attraction",
                "cost": 125,
                "cost_label": "Sample",
                "desc": "Century-old tea processing machinery demonstration and tea tasting session."
            },
            {
                "slug": "top-station-viewpoint",
                "name": "Top Station Mountain Crest",
                "type": "attraction",
                "cost": 50,
                "cost_label": "Sample",
                "desc": "Highest point on Munnar-Kodaikanal road offering panoramic Western Ghats views."
            }
        ],
        "sample_stay": {
            "name": "Sample Tea Estate Planter Cottage",
            "area": "Old Munnar / Pallivasal",
            "type": "Resort",
            "price_inr": 5500,
            "label": "Sample"
        }
    },
    "alappuzha": {
        "slug": "alappuzha",
        "name": "Alappuzha",
        "district": "Alappuzha",
        "places": [
            {
                "slug": "kuttanad-backwater-cruise",
                "name": "Kuttanad Canals Day Cruise",
                "type": "leisure",
                "cost": 1200,
                "cost_label": "Sample",
                "desc": "Tranquil electric canoe cruise through below-sea-level paddy fields and backwaters."
            },
            {
                "slug": "alappuzha-beach-pier",
                "name": "Alappuzha Beach & Historic Pier",
                "type": "attraction",
                "cost": 0,
                "cost_label": "Included",
                "desc": "150-year-old historic marine sea pier and sunset coastline sands."
            },
            {
                "slug": "punnamada-lake-promenade",
                "name": "Punnamada Lake Promenade",
                "type": "leisure",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Home of the prestigious Nehru Trophy Snake Boat Race venue."
            }
        ],
        "sample_stay": {
            "name": "Sample Vembanad Waterside Homestay",
            "area": "Punnamada / Kuttanad",
            "type": "Houseboat / Homestay",
            "price_inr": 6200,
            "label": "Sample"
        }
    },
    "wayanad": {
        "slug": "wayanad",
        "name": "Wayanad",
        "district": "Wayanad",
        "places": [
            {
                "slug": "edakkal-caves",
                "name": "Edakkal Caves & Petroglyphs",
                "type": "attraction",
                "cost": 100,
                "cost_label": "Sample",
                "desc": "Prehistoric rock cleft engravings and steep hill climb with cloud views."
            },
            {
                "slug": "banasura-sagar-dam",
                "name": "Banasura Sagar Earthen Dam",
                "type": "attraction",
                "cost": 80,
                "cost_label": "Sample",
                "desc": "Largest earthen dam in India with scenic island clusters in the reservoir."
            },
            {
                "slug": "pookode-freshwater-lake",
                "name": "Pookode Natural Freshwater Lake",
                "type": "leisure",
                "cost": 50,
                "cost_label": "Sample",
                "desc": "Idyllic forested lake surrounded by Western Ghats evergreen canopies."
            }
        ],
        "sample_stay": {
            "name": "Sample Rainforest Eco Lodge",
            "area": "Vythiri / Lakkidi",
            "type": "Resort",
            "price_inr": 5200,
            "label": "Sample"
        }
    },
    "varkala": {
        "slug": "varkala",
        "name": "Varkala",
        "district": "Thiruvananthapuram",
        "places": [
            {
                "slug": "varkala-cliff-beach",
                "name": "Papanasam Beach & North Cliff",
                "type": "attraction",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Unique tertiary sedimentary red laterite cliffs towering over Arabian Sea beaches."
            },
            {
                "slug": "janardhana-swamy-temple",
                "name": "Janardhana Swamy Historic Temple",
                "type": "attraction",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Ancient coastal temple dating back over two millennia overlooking natural springs."
            }
        ],
        "sample_stay": {
            "name": "Sample Cliffside Seaside Sanctuary",
            "area": "North Cliff",
            "type": "Resort",
            "price_inr": 4200,
            "label": "Sample"
        }
    },
    "kumarakom": {
        "slug": "kumarakom",
        "name": "Kumarakom",
        "district": "Kottayam",
        "places": [
            {
                "slug": "kumarakom-bird-sanctuary",
                "name": "Kumarakom Bird Sanctuary",
                "type": "attraction",
                "cost": 100,
                "cost_label": "Sample",
                "desc": "Vembanad lakeside sanctuary visited by migratory Siberian storks and native herons."
            },
            {
                "slug": "vembanad-sunset-drift",
                "name": "Vembanad Lake Sunset Cruise",
                "type": "leisure",
                "cost": 900,
                "cost_label": "Sample",
                "desc": "Evening boat drift through Kerala's largest freshwater lake."
            }
        ],
        "sample_stay": {
            "name": "Sample Backwater Lagoon Retreat",
            "area": "Vembanad Shoreline",
            "type": "Resort",
            "price_inr": 6800,
            "label": "Sample"
        }
    },
    "kovalam": {
        "slug": "kovalam",
        "name": "Kovalam",
        "district": "Thiruvananthapuram",
        "places": [
            {
                "slug": "lighthouse-beach",
                "name": "Kovalam Lighthouse Beach",
                "type": "attraction",
                "cost": 30,
                "cost_label": "Sample",
                "desc": "Curved crescent bay with landmark 30-metre striped marine lighthouse."
            },
            {
                "slug": "hawah-beach",
                "name": "Hawah Beach & Sunset Point",
                "type": "leisure",
                "cost": 0,
                "cost_label": "Included",
                "desc": "Rocky headlands and vibrant evening catamaran shores."
            }
        ],
        "sample_stay": {
            "name": "Sample Palm Cove Beach Resort",
            "area": "Lighthouse Beach Road",
            "type": "Resort",
            "price_inr": 4900,
            "label": "Sample"
        }
    }
}

# --- Pydantic Data Contracts ---

class PlanPlaceInput(BaseModel):
    slug: str
    name: str
    type: str = "attraction"
    cost: int = 0
    cost_label: str = "Sample"
    desc: str = ""


class PlanRequest(BaseModel):
    start_location: str = Field(default="COK", description="Starting airport or city (e.g. COK, TRV, CCJ, CNN)")
    destination: Optional[str] = Field(default=None, description="Optional single destination focus (e.g. alappuzha, munnar)")
    multi_stop: bool = Field(default=False, description="Explicit multi-stop corridor flag")
    duration_days: int = Field(default=5, ge=1, le=14, description="Trip duration in days (1-14)")
    group_type: str = Field(default="Couple", description="Solo, Couple, Family, or Friends")
    pace: str = Field(default="Balanced", description="Relaxed, Balanced, or Active")
    interests: List[str] = Field(default_factory=lambda: ["Backwaters", "Hills & Tea"], description="User travel interests")
    budget_inr: Optional[float] = Field(default=None, description="Optional target budget in INR")
    destination_places_count: Optional[int] = Field(default=None, description="Published DB place count for destination")
    destination_places: Optional[List[PlanPlaceInput]] = Field(default=None, description="Published DB places for destination")


class ItineraryActivity(BaseModel):
    time_slot: str = Field(..., description="Morning, Afternoon, or Evening")
    title: str = Field(..., description="Activity title")
    description: str = Field(..., description="Details and context")
    destination_slug: str = Field(..., description="Slug of the destination")
    destination_name: str = Field(..., description="Name of the destination")
    place_slug: Optional[str] = Field(default=None, description="Slug of linked place")
    place_name: Optional[str] = Field(default=None, description="Name of linked place")
    activity_type: str = Field(default="attraction", description="attraction, food, leisure, or transit")
    estimated_cost_inr: int = Field(default=0, description="Estimated price in INR")
    cost_label: str = Field(default="Sample", description="Sample, Included, or admin Editor estimate")


class ItineraryTransfer(BaseModel):
    from_location: str = Field(...)
    to_location: str = Field(...)
    route_slug: Optional[str] = Field(default=None)
    estimated_duration: str = Field(..., description="e.g. 3 hrs 45 mins")
    vehicle_type: str = Field(default="Sedan", description="Sedan, Premium Innova, or Tempo")
    estimated_price_inr: int = Field(...)
    price_label: str = Field(default="Sample", description="Fixed as Sample per AGENTS.md §3b")


class ItineraryStay(BaseModel):
    destination_slug: str = Field(...)
    destination_name: str = Field(...)
    area: str = Field(...)
    stay_name: str = Field(..., description="Fictional sample stay name only")
    stay_type: str = Field(default="Resort")
    price_per_night_inr: int = Field(...)
    price_label: str = Field(default="Sample", description="Fixed as Sample per AGENTS.md §3b")


class ItineraryDay(BaseModel):
    day_number: int = Field(...)
    title: str = Field(...)
    destination_name: str = Field(...)
    destination_slug: str = Field(...)
    summary: str = Field(...)
    morning: ItineraryActivity = Field(...)
    afternoon: ItineraryActivity = Field(...)
    evening: ItineraryActivity = Field(...)
    transfer: Optional[ItineraryTransfer] = Field(default=None)
    stay: Optional[ItineraryStay] = Field(default=None)
    daily_budget_estimate_inr: int = Field(...)


class PlanResponse(BaseModel):
    title: str = Field(...)
    summary: str = Field(...)
    duration_days: int = Field(...)
    start_location: str = Field(...)
    group_type: str = Field(...)
    pace: str = Field(...)
    interests: List[str] = Field(default_factory=list)
    total_estimated_budget_inr: int = Field(...)
    budget_label: str = Field(default="Sample")
    days: List[ItineraryDay] = Field(default_factory=list)
    sources_used: List[str] = Field(default_factory=list)
    ai_disclosure: str = Field(
        default="AI-generated itinerary draft — verify opening hours and live availability before booking"
    )
    generated_by: str = Field(default="deterministic-fallback")
    shortfall_note: Optional[str] = Field(default=None)
    whatsapp_handoff: bool = Field(default=False)
    available_place_count: Optional[int] = Field(default=None)


# --- Deterministic Plan Synthesis Engine ---

def pick_vehicle_type(group_type: str) -> tuple[str, float]:
    """Returns (vehicle_name, multiplier) based on group size."""
    gt = (group_type or "").lower()
    if "friend" in gt or "group" in gt:
        return ("Tempo Traveller", 1.8)
    elif "family" in gt:
        return ("Premium Innova", 1.35)
    return ("Sedan", 1.0)


DESTINATION_ALIASES_PLAN = {
    "kochi": "kochi",
    "fort kochi": "kochi",
    "fort-kochi": "kochi",
    "cochin": "kochi",
    "munnar": "munnar",
    "alappuzha": "alappuzha",
    "alleppey": "alappuzha",
    "wayanad": "wayanad",
    "varkala": "varkala",
    "kumarakom": "kumarakom",
    "kovalam": "kovalam",
}


def resolve_planner_destination(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    cleaned = raw.strip().lower()
    if cleaned in DESTINATION_ALIASES_PLAN and DESTINATION_ALIASES_PLAN[cleaned] in PILOT_DESTINATIONS:
        return DESTINATION_ALIASES_PLAN[cleaned]
    for alias, slug in DESTINATION_ALIASES_PLAN.items():
        if alias in cleaned and slug in PILOT_DESTINATIONS:
            return slug
    return None


DESTINATION_DEFAULT_INTERESTS_PLAN = {
    "kovalam": ["Beaches"],
    "munnar": ["Hills & Tea"],
    "alappuzha": ["Backwaters"],
    "kumarakom": ["Backwaters"],
    "varkala": ["Beaches"],
    "wayanad": ["Hills & Tea", "Wildlife"],
    "kochi": ["Heritage & Food"],
}


def default_interests_for_destination(raw: Optional[str]) -> List[str]:
    slug = resolve_planner_destination(raw)
    if slug and slug in DESTINATION_DEFAULT_INTERESTS_PLAN:
        return list(DESTINATION_DEFAULT_INTERESTS_PLAN[slug])
    return ["Backwaters", "Hills & Tea"]


def generate_deterministic_itinerary(request: PlanRequest) -> PlanResponse:
    """
    Builds a realistic, geographically valid Kerala itinerary strictly mapped to pilot entities
    without repeating attractions across days.
    """
    start_code = (request.start_location or "COK").upper().strip()
    days_count = max(1, min(14, request.duration_days))
    vehicle_name, vehicle_mult = pick_vehicle_type(request.group_type)

    requested_dest = resolve_planner_destination(request.destination)
    if not requested_dest and not request.multi_stop and request.interests:
        for item in request.interests:
            candidate = resolve_planner_destination(item)
            if candidate:
                requested_dest = candidate
                break

    # Route corridor determination
    if "TRV" in start_code or "TRIVANDRUM" in start_code or "THIRUVANANTHAPURAM" in start_code:
        sequence = ["kovalam", "varkala", "alappuzha", "kumarakom", "kochi", "munnar"]
        origin_label = "Trivandrum International Airport (TRV)"
    elif "CCJ" in start_code or "CALICUT" in start_code or "KOZHIKODE" in start_code or "CNN" in start_code:
        sequence = ["wayanad", "kochi", "munnar", "alappuzha"]
        origin_label = "Calicut International Airport (CCJ)"
    else:
        sequence = ["kochi", "munnar", "alappuzha", "kumarakom", "varkala", "kovalam"]
        origin_label = "Cochin International Airport (COK)"

    import math

    has_explicit_db_places = bool(requested_dest and not request.multi_stop) and (
        request.destination_places_count is not None or request.destination_places is not None
    )
    scoped_dest_info = PILOT_DESTINATIONS.get(requested_dest) if requested_dest else None
    scoped_places = (
        [p.model_dump() for p in request.destination_places]
        if requested_dest and request.destination_places is not None
        else (scoped_dest_info["places"] if scoped_dest_info else [])
    )
    scoped_place_count = (
        request.destination_places_count
        if request.destination_places_count is not None
        else len(scoped_places)
    )
    is_sparse_single_dest = bool(requested_dest and not request.multi_stop and scoped_place_count < 3)

    if requested_dest and not request.multi_stop:
        target_day_count = (
            min(days_count, math.ceil(scoped_place_count / 3))
            if is_sparse_single_dest
            else days_count
        )
        dest_keys = [requested_dest for _ in range(target_day_count)]
    else:
        dest_keys = [sequence[i % len(sequence)] for i in range(days_count)]

    days: List[ItineraryDay] = []
    total_budget = 0
    sources_used = set()
    used_places_by_dest: dict[str, set[str]] = {}

    for idx, dest_key in enumerate(dest_keys):
        day_num = idx + 1
        dest_info = PILOT_DESTINATIONS[dest_key]
        sources_used.add(f"LetGetGo Verified Pilot Catalogue: {dest_info['name']}")
        used_slugs = used_places_by_dest.setdefault(dest_key, set())
        candidate_list = (
            scoped_places
            if has_explicit_db_places and requested_dest == dest_key
            else dest_info["places"]
        )

        def take_unused_place():
            for candidate in candidate_list:
                if candidate["slug"] not in used_slugs:
                    used_slugs.add(candidate["slug"])
                    return candidate
            return None

        # Determine transfer if moving destinations or airport pickup on Day 1
        transfer_obj = None
        if day_num == 1:
            base_price = 3850 if dest_key == "munnar" else 1450
            transfer_obj = ItineraryTransfer(
                from_location=origin_label,
                to_location=dest_info["name"],
                route_slug=f"transfer-day-{day_num}",
                estimated_duration="3 hrs 45 mins" if dest_key == "munnar" else "1 hr 15 mins",
                vehicle_type=vehicle_name,
                estimated_price_inr=int(base_price * vehicle_mult),
                price_label="Sample"
            )
        elif dest_key != dest_keys[idx - 1]:
            prev_dest = PILOT_DESTINATIONS[dest_keys[idx - 1]]["name"]
            base_price = 4200 if "Munnar" in prev_dest or dest_key == "munnar" else 2800
            transfer_obj = ItineraryTransfer(
                from_location=prev_dest,
                to_location=dest_info["name"],
                route_slug=f"transfer-day-{day_num}",
                estimated_duration="4 hrs 15 mins" if "Munnar" in prev_dest else "2 hrs 30 mins",
                vehicle_type=vehicle_name,
                estimated_price_inr=int(base_price * vehicle_mult),
                price_label="Sample"
            )

        # Unique unused places for the day; rest days once destination stops run out
        m_place = take_unused_place()
        a_place = take_unused_place()
        e_place = take_unused_place()

        if m_place:
            morning = ItineraryActivity(
                time_slot="Morning",
                title=f"Explore {m_place['name']}",
                description=m_place["desc"],
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                place_slug=m_place["slug"],
                place_name=m_place["name"],
                activity_type=m_place["type"],
                estimated_cost_inr=m_place["cost"],
                cost_label=m_place["cost_label"],
            )
        else:
            morning = ItineraryActivity(
                time_slot="Morning",
                title="Free day",
                description=f"Unscheduled morning to rest or wander around {dest_info['name']} at your own pace.",
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                activity_type="leisure",
                estimated_cost_inr=0,
                cost_label="Included",
            )

        if a_place:
            afternoon = ItineraryActivity(
                time_slot="Afternoon",
                title=f"Visit {a_place['name']}",
                description=a_place["desc"],
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                place_slug=a_place["slug"],
                place_name=a_place["name"],
                activity_type=a_place["type"],
                estimated_cost_inr=a_place["cost"],
                cost_label=a_place["cost_label"],
            )
        else:
            afternoon = ItineraryActivity(
                time_slot="Afternoon",
                title="Free day",
                description=f"Open afternoon in {dest_info['name']} without fixed stops.",
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                activity_type="leisure",
                estimated_cost_inr=0,
                cost_label="Included",
            )

        if e_place:
            evening = ItineraryActivity(
                time_slot="Evening",
                title=f"Sunset at {e_place['name']}",
                description=e_place["desc"],
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                place_slug=e_place["slug"],
                place_name=e_place["name"],
                activity_type=e_place["type"],
                estimated_cost_inr=e_place["cost"],
                cost_label=e_place["cost_label"],
            )
        else:
            evening = ItineraryActivity(
                time_slot="Evening",
                title="Rest and local food",
                description=f"Relaxed evening for rest and local food around {dest_info['name']}.",
                destination_slug=dest_info["slug"],
                destination_name=dest_info["name"],
                activity_type="food",
                estimated_cost_inr=0,
                cost_label="Included",
            )

        # Stay for the night
        stay_data = dest_info["sample_stay"]
        stay_obj = ItineraryStay(
            destination_slug=dest_info["slug"],
            destination_name=dest_info["name"],
            area=stay_data["area"],
            stay_name=stay_data["name"],
            stay_type=stay_data["type"],
            price_per_night_inr=stay_data["price_inr"],
            price_label="Sample"
        )

        daily_est = morning.estimated_cost_inr + afternoon.estimated_cost_inr + evening.estimated_cost_inr
        daily_est += stay_obj.price_per_night_inr
        if transfer_obj:
            daily_est += transfer_obj.estimated_price_inr

        total_budget += daily_est

        day_obj = ItineraryDay(
            day_number=day_num,
            title=f"Day {day_num}: Discover {dest_info['name']}",
            destination_name=dest_info["name"],
            destination_slug=dest_info["slug"],
            summary=f"Immerse in {dest_info['name']}'s signature highlights with a {request.pace.lower()} pace.",
            morning=morning,
            afternoon=afternoon,
            evening=evening,
            transfer=transfer_obj,
            stay=stay_obj,
            daily_budget_estimate_inr=daily_est
        )
        days.append(day_obj)

    resolved_interests = (
        request.interests
        if request.interests
        else default_interests_for_destination(requested_dest)
    )
    interests_str = ", ".join(resolved_interests)
    shortfall_note = (
        f"We have only {scoped_place_count} {'place' if scoped_place_count == 1 else 'places'} for {scoped_dest_info['name']} so far. Ask our local desk on WhatsApp for more"
        if is_sparse_single_dest and scoped_dest_info
        else None
    )
    if requested_dest and not request.multi_stop and scoped_dest_info:
        prefix = f"{len(days)}-Day " if days else ""
        title = f"{prefix}{scoped_dest_info['name']} {interests_str} Itinerary"
        region_label = scoped_dest_info["name"]
    else:
        title = f"{days_count}-Day Kerala {interests_str} Itinerary"
        region_label = "Kerala"

    summary = (
        f"A personalized {request.pace.lower()}-pace {region_label} journey curated for a {request.group_type.lower()} "
        f"starting from {origin_label}. Features verified pilot stops, sample stays, and fixed transfers."
    )

    return PlanResponse(
        title=title,
        summary=summary,
        duration_days=len(days) if days else days_count,
        start_location=origin_label,
        group_type=request.group_type,
        pace=request.pace,
        interests=resolved_interests,
        total_estimated_budget_inr=total_budget,
        budget_label="Sample",
        days=days,
        sources_used=sorted(list(sources_used)),
        ai_disclosure="AI-generated itinerary draft — verify opening hours and live availability before booking",
        generated_by="deterministic-fallback",
        shortfall_note=shortfall_note,
        whatsapp_handoff=is_sparse_single_dest,
        available_place_count=scoped_place_count if (requested_dest and not request.multi_stop) else None,
    )


async def stream_itinerary_events(request: PlanRequest):
    """
    Asynchronous generator yielding Server-Sent Events (SSE).
    """
    full_plan = generate_deterministic_itinerary(request)

    # 1. Start event
    yield f"event: start\ndata: {json.dumps({'title': full_plan.title, 'duration_days': full_plan.duration_days, 'total_days': len(full_plan.days)})}\n\n"
    await asyncio.sleep(0.05)

    # 2. Stream each day progressively
    for day in full_plan.days:
        day_json = day.model_dump_json()
        yield f"event: day\ndata: {day_json}\n\n"
        await asyncio.sleep(0.08)

    # 3. Done event with complete payload
    full_json = full_plan.model_dump_json()
    yield f"event: done\ndata: {full_json}\n\n"
