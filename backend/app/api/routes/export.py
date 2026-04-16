import csv
import io

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.db.mongo import get_database

router = APIRouter()


@router.get("/export/opportunities.csv")
async def export_opportunities_csv():
    db = get_database()

    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "id",
        "source",
        "title",
        "agency",
        "summary",
        "budget",
        "submission_deadline",
        "final_score",
        "match_label",
        "urgency",
        "status",
        "notice_url",
    ])

    async for item in db.opportunities.find().sort("final_score", -1):
        writer.writerow([
            str(item.get("_id")),
            item.get("source", ""),
            item.get("title", ""),
            item.get("agency", ""),
            item.get("summary", ""),
            item.get("budget", ""),
            item.get("submission_deadline", ""),
            item.get("final_score", 0),
            item.get("match_label", ""),
            item.get("urgency", ""),
            item.get("status", ""),
            item.get("notice_url", ""),
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=opportunities.csv"},
    )
