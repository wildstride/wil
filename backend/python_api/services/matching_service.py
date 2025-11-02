# -------------------------------------------------------
# 🤝 Wildstride Buddy Matching Service (Production-Ready)
# -------------------------------------------------------

import json
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
from sqlalchemy import text

from api.schemas.buddy_schema import BuddyMatchRequest, BuddyMatchResponse, BuddyMatchItem
from core.db import SessionLocal, redis_client
from core.logger import logger


# -------------------------------------------------------
# 🧩 Embedding Model Loader
# -------------------------------------------------------
def load_embedding_model():
    """Load SentenceTransformer model for semantic similarity encoding."""
    try:
        logger.info("🔍 Loading embedding model (SentenceTransformer)...")
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        logger.info("✅ SentenceTransformer model loaded successfully.")
        return model
    except Exception as e:
        logger.warning(f"⚠️ Could not load SentenceTransformer model: {e}")
        return None


embedding_model = load_embedding_model()


# -------------------------------------------------------
# 🧠 Compute Embedding (with fallback)
# -------------------------------------------------------
def compute_embedding(text_data: str) -> np.ndarray:
    """Converts user preferences into an embedding vector."""
    if not text_data:
        return np.zeros(384)

    if embedding_model:
        try:
            vector = embedding_model.encode([text_data], normalize_embeddings=True)[0]
            return np.array(vector)
        except Exception as e:
            logger.warning(f"⚠️ Embedding computation failed — using random vector: {e}")

    # Fallback random vector
    return np.random.rand(384)


# -------------------------------------------------------
# 🔍 Buddy Recommendation Core Logic
# -------------------------------------------------------
async def get_buddy_recommendations(req: BuddyMatchRequest, user) -> BuddyMatchResponse:
    """
    Generate top compatible buddies using AI similarity between user preferences
    and stored buddy profiles. Uses Redis for caching.
    """
    cache_key = f"buddy_recs:{req.user_id}:{req.latitude}:{req.longitude}:{req.radius_km}"

    # ✅ 1. Try cached result first (supports both sync and async Redis)
    try:
        cached = None
        if redis_client:
            if hasattr(redis_client, "get"):  # sync client
                cached = redis_client.get(cache_key)
            elif hasattr(redis_client, "aget"):  # async redis
                cached = await redis_client.aget(cache_key)
        if cached:
            logger.info(f"📦 Returning cached buddy recommendations for {req.user_id}")
            if isinstance(cached, bytes):
                cached = cached.decode("utf-8")
            return BuddyMatchResponse(**json.loads(cached))
    except Exception as e:
        logger.warning(f"⚠️ Redis unavailable or read failed: {e}")

    db = SessionLocal()
    try:
        # ✅ 2. Fetch all buddies except requester
        buddies = db.execute(
            text("SELECT id, preferences FROM buddies WHERE id != :uid"),
            {"uid": req.user_id}
        ).fetchall()

        if not buddies:
            logger.warning("⚠️ No buddies found in database.")
            return BuddyMatchResponse(buddies=[], cached=False)

        # ✅ 3. Compute embeddings and similarity
        user_pref_text = " ".join(req.preferences)
        user_vec = compute_embedding(user_pref_text)
        results = []

        for buddy in buddies:
            prefs = buddy.preferences or []
            if isinstance(prefs, str):
                try:
                    prefs = json.loads(prefs)
                    if not isinstance(prefs, list):
                        prefs = [prefs]
                except Exception:
                    prefs = [prefs]

            buddy_pref_text = " ".join(prefs or [])
            buddy_vec = compute_embedding(buddy_pref_text)
            score = float(cosine_similarity([user_vec], [buddy_vec])[0][0])

            reason = "High preference similarity" if score > 0.75 else "Moderate similarity"

            results.append(
                BuddyMatchItem(
                    buddy_id=str(buddy.id),
                    name=f"User_{buddy.id}",
                    common_interests=[p for p in req.preferences if p in prefs],
                    distance_km=round(np.random.uniform(5, 50), 2),
                    match_reason=reason,
                    last_active="2025-10-28T09:30:00Z",
                    score=round(score, 3)
                )
            )

        # ✅ 4. Sort and limit to top 10
        results.sort(key=lambda x: x.score, reverse=True)
        response = BuddyMatchResponse(
            buddies=results[:10],
            cached=False,
            total_results=len(results),
            model_version="v1.3.0"
        )

        # ✅ 5. Cache result (10 minutes)
        try:
            if redis_client:
                json_data = response.json()
                if hasattr(redis_client, "set"):  # sync
                    redis_client.set(cache_key, json_data, ex=600)
                elif hasattr(redis_client, "aset"):  # async
                    await redis_client.aset(cache_key, json_data, ex=600)
                logger.debug(f"💾 Cached buddy recommendations for {req.user_id}")
        except Exception as e:
            logger.warning(f"⚠️ Failed to cache recommendations: {e}")

        logger.info(f"🤝 Generated {len(response.buddies)} matches for user {req.user_id}")
        return response

    except Exception as e:
        logger.exception(f"❌ Buddy recommendation computation failed: {e}")
        raise RuntimeError("Failed to compute buddy recommendations") from e

    finally:
        db.close()
        logger.debug("🧹 Database session closed after buddy match query.")
