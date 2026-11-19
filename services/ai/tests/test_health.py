from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "letgetgo-ai-service"
    assert data["version"] == "0.1.0"
    assert "timestamp" in data
    assert "environment" in data


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "letgetgo-ai-service"
    assert "docs" in data
