from contextlib import asynccontextmanager
import asyncio
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import close_mongo_connection, connect_to_mongo
from app.routes import admin, auth, public
from app.seed import seed_initial_data
from app.utils.files import ensure_upload_dirs


logger = logging.getLogger(__name__)


async def initialize_database() -> bool:
    try:
        db = await connect_to_mongo()
        await seed_initial_data(db)
        logger.info("MongoDB initialized successfully")
        return True
    except Exception as exc:
        logger.error("MongoDB unavailable: %s", exc)
        return False


async def ensure_database_loop() -> None:
    while True:
        if await initialize_database():
            return
        await asyncio.sleep(15)


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_upload_dirs()
    # Try connecting quickly, or continue retrying in background so uvicorn binds $PORT immediately
    db_task = asyncio.create_task(ensure_database_loop())
    try:
        await asyncio.wait_for(asyncio.shield(db_task), timeout=3.0)
    except asyncio.TimeoutError:
        logger.warning("MongoDB connection still in progress; binding HTTP port and retrying in background.")
    except Exception:
        pass
    try:
        yield
    finally:
        if not db_task.done():
            db_task.cancel()
            try:
                await db_task
            except asyncio.CancelledError:
                pass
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
