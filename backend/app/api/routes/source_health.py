from fastapi import APIRouter
from app.db.mongo import get_database

router = APIRouter()


@router.get("/sources/health")
async def get_source_health():
    db = get_database()

    sources = ["sam_gov", "full_pipeline"]
    results = []

    for source in sources:
        latest = await db.scan_logs.find_one(
            {"source_name": source},
            sort=[("started_at", -1)]
        )

        if latest:
            results.append({
                "source_name": source,
                "last_status": latest.get("scan_status"),
                "last_started_at": latest.get("started_at"),
                "last_finished_at": latest.get("finished_at"),
                "last_error": latest.get("error_message"),
                "items_fetched": latest.get("items_fetched", 0),
                "items_saved": latest.get("items_saved", 0),
                "items_updated": latest.get("items_updated", 0),
            })
        else:
            results.append({
                "source_name": source,
                "last_status": "never_run",
                "last_started_at": None,
                "last_finished_at": None,
                "last_error": None,
                "items_fetched": 0,
                "items_saved": 0,
                "items_updated": 0,
            })

    return {
        "status": "ok",
        "data": results
    }