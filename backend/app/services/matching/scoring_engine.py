def calculate_final_score(
    keyword_score: float,
    semantic_score: float,
    bonus_score: float,
    keyword_weight: float,
    semantic_weight: float,
    bonus_weight: float
) -> float:
    final_score = (
        keyword_score * keyword_weight +
        semantic_score * semantic_weight +
        bonus_score * bonus_weight
    )
    return round(final_score, 4)


def get_match_label(final_score: float) -> str:
    score_100 = final_score * 100

    if score_100 >= 80:
        return "High Match"
    elif score_100 >= 60:
        return "Medium Match"
    return "Low Match"