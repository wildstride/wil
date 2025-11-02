# -------------------------------------------------------
# ⚙️ Wildstride FastAPI Configuration (Production-Ready)
# -------------------------------------------------------

import os
from pathlib import Path
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """
    Centralized configuration for the Wildstride Python AI backend.
    Automatically loads environment variables and validates critical fields.
    """

    # -------------------------------------------------------
    # 🗄️ Database Configuration
    # -------------------------------------------------------
    DATABASE_URL: str = Field(
        default=os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/wildstride"),
        description="PostgreSQL connection string (NeonDB or local instance)"
    )

    # -------------------------------------------------------
    # ⚡ Redis Configuration
    # -------------------------------------------------------
    REDIS_URL: str = Field(
        default=os.getenv("REDIS_URL", "redis://localhost:6379"),
        description="Redis connection string (Upstash or local)"
    )

    # -------------------------------------------------------
    # 🔐 Authentication / JWT
    # -------------------------------------------------------
    JWT_SECRET: str = Field(default=os.getenv("JWT_SECRET", "supersecretkey"))
    JWT_ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60 * 24)  # 1 day
    JWT_EXPIRY: str = Field(default="7d", description="Default JWT expiry window for compatibility")

    # -------------------------------------------------------
    # 🧠 AI / ML Configuration
    # -------------------------------------------------------
    MODEL_PATH: str = Field(
        default=os.getenv("MODEL_PATH", "./models/embedding_model.pkl"),
        description="Path to the active embedding or recommendation model"
    )
    MODEL_VERSION: str = Field(default="v1.3.0", description="Deployed ML model version")

    # -------------------------------------------------------
    # 🔗 Node Bridge / API Communication
    # -------------------------------------------------------
    PYTHON_API_BASE: str = Field(
        default=os.getenv("PYTHON_API_BASE", "http://127.0.0.1:8000"),
        description="Base URL for internal FastAPI communication"
    )

    # -------------------------------------------------------
    # 🌍 Environment & Logging
    # -------------------------------------------------------
    ENVIRONMENT: str = Field(default=os.getenv("ENVIRONMENT", "development"))
    LOG_LEVEL: str = Field(default=os.getenv("LOG_LEVEL", "INFO"))

    BASE_DIR: Path = Path(__file__).resolve().parent.parent

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"  # ✅ Ignore unknown keys in .env (prevents startup crash)


# -------------------------------------------------------
# 🧩 Instantiate global settings
# -------------------------------------------------------
settings = Settings()


# ✅ Optional debug check
if __name__ == "__main__":
    print("✅ Loaded Wildstride configuration:")
    print(f"📦 DB: {settings.DATABASE_URL}")
    print(f"⚡ Redis: {settings.REDIS_URL}")
    print(f"🔑 JWT Expiry: {settings.JWT_EXPIRY}")
    print(f"🤖 Model Path: {settings.MODEL_PATH}")
    print(f"🔗 Python API Base: {settings.PYTHON_API_BASE}")
    print(f"🌍 Env: {settings.ENVIRONMENT}")
