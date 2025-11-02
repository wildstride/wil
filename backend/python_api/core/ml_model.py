# -------------------------------------------------------
# 🧠 Wildstride AI Embedding Model Loader
# -------------------------------------------------------

from sentence_transformers import SentenceTransformer
from core.logger import logger
import os

MODEL_NAME = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

try:
    logger.info(f"🔍 Loading SentenceTransformer model: {MODEL_NAME}")
    model = SentenceTransformer(MODEL_NAME)
    logger.info("✅ Embedding model loaded successfully!")
except Exception as e:
    logger.error(f"❌ Failed to load embedding model: {e}")
    model = None
