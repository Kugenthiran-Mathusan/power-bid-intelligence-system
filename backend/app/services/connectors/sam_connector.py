import httpx
from datetime import datetime, timedelta
from typing import List, Dict, Any
from app.core.config import settings

SAM_BASE_URL = "https://api.sam.gov/opportunities/v2/search"


def format_mmddyyyy(dt: datetime) -> str:
    return dt.strftime("%m/%d/%Y")


async def fetch_sam_opportunities(
    keyword: str = "energy",
    limit: int = 10,
    offset: int = 0,
    days_back: int = 30
) -> List[Dict[str, Any]]:
    today = datetime.utcnow()
    posted_to = format_mmddyyyy(today)
    posted_from = format_mmddyyyy(today - timedelta(days=days_back))

    params = {
        "api_key": settings.sam_api_key,
        "limit": limit,
        "offset": offset,
        "postedFrom": posted_from,
        "postedTo": posted_to,
        "title": keyword
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(SAM_BASE_URL, params=params)
        response.raise_for_status()
        data = response.json()

    return data.get("opportunitiesData", [])