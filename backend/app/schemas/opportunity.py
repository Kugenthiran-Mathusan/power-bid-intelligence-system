from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class OpportunityBase(BaseModel):
    source: str
    source_type: str = "procurement_portal"
    external_id: Optional[str] = None
    title: str
    agency: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    budget: Optional[str] = None
    submission_deadline: Optional[datetime] = None
    eligibility_requirements: Optional[str] = None
    country: Optional[str] = None
    notice_url: str

    keyword_score: float = 0.0
    semantic_score: float = 0.0
    bonus_score: float = 0.0
    final_score: float = 0.0

    matched_keywords: List[str] = []
    why_matched: Optional[str] = None
    match_label: str = "Low Match"

    status: str = "New"
    urgency: str = "safe"

    published_date: Optional[datetime] = None
    scanned_at: datetime = Field(default_factory=datetime.utcnow)
    
    raw_payload: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class OpportunityCreate(OpportunityBase):
    pass


class OpportunityResponse(OpportunityBase):
    id: str