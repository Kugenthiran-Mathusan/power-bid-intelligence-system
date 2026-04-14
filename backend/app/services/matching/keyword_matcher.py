from typing import List, Tuple


def calculate_keyword_score(text: str, focus_keywords: List[str]) -> Tuple[float, List[str]]:
    """
    Simple keyword score:
    score = matched_keywords_count / total_keywords
    """
    if not text or not focus_keywords:
        return 0.0, []

    text_lower = text.lower()
    matched = []

    for keyword in focus_keywords:
        if keyword.lower() in text_lower:
            matched.append(keyword)

    score = len(matched) / len(focus_keywords)
    return round(score, 4), matched