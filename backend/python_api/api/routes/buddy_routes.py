# -------------------------------------------------------
# 🧭 Wildstride Buddy Matching Routes (Production-Ready)
# -------------------------------------------------------

from fastapi import APIRouter, Depends, HTTPException, status
from api.schemas.buddy_schema import BuddyMatchRequest, BuddyMatchResponse
from services.matching_service import get_buddy_recommendations
from core.security import verify_jwt
from core.logger import logger


# -------------------------------------------------------
# ⚙️ Router Definition
# -------------------------------------------------------
router = APIRouter(tags=["Buddy Matching"])


# -------------------------------------------------------
# 🤝 AI Buddy Matching Endpoint
# -------------------------------------------------------
@router.post(
    "/recommendations",
    response_model=BuddyMatchResponse,
    summary="Get AI-powered travel buddy recommendations",
    description="""
    Generates the **top 10 most compatible travel buddies or trip matches**
    using **AI similarity scoring** across shared interests, travel preferences,
    proximity, and past activity behavior.

    Recommendations are computed via **semantic embedding similarity**
    and cached in Redis for faster retrieval.

    🔐 **Requires a valid JWT token.**
    """,
)
async def match_buddies(req: BuddyMatchRequest, user=Depends(verify_jwt)):
    """
    Endpoint: `POST /api/match/recommendations`
    
    🧩 AI-driven matching service that recommends compatible buddies  
    based on user preferences and geolocation.
    """
    try:
        # -------------------------------------------------------
        # 🔒 JWT Authentication & Ownership Check
        # -------------------------------------------------------
        token_user_id = user.get("user_id") or user.get("sub")
        if not token_user_id:
            logger.warning("🚫 Unauthorized buddy match request — missing user_id in JWT.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Unauthorized: Invalid or missing user ID in token.",
            )

        # Prevent mismatched identity (security check)
        if str(token_user_id) != str(req.user_id):
            logger.warning(
                f"🚫 Forbidden: JWT user_id ({token_user_id}) does not match request user_id ({req.user_id})"
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden: You may only request matches for your own account.",
            )

        logger.info(f"🎯 Generating buddy recommendations for user: {req.user_id}")

        # -------------------------------------------------------
        # 🧠 AI Matching Service Call
        # -------------------------------------------------------
        response = await get_buddy_recommendations(req, user)

        # -------------------------------------------------------
        # ✅ Structured Success Response
        # -------------------------------------------------------
        if not response or not getattr(response, "buddies", None):
            logger.warning(f"⚠️ No buddy matches found for user {req.user_id}.")
            return BuddyMatchResponse(
                buddies=[],
                cached=False,
                model_version="v1.3.0",
                total_results=0,
            )

        logger.info(f"✅ Generated {len(response.buddies)} buddy matches for {req.user_id}")
        return BuddyMatchResponse(
            buddies=getattr(response, "buddies", []),
            cached=getattr(response, "cached", False),
            model_version=getattr(response, "model_version", "v1.3.0"),
            total_results=len(getattr(response, "buddies", [])),
        )

    except HTTPException:
        raise  # Preserve FastAPI-native behavior (e.g., 401/403)

    except Exception as e:
        logger.exception(
            f"❌ Buddy recommendation generation failed for user {user.get('user_id', 'unknown')}: {e}"
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while generating buddy recommendations.",
        )
