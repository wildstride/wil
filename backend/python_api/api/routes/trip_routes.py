# -------------------------------------------------------
# 🏞️ Wildstride Trip Recommendation Routes (Production-Ready)
# -------------------------------------------------------

from fastapi import APIRouter, Depends, HTTPException, status, Query
from api.schemas.trip_schema import TripRecommendationResponse
from services.recommendation_service import get_trip_recommendations
from core.security import verify_jwt
from core.logger import logger


# -------------------------------------------------------
# ⚙️ Router Definition
# -------------------------------------------------------
router = APIRouter(
    tags=["Trip Recommendation"],
)


# -------------------------------------------------------
# ✈️ Trip Recommendation Endpoint
# -------------------------------------------------------
@router.get(
    "/recommended",
    response_model=TripRecommendationResponse,
    summary="Get AI-powered trip recommendations",
    description="""
    Provides **personalized trip suggestions** using AI similarity scoring  
    and collaborative filtering across traveler profiles and destinations.

    Recommendations are based on:
    - Shared travel interests and trip tags  
    - Geographic affinity to destinations  
    - Historical trip participation and engagement  

    🔐 **Requires a valid JWT token.**
    """,
)
async def recommended_trips(
    user_id: str = Query(..., description="The unique ID of the requesting user."),
    user=Depends(verify_jwt),
):
    """
    Endpoint: `GET /api/trips/recommended`

    ✅ Returns top AI-generated trip recommendations for the authenticated user.  
    Enforces JWT ownership to prevent unauthorized access.
    """
    try:
        # -------------------------------------------------------
        # 🔒 Authorization Validation
        # -------------------------------------------------------
        token_user_id = user.get("user_id") or user.get("sub")
        if not token_user_id:
            logger.warning("🚫 Missing user_id or sub in JWT token.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Unauthorized: Invalid or missing user ID in token.",
            )

        if str(token_user_id) != str(user_id):
            logger.warning(
                f"🚫 Forbidden trip recommendation access — token={token_user_id}, query={user_id}"
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden: You may only access your own trip recommendations.",
            )

        logger.info(f"🌍 Generating trip recommendations for user: {user_id}")

        # -------------------------------------------------------
        # 🧠 Fetch AI Recommendations
        # -------------------------------------------------------
        response = await get_trip_recommendations(user_id)

        if not response or not getattr(response, "trips", None):
            logger.warning(f"⚠️ No recommendations found for user {user_id}.")
            return TripRecommendationResponse(
                trips=[],
                cached=False,
                total_results=0,
                model_version="v1.3.0",
            )

        # -------------------------------------------------------
        # ✅ Structured Successful Response
        # -------------------------------------------------------
        logger.info(f"✅ Successfully generated {len(response.trips)} trip recommendations.")
        return TripRecommendationResponse(
            trips=getattr(response, "trips", []),
            cached=getattr(response, "cached", False),
            model_version=getattr(response, "model_version", "v1.3.0"),
            total_results=len(getattr(response, "trips", [])),
        )

    except HTTPException:
        raise  # Preserve FastAPI-native exceptions

    except Exception as e:
        logger.exception(f"❌ Trip recommendation generation failed for {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while generating trip recommendations.",
        )
