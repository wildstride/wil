# -------------------------------------------------------
# 🧠 Wildstride AI Profile Content Filter Schema
# -------------------------------------------------------

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ProfileFilterRequest(BaseModel):
    """Request model for AI profile content filtering."""

    content: str = Field(
        ...,
        description="The raw user-generated text content to analyze (bio, comment, etc.)"
    )
    language: Optional[str] = Field(
        default="en",
        description="Language code of the content (e.g., 'en', 'hi', 'es'). Used for multilingual detection."
    )

    class Config:
        json_schema_extra = {
            "example": {
                "content": "Hey everyone! I'm excited to join Wildstride and find hiking buddies.",
                "language": "en"
            }
        }


class ProfileFilterResponse(BaseModel):
    """Response model returned after AI content analysis."""

    is_clean: bool = Field(..., description="Indicates whether the text passed the AI safety check")
    confidence_score: Optional[float] = Field(
        None,
        description="AI confidence score (0–1) for the prediction"
    )
    reason: str = Field(
        ...,
        description="Reason for classification (e.g., 'clean', 'contains offensive language', 'spam detected')"
    )
    detected_categories: Optional[List[str]] = Field(
        None,
        description="List of detected categories or labels (e.g., ['toxicity', 'harassment'])"
    )
    timestamp: Optional[datetime] = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when this content was analyzed"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "is_clean": True,
                "confidence_score": 0.97,
                "reason": "Clean text — no offensive or spam indicators found",
                "detected_categories": [],
                "timestamp": "2025-10-28T18:45:00Z"
            }
        }
