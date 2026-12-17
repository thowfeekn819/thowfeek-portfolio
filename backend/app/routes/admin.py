from typing import Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status

from app.database import get_db, parse_object_id, serialize_doc, utc_now
from app.models import (
    ActivityIn,
    ContactMessageStatusUpdate,
    ContactReplyRequest,
    EducationIn,
    ProfileUpdate,
    ProjectIn,
    SiteSettingsUpdate,
    SkillIn,
    SocialLinkIn,
)
from app.security import get_current_admin
from app.utils.email import send_reply_email
from app.utils.files import save_image_upload, save_resume_upload, slugify

router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_admin)],
)


def _oid_or_404(item_id: str):
    try:
        return parse_object_id(item_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found.")


# ---------- Overview ----------
@router.get("/overview")
async def get_admin_overview():
    db = get_db()
    projects_count = await db.projects.count_documents({})
    skills_count = await db.skills.count_documents({})
    activities_count = await db.activities.count_documents({})
    education_count = await db.education.count_documents({})
    total_messages = await db.contact_messages.count_documents({})
    unread_messages = await db.contact_messages.count_documents({"status": "unread"})
    archived_messages = await db.contact_messages.count_documents({"status": "archived"})
    recent_messages = [
        serialize_doc(doc)
        async for doc in db.contact_messages.find({}).sort([("created_at", -1)]).limit(5)
    ]
    projects_by_status = {
        "Completed": await db.projects.count_documents({"status": "Completed"}),
        "In Development": await db.projects.count_documents({"status": "In Development"}),
        "Learning / Ongoing": await db.projects.count_documents({"status": "Learning / Ongoing"}),
    }

    return {
        "counts": {
            "projects": projects_count,
            "skills": skills_count,
            "activities": activities_count,
            "education": education_count,
            "total_messages": total_messages,
            "unread_messages": unread_messages,
            "archived_messages": archived_messages,
        },
        "projects_by_status": projects_by_status,
        "recent_messages": recent_messages,
    }


# ---------- Profile ----------
@router.get("/profile")
async def get_admin_profile():
    db = get_db()
    profile = await db.profiles.find_one({})
    return {"profile": serialize_doc(profile)}


@router.put("/profile")
async def update_admin_profile(payload: ProfileUpdate):
    db = get_db()
    now = utc_now()
    data = payload.model_dump()
    data["updated_at"] = now
    existing = await db.profiles.find_one({})
    if existing:
        await db.profiles.update_one({"_id": existing["_id"]}, {"$set": data})
        updated = await db.profiles.find_one({"_id": existing["_id"]})
    else:
        data["created_at"] = now
        res = await db.profiles.insert_one(data)
        updated = await db.profiles.find_one({"_id": res.inserted_id})
    return {"profile": serialize_doc(updated)}


@router.post("/profile/photo")
async def upload_profile_photo(file: UploadFile = File(...)):
    image_url = await save_image_upload(file, "profile")
    db = get_db()
    existing = await db.profiles.find_one({})
    if existing:
        await db.profiles.update_one(
            {"_id": existing["_id"]},
            {"$set": {"profile_image_url": image_url, "updated_at": utc_now()}},
        )
    return {"profile_image_url": image_url}


# ---------- Skills ----------
@router.get("/skills")
async def list_admin_skills():
    db = get_db()
    items = [
        serialize_doc(doc)
        async for doc in db.skills.find({}).sort([("order", 1), ("name", 1)])
    ]
    return {"skills": items}


@router.post("/skills", status_code=status.HTTP_201_CREATED)
async def create_skill(payload: SkillIn):
    db = get_db()
    now = utc_now()
    doc = payload.model_dump()
    doc["created_at"] = now
    doc["updated_at"] = now
    res = await db.skills.insert_one(doc)
    created = await db.skills.find_one({"_id": res.inserted_id})
    return {"skill": serialize_doc(created)}


@router.put("/skills/{skill_id}")
async def update_skill(skill_id: str, payload: SkillIn):
    db = get_db()
    oid = _oid_or_404(skill_id)
    data = payload.model_dump()
    data["updated_at"] = utc_now()
    res = await db.skills.update_one({"_id": oid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found.")
    updated = await db.skills.find_one({"_id": oid})
    return {"skill": serialize_doc(updated)}


@router.delete("/skills/{skill_id}")
async def delete_skill(skill_id: str):
    db = get_db()
    oid = _oid_or_404(skill_id)
    res = await db.skills.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found.")
    return {"deleted": True}


# ---------- Projects ----------
@router.get("/projects")
async def list_admin_projects():
    db = get_db()
    items = [
        serialize_doc(doc)
        async for doc in db.projects.find({}).sort([("order", 1), ("created_at", -1)])
    ]
    return {"projects": items}


@router.post("/projects", status_code=status.HTTP_201_CREATED)
async def create_project(payload: ProjectIn):
    db = get_db()
    now = utc_now()
    doc = payload.model_dump()
    base_slug = slugify(doc.get("slug") or doc["name"])
    slug = base_slug
    counter = 1
    while await db.projects.find_one({"slug": slug}):
        counter += 1
        slug = f"{base_slug}-{counter}"
    doc["slug"] = slug
    if not doc.get("thumbnail_url"):
        doc["thumbnail_url"] = "/uploads/defaults/project-nexa-ai.svg"
    doc["created_at"] = now
    doc["updated_at"] = now
    res = await db.projects.insert_one(doc)
    created = await db.projects.find_one({"_id": res.inserted_id})
    return {"project": serialize_doc(created)}


@router.put("/projects/{project_id}")
async def update_project(project_id: str, payload: ProjectIn):
    db = get_db()
    oid = _oid_or_404(project_id)
    existing = await db.projects.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status_code=404, detail="Project not found.")

    data = payload.model_dump()
    base_slug = slugify(data.get("slug") or data["name"])
    slug = base_slug
    counter = 1
    while await db.projects.find_one({"slug": slug, "_id": {"$ne": oid}}):
        counter += 1
        slug = f"{base_slug}-{counter}"
    data["slug"] = slug
    data["updated_at"] = utc_now()
    await db.projects.update_one({"_id": oid}, {"$set": data})
    updated = await db.projects.find_one({"_id": oid})
    return {"project": serialize_doc(updated)}


@router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    db = get_db()
    oid = _oid_or_404(project_id)
    res = await db.projects.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found.")
    return {"deleted": True}


@router.post("/projects/thumbnail")
async def upload_project_thumbnail(file: UploadFile = File(...)):
    image_url = await save_image_upload(file, "projects")
    return {"thumbnail_url": image_url}


# ---------- Activities ----------
@router.get("/activities")
async def list_admin_activities():
    db = get_db()
    items = [
        serialize_doc(doc)
        async for doc in db.activities.find({}).sort([("order", 1), ("created_at", 1)])
    ]
    return {"activities": items}


@router.post("/activities", status_code=status.HTTP_201_CREATED)
async def create_activity(payload: ActivityIn):
    db = get_db()
    now = utc_now()
    doc = payload.model_dump()
    doc["created_at"] = now
    doc["updated_at"] = now
    res = await db.activities.insert_one(doc)
    created = await db.activities.find_one({"_id": res.inserted_id})
    return {"activity": serialize_doc(created)}


@router.put("/activities/{activity_id}")
async def update_activity(activity_id: str, payload: ActivityIn):
    db = get_db()
    oid = _oid_or_404(activity_id)
    data = payload.model_dump()
    data["updated_at"] = utc_now()
    res = await db.activities.update_one({"_id": oid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Activity not found.")
    updated = await db.activities.find_one({"_id": oid})
    return {"activity": serialize_doc(updated)}


@router.delete("/activities/{activity_id}")
async def delete_activity(activity_id: str):
    db = get_db()
    oid = _oid_or_404(activity_id)
    res = await db.activities.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Activity not found.")
    return {"deleted": True}


# ---------- Education ----------
@router.get("/education")
async def list_admin_education():
    db = get_db()
    items = [
        serialize_doc(doc)
        async for doc in db.education.find({}).sort([("order", 1)])
    ]
    return {"education": items}


@router.post("/education", status_code=status.HTTP_201_CREATED)
async def create_education(payload: EducationIn):
    db = get_db()
    now = utc_now()
    doc = payload.model_dump()
    doc["created_at"] = now
    doc["updated_at"] = now
    res = await db.education.insert_one(doc)
    created = await db.education.find_one({"_id": res.inserted_id})
    return {"education": serialize_doc(created)}


@router.put("/education/{edu_id}")
async def update_education(edu_id: str, payload: EducationIn):
    db = get_db()
    oid = _oid_or_404(edu_id)
    data = payload.model_dump()
    data["updated_at"] = utc_now()
    res = await db.education.update_one({"_id": oid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Education record not found.")
    updated = await db.education.find_one({"_id": oid})
    return {"education": serialize_doc(updated)}


@router.delete("/education/{edu_id}")
async def delete_education(edu_id: str):
    db = get_db()
    oid = _oid_or_404(edu_id)
    res = await db.education.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Education record not found.")
    return {"deleted": True}


# ---------- Social Links ----------
@router.get("/social-links")
async def list_admin_social_links():
    db = get_db()
    items = [
        serialize_doc(doc)
        async for doc in db.social_links.find({}).sort([("order", 1)])
    ]
    return {"social_links": items}


@router.post("/social-links", status_code=status.HTTP_201_CREATED)
async def create_social_link(payload: SocialLinkIn):
    db = get_db()
    now = utc_now()
    doc = payload.model_dump()
    doc["created_at"] = now
    doc["updated_at"] = now
    res = await db.social_links.insert_one(doc)
    created = await db.social_links.find_one({"_id": res.inserted_id})
    return {"social_link": serialize_doc(created)}


@router.put("/social-links/{link_id}")
async def update_social_link(link_id: str, payload: SocialLinkIn):
    db = get_db()
    oid = _oid_or_404(link_id)
    data = payload.model_dump()
    data["updated_at"] = utc_now()
    res = await db.social_links.update_one({"_id": oid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Social link not found.")
    updated = await db.social_links.find_one({"_id": oid})
    return {"social_link": serialize_doc(updated)}


@router.delete("/social-links/{link_id}")
async def delete_social_link(link_id: str):
    db = get_db()
    oid = _oid_or_404(link_id)
    res = await db.social_links.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Social link not found.")
    return {"deleted": True}


# ---------- Site Settings & Resume ----------
@router.get("/settings")
async def get_admin_settings():
    db = get_db()
    doc = await db.site_settings.find_one({})
    return {"site_settings": serialize_doc(doc)}


@router.put("/settings")
async def update_admin_settings(payload: SiteSettingsUpdate):
    db = get_db()
    now = utc_now()
    data = payload.model_dump()
    data["updated_at"] = now
    existing = await db.site_settings.find_one({})
    if existing:
        await db.site_settings.update_one({"_id": existing["_id"]}, {"$set": data})
        updated = await db.site_settings.find_one({"_id": existing["_id"]})
    else:
        data["created_at"] = now
        res = await db.site_settings.insert_one(data)
        updated = await db.site_settings.find_one({"_id": res.inserted_id})
    return {"site_settings": serialize_doc(updated)}


@router.post("/resume")
async def upload_resume_pdf(file: UploadFile = File(...)):
    resume_url, original_name = await save_resume_upload(file)
    db = get_db()
    existing = await db.site_settings.find_one({})
    if existing:
        await db.site_settings.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "resume_url": resume_url,
                    "resume_filename": original_name,
                    "updated_at": utc_now(),
                }
            },
        )
    return {"resume_url": resume_url, "resume_filename": original_name}


# ---------- Contact Messages ----------
@router.get("/messages")
async def list_contact_messages(status_filter: Optional[str] = Query(default=None)):
    db = get_db()
    query: dict = {}
    if status_filter and status_filter in {"unread", "read", "archived"}:
        query["status"] = status_filter
    messages = [
        serialize_doc(doc)
        async for doc in db.contact_messages.find(query).sort([("created_at", -1)])
    ]
    return {"messages": messages}


@router.patch("/messages/{message_id}")
async def update_contact_message_status(
    message_id: str, payload: ContactMessageStatusUpdate
):
    db = get_db()
    oid = _oid_or_404(message_id)
    res = await db.contact_messages.update_one(
        {"_id": oid},
        {"$set": {"status": payload.status, "updated_at": utc_now()}},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Message not found.")
    updated = await db.contact_messages.find_one({"_id": oid})
    return {"message": serialize_doc(updated)}


@router.post("/messages/{message_id}/reply")
async def reply_to_contact_message(
    message_id: str,
    payload: ContactReplyRequest,
    admin: dict = Depends(get_current_admin),
):
    db = get_db()
    oid = _oid_or_404(message_id)
    existing = await db.contact_messages.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status_code=404, detail="Message not found.")

    sent_via_smtp, detail = await send_reply_email(
        to_email=existing["email"],
        to_name=existing["name"],
        subject=payload.subject.strip(),
        body=payload.message.strip(),
    )

    now = utc_now()
    reply_entry = {
        "subject": payload.subject.strip(),
        "message": payload.message.strip(),
        "sent_via_smtp": sent_via_smtp,
        "delivery_note": detail,
        "replied_by": admin["email"],
        "sent_at": now,
    }

    new_status = "read" if existing.get("status") == "unread" else existing.get("status", "read")
    await db.contact_messages.update_one(
        {"_id": oid},
        {
            "$push": {"replies": reply_entry},
            "$set": {"status": new_status, "updated_at": now},
        },
    )
    updated = await db.contact_messages.find_one({"_id": oid})
    return {
        "email_sent": sent_via_smtp,
        "delivery_note": detail,
        "message": serialize_doc(updated),
    }


@router.delete("/messages/{message_id}")
async def delete_contact_message(message_id: str):
    db = get_db()
    oid = _oid_or_404(message_id)
    res = await db.contact_messages.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Message not found.")
    return {"deleted": True}
