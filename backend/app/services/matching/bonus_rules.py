def calculate_bonus_score(title: str, agency: str, source: str) -> float:
    bonus = 0.0

    title_lower = (title or "").lower()
    agency_lower = (agency or "").lower()
    source_lower = (source or "").lower()

    defense_words = ["defense", "military", "army", "navy", "air force", "dod"]
    power_words = ["power", "energy", "battery", "microgrid", "resilience", "hybrid"]

    if any(word in title_lower for word in power_words):
        bonus += 0.03

    if any(word in agency_lower for word in defense_words):
        bonus += 0.04

    if source_lower == "sam_gov":
        bonus += 0.01

    return round(min(bonus, 0.1), 4)