# -------------------------------------------------------
# 🧠 Wildstride AI Profile Content Filter Service
# -------------------------------------------------------

import re
import asyncio
from api.schemas.profile_schema import ProfileFilterRequest, ProfileFilterResponse
from core.logger import logger

# -------------------------------------------------------
# 🤖 Load Transformer Model (Optional)
# -------------------------------------------------------
try:
    from transformers import pipeline
    toxicity_model = pipeline("text-classification", model="unitary/toxic-bert")
    USE_TRANSFORMER = True
    MODEL_VERSION = "toxic-bert-v1.0"
    logger.info("✅ Loaded Unitary Toxic-BERT model for content filtering.")
except Exception:
    USE_TRANSFORMER = False
    MODEL_VERSION = "regex-fallback"
    logger.warning("⚠️ Transformers not available. Using regex-based filtering only.")

# -------------------------------------------------------
# 🚫 Basic banned words list (regex fallback)
# -------------------------------------------------------
BANNED_WORDS = [
    "spam", "toxic", "badword", "scam", "hate", "abuse",
    "violence", "nsfw", "offensive", "fake", "fraud"
]
PATTERN = re.compile(r"\b(" + "|".join(BANNED_WORDS) + r")\b", re.IGNORECASE)

# -------------------------------------------------------
# 🧩 Core Filter Function
# -------------------------------------------------------
async def filter_profile_content(req: ProfileFilterRequest) -> ProfileFilterResponse:
    """
    Analyzes and cleans user-generated content.
    Detects toxicity, spam, and profanity using AI or regex fallback.
    """
    content = req.content.strip()
    if not content:
        return ProfileFilterResponse(
            is_clean=False,
            reason="Empty content provided.",
            confidence_score=0.0,
            filtered_text="",
            model_version=MODEL_VERSION,
        )

    # ✅ Transformer-based classification
    if USE_TRANSFORMER:
        try:
            result = toxicity_model(content[:512])  # truncate input for performance
            label = result[0]["label"].lower()
            score = float(result[0]["score"])

            if label == "toxic" and score > 0.6:
                logger.info(f"🚫 Toxic content detected (score={score:.2f}) → {content}")
                return ProfileFilterResponse(
                    is_clean=False,
                    reason=f"Toxic or offensive language detected (confidence {score:.2f})",
                    confidence_score=score,
                    filtered_text=re.sub(PATTERN, "[filtered]", content),
                    model_version=MODEL_VERSION,
                )

            logger.debug(f"✅ Content passed AI filter (score={score:.2f})")
            return ProfileFilterResponse(
                is_clean=True,
                reason="Content passed AI toxicity filter.",
                confidence_score=score,
                filtered_text=content,
                model_version=MODEL_VERSION,
            )

        except Exception as e:
            logger.error(f"⚠️ AI filter error: {e}")
            await asyncio.sleep(0)  # fallback to regex mode

    # 🚫 Regex-based fallback (if no transformer or error)
    if PATTERN.search(content):
        logger.info(f"🚫 Blocked by regex filter → {content}")
        return ProfileFilterResponse(
            is_clean=False,
            reason="Contains banned or offensive words (regex filter)",
            confidence_score=0.75,
            filtered_text=re.sub(PATTERN, "[filtered]", content),
            model_version=MODEL_VERSION,
        )

    # ✅ Passed all filters
    logger.debug("✅ Content passed all checks (clean).")
    return ProfileFilterResponse(
        is_clean=True,
        reason="Content is clean and safe.",
        confidence_score=0.99,
        filtered_text=content,
        model_version=MODEL_VERSION,
    )
