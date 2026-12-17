import re
import uuid
from pathlib import Path
from typing import Set

from fastapi import HTTPException, UploadFile, status

from app.config import settings

ALLOWED_IMAGE_EXTS: Set[str] = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
ALLOWED_IMAGE_TYPES: Set[str] = {
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/svg+xml",
}


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return cleaned or f"item-{uuid.uuid4().hex[:8]}"


def ensure_upload_dirs() -> None:
    for sub in ("profile", "projects", "resume", "defaults"):
        (settings.UPLOAD_DIR / sub).mkdir(parents=True, exist_ok=True)


async def save_image_upload(file: UploadFile, subdir: str) -> str:
    ensure_upload_dirs()
    filename = file.filename or "upload"
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed: PNG, JPG, JPEG, WEBP, SVG.",
        )
    if file.content_type and file.content_type.lower() not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image MIME type.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(data) > settings.MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image exceeds the 5 MB limit.",
        )

    # Basic magic-byte check for raster images
    if ext == ".png" and not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise HTTPException(status_code=400, detail="File content does not match PNG format.")
    if ext in {".jpg", ".jpeg"} and not data.startswith(b"\xff\xd8\xff"):
        raise HTTPException(status_code=400, detail="File content does not match JPEG format.")
    if ext == ".webp" and not (data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
        raise HTTPException(status_code=400, detail="File content does not match WEBP format.")
    if ext == ".svg" and b"<svg" not in data[:512].lower():
        raise HTTPException(status_code=400, detail="File content does not match SVG format.")

    target_name = f"{uuid.uuid4().hex}{ext}"
    target_path = settings.UPLOAD_DIR / subdir / target_name
    target_path.write_bytes(data)
    return f"/uploads/{subdir}/{target_name}"


async def save_resume_upload(file: UploadFile) -> tuple[str, str]:
    ensure_upload_dirs()
    original_name = Path(file.filename or "Resume.pdf").name
    ext = Path(original_name).suffix.lower()
    if ext != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume must be a PDF file.",
        )
    if file.content_type and file.content_type.lower() not in {"application/pdf", "application/x-pdf"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MIME type. Expected application/pdf.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded PDF is empty.")
    if len(data) > settings.MAX_RESUME_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Resume PDF exceeds the 10 MB limit.",
        )
    if not data.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="File content is not a valid PDF.")

    safe_stem = re.sub(r"[^a-zA-Z0-9_-]+", "_", Path(original_name).stem).strip("_") or "Resume"
    target_name = f"{safe_stem}_{uuid.uuid4().hex[:8]}.pdf"
    target_path = settings.UPLOAD_DIR / "resume" / target_name
    target_path.write_bytes(data)
    return f"/uploads/resume/{target_name}", original_name
