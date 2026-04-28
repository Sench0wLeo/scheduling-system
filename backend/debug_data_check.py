import sys
import os
sys.path.append(os.getcwd())
from backend import crud, schemas, models
from backend.database import SessionLocal

db = SessionLocal()
nurses = crud.get_nurses(db)
for n in nurses:
    print(f"ID: {n.id}, Name: {n.name}")
    print(f"  Level: {n.level} ({type(n.level)})")
    print(f"  Dept: {n.department} ({type(n.department)})")
    print(f"  MaxDays: {n.max_consecutive_days} ({type(n.max_consecutive_days)})")
    print(f"  Pref: {n.preferred_shifts} ({type(n.preferred_shifts)})")
    print(f"  Avatar: {n.avatar} ({type(n.avatar)})")
    
    # Try creating Schema
    try:
        s = schemas.Nurse.from_orm(n)
        print("  Schema: OK")
    except Exception as e:
        print(f"  Schema: FAIL - {e}")

db.close()
