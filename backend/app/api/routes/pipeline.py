from fastapi import APIRouter, Query
from app.services.scheduler.full_scan_pipeline import run_full_pipeline

router = APIRouter()


@router.post("/pipeline/run")
async def run_pipeline(
    keyword: str = Query(default="energy"),
    limit: int = Query(default=10)
):
    result = await run_full_pipeline(keyword=keyword, limit=limit)

    return {
        "status": "ok",
        "message": "Full pipeline completed successfully",
        "data": result
    }