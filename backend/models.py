from sqlalchemy import Column, Integer, String, Date, Boolean, JSON
from .database import Base

class Shift(Base):
    __tablename__ = "shifts"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    color = Column(String)
    start_time = Column(String)
    end_time = Column(String)
    required_staff = Column(Integer)

class Nurse(Base):
    __tablename__ = "nurses"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    level = Column(String)
    department = Column(String)
    max_consecutive_days = Column(Integer)
    preferred_shifts = Column(JSON)
    avatar = Column(String, nullable=True)

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    nurse_id = Column(String, index=True)
    date = Column(Date, index=True)
    shift_id = Column(String)
    is_locked = Column(Boolean, default=False)
