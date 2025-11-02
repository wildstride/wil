from sqlalchemy import Column, String, ForeignKey
from core.db import Base

class TripParticipant(Base):
    __tablename__ = "trip_participants"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, nullable=False)
    trip_id = Column(String, ForeignKey("trips.id"), nullable=False)
