import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.itinerary_planner import PILOT_DESTINATIONS, PlanRequest, generate_deterministic_itinerary

client = TestClient(app)

MANDATORY_DISCLOSURE = "AI-generated itinerary draft — verify opening hours and live availability before booking"


def test_itinerary_deterministic_generation_5_day():
    req = PlanRequest(
        start_location="COK",
        duration_days=5,
        group_type="Couple",
        pace="Balanced",
        interests=["Backwaters", "Hills & Tea"]
    )
    plan = generate_deterministic_itinerary(req)
    assert plan.duration_days == 5
    assert len(plan.days) == 5
    assert plan.ai_disclosure == MANDATORY_DISCLOSURE
    assert plan.budget_label == "Sample"
    assert plan.total_estimated_budget_inr > 0
    assert "Cochin International Airport" in plan.start_location

    for day in plan.days:
        assert day.destination_slug in PILOT_DESTINATIONS
        assert day.morning.cost_label in ["Sample", "Included"]
        assert day.afternoon.cost_label in ["Sample", "Included"]
        assert day.evening.cost_label in ["Sample", "Included"]
        if day.stay:
            assert day.stay.price_label == "Sample"
            assert "Sample" in day.stay.stay_name
        if day.transfer:
            assert day.transfer.price_label == "Sample"
            assert day.transfer.vehicle_type == "Sedan"


def test_itinerary_corridors_trivandrum():
    req = PlanRequest(
        start_location="TRV",
        duration_days=3,
        group_type="Family",
        pace="Relaxed",
        interests=["Beaches"]
    )
    plan = generate_deterministic_itinerary(req)
    assert plan.duration_days == 3
    assert len(plan.days) == 3
    assert "Trivandrum" in plan.start_location
    # First stop in South Corridor should be Kovalam or Varkala
    assert plan.days[0].destination_slug in ["kovalam", "varkala"]
    # Family gets Premium Innova
    assert plan.days[0].transfer.vehicle_type == "Premium Innova"


def test_itinerary_corridors_calicut():
    req = PlanRequest(
        start_location="CCJ",
        duration_days=4,
        group_type="Friends",
        pace="Active",
        interests=["Wildlife", "Hills & Tea"]
    )
    plan = generate_deterministic_itinerary(req)
    assert plan.duration_days == 4
    assert len(plan.days) == 4
    assert "Calicut" in plan.start_location
    assert plan.days[0].destination_slug == "wayanad"
    # Friends get Tempo Traveller
    assert plan.days[0].transfer.vehicle_type == "Tempo Traveller"


def test_itinerary_duration_boundaries():
    # Min boundary: 1 day
    plan1 = generate_deterministic_itinerary(PlanRequest(duration_days=1))
    assert len(plan1.days) == 1

    # Max boundary: 14 days
    plan14 = generate_deterministic_itinerary(PlanRequest(duration_days=14))
    assert len(plan14.days) == 14


def test_plan_api_endpoint():
    payload = {
        "start_location": "COK",
        "duration_days": 3,
        "group_type": "Solo",
        "pace": "Active",
        "interests": ["Heritage & Food"]
    }
    response = client.post("/api/v1/plan", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["duration_days"] == 3
    assert len(data["days"]) == 3
    assert data["ai_disclosure"] == MANDATORY_DISCLOSURE
    assert data["budget_label"] == "Sample"


def test_plan_stream_endpoint():
    payload = {
        "start_location": "COK",
        "duration_days": 2,
        "group_type": "Couple",
        "pace": "Balanced"
    }
    response = client.post("/api/v1/plan/stream", json=payload)
    assert response.status_code == 200
    assert "text/event-stream" in response.headers["content-type"]
    content = response.text
    assert "event: start" in content
    assert "event: day" in content
    assert "event: done" in content


def test_munnar_3_day_no_duplicate_attractions():
    plan = generate_deterministic_itinerary(
        PlanRequest(
            start_location="COK",
            destination="Munnar",
            duration_days=3,
            group_type="Couple",
            pace="Balanced",
        )
    )
    assert len(plan.days) == 3
    seen_slugs = set()
    for day in plan.days:
        assert day.destination_slug == "munnar"
        for act in (day.morning, day.afternoon, day.evening):
            if act.place_slug:
                assert act.place_slug not in seen_slugs
                seen_slugs.add(act.place_slug)

    all_titles = [
        act.title
        for d in plan.days
        for act in (d.morning, d.afternoon, d.evening)
    ]
    assert "Free day" in all_titles
    assert "Rest and local food" in all_titles


def test_alappuzha_destination_scoping():
    plan = generate_deterministic_itinerary(
        PlanRequest(
            start_location="COK",
            destination="Alappuzha",
            duration_days=4,
            group_type="Family",
            pace="Relaxed",
        )
    )
    assert len(plan.days) == 4
    for day in plan.days:
        assert day.destination_slug == "alappuzha"
        assert day.destination_name == "Alappuzha"


def test_sparse_destination_stops_before_free_day_padding_and_names_title():
    plan = generate_deterministic_itinerary(
        PlanRequest(
            start_location="TRV",
            destination="Kovalam",
            duration_days=5,
            interests=[],
            destination_places_count=2,
            destination_places=[
                {
                    "slug": "lighthouse-beach",
                    "name": "Lighthouse Beach",
                    "type": "attraction",
                    "cost": 0,
                    "cost_label": "Sample",
                    "desc": "Crescent bay lighthouse shoreline.",
                },
                {
                    "slug": "hawah-beach",
                    "name": "Hawah Beach",
                    "type": "attraction",
                    "cost": 0,
                    "cost_label": "Sample",
                    "desc": "Sandy cove near lighthouse.",
                },
            ],
        )
    )
    assert "Kovalam" in plan.title
    assert plan.interests == ["Beaches"]
    assert len(plan.days) == 1
    assert (
        plan.shortfall_note
        == "We have only 2 places for Kovalam so far. Ask our local desk on WhatsApp for more"
    )
    assert plan.whatsapp_handoff is True
