from datetime import datetime, timezone
import logging
import ssl
from typing import Any, Dict, Optional
from bson import ObjectId
import certifi
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
import pymongo
from pymongo import ASCENDING, DESCENDING

from app.config import settings

logger = logging.getLogger(__name__)

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def connect_to_mongo() -> AsyncIOMotorDatabase:
    global _client, _db
    if _client is not None and _db is not None:
        await _client.admin.command("ping")
        return _db

    uri = settings.MONGODB_URI
    client_kwargs: Dict[str, Any] = {
        "serverSelectionTimeoutMS": 20000,
        "connectTimeoutMS": 20000,
        "socketTimeoutMS": 20000,
    }
    lower_uri = uri.lower()
    if lower_uri.startswith("mongodb+srv://") or "tls=true" in lower_uri or "ssl=true" in lower_uri:
        client_kwargs["tls"] = True
        client_kwargs["tlsCAFile"] = certifi.where()

    client = AsyncIOMotorClient(uri, **client_kwargs)
    db = client[settings.MONGODB_DB_NAME]
    try:
        await client.admin.command("ping")
    except Exception as exc:
        if "TLSV1_ALERT_INTERNAL_ERROR" in str(exc) or "SSL handshake failed" in str(exc):
            logger.error(
                "MongoDB Atlas TLS handshake failed (OpenSSL=%s, pymongo=%s). "
                "Verify MongoDB Atlas -> Network Access includes 0.0.0.0/0 (Allow Access from Anywhere) "
                "and is Active.",
                ssl.OPENSSL_VERSION,
                pymongo.__version__,
            )
        client.close()
        raise

    await ensure_indexes(db)
    _client = client
    _db = db
    return db


async def close_mongo_connection() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is initializing or unavailable.",
        )
    return _db


def is_db_connected() -> bool:
    return _db is not None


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
