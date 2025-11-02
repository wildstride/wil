# -------------------------------------------------------
# 📊 Wildstride Analytics API Routes (Production-Ready)
# -------------------------------------------------------

from fastapi import APIRouter, Depends, HTTPException, status
from api.schemas.analytics_schema import AnalyticsResponse
from services.analytics_service import get_engagement_analytics
from core.security import verify_jwt
from core.logger import logger


# -------------------------------------------------------
# ⚙️ Router Definition
# -------------------------------------------------------
router = APIRouter(
    tags=["User Engagement & Analytics"],
)


# -------------------------------------------------------
# 📈 Engagement Analytics Endpoint
# -------------------------------------------------------
@router.get(
    "/engagement",
    response_model=AnalyticsResponse,
    summary="Get AI-driven engagement analytics",
    description="""
    Provides aggregated analytics on a user's engagement within Wildstride:

    **Includes:**
    - 🏞️ Total trip participation count  
    - 💬 Message activity and chat frequency  
    - 🤝 Buddy interactions and network growth  

    These insights help personalize recommendations and track retention trends.  
    🔐 **Requires a valid JWT token.**
    """,
)
async def engagement_analytics(user=Depends(verify_jwt)):
    """
    Endpoint: GET `/api/analytics/engagement`
    Returns AI-enhanced engagement analytics for the authenticated user.
    """
    try:
        # -------------------------------------------------------
        # 🔒 JWT Validation
        # -------------------------------------------------------
        user_id = user.get("user_id")
        if not user_id:
            logger.warning("🚫 Unauthorized analytics request — missing user_id in JWT.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Unauthorized: Invalid or missing user ID in token.",
            )

        logger.info(f"📊 Fetching engagement analytics for user: {user_id}")

        # -------------------------------------------------------
        # 📡 Fetch Aggregated Analytics (Pass user)
        # -------------------------------------------------------
        analytics = await get_engagement_analytics(user)

        # -------------------------------------------------------
        # ✅ Structured Success Response
        # -------------------------------------------------------
        return AnalyticsResponse(
            trip_participation=getattr(analytics, "trip_participation", 0),
            message_activity=getattr(analytics, "message_activity", 0),
            buddy_interactions=getattr(analytics, "buddy_interactions", 0),
            engagement_score=getattr(analytics, "engagement_score", 0.85),
            model_version=getattr(analytics, "model_version", "v1.3.0"),
            cached=getattr(analytics, "cached", False),
        )

    except HTTPException:
        raise  # Preserve FastAPI-native exceptions

    except Exception as e:
        logger.exception(
            f"❌ Analytics retrieval failed for user {user.get('user_id', 'unknown')}: {e}"
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while fetching engagement analytics.",
        )
