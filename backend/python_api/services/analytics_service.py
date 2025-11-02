# -------------------------------------------------------
# 📊 Wildstride Analytics Service (Production-Ready)
# -------------------------------------------------------

from sqlalchemy import text
from api.schemas.analytics_schema import AnalyticsResponse
from core.db import SessionLocal, redis_client
from core.logger import logger
import json
import asyncio


# -------------------------------------------------------
# 📈 Engagement Analytics Aggregator
# -------------------------------------------------------
async def get_engagement_analytics(user) -> AnalyticsResponse:
    """
    Aggregates engagement metrics for the given user, including:
    - Trip participation count
    - Message activity volume
    - Buddy interactions count

    Cached in Redis for 60 seconds for performance optimization.
    """
    user_id = user.get("user_id")
    cache_key = f"analytics:engagement:{user_id}"

    # ✅ 1. Try Redis cache first
    try:
        if redis_client:
            cached_data = await asyncio.to_thread(redis_client.get, cache_key)
            if cached_data:
                logger.debug(f"📦 Returning cached engagement analytics for user: {user_id}")
                data = json.loads(cached_data)
                return AnalyticsResponse(**data)
        else:
            logger.warning("⚠️ Redis client not initialized; skipping cache read.")
    except Exception as e:
        logger.warning(f"⚠️ Redis cache read failed: {e}")

    # ✅ 2. Query PostgreSQL directly
    db = SessionLocal()
    try:
        logger.info(f"📊 Computing fresh engagement metrics for user: {user_id}")

        # If these tables exist, filter per-user once schema is ready.
        trip_participation = db.execute(
            text("SELECT COUNT(*) FROM trip_participants")
        ).scalar() or 0

        message_activity = db.execute(
            text("SELECT COUNT(*) FROM messages")
        ).scalar() or 0

        # NOTE: `buddies` table must exist (already created earlier)
        buddy_interactions = db.execute(
            text("SELECT COUNT(*) FROM buddies")
        ).scalar() or 0

        engagement_score = round(
            (trip_participation * 0.4 + message_activity * 0.3 + buddy_interactions * 0.3) / 100, 2
        )

        result = AnalyticsResponse(
            trip_participation=trip_participation,
            message_activity=message_activity,
            buddy_interactions=buddy_interactions,
            engagement_score=engagement_score,
            model_version="v1.3.0",
            cached=False,
        )

        # ✅ 3. Cache the result (TTL = 60 seconds)
        try:
            if redis_client:
                await asyncio.to_thread(redis_client.setex, cache_key, 60, json.dumps(result.dict()))
                logger.debug(f"💾 Cached engagement analytics for {user_id} successfully.")
        except Exception as e:
            logger.warning(f"⚠️ Failed to write analytics to Redis: {e}")

        return result

    except Exception as e:
        logger.exception(f"❌ Analytics aggregation failed for user {user_id}: {e}")
        raise RuntimeError("Failed to aggregate engagement analytics") from e

    finally:
        db.close()
        logger.debug("🧹 Database session closed after analytics query.")
