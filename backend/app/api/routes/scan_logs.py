from fastapi import APIRouter
from app.db.mongo import get_database
from app.schemas.scan_log import ScanLogCreate
from app.models.scan_log import scan_log_helper

router = APIRouter()


@router.post("/scan-logs")
async def create_scan_log(scan_log: ScanLogCreate):
    db = get_database()

    scan_log_dict = scan_log.model_dump()
    result = await db.scan_logs.insert_one(scan_log_dict)

    created_log = await db.scan_logs.find_one({"_id": result.inserted_id})

    return {
        "status": "ok",
        "message": "Scan log created successfully",
        "data": scan_log_helper(created_log)
    }



@router.get("/scan-logs")
async def list_scan_logs():
    db = get_database()

    logs = []
    async for item in db.scan_logs.find().sort("started_at", -1).limit(50):
        logs.append(scan_log_helper(item))

    return {
        "status": "ok",
        "count": len(logs),
        "data": logs
    }