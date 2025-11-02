# -------------------------------------------------------
# 🧭 Wildstride Buddy Matching Schema
# -------------------------------------------------------

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class BuddyMatchRequest(BaseModel):
    """Request model for finding compatible buddies based on preferences and location."""

    user_id: str = Field(..., description="Unique user ID making the match request")
    preferences: List[str] = Field(..., description="List of user interests or activity preferences")
    latitude: float = Field(..., description="Current latitude of the user")
    longitude: float = Field(..., description="Current longitude of the user")
    radius_km: float = Field(..., description="Search radius for buddy matching in kilometers")

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "usr_123",
                "preferences": ["hiking", "photography", "camping"],
                "latitude": 12.9716,
                "longitude": 77.5946,
                "radius_km": 50.0
            }
        }


class BuddyMatchItem(BaseModel):
    """Single buddy match entry."""

    buddy_id: str = Field(..., description="Matched buddy's unique user ID")
    name: Optional[str] = Field(None, description="Matched buddy's display name")
    distance_km: Optional[float] = Field(None, description="Distance to matched buddy in kilometers")
    score: float = Field(..., description="Similarity or compatibility score between 0–1")
    match_reason: Optional[str] = Field(None, description="Explanation of why this match was suggested (e.g., shared interests, proximity)")
    common_interests: Optional[List[str]] = Field(None, description="List of overlapping interests with matched buddy")
    last_active: Optional[datetime] = Field(None, description="Last time this user was active")

    class Config:
        json_schema_extra = {
            "example": {
                "buddy_id": "usr_789",
                "name": "Arjun Mehta",
                "distance_km": 12.4,
                "score": 0.91,
                "match_reason": "Shared interest in hiking and photography within 15 km",
                "common_interests": ["hiking", "photography"],
                "last_active": "2025-10-28T09:30:00Z"
            }
        }


class BuddyMatchResponse(BaseModel):
    """Response model for AI buddy match results."""

    buddies: List[BuddyMatchItem] = Field(..., description="List of top AI-recommended buddy matches")
    cached: bool = Field(False, description="Indicates if the result came from cache for faster response")
    total_results: Optional[int] = Field(None, description="Total number of buddies found in the query radius")
    model_version: Optional[str] = Field(None, description="Version of the AI matching model used")

    class Config:
        json_schema_extra = {
            "example": {
                "buddies": [
                    {
                        "buddy_id": "usr_789",
                        "name": "Arjun Mehta",
                        "distance_km": 12.4,
                        "score": 0.91,
                        "match_reason": "Shared hiking trips and proximity within 15 km",
                        "common_interests": ["hiking", "camping"],
                        "last_active": "2025-10-28T09:30:00Z"
                    }
                ],
                "cached": False,
                "total_results": 1,
                "model_version": "v1.2.0"
            }
        }
