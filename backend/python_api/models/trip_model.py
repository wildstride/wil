# -------------------------------------------------------
# 🧭 Wildstride Trip Model (Final Production-Ready)
# -------------------------------------------------------

import uuid
from sqlalchemy import Column, String, Text
from core.db import Base

class Trip(Base):
    __tablename__ = "trips"

    # ✅ Automatically generate a unique ID (e.g., trip_a1b2c3d4)
    id = Column(
        String,
        primary_key=True,
        index=True,
        default=lambda: f"trip_{uuid.uuid4().hex[:8]}"
    )

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    destination = Column(String(255), nullable=True)

    def __repr__(self):
        return f"<Trip(id='{self.id}', title='{self.title}', destination='{self.destination}')>"
