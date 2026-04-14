from fastapi import APIRouter, Query
from app.services.connectors.sam_scan_service import run_sam_scan

router = APIRouter()


@router.post("/scans/run-sam")
async def scan_sam(
    keyword: str = Query(default="energy"),
    limit: int = Query(default=10)
):
    result = await run_sam_scan(keyword=keyword, limit=limit)

    return {
        "status": "ok",
        "message": "SAM scan completed successfully",
        "data": result
    }