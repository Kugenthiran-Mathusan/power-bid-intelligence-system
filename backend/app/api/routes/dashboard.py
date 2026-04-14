from fastapi import APIRouter
from app.db.mongo import get_database

router = APIRouter()


@router.get("/dashboard/stats")
async def get_dashboard_stats():
    db = get_database()

    total_opportunities = await db.opportunities.count_documents({})
    high_match = await db.opportunities.count_documents({"match_label": "High Match"})
    medium_match = await db.opportunities.count_documents({"match_label": "Medium Match"})
    low_match = await db.opportunities.count_documents({"match_label": "Low Match"})

    urgent_count = await db.opportunities.count_documents({"urgency": "urgent"})
    upcoming_count = await db.opportunities.count_documents({"urgency": "upcoming"})
    safe_count = await db.opportunities.count_documents({"urgency": "safe"})
    expired_count = await db.opportunities.count_documents({"urgency": "expired"})

    new_count = await db.opportunities.count_documents({"status": "New"})
    reviewed_count = await db.opportunities.count_documents({"status": "Reviewed"})
    shortlisted_count = await db.opportunities.count_documents({"status": "Shortlisted"})
    ignored_count = await db.opportunities.count_documents({"status": "Ignored"})

    top_opportunities = []
    async for item in db.opportunities.find().sort("final_score", -1).limit(5):
        top_opportunities.append({
            "id": str(item["_id"]),
            "title": item.get("title"),
            "agency": item.get("agency"),
            "final_score": item.get("final_score", 0.0),
            "match_label": item.get("match_label", "Low Match"),
            "urgency": item.get("urgency", "safe"),
            "status": item.get("status", "New"),
        })

    latest_scan = await db.scan_logs.find_one(sort=[("started_at", -1)])

    return {
        "status": "ok",
        "data": {
            "totals": {
                "total_opportunities": total_opportunities,
                "high_match": high_match,
                "medium_match": medium_match,
                "low_match": low_match,
            },
            "urgency": {
                "urgent": urgent_count,
                "upcoming": upcoming_count,
                "safe": safe_count,
                "expired": expired_count,
            },
            "review_status": {
                "new": new_count,
                "reviewed": reviewed_count,
                "shortlisted": shortlisted_count,
                "ignored": ignored_count,
            },
            "top_opportunities": top_opportunities,
            "latest_scan": {
                "source_name": latest_scan.get("source_name") if latest_scan else None,
                "scan_status": latest_scan.get("scan_status") if latest_scan else None,
                "items_fetched": latest_scan.get("items_fetched") if latest_scan else 0,
                "items_saved": latest_scan.get("items_saved") if latest_scan else 0,
                "items_updated": latest_scan.get("items_updated") if latest_scan else 0,
                "started_at": latest_scan.get("started_at") if latest_scan else None,
                "finished_at": latest_scan.get("finished_at") if latest_scan else None,
            }
        }
    }