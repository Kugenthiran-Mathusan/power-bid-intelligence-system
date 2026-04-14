from fastapi import APIRouter
from app.services.matching.match_pipeline import run_matching_for_all_opportunities

router = APIRouter()


@router.post("/matching/run")
async def run_matching():
    result = await run_matching_for_all_opportunities()

    return {
        "status": "ok",
        "message": "Matching completed successfully",
        "data": result
    }