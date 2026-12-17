from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from fastapi.responses import FileResponse

from app.config import settings
from app.database import get_db, parse_object_id, serialize_doc, utc_now
from app.models import ContactMessageCreate
from app.utils.email import send_contact_notification

router = APIRouter(prefix="/api", tags=["public"])


@router.get("/health")
async def health_check():
    try:
        db = get_db()
        await db.command("ping")
        return {"status": "ok", "database": settings.MONGODB_DB_NAME}
    except Exception:
        return {
            "status": "degraded",
            "database": settings.MONGODB_DB_NAME,
            "detail": "Database is temporarily unavailable",
        }


@router.get("/portfolio")
async def get_full_portfolio():
    db = get_db()
    profile = serialize_doc(await db.profiles.find_one({}))
    site_settings = serialize_doc(await db.site_settings.find_one({}))

    skills = [
        serialize_doc(doc)
        async for doc in db.skills.find({}).sort([("order", 1), ("name", 1)])
    ]
    projects = [
        serialize_doc(doc)
        async for doc in db.projects.find({}).sort([("order", 1), ("created_at", -1)])
    ]
    activities = [
        serialize_doc(doc)
        async for doc in db.activities.find({}).sort([("order", 1), ("created_at", 1)])
    ]
    education = [
        serialize_doc(doc)
        async for doc in db.education.find({}).sort([("order", 1)])
    ]
    social_links = [
        serialize_doc(doc)
        async for doc in db.social_links.find({"visible": True}).sort([("order", 1)])
    ]

    return {
        "profile": profile,
        "site_settings": site_settings,
        "skills": skills,
        "projects": projects,
        "activities": activities,
        "education": education,
        "social_links": social_links,
    }


@router.get("/projects")
async def list_public_projects(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
):
    db = get_db()
    query: dict = {}
    if category and category.lower() != "all":
        query["category"] = category
    if search and search.strip():
        pattern = search.strip()
        query["$or"] = [
            {"name": {"$regex": pattern, "$options": "i"}},
            {"description": {"$regex": pattern, "$options": "i"}},
            {"technologies": {"$elemMatch": {"$regex": pattern, "$options": "i"}}},
        ]
    projects = [
        serialize_doc(doc)
        async for doc in db.projects.find(query).sort([("order", 1), ("created_at", -1)])
    ]
    return {"projects": projects}


@router.get("/projects/{project_id}")
async def get_public_project(project_id: str):
    db = get_db()
    doc = None
    try:
        oid = parse_object_id(project_id)
        doc = await db.projects.find_one({"_id": oid})
    except ValueError:
        doc = await db.projects.find_one({"slug": project_id})

    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )
    return {"project": serialize_doc(doc)}


@router.get("/resume/download")
async def download_resume():
    db = get_db()
    site_settings = await db.site_settings.find_one({})
    if not site_settings or not site_settings.get("resume_url"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume PDF is not currently available.",
        )

    resume_url: str = site_settings["resume_url"]
    if not resume_url.startswith("/uploads/"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file path is invalid.",
        )

    rel_path = resume_url.removeprefix("/uploads/").lstrip("/")
    file_path = (settings.UPLOAD_DIR / rel_path).resolve()
    if not str(file_path).startswith(str(settings.UPLOAD_DIR.resolve())) or not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file not found on server.",
        )

    download_name = site_settings.get("resume_filename") or Path(file_path).name
    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=download_name,
    )


@router.post("/contact", status_code=status.HTTP_201_CREATED)
async def submit_contact_message(payload: ContactMessageCreate):
    db = get_db()
    now = utc_now()
    doc = {
        "name": payload.name.strip(),
        "email": str(payload.email).strip().lower(),
        "subject": payload.subject.strip(),
        "message": payload.message.strip(),
        "status": "unread",
        "created_at": now,
        "updated_at": now,
    }
    res = await db.contact_messages.insert_one(doc)
    saved = await db.contact_messages.find_one({"_id": res.inserted_id})

    notified = await send_contact_notification(
        name=doc["name"],
        sender_email=doc["email"],
        subject=doc["subject"],
        message=doc["message"],
    )

    return {
        "message": "Your message has been received and saved successfully.",
        "email_notified": notified,
        "contact": serialize_doc(saved),
    }
