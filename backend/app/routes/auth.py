from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.config import settings
from app.database import get_db, utc_now
from app.models import AdminLoginRequest, AdminPasswordChangeRequest
from app.security import (
    create_access_token,
    get_current_admin,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
async def admin_login(payload: AdminLoginRequest, response: Response):
    db = get_db()
    admin = await db.admin_users.find_one({"email": payload.email.lower().strip()})
    if not admin or not verify_password(payload.password, admin.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not admin.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is disabled.",
        )

    token = create_access_token(
        subject=admin["email"],
        extra={"name": admin.get("name", "Admin")},
    )
    response.set_cookie(
        key="admin_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,  # Set True behind HTTPS in production if using cross-site cookies
        max_age=settings.JWT_EXPIRE_MINUTES * 60,
        path="/",
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "admin": {
            "id": str(admin["_id"]),
            "email": admin["email"],
            "name": admin.get("name", "Admin"),
        },
    }


@router.post("/logout")
async def admin_logout(response: Response):
    response.delete_cookie(key="admin_token", path="/")
    return {"message": "Signed out successfully."}


@router.get("/me")
async def get_admin_me(admin: dict = Depends(get_current_admin)):
    return {"admin": admin}


@router.post("/change-password")
async def change_password(
    payload: AdminPasswordChangeRequest,
    admin: dict = Depends(get_current_admin),
):
    db = get_db()
    record = await db.admin_users.find_one({"email": admin["email"]})
    if not record or not verify_password(
        payload.current_password, record.get("password_hash", "")
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    await db.admin_users.update_one(
        {"_id": record["_id"]},
        {
            "$set": {
                "password_hash": hash_password(payload.new_password),
                "updated_at": utc_now(),
            }
        },
    )
    return {"message": "Password updated successfully."}
