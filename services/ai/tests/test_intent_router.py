import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.intent_router import IntentType

client = TestClient(app)

# 24 Comprehensive Evaluation Prompts covering all required intents and parameters
EVAL_PROMPTS = [
    # 1-3. Flights
    ("Book flight from Delhi to Kochi on 15 Dec for 2 people", IntentType.FLIGHT, "Delhi", "Kochi", 2),
    ("Cheap flights to Cochin COK from Mumbai BOM", IntentType.FLIGHT, "Mumbai", "Kochi", None),
    ("Find flights from Bangalore to Trivandrum for 3 passengers", IntentType.FLIGHT, "Bangalore", "Thiruvananthapuram", 3),

    # 4-6. Transfers
    ("Innova cab from Cochin Airport to Munnar", IntentType.TRANSFER, "Kochi", "Munnar", None),
    ("Need a verified taxi from Kochi to Alappuzha finishing point", IntentType.TRANSFER, "Kochi", "Alappuzha", None),
    ("Airport transfer from TRV to Kovalam beach for 4 people", IntentType.TRANSFER, "Thiruvananthapuram", "Kovalam", 4),

    # 7-9. Hotels & Stays
    ("Peaceful tea plantation homestay in Munnar with mountain view", IntentType.HOTEL, None, "Munnar", None),
    ("Resort in Kumarakom backwaters for 2 guests on 2026-12-20", IntentType.HOTEL, None, "Kumarakom", 2),
    ("Book a luxury kettuvallam houseboat stay in Alappuzha", IntentType.HOTEL, None, "Alappuzha", None),

    # 10-12. Group Trips & Trip Space
    ("Plan a group trip for 6 friends to Wayanad with trekking", IntentType.GROUP_TRIP, None, "Wayanad", 6),
    ("Family trip space for 8 members across Munnar and Alleppey", IntentType.GROUP_TRIP, "Munnar", "Alappuzha", 8),
    ("Organize a group tour with 5 friends to Kochi", IntentType.GROUP_TRIP, None, "Kochi", 5),

    # 13-15. Itineraries
    ("5-day Kerala itinerary with backwaters, tea hills, and Kathakali", IntentType.ITINERARY, None, "Kerala", None),
    ("3 day route plan for Munnar and Thekkady", IntentType.ITINERARY, "Munnar", "Thekkady", None),
    ("Day-wise schedule for exploring South Kerala", IntentType.ITINERARY, None, "Kerala", None),

    # 16-18. Packages
    ("Honeymoon package in Munnar and Kovalam under ₹ 45000", IntentType.PACKAGE, "Munnar", "Kovalam", None),
    ("All-inclusive holiday package for Kerala 6 days", IntentType.PACKAGE, None, "Kerala", None),
    ("Tour package for family vacation in Alleppey backwaters", IntentType.PACKAGE, None, "Alappuzha", None),

    # 19-21. Destinations
    ("Explore Fort Kochi heritage streets and Chinese nets", IntentType.DESTINATION, None, "Kochi", None),
    ("What are the best places in Alappuzha?", IntentType.DESTINATION, None, "Alappuzha", None),
    ("Munnar", IntentType.DESTINATION, None, "Munnar", None),

    # 22-24. Unknown / Ambiguous
    ("Hello there", IntentType.UNKNOWN, None, None, None),
    ("Where can I find great seafood?", IntentType.UNKNOWN, None, None, None),
    ("xyz 123 random search", IntentType.UNKNOWN, None, None, None),
]


@pytest.mark.parametrize("query,expected_intent,expected_orig,expected_dest,expected_people", EVAL_PROMPTS)
def test_intent_router_eval_prompts(query, expected_intent, expected_orig, expected_dest, expected_people):
    response = client.post("/api/v1/intent-router", json={"query": query})
    assert response.status_code == 200
    data = response.json()
    
    assert data["intent"] == expected_intent.value
    assert data["confidence"] > 0.0
    
    if expected_orig:
        assert data["extracted_fields"]["origin"] == expected_orig
    if expected_dest:
        assert data["extracted_fields"]["destination"] == expected_dest
    if expected_people:
        assert data["extracted_fields"]["people"] == expected_people

    if data["intent"] == IntentType.UNKNOWN.value:
        assert len(data["suggested_pages"]) >= 2
    else:
        assert data["target_url"].startswith("/")
        if data["intent"] == IntentType.HOTEL.value:
            assert data["target_url"].startswith("/stays")


def test_intent_router_empty_query():
    response = client.post("/api/v1/intent-router", json={"query": "   "})
    assert response.status_code == 400
