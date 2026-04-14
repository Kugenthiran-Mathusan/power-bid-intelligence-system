from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.routes.health import router as health_router
from app.api.routes.db_test import router as db_test_router
from app.api.routes.opportunities import router as opportunity_router
from app.api.routes.settings import router as settings_router
from app.api.routes.scan_logs import router as scan_log_router
from app.api.routes.scans import router as scans_router
from app.api.routes.matching import router as matching_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.source_health import router as source_health_router
from app.api.routes.pipeline import router as pipeline_router
from app.core.config import settings
from app.services.scheduler.scheduler_service import start_scheduler, shutdown_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield
    shutdown_scheduler()


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(db_test_router, prefix="/api")
app.include_router(opportunity_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(scan_log_router, prefix="/api")
app.include_router(scans_router, prefix="/api")
app.include_router(matching_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(source_health_router, prefix="/api")
app.include_router(pipeline_router, prefix="/api")


@app.get("/")
def root():
    return {
        "message": f"Welcome to {settings.app_name} API"
    }