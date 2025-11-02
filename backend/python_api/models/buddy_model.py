# -------------------------------------------------------
# 🧍 Wildstride Buddy Model
# -------------------------------------------------------
from sqlalchemy import Column, String, JSON, DateTime, Float
from core.db import Base
from datetime import datetime

class Buddy(Base):
    __tablename__ = "buddies"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=True)
    preferences = Column(JSON, nullable=True)  # store list of interests
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
