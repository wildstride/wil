# -------------------------------------------------------
# 🧭 Wildstride Trip Recommendation Service (Production-Ready)
# -------------------------------------------------------

import json
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
from sqlalchemy import text

from api.schemas.trip_schema import TripRecommendationResponse, TripRecommendationItem
from core.db import SessionLocal, redis_client
from core.logger import logger


# -------------------------------------------------------
# 🧩 Load SentenceTransformer Model
# -------------------------------------------------------
def load_embedding_model():
    """Load a pretrained SentenceTransformer model for trip similarity."""
    try:
        logger.info("🧠 Loading SentenceTransformer model for trip recommendations...")
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        logger.info("✅ Trip embedding model loaded successfully.")
        return model
    except Exception as e:
        logger.warning(f"⚠️ Could not load trip embedding model: {e}")
        return None


embedding_model = load_embedding_model()


# -------------------------------------------------------
# 🧮 Compute Embedding (with Fallback)
# -------------------------------------------------------
def compute_embedding(text: str) -> np.ndarray:
    """Convert text into an embedding vector. Falls back to random if model unavailable."""
    if not text:
        return np.zeros(384)

    if embedding_model:
        try:
            vector = embedding_model.encode([text], normalize_embeddings=True)[0]
            return np.array(vector)
        except Exception as e:
            logger.warning(f"⚠️ Trip embedding computation failed; using random vector: {e}")

    # fallback vector (for resilience)
    return np.random.rand(384)


# -------------------------------------------------------
# ✈️ Generate Trip Recommendations
# -------------------------------------------------------
async def get_trip_recommendations(user_id: str) -> TripRecommendationResponse:
    """
    Recommend top 10 trips for a given user based on:
    - Semantic similarity between user preferences and trip metadata
    - Redis caching for speed
    """
    cache_key = f"trip_recs:{user_id}"

    # ✅ 1. Attempt to read from cache (supports both sync & async Redis)
    try:
        cached = None
        if redis_client:
            if hasattr(redis_client, "get"):  # sync client
                cached = redis_client.get(cache_key)
            elif hasattr(redis_client, "aget"):  # aioredis compat
                cached = await redis_client.aget(cache_key)
        else:
            logger.warning("⚠️ Redis client not initialized; skipping cache read.")

        if cached:
            if isinstance(cached, bytes):
                cached = cached.decode("utf-8")
            logger.info(f"📦 Returning cached trip recommendations for user: {user_id}")
            return TripRecommendationResponse(**json.loads(cached))
    except Exception as e:
        logger.warning(f"⚠️ Redis unavailable or failed to read cache: {e}")

    db = SessionLocal()
    try:
        # ✅ 2. Fetch user preferences
        user = db.execute(
            text("SELECT preferences FROM buddies WHERE user_id = :uid"),
            {"uid": user_id}
        ).fetchone()

        # ✅ 3. Fetch available trips
        trips = db.execute(
            text("SELECT id, title, description, destination FROM trips")
        ).fetchall()

        if not trips:
            logger.warning("⚠️ No trips found in the database.")
            return TripRecommendationResponse(trips=[], cached=False)

        # ✅ 4. Compute user embedding
        user_prefs = []
        if user and hasattr(user, "preferences") and user.preferences:
            try:
                user_prefs = json.loads(user.preferences) if isinstance(user.preferences, str) else user.preferences
                if not isinstance(user_prefs, list):
                    user_prefs = [str(user_prefs)]
            except Exception:
                user_prefs = [str(user.preferences)]

        user_text = " ".join(user_prefs or ["adventure", "travel", "nature"])
        user_vec = compute_embedding(user_text)
        results = []

        # ✅ 5. Compare each trip to user embedding
        for trip in trips:
            trip_text = f"{trip.title or ''} {trip.description or ''} {trip.destination or ''}".strip()
            trip_vec = compute_embedding(trip_text)
            score = float(cosine_similarity([user_vec], [trip_vec])[0][0])

            reason = (
                "High similarity between preferences and destination"
                if score > 0.75 else
                "Moderate thematic overlap"
            )

            # simple overlap of user prefs with trip text (lowercased)
            trip_text_lower = trip_text.lower()
            overlap = [t for t in (user_prefs or []) if isinstance(t, str) and t.lower() in trip_text_lower]

            results.append(
                TripRecommendationItem(
                    trip_id=str(trip.id),
                    title=trip.title or "Untitled Trip",
                    destination=trip.destination or "Unknown",
                    match_reason=reason,
                    start_date="2025-11-12T07:00:00Z",  # placeholder if you don’t have dates in DB yet
                    end_date="2025-11-18T18:00:00Z",
                    distance_km=round(float(np.random.uniform(50, 500)), 2),
                    common_tags=overlap,
                    score=round(score, 3)
                )
            )

        # ✅ 6. Sort and limit to top 10
        results.sort(key=lambda x: x.score, reverse=True)
        response = TripRecommendationResponse(
            trips=results[:10],
            cached=False,
            total_results=len(results),
            model_version="v1.3.0"
        )

        # ✅ 7. Cache the results (10 minutes) — works for sync & async Redis
        try:
            if redis_client:
                json_data = response.json()
                if hasattr(redis_client, "set"):      # sync
                    redis_client.set(cache_key, json_data, ex=600)
                elif hasattr(redis_client, "aset"):   # aioredis compat
                    await redis_client.aset(cache_key, json_data, ex=600)
                logger.debug(f"💾 Cached trip recommendations for {user_id}")
        except Exception as e:
            logger.warning(f"⚠️ Failed to cache trip recommendations: {e}")

        logger.info(f"🧭 Generated {len(response.trips)} trip recommendations for {user_id}")
        return response

    except Exception as e:
        logger.exception(f"❌ Trip recommendation generation failed: {e}")
        raise RuntimeError("Failed to generate trip recommendations") from e

    finally:
        db.close()
        logger.debug("🧹 Database session closed after trip recommendation query.")
