from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional

class ShiftBase(BaseModel):
    id: str
    name: str
    color: str
    # Use alias for camelCase output
    start_time: str = Field(alias="startTime")
    end_time: str = Field(alias="endTime")
    required_staff: int = Field(alias="requiredStaff")

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

class MockShift:
    def __init__(self):
        self.id = "D"
        self.name = "Day"
        self.color = "blue"
        self.start_time = "08:00"
        self.end_time = "16:00"
        self.required_staff = 4

print("Testing Pydantic v2 Serialization...")
try:
    s = MockShift()
    # Pydantic v2 uses model_validate for loading from objects
    schema = ShiftBase.model_validate(s)
    print("Validation Success!")
    print(schema.model_dump_json(by_alias=True))
except Exception as e:
    print("Validation Failed:")
    print(e)
