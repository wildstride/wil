# -------------------------------------------------------
# 🗄️ Wildstride Database & Cache Layer
# -------------------------------------------------------

from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, scoped_session
import redis.asyncio as aioredis
from core.config import settings
from core.logger import logger

# -------------------------------------------------------
# 🧩 PostgreSQL (NeonDB / Local)
# -------------------------------------------------------

engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    future=True,
    echo=settings.ENVIRONMENT.lower() == "development"
)

SessionLocal = scoped_session(
    sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
        expire_on_commit=False
    )
)

Base = declarative_base()


def get_db():
    """
    Provides a clean DB session for FastAPI routes:
        db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------------------------------------------
# ⚡ Redis (Upstash / Local)
# -------------------------------------------------------

redis_client = None


async def init_redis():
    """
    Initializes the global Redis client asynchronously and verifies connection.
    """
    global redis_client
    try:
        redis_client = aioredis.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=5,
            health_check_interval=30
        )
        pong = await redis_client.ping()
        if pong:
            logger.info("✅ Redis connected successfully.")
        else:
            logger.warning("⚠️ Redis ping failed during initialization.")
    except Exception as e:
        logger.error(f"❌ Redis connection failed: {e}")
        redis_client = None


async def close_redis():
    """
    Gracefully closes Redis connection on FastAPI shutdown.
    """
    global redis_client
    if redis_client:
        try:
            await redis_client.close()
            logger.info("🔌 Redis connection closed.")
        except Exception as e:
            logger.warning(f"⚠️ Error closing Redis: {e}")


# -------------------------------------------------------
# 🧠 Utility: Database Health Check
# -------------------------------------------------------

def check_database_connection() -> bool:
    """
    Simple sync check to verify PostgreSQL connectivity.
    """
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("✅ PostgreSQL connection OK.")
        return True
    except Exception as e:
        logger.error(f"❌ PostgreSQL connection failed: {e}")
        return False


# -------------------------------------------------------
# 🧪 Standalone Debug Mode
# -------------------------------------------------------

if __name__ == "__main__":
    print("🔍 Testing Wildstride DB + Redis connections...")

    db_ok = check_database_connection()
    print(f"🗄️ PostgreSQL: {'✅ Connected' if db_ok else '❌ Failed'}")

    import asyncio

    async def test_redis():
        await init_redis()
        if redis_client:
            print("⚡ Redis: ✅ Connected")
            await close_redis()
        else:
            print("⚡ Redis: ❌ Failed")

    asyncio.run(test_redis())
