from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import close_mongo_connection, connect_to_mongo
from app.routes import admin, auth, public
from app.seed import seed_initial_data
from app.utils.files import ensure_upload_dirs


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_upload_dirs()
    db = await connect_to_mongo()
    await seed_initial_data(db)
    yield
    await close_mongo_connection()


app = FastAPI(
    title="THOWFEEK.N Portfolio API",
    version="1.0.0",
    description="FastAPI + MongoDB backend for Thowfeek.N dynamic developer portfolio and admin CMS.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ensure_upload_dirs()
app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")

app.include_router(public.router)
app.include_router(auth.router)
app.include_router(admin.router)
