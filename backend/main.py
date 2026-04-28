from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from . import crud, models, schemas
from .database import SessionLocal, engine
from fastapi.middleware.cors import CORSMiddleware

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for mobile testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Scheduling System API"}

# Shifts Endpoints
@app.get("/shifts/", response_model=List[schemas.Shift], response_model_by_alias=True)
def read_shifts(db: Session = Depends(get_db)):
    return crud.get_shifts(db)

@app.post("/shifts/", response_model=schemas.Shift, response_model_by_alias=True)
def create_shift(shift: schemas.ShiftCreate, db: Session = Depends(get_db)):
    return crud.create_shift(db=db, shift=shift)

@app.put("/shifts/{shift_id}", response_model=schemas.Shift, response_model_by_alias=True)
def update_shift(shift_id: str, shift: schemas.ShiftCreate, db: Session = Depends(get_db)):
    db_shift = crud.update_shift(db, shift_id, shift)
    if db_shift is None:
        raise HTTPException(status_code=404, detail="Shift not found")
    return db_shift

@app.delete("/shifts/{shift_id}", response_model=schemas.Shift, response_model_by_alias=True)
def delete_shift(shift_id: str, db: Session = Depends(get_db)):
    db_shift = crud.delete_shift(db, shift_id)
    if db_shift is None:
        raise HTTPException(status_code=404, detail="Shift not found")
    return db_shift

# Nurses Endpoints
@app.get("/nurses/")
def read_nurses(db: Session = Depends(get_db)):
    nurses = crud.get_nurses(db)
    return [
        {
            "id": n.id,
            "name": n.name,
            "level": n.level,
            "department": n.department,
            "maxConsecutiveDays": n.max_consecutive_days,
            "preferredShifts": n.preferred_shifts,
            "avatar": n.avatar
        } 
        for n in nurses
    ]

@app.post("/nurses/", response_model=schemas.Nurse)
def create_nurse(nurse: schemas.NurseCreate, db: Session = Depends(get_db)):
    return crud.create_nurse(db=db, nurse=nurse)

@app.put("/nurses/{nurse_id}", response_model=schemas.Nurse)
def update_nurse(nurse_id: str, nurse: schemas.NurseCreate, db: Session = Depends(get_db)):
    db_nurse = crud.update_nurse(db, nurse_id, nurse)
    if db_nurse is None:
        raise HTTPException(status_code=404, detail="Nurse not found")
    return db_nurse

@app.delete("/nurses/{nurse_id}", response_model=schemas.Nurse)
def delete_nurse(nurse_id: str, db: Session = Depends(get_db)):
    db_nurse = crud.delete_nurse(db, nurse_id)
    if db_nurse is None:
        raise HTTPException(status_code=404, detail="Nurse not found")
    return db_nurse

# Schedules Endpoints
@app.get("/schedules/", response_model=List[schemas.Schedule], response_model_by_alias=True)
def read_schedules(start_date: date = None, end_date: date = None, db: Session = Depends(get_db)):
    return crud.get_schedules(db, start_date, end_date)

@app.post("/schedules/", response_model=schemas.Schedule, response_model_by_alias=True)
def create_schedule(schedule: schemas.ScheduleCreate, db: Session = Depends(get_db)):
    return crud.create_schedule(db=db, schedule=schedule)

@app.post("/schedules/bulk", response_model=List[schemas.Schedule])
def create_schedules_bulk(schedules: List[schemas.ScheduleCreate], db: Session = Depends(get_db)):
    return crud.create_schedules_bulk(db=db, schedules=schedules)

# Initialize Mock Data Endpoint
@app.post("/init-data/")
def init_data(db: Session = Depends(get_db)):
    # Shifts
    shifts_data = [
        {"id": "D", "name": "白班", "color": "bg-blue-100 text-blue-700 border-blue-200", "startTime": "08:00", "endTime": "16:00", "requiredStaff": 4},
        {"id": "E", "name": "小夜", "color": "bg-indigo-100 text-indigo-700 border-indigo-200", "startTime": "16:00", "endTime": "00:00", "requiredStaff": 3},
        {"id": "N", "name": "大夜", "color": "bg-purple-100 text-purple-700 border-purple-200", "startTime": "00:00", "endTime": "08:00", "requiredStaff": 2},
        {"id": "OFF", "name": "休息", "color": "bg-slate-100 text-slate-500 border-slate-200", "startTime": "-", "endTime": "-", "requiredStaff": 0},
        {"id": "VAC", "name": "休假", "color": "bg-orange-100 text-orange-700 border-orange-200", "startTime": "-", "endTime": "-", "requiredStaff": 0},
    ]
    for s in shifts_data:
        crud.create_shift(db, schemas.ShiftCreate(**s))

    # Nurses
    nurses_data = [
        {"id": "1", "name": "张晓雅", "level": "N3", "department": "ICU", "maxConsecutiveDays": 4, "preferredShifts": ["D", "E", "N"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=1"},
        {"id": "2", "name": "李子涵", "level": "N2", "department": "ICU", "maxConsecutiveDays": 5, "preferredShifts": ["D", "E"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=2"},
        {"id": "3", "name": "王伟", "level": "N4", "department": "ICU", "maxConsecutiveDays": 3, "preferredShifts": ["D"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=3"},
        {"id": "4", "name": "陈静", "level": "N1", "department": "ICU", "maxConsecutiveDays": 5, "preferredShifts": ["N", "E"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=4"},
        {"id": "5", "name": "刘洋", "level": "N2", "department": "ICU", "maxConsecutiveDays": 4, "preferredShifts": ["D", "E", "N"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=5"},
        {"id": "6", "name": "赵敏", "level": "N3", "department": "ICU", "maxConsecutiveDays": 4, "preferredShifts": ["D", "N"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=6"},
        {"id": "7", "name": "孙强", "level": "N2", "department": "ICU", "maxConsecutiveDays": 5, "preferredShifts": ["E", "N"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=7"},
        {"id": "8", "name": "周琳", "level": "N1", "department": "ICU", "maxConsecutiveDays": 4, "preferredShifts": ["D", "E"], "avatar": "https://api.dicebear.com/7.x/miniavs/svg?seed=8"},
    ]
    for n in nurses_data:
        nurse_in = schemas.NurseCreate(**n)
        # Try to update first to ensure avatar is refreshed
        updated = crud.update_nurse(db, n["id"], nurse_in)
        if not updated:
            crud.create_nurse(db, nurse_in)
        
    return {"message": "Initialized mock data"}

