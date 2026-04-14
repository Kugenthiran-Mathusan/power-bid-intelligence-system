from pydantic import BaseModel
from typing import List
from datetime import datetime


class SystemSettings(BaseModel):
    company_name: str
    focus_keywords: List[str]
    match_threshold: float
    keyword_weight: float
    semantic_weight: float
    bonus_weight: float
    active_sources: List[str]
    scan_frequency_hours: int
    created_at: datetime
    updated_at: datetime