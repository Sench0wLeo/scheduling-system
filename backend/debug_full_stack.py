import sys
import os
sys.path.append(os.getcwd())

from backend import crud, schemas, models
from backend.database import SessionLocal
from pydantic import parse_obj_as
from typing import List

print("Starting Full Stack Debug...")

db = SessionLocal()
try:
    print("1. Querying DB...")
    nurses_orm = crud.get_nurses(db)
    print(f"   Found {len(nurses_orm)} nurses.")
    
    print("2. Converting to Pydantic Schema...")
    # Simulate what FastAPI does: validates the list against List[schemas.Nurse]
    # In Pydantic v1: parse_obj_as(List[schemas.Nurse], nurses_orm)
    # But since schemas.Nurse has Config.orm_mode = True, we should use from_orm inside a list comprehension if parse_obj_as fails, 
    # OR parse_obj_as should handle it if objects are dict-like enough.
    # Actually FastAPI uses implicit validation.
    
    # Let's try explicit conversion first
    nurses_pydantic = [schemas.Nurse.from_orm(n) for n in nurses_orm]
    print("   Success! First nurse:", nurses_pydantic[0].json())
    
except Exception as e:
    print("!!! ERROR !!!")
    import traceback
    traceback.print_exc()
finally:
    db.close()
