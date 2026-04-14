from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ScanLogCreate(BaseModel):
    source_name: str
    scan_status: str
    items_fetched: int = 0
    items_saved: int = 0
    items_updated: int = 0
    error_message: Optional[str] = None
    started_at: datetime = Field(default_factory=datetime.utcnow)
    finished_at: Optional[datetime] = None


class ScanLogResponse(ScanLogCreate):
    id: str