from pydantic import BaseModel


class OpportunityStatusUpdate(BaseModel):
    status: str