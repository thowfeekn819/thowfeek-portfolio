import os
import time
import pytest
from fastapi.testclient import TestClient

os.environ["MONGODB_URI"] = "mongodb://127.0.0.1:27017"
os.environ["MONGODB_DB_NAME"] = "thowfeek_portfolio_test"

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        for _ in range(30):
            res = c.get("/api/health")
            if res.status_code == 200 and res.json().get("status") == "ok":
                break
            time.sleep(0.25)
        yield c


def _auth_headers(client: TestClient) -> dict:
    login = client.post(
        "/api/auth/login",
        json={"email": "nthowfeekanas@gmail.com", "password": "ThowfeekAdmin#2026"},
    )
    assert login.status_code == 200
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


def test_health_and_seeded_portfolio(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    port = client.get("/api/portfolio")
    assert port.status_code == 200
    data = port.json()
    assert data["profile"]["full_name"] == "Thowfeek.N"
    assert len(data["projects"]) >= 3
    assert all(s["proficiency"] is None for s in data["skills"])
    assert len(data["activities"]) >= 6
    assert len(data["education"]) >= 1
    assert data["site_settings"]["resume_url"].endswith(".pdf")

    project_detail = client.get("/api/projects/market-view")
    assert project_detail.status_code == 200
    assert project_detail.json()["project"]["name"] == "MARKET VIEW"


def test_resume_download(client: TestClient):
    res = client.get("/api/resume/download")
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("application/pdf")
    assert res.content.startswith(b"%PDF")


def test_admin_protected_and_crud(client: TestClient):
    unauth = client.get("/api/admin/overview")
    assert unauth.status_code == 401

    bad_token = client.get(
        "/api/admin/overview", headers={"Authorization": "Bearer invalid.token.here"}
    )
    assert bad_token.status_code == 401

    headers = _auth_headers(client)

    overview = client.get("/api/admin/overview", headers=headers)
    assert overview.status_code == 200
    assert overview.json()["counts"]["projects"] >= 3

    # Skill CRUD
    skill_create = client.post(
        "/api/admin/skills",
        headers=headers,
        json={
            "name": "FastAPI",
            "category": "Backend",
            "icon": "Server",
            "proficiency": 85,
            "description": "High-performance Python API framework.",
            "order": 99,
        },
    )
    assert skill_create.status_code == 201
    skill_id = skill_create.json()["skill"]["id"]
    assert skill_create.json()["skill"]["proficiency"] == 85

    skill_del = client.delete(f"/api/admin/skills/{skill_id}", headers=headers)
    assert skill_del.status_code == 200

    # Project CRUD + thumbnail SVG upload
    thumb_svg = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>'
    upload_res = client.post(
        "/api/admin/projects/thumbnail",
        headers=headers,
        files={"file": ("test.svg", thumb_svg, "image/svg+xml")},
    )
    assert upload_res.status_code == 200
    thumb_url = upload_res.json()["thumbnail_url"]

    proj_create = client.post(
        "/api/admin/projects",
        headers=headers,
        json={
            "name": "Temp Test Project",
            "status": "In Development",
            "category": "Full-Stack Development",
            "description": "Temporary test project for CRUD verification.",
            "technologies": ["React", "FastAPI", "MongoDB"],
            "highlights": ["CRUD check"],
            "thumbnail_url": thumb_url,
            "github_url": "",
            "live_url": "",
            "featured": False,
            "order": 99,
        },
    )
    assert proj_create.status_code == 201
    proj_id = proj_create.json()["project"]["id"]

    proj_del = client.delete(f"/api/admin/projects/{proj_id}", headers=headers)
    assert proj_del.status_code == 200


def test_contact_submission_and_message_management(client: TestClient):
    res = client.post(
        "/api/contact",
        json={
            "name": "Test Visitor",
            "email": "visitor@example.com",
            "subject": "Collaboration Inquiry",
            "message": "Hello Thowfeek, interested in collaborating on an Android & AI project.",
        },
    )
    assert res.status_code == 201
    msg_id = res.json()["contact"]["id"]

    headers = _auth_headers(client)

    patch = client.patch(
        f"/api/admin/messages/{msg_id}",
        headers=headers,
        json={"status": "read"},
    )
    assert patch.status_code == 200
    assert patch.json()["message"]["status"] == "read"

    reply = client.post(
        f"/api/admin/messages/{msg_id}/reply",
        headers=headers,
        json={
            "subject": "Re: Collaboration Inquiry",
            "message": "Thanks for reaching out! Let us connect soon.",
        },
    )
    assert reply.status_code == 200
    assert len(reply.json()["message"]["replies"]) == 1
    assert reply.json()["message"]["replies"][0]["subject"] == "Re: Collaboration Inquiry"

    delete = client.delete(f"/api/admin/messages/{msg_id}", headers=headers)
    assert delete.status_code == 200
