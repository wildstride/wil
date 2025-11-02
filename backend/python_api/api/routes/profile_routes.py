# -------------------------------------------------------
# 🧠 Wildstride AI Profile Filter Routes (Production-Ready)
# -------------------------------------------------------

from fastapi import APIRouter, Depends, HTTPException, status
from api.schemas.profile_schema import ProfileFilterRequest, ProfileFilterResponse
from services.ai_filter_service import filter_profile_content
from core.security import verify_jwt
from core.logger import logger
from core.config import settings

# -------------------------------------------------------
# ⚙️ Router Definition
# -------------------------------------------------------
router = APIRouter(tags=["Profile Content Filtering"])


# -------------------------------------------------------
# 🧩 AI Content Moderation Endpoint
# -------------------------------------------------------
@router.post(
    "/ai/filter",
    response_model=ProfileFilterResponse,
    summary="AI-based Profile Content Filter",
    description="""
    Analyzes and sanitizes user-generated content using **AI-driven NLP models**
    for detecting **toxicity, profanity, spam, and unsafe language**.

    Designed to maintain a safe and inclusive Wildstride community.

    ✅ **Features:**
    - Uses Unitary Toxic-BERT and rule-based heuristics  
    - Returns a safety verdict with reasoning  
    - Supports moderation for bios, trip descriptions, and chat messages  

    🔐 **Requires a valid JWT token.**
    """,
)
async def ai_filter(req: ProfileFilterRequest, user=Depends(verify_jwt)):
    """
    Endpoint: POST `/api/profile/ai/filter`
    Runs AI-based moderation on user-generated text and returns a structured verdict.
    """
    try:
        # -------------------------------------------------------
        # 🔒 JWT Validation
        # -------------------------------------------------------
        user_id = user.get("user_id") or user.get("sub")
        if not user_id:
            logger.warning("🚫 Unauthorized AI filter request — missing user_id in JWT.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Unauthorized: Invalid or missing user ID in token.",
            )

        logger.info(f"🧠 Running AI content filter for user: {user_id}")

        # -------------------------------------------------------
        # 🤖 Run AI + Rule-Based Filtering
        # -------------------------------------------------------
        result = await filter_profile_content(req)

        # -------------------------------------------------------
        # ✅ Structured Success Response
        # -------------------------------------------------------
        return ProfileFilterResponse(
            is_clean=getattr(result, "is_clean", True),
            reason=getattr(result, "reason", "Clean content"),
            confidence_score=getattr(result, "confidence_score", 0.98),
            filtered_text=getattr(result, "filtered_text", req.content),
            model_version=getattr(result, "model_version", getattr(settings, "AI_MODEL_VERSION", "toxic-bert-v1.3.0")),
        )

    except HTTPException:
        raise  # Preserve known FastAPI exceptions (401/403 etc.)

    except Exception as e:
        logger.exception(
            f"❌ AI profile filter failed for user {user.get('user_id', 'unknown')}: {e}"
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during AI content filtering.",
        )
