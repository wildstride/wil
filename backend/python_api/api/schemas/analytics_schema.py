# -------------------------------------------------------
# 📊 Wildstride Analytics Schema
# -------------------------------------------------------

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class AnalyticsResponse(BaseModel):
    """Response model for user engagement analytics."""

    trip_participation: int = Field(..., description="Number of trips the user has participated in")
    message_activity: int = Field(..., description="Total number of chat messages sent by the user")
    buddy_interactions: int = Field(..., description="Total buddy connections or match interactions")
    engagement_score: Optional[float] = Field(
        None, description="Composite engagement score (0–1) computed by AI model"
    )
    last_updated: Optional[datetime] = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when analytics were last updated"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "trip_participation": 12,
                "message_activity": 45,
                "buddy_interactions": 20,
                "engagement_score": 0.82,
                "last_updated": "2025-10-28T18:45:00Z"
            }
        }
