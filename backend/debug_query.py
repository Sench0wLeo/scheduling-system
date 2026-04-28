import sys
import os
sys.path.append(os.getcwd())

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend import models
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost/scheduling_system")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

print("Attempting to query nurses...")
try:
    nurses = db.query(models.Nurse).all()
    print(f"Successfully queried {len(nurses)} nurses.")
    for n in nurses:
        print(f" - {n.name} ({n.id})")
except Exception as e:
    print("Error querying nurses:")
    print(e)
finally:
    db.close()
