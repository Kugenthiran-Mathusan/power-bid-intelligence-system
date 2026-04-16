from datetime import datetime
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


@router.put("/settings")
async def update_settings(payload: dict):
    db = get_database()

    existing = await db.settings.find_one()
    if not existing:
        raise HTTPException(status_code=404, detail="Settings document not found")

    keyword_weight = payload.get("keyword_weight", existing.get("keyword_weight", 0.4))
    semantic_weight = payload.get("semantic_weight", existing.get("semantic_weight", 0.5))
    bonus_weight = payload.get("bonus_weight", existing.get("bonus_weight", 0.1))

    total_weight = keyword_weight + semantic_weight + bonus_weight
    if round(total_weight, 4) != 1.0:
        raise HTTPException(
            status_code=400,
            detail="keyword_weight + semantic_weight + bonus_weight must equal 1.0"
        )

    match_threshold = payload.get("match_threshold", existing.get("match_threshold", 0.6))
    if not (0 <= match_threshold <= 1):
        raise HTTPException(status_code=400, detail="match_threshold must be between 0 and 1")

    payload["updated_at"] = datetime.utcnow()

    await db.settings.update_one(
        {"_id": existing["_id"]},
        {"$set": payload}
    )

    updated = await db.settings.find_one({"_id": existing["_id"]})
    updated["id"] = str(updated["_id"])
    del updated["_id"]

    return {
        "status": "ok",
        "message": "Settings updated successfully",
        "data": updated
    }
