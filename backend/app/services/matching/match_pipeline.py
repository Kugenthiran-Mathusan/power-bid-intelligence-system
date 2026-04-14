from datetime import datetime
from app.db.mongo import get_database
from app.services.matching.keyword_matcher import calculate_keyword_score
from app.services.matching.semantic_matcher import calculate_semantic_score
from app.services.matching.scoring_engine import calculate_final_score, get_match_label
from app.services.matching.bonus_rules import calculate_bonus_score
from app.services.matching.urgency_helper import calculate_urgency

async def run_matching_for_all_opportunities():
    db = get_database()

    settings_doc = await db.settings.find_one()
    if not settings_doc:
        raise ValueError("Settings document not found")

    focus_keywords = settings_doc.get("focus_keywords", [])
    keyword_weight = settings_doc.get("keyword_weight", 0.4)
    semantic_weight = settings_doc.get("semantic_weight", 0.5)
    bonus_weight = settings_doc.get("bonus_weight", 0.1)

    company_profile_text = " ".join(focus_keywords)

    updated_count = 0

    async for opp in db.opportunities.find():
        title = opp.get("title", "")
        summary = opp.get("summary", "")
        description = opp.get("description", "")
        agency = opp.get("agency", "")
        source = opp.get("source", "")

        full_text = f"{title} {summary} {description}"

        keyword_score, matched_keywords = calculate_keyword_score(full_text, focus_keywords)
        semantic_score = calculate_semantic_score(full_text, company_profile_text)
        bonus_score = calculate_bonus_score(title, agency, source)

        final_score = calculate_final_score(
            keyword_score=keyword_score,
            semantic_score=semantic_score,
            bonus_score=bonus_score,
            keyword_weight=keyword_weight,
            semantic_weight=semantic_weight,
            bonus_weight=bonus_weight,
        )

        match_label = get_match_label(final_score)
        urgency = calculate_urgency(opp.get("submission_deadline"))

        why_matched = (
            f"Matched keywords: {', '.join(matched_keywords) if matched_keywords else 'none'}; "
            f"semantic similarity with DFM Power profile is {semantic_score}; "
            f"final weighted score is {final_score}."
        )

        await db.opportunities.update_one(
            {"_id": opp["_id"]},
            {
                "$set": {
                    "keyword_score": keyword_score,
                    "semantic_score": semantic_score,
                    "bonus_score": bonus_score,
                    "final_score": final_score,
                    "matched_keywords": matched_keywords,
                    "why_matched": why_matched,
                    "match_label": match_label,
                    "updated_at": datetime.utcnow(),
                    "urgency": urgency,
                }
            }
        )

        updated_count += 1

    return {
        "updated_count": updated_count
    }