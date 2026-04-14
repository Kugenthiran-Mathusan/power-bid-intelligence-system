from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId

from app.db.mongo import get_database
from app.schemas.opportunity import OpportunityCreate
from app.schemas.status_update import OpportunityStatusUpdate
from app.models.opportunity import opportunity_helper

router = APIRouter()


@router.post("/opportunities")
async def create_opportunity(opportunity: OpportunityCreate):
    db = get_database()

    opportunity_dict = opportunity.model_dump()
    result = await db.opportunities.insert_one(opportunity_dict)

    created_opportunity = await db.opportunities.find_one({"_id": result.inserted_id})

    return {
        "status": "ok",
        "message": "Opportunity created successfully",
        "data": opportunity_helper(created_opportunity)
    }


@router.get("/opportunities")
async def list_opportunities(
    source: str | None = Query(default=None),
    status: str | None = Query(default=None),
    match_label: str | None = Query(default=None),
    urgency: str | None = Query(default=None),
    min_score: float | None = Query(default=None),
    keyword: str | None = Query(default=None),
):
    db = get_database()

    query = {}

    if source:
        query["source"] = source

    if status:
        query["status"] = status

    if match_label:
        query["match_label"] = match_label

    if urgency:
        query["urgency"] = urgency

    if min_score is not None:
        query["final_score"] = {"$gte": min_score}

    if keyword:
        query["$or"] = [
            {"title": {"$regex": keyword, "$options": "i"}},
            {"summary": {"$regex": keyword, "$options": "i"}},
            {"description": {"$regex": keyword, "$options": "i"}},
            {"agency": {"$regex": keyword, "$options": "i"}},
        ]

    opportunities = []
    async for item in db.opportunities.find(query).sort("final_score", -1):
        opportunities.append(opportunity_helper(item))

    return {
        "status": "ok",
        "count": len(opportunities),
        "data": opportunities
    }


@router.get("/opportunities/{opportunity_id}")
async def get_opportunity(opportunity_id: str):
    db = get_database()

    if not ObjectId.is_valid(opportunity_id):
        raise HTTPException(status_code=400, detail="Invalid opportunity ID")

    item = await db.opportunities.find_one({"_id": ObjectId(opportunity_id)})

    if not item:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    return {
        "status": "ok",
        "data": opportunity_helper(item)
    }


@router.patch("/opportunities/{opportunity_id}/status")
async def update_opportunity_status(opportunity_id: str, payload: OpportunityStatusUpdate):
    db = get_database()

    if not ObjectId.is_valid(opportunity_id):
        raise HTTPException(status_code=400, detail="Invalid opportunity ID")

    allowed_statuses = ["New", "Reviewed", "Shortlisted", "Ignored"]
    if payload.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid status value")

    result = await db.opportunities.update_one(
        {"_id": ObjectId(opportunity_id)},
        {"$set": {"status": payload.status}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    updated_item = await db.opportunities.find_one({"_id": ObjectId(opportunity_id)})

    return {
        "status": "ok",
        "message": "Opportunity status updated successfully",
        "data": opportunity_helper(updated_item)
    }