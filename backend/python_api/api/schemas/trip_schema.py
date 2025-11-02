# -------------------------------------------------------
# 🌍 Wildstride Trip Recommendation Schema
# -------------------------------------------------------

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class TripRecommendationItem(BaseModel):
    """Single AI-recommended trip item."""

    trip_id: str = Field(..., description="Unique ID of the recommended trip")
    title: Optional[str] = Field(None, description="Title or name of the trip")
    destination: Optional[str] = Field(None, description="Trip destination or region")
    score: float = Field(..., description="Relevance or similarity score between 0–1")
    distance_km: Optional[float] = Field(None, description="Approximate distance from user’s current location")
    match_reason: Optional[str] = Field(
        None,
        description="Explanation of why this trip was recommended (e.g., 'similar activity interests', 'popular among matched buddies')"
    )
    common_tags: Optional[List[str]] = Field(
        None,
        description="List of overlapping tags or features between user interests and the trip"
    )
    start_date: Optional[datetime] = Field(None, description="Trip start date, if applicable")
    end_date: Optional[datetime] = Field(None, description="Trip end date, if applicable")

    class Config:
        json_schema_extra = {
            "example": {
                "trip_id": "trip_456",
                "title": "Himalayan Adventure Trek",
                "destination": "Manali, Himachal Pradesh",
                "score": 0.89,
                "distance_km": 142.5,
                "match_reason": "Matches your interest in trekking and mountain photography",
                "common_tags": ["trekking", "mountains", "nature"],
                "start_date": "2025-11-12T07:00:00Z",
                "end_date": "2025-11-18T18:00:00Z"
            }
        }


class TripRecommendationResponse(BaseModel):
    """Response model for AI trip recommendations."""

    trips: List[TripRecommendationItem] = Field(..., description="List of AI-recommended trips")
    cached: bool = Field(False, description="Indicates if results were served from cache for faster response")
    total_results: Optional[int] = Field(None, description="Total number of trips found in this recommendation set")
    model_version: Optional[str] = Field(None, description="Version of the AI recommendation model used")
    generated_at: Optional[datetime] = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when recommendations were generated"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "trips": [
                    {
                        "trip_id": "trip_456",
                        "title": "Himalayan Adventure Trek",
                        "destination": "Manali, Himachal Pradesh",
                        "score": 0.89,
                        "distance_km": 142.5,
                        "match_reason": "Based on your interest in trekking and camping",
                        "common_tags": ["trekking", "camping", "mountains"],
                        "start_date": "2025-11-12T07:00:00Z",
                        "end_date": "2025-11-18T18:00:00Z"
                    }
                ],
                "cached": False,
                "total_results": 1,
                "model_version": "v1.3.0",
                "generated_at": "2025-10-28T18:50:00Z"
            }
        }
