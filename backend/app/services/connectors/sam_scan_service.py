from datetime import datetime
from app.db.mongo import get_database
from app.services.connectors.sam_connector import fetch_sam_opportunities
from app.services.normalization.opportunity_normalizer import normalize_sam_opportunity


async def run_sam_scan(keyword: str = "energy", limit: int = 10):
    db = get_database()

    raw_items = await fetch_sam_opportunities(keyword=keyword, limit=limit)

    fetched_count = len(raw_items)
    saved_count = 0
    updated_count = 0

    for raw in raw_items:
        normalized = normalize_sam_opportunity(raw)

        existing = await db.opportunities.find_one({
            "source": normalized["source"],
            "external_id": normalized["external_id"]
        })

        if existing:
            normalized["updated_at"] = datetime.utcnow()
            await db.opportunities.update_one(
                {"_id": existing["_id"]},
                {"$set": normalized}
            )
            updated_count += 1
        else:
            await db.opportunities.insert_one(normalized)
            saved_count += 1

    scan_log = {
        "source_name": "sam_gov",
        "scan_status": "success",
        "items_fetched": fetched_count,
        "items_saved": saved_count,
        "items_updated": updated_count,
        "error_message": None,
        "started_at": datetime.utcnow(),
        "finished_at": datetime.utcnow(),
    }

    await db.scan_logs.insert_one(scan_log)

    return {
        "source": "sam_gov",
        "items_fetched": fetched_count,
        "items_saved": saved_count,
        "items_updated": updated_count
    }