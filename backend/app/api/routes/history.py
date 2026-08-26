from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.schemas import DiagnosisDB, PatientDB, DiagnosisResponse

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("", response_model=List[DiagnosisResponse])
def get_diagnosis_history(
    cancer_type: Optional[str] = Query(None),
    patient_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db)
):
    query = db.query(DiagnosisDB).join(PatientDB)

    if cancer_type:
        query = query.filter(DiagnosisDB.cancer_type == cancer_type.lower())

    if patient_id:
        query = query.filter(DiagnosisDB.patient_id == patient_id)

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (PatientDB.name.ilike(search_pattern)) |
            (PatientDB.patient_id_code.ilike(search_pattern)) |
            (DiagnosisDB.prediction.ilike(search_pattern))
        )

    records = query.order_by(DiagnosisDB.created_at.desc()).limit(limit).all()

    response_list = []
    for diag in records:
        response_list.append(
            DiagnosisResponse(
                success=True,
                diagnosis_id=diag.id,
                patient_id=diag.patient.id,
                patient_name=diag.patient.name,
                patient_age=diag.patient.age,
                patient_gender=diag.patient.gender,
                cancer_type=diag.cancer_type,
                prediction=diag.prediction,
                confidence=diag.confidence,
                model_used=diag.model_used,
                visualization_url=diag.visualization_path,
                details=diag.details,
                created_at=diag.created_at,
                status=diag.status
            )
        )

    return response_list


@router.get("/{diagnosis_id}", response_model=DiagnosisResponse)
def get_diagnosis_by_id(diagnosis_id: str, db: Session = Depends(get_db)):
    diag = db.query(DiagnosisDB).filter(DiagnosisDB.id == diagnosis_id).first()
    if not diag:
        raise HTTPException(status_code=404, detail=f"Diagnosis record '{diagnosis_id}' not found.")

    return DiagnosisResponse(
        success=True,
        diagnosis_id=diag.id,
        patient_id=diag.patient.id,
        patient_name=diag.patient.name,
        patient_age=diag.patient.age,
        patient_gender=diag.patient.gender,
        cancer_type=diag.cancer_type,
        prediction=diag.prediction,
        confidence=diag.confidence,
        model_used=diag.model_used,
        visualization_url=diag.visualization_path,
        details=diag.details,
        created_at=diag.created_at,
        status=diag.status
    )
