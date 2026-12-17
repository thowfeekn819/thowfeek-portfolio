from datetime import datetime, timezone
from typing import Any, Dict, Optional
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import ASCENDING, DESCENDING

from app.config import settings

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def connect_to_mongo() -> AsyncIOMotorDatabase:
    global _client, _db
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
        _db = _client[settings.MONGODB_DB_NAME]
        await _client.admin.command("ping")
        await ensure_indexes(_db)
    return _db


async def close_mongo_connection() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("Database connection has not been initialized.")
    return _db


async def ensure_indexes(db: AsyncIOMotorDatabase) -> None:
    await db.admin_users.create_index([("email", ASCENDING)], unique=True)
    await db.skills.create_index([("category", ASCENDING), ("order", ASCENDING)])
    await db.projects.create_index([("slug", ASCENDING)], unique=True)
    await db.projects.create_index([("order", ASCENDING), ("created_at", DESCENDING)])
    await db.activities.create_index([("order", ASCENDING)])
    await db.education.create_index([("order", ASCENDING)])
    await db.social_links.create_index([("order", ASCENDING)])
    await db.contact_messages.create_index([("created_at", DESCENDING)])
    await db.contact_messages.create_index([("status", ASCENDING)])


def _serialize_value(value: Any) -> Any:
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, list):
        return [_serialize_value(item) for item in value]
    if isinstance(value, dict):
        return serialize_doc(value)
    return value


def serialize_doc(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if doc is None:
        return None
    result: Dict[str, Any] = {}
    for key, value in doc.items():
        if key == "_id":
            result["id"] = str(value)
        else:
            result[key] = _serialize_value(value)
    return result


def parse_object_id(value: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise ValueError(f"Invalid document ID: {value}")
    return ObjectId(value)
