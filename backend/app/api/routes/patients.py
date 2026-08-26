from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.schemas import PatientDB, PatientResponse, PatientCreate

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.get("", response_model=List[PatientResponse])
def list_patients(db: Session = Depends(get_db)):
    patients = db.query(PatientDB).order_by(PatientDB.created_at.desc()).all()
    return patients


@router.post("", response_model=PatientResponse)
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    import uuid
    db_patient = PatientDB(
        id=str(uuid.uuid4()),
        name=patient.name,
        age=patient.age,
        gender=patient.gender,
        patient_id_code=patient.patient_id_code or f"PAT-{uuid.uuid4().hex[:6].upper()}"
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient
