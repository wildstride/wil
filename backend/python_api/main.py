# -------------------------------------------------------
# 🚀 Wildstride AI Microservice - Main Entry Point
# -------------------------------------------------------

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from core.db import engine, Base, init_redis, close_redis, check_database_connection
from core.logger import logger

# Routers
from api.routes.buddy_routes import router as buddy_router
from api.routes.trip_routes import router as trip_router
from api.routes.analytics_routes import router as analytics_router
from api.routes.profile_routes import router as profile_router


# -------------------------------------------------------
# ⚙️ Application Lifecycle Management
# -------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handles startup and shutdown events for:
    - PostgreSQL schema verification
    - Redis initialization and cleanup
    """

    logger.info("🚀 Starting up Wildstride AI service...")

    # --- Startup ---
    try:
        # ✅ Check database connection
        if check_database_connection():
            Base.metadata.create_all(bind=engine)
            logger.info("✅ Database schema verified and ready.")
        else:
            logger.error("❌ Database connection failed at startup.")

        # ✅ Initialize Redis
        await init_redis()
        logger.info("✅ Redis initialized successfully.")

    except Exception as e:
        logger.exception(f"❌ Startup initialization failed: {e}")

    # Yield control back to FastAPI runtime
    yield

    # --- Shutdown ---
    logger.info("🛑 Shutting down Wildstride AI service...")
    try:
        await close_redis()
        engine.dispose()
        logger.info("🧹 Database engine disposed successfully.")
    except Exception as e:
        logger.exception(f"⚠️ Error during shutdown cleanup: {e}")


# -------------------------------------------------------
# 🧩 FastAPI Application Setup
# -------------------------------------------------------
app = FastAPI(
    title="Wildstride AI Microservice",
    description=(
        "AI-powered matching, trip recommendations, analytics, "
        "and intelligent content moderation for the Wildstride ecosystem."
    ),
    version="0.2.3",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)


# -------------------------------------------------------
# 🌍 CORS Middleware
# -------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    # ⚠️ Development: open to all origins
    allow_origins=["*"],
    # ✅ Production (replace * with your frontend domain, e.g.):
    # allow_origins=["https://app.wildstride.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------------
# 📦 API Routers
# -------------------------------------------------------
app.include_router(buddy_router, prefix="/api/match", tags=["Buddy Matching"])
app.include_router(trip_router, prefix="/api/trips", tags=["Trip Recommendation"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(profile_router, prefix="/api/profile", tags=["Profile"])


# -------------------------------------------------------
# 💓 Health & Diagnostics
# -------------------------------------------------------
@app.get("/health", tags=["System"])
async def health():
    """Comprehensive system health check."""
    try:
        # Check Redis
        redis_ok = False
        from core.db import redis_client

        if redis_client:
            try:
                redis_ok = await redis_client.ping()
            except Exception as e:
                logger.warning(f"⚠️ Redis ping failed: {e}")

        return {
            "status": "ok",
            "database": "connected" if check_database_connection() else "error",
            "redis": "ok" if redis_ok else "unavailable",
            "version": app.version,
            "environment": settings.ENVIRONMENT,
        }

    except Exception as e:
        logger.exception(f"❌ Health check error: {e}")
        return {"status": "error", "details": str(e)}


@app.get("/redis-test", tags=["System"])
async def redis_test():
    """Direct Redis connectivity test."""
    try:
        from core.db import redis_client
        pong = await redis_client.ping() if redis_client else None
        return {"redis_status": "ok" if pong else "failed"}
    except Exception as e:
        logger.exception(f"❌ Redis test failed: {e}")
        return {"redis_status": "error", "details": str(e)}


# -------------------------------------------------------
# ✅ Run Command Example
# -------------------------------------------------------
# uvicorn main:app --reload --port 8000
# -------------------------------------------------------
