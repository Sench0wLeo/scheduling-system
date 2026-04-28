from sqlalchemy.orm import Session
from . import models, schemas
from datetime import date
from typing import List

# Shift CRUD
def get_shifts(db: Session):
    return db.query(models.Shift).all()

def create_shift(db: Session, shift: schemas.ShiftCreate):
    # Check if exists to avoid duplicates during init
    existing = db.query(models.Shift).filter(models.Shift.id == shift.id).first()
    if existing:
        return existing
        
    db_shift = models.Shift(
        id=shift.id,
        name=shift.name,
        color=shift.color,
        start_time=shift.start_time,
        end_time=shift.end_time,
        required_staff=shift.required_staff
    )
    db.add(db_shift)
    db.commit()
    db.refresh(db_shift)
    return db_shift

def update_shift(db: Session, shift_id: str, shift: schemas.ShiftCreate):
    db_shift = db.query(models.Shift).filter(models.Shift.id == shift_id).first()
    if db_shift:
        db_shift.name = shift.name
        db_shift.color = shift.color
        db_shift.start_time = shift.start_time
        db_shift.end_time = shift.end_time
        db_shift.required_staff = shift.required_staff
        db.commit()
        db.refresh(db_shift)
    return db_shift

def delete_shift(db: Session, shift_id: str):
    db_shift = db.query(models.Shift).filter(models.Shift.id == shift_id).first()
    if db_shift:
        db.delete(db_shift)
        db.commit()
    return db_shift

# Nurse CRUD
def get_nurses(db: Session):
    return db.query(models.Nurse).all()

def create_nurse(db: Session, nurse: schemas.NurseCreate):
    # Check if exists
    existing = db.query(models.Nurse).filter(models.Nurse.id == nurse.id).first()
    if existing:
        return existing
        
    db_nurse = models.Nurse(
        id=nurse.id,
        name=nurse.name,
        level=nurse.level,
        department=nurse.department,
        max_consecutive_days=nurse.max_consecutive_days,
        preferred_shifts=nurse.preferred_shifts,
        avatar=nurse.avatar
    )
    db.add(db_nurse)
    db.commit()
    db.refresh(db_nurse)
    return db_nurse

def update_nurse(db: Session, nurse_id: str, nurse: schemas.NurseCreate):
    db_nurse = db.query(models.Nurse).filter(models.Nurse.id == nurse_id).first()
    if db_nurse:
        db_nurse.name = nurse.name
        db_nurse.level = nurse.level
        db_nurse.department = nurse.department
        db_nurse.max_consecutive_days = nurse.max_consecutive_days
        db_nurse.preferred_shifts = nurse.preferred_shifts
        if nurse.avatar:
            db_nurse.avatar = nurse.avatar
        db.commit()
        db.refresh(db_nurse)
    return db_nurse

def delete_nurse(db: Session, nurse_id: str):
    db_nurse = db.query(models.Nurse).filter(models.Nurse.id == nurse_id).first()
    if db_nurse:
        db.delete(db_nurse)
        db.commit()
    return db_nurse

# Schedule CRUD
def get_schedules(db: Session, start_date: date = None, end_date: date = None):
    query = db.query(models.Schedule)
    if start_date:
        query = query.filter(models.Schedule.date >= start_date)
    if end_date:
        query = query.filter(models.Schedule.date <= end_date)
    return query.all()

def create_schedule(db: Session, schedule: schemas.ScheduleCreate):
    # Check if exists to update instead of create distinct
    existing = db.query(models.Schedule).filter(
        models.Schedule.nurse_id == schedule.nurse_id,
        models.Schedule.date == schedule.date
    ).first()
    
    if existing:
        existing.shift_id = schedule.shift_id
        existing.is_locked = schedule.is_locked
        db.commit()
        db.refresh(existing)
        return existing
    
    # Use by_alias=False to ensure we get snake_case keys matching the model attributes
    db_schedule = models.Schedule(**schedule.dict(by_alias=False))
    db.add(db_schedule)
    db.commit()
    db.refresh(db_schedule)
    return db_schedule

def create_schedules_bulk(db: Session, schedules: List[schemas.ScheduleCreate]):
    results = []
    for schedule in schedules:
        existing = db.query(models.Schedule).filter(
            models.Schedule.nurse_id == schedule.nurse_id,
            models.Schedule.date == schedule.date
        ).first()
        
        if existing:
            existing.shift_id = schedule.shift_id
            existing.is_locked = schedule.is_locked
            results.append(existing)
        else:
            db_schedule = models.Schedule(**schedule.dict(by_alias=False))
            db.add(db_schedule)
            results.append(db_schedule)
            
    db.commit()
    # Refresh all
    for res in results:
        db.refresh(res)
    return results

