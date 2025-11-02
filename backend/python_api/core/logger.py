# -------------------------------------------------------
# 🪵 Wildstride Logging Utility
# -------------------------------------------------------

import logging
import os
from datetime import datetime
from pathlib import Path
from core.config import settings

# -------------------------------------------------------
# 📁 Ensure logs directory exists
# -------------------------------------------------------
LOG_DIR = Path("logs")
LOG_DIR.mkdir(parents=True, exist_ok=True)

# -------------------------------------------------------
# 🧠 Log formatters
# -------------------------------------------------------
LOG_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
DATE_FORMAT = "%Y-%m-%d %H:%M:%S"

# -------------------------------------------------------
# 🖥️ Console handler (colorized output)
# -------------------------------------------------------
class ColorFormatter(logging.Formatter):
    COLORS = {
        "DEBUG": "\033[94m",   # Blue
        "INFO": "\033[92m",    # Green
        "WARNING": "\033[93m", # Yellow
        "ERROR": "\033[91m",   # Red
        "CRITICAL": "\033[95m" # Magenta
    }
    RESET = "\033[0m"

    def format(self, record):
        color = self.COLORS.get(record.levelname, "")
        message = super().format(record)
        return f"{color}{message}{self.RESET}"

# -------------------------------------------------------
# 🧾 File handler (rotating daily)
# -------------------------------------------------------
log_filename = LOG_DIR / f"wildstride_{datetime.now().strftime('%Y-%m-%d')}.log"
file_handler = logging.FileHandler(log_filename, encoding="utf-8")
file_handler.setLevel(logging.INFO)
file_handler.setFormatter(logging.Formatter(LOG_FORMAT, datefmt=DATE_FORMAT))

# -------------------------------------------------------
# 🧩 Console handler setup
# -------------------------------------------------------
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.DEBUG if settings.ENVIRONMENT == "development" else logging.INFO)
console_handler.setFormatter(ColorFormatter(LOG_FORMAT, datefmt=DATE_FORMAT))

# -------------------------------------------------------
# 🌍 Root logger configuration
# -------------------------------------------------------
logger = logging.getLogger("wildstride")
logger.setLevel(logging.DEBUG if settings.ENVIRONMENT == "development" else logging.INFO)
logger.addHandler(console_handler)
logger.addHandler(file_handler)
logger.propagate = False

# -------------------------------------------------------
# ✅ Export logger instance
# -------------------------------------------------------
__all__ = ["logger"]

# -------------------------------------------------------
# 🧪 Quick self-test
# -------------------------------------------------------
if __name__ == "__main__":
    logger.debug("This is a debug log (for development only).")
    logger.info("Server started successfully.")
    logger.warning("Cache latency slightly high.")
    logger.error("Redis connection failed!")
    logger.critical("Critical error in matching algorithm!")
