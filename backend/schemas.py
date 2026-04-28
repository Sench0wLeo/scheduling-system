from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import date

# Shift Schemas
class ShiftBase(BaseModel):
    id: str
    name: str
    color: str
    start_time: str = Field(alias="startTime")
    end_time: str = Field(alias="endTime")
    required_staff: int = Field(alias="requiredStaff")

    class Config:
        populate_by_name = True
        from_attributes = True

class ShiftCreate(ShiftBase):
    pass

class Shift(ShiftBase):
    pass

# Nurse Schemas
class NurseBase(BaseModel):
    id: str
    name: str
    level: str
    department: str
    max_consecutive_days: int = Field(alias="maxConsecutiveDays")
    preferred_shifts: List[str] = Field(alias="preferredShifts")
    avatar: Optional[str] = None

    class Config:
        populate_by_name = True
        from_attributes = True

class NurseCreate(NurseBase):
    pass

class Nurse(NurseBase):
    pass

# Schedule Schemas
class ScheduleBase(BaseModel):
    nurse_id: str = Field(alias="nurseId")
    date: date
    shift_id: str = Field(alias="shiftId")
    is_locked: bool = Field(default=False, alias="isLocked")

    class Config:
        populate_by_name = True
        from_attributes = True

class ScheduleCreate(ScheduleBase):
    pass

class Schedule(ScheduleBase):
    id: int

