from datetime import datetime
from typing import Dict, Any


def safe_parse_date(date_str: str | None):
    if not date_str:
        return None

    possible_formats = [
        "%Y-%m-%d",
        "%m/%d/%Y",
        "%Y-%m-%d %H:%M:%S",
        "%Y-%m-%dT%H:%M:%S",
        "%Y-%m-%dT%H:%M:%S.%fZ",
    ]

    for fmt in possible_formats:
        try:
            return datetime.strptime(date_str, fmt)
        except ValueError:
            continue

    return None


def normalize_sam_opportunity(raw: Dict[str, Any]) -> Dict[str, Any]:
    title = raw.get("title") or "Untitled Opportunity"
    description = raw.get("description") or ""
    summary = description if description else (raw.get("solicitationNumber") or "")
    agency = raw.get("fullParentPathName") or raw.get("organizationType") or "Unknown Agency"

    external_id = raw.get("noticeId") or raw.get("solicitationNumber")
    notice_url = raw.get("uiLink") or ""

    posted_date = safe_parse_date(raw.get("postedDate"))
    deadline = safe_parse_date(raw.get("reponseDeadLine"))  # API uses this spelling

    award_amount = None
    data_section = raw.get("data", {})
    if isinstance(data_section, dict):
        award = data_section.get("award", {})
        if isinstance(award, dict):
            award_amount = award.get("amount")

    return {
        "source": "sam_gov",
        "source_type": "procurement_portal",
        "external_id": external_id,
        "title": title,
        "agency": agency,
        "summary": summary,
        "description": description,
        "budget": str(award_amount) if award_amount is not None else None,
        "submission_deadline": deadline,
        "eligibility_requirements": raw.get("setAside"),
        "country": "USA",
        "notice_url": notice_url,
        "keyword_score": 0.0,
        "semantic_score": 0.0,
        "bonus_score": 0.0,
        "final_score": 0.0,
        "matched_keywords": [],
        "why_matched": None,
        "match_label": "Low Match",
        "status": "New",
        "urgency": "safe",
        "published_date": posted_date,
        "raw_payload": raw,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "scanned_at": datetime.utcnow(),
    }