from fastapi import APIRouter, HTTPException
from app.db.mongo import get_database

router = APIRouter()


@router.get("/settings")
async def get_settings():
    db = get_database()

    settings_doc = await db.settings.find_one()

    if not settings_doc:
        raise HTTPException(status_code=404, detail="Settings document not found")

    settings_doc["id"] = str(settings_doc["_id"])
    del settings_doc["_id"]

    return {
        "status": "ok",
        "data": settings_doc
    }