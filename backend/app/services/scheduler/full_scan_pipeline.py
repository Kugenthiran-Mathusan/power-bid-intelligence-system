from datetime import datetime
from app.db.mongo import get_database
from app.services.connectors.sam_scan_service import run_sam_scan
from app.services.matching.match_pipeline import run_matching_for_all_opportunities


async def run_full_pipeline(keyword: str = "energy", limit: int = 10):
    db = get_database()
    started_at = datetime.utcnow()

    pipeline_log = {
        "source_name": "full_pipeline",
        "scan_status": "running",
        "items_fetched": 0,
        "items_saved": 0,
        "items_updated": 0,
        "error_message": None,
        "started_at": started_at,
        "finished_at": None,
    }

    inserted = await db.scan_logs.insert_one(pipeline_log)

    try:
        sam_result = await run_sam_scan(keyword=keyword, limit=limit)
        match_result = await run_matching_for_all_opportunities()

        finished_at = datetime.utcnow()

        await db.scan_logs.update_one(
            {"_id": inserted.inserted_id},
            {
                "$set": {
                    "scan_status": "success",
                    "items_fetched": sam_result.get("items_fetched", 0),
                    "items_saved": sam_result.get("items_saved", 0),
                    "items_updated": sam_result.get("items_updated", 0),
                    "finished_at": finished_at,
                    "pipeline_result": {
                        "matching_updated_count": match_result.get("updated_count", 0)
                    }
                }
            }
        )

        return {
            "source": "full_pipeline",
            "scan_result": sam_result,
            "matching_result": match_result
        }

    except Exception as e:
        finished_at = datetime.utcnow()

        await db.scan_logs.update_one(
            {"_id": inserted.inserted_id},
            {
                "$set": {
                    "scan_status": "failed",
                    "error_message": str(e),
                    "finished_at": finished_at,
                }
            }
        )
        raise