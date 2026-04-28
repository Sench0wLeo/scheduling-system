import sys
import os
sys.path.append(os.getcwd())

from backend import schemas, models
from pydantic import parse_obj_as
from typing import List

# Mock an ORM object
class MockNurse:
    def __init__(self):
        self.id = "1"
        self.name = "Test Nurse"
        self.level = "N1"
        self.department = "ICU"
        self.max_consecutive_days = 4
        self.preferred_shifts = ["D"]
        self.avatar = None

nurse_orm = MockNurse()

print("Testing Schema Serialization...")
try:
    # Try to validate/serialize using Pydantic
    nurse_schema = schemas.Nurse.from_orm(nurse_orm)
    print("Success!")
    print(nurse_schema.json())
except Exception as e:
    print("Serialization Failed:")
    print(e)
