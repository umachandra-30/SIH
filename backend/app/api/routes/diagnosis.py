import os
import uuid
import shutil
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.schemas import PatientDB, DiagnosisDB, DiagnosisResponse
from app.config import UPLOADS_DIR
from app.services.model_router import predict, InvalidCancerTypeError, ModelUnavailableError

router = APIRouter(prefix="/api/diagnosis", tags=["Diagnosis"])

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".tif", ".tiff", ".dcm", ".nii", ".gz"}


@router.post("/predict", response_model=DiagnosisResponse)
async def create_diagnosis(
    cancer_type: str = Form(...),
    patient_name: str = Form(...),
    patient_age: int = Form(...),
    patient_gender: str = Form(...),
    patient_id_code: str = Form(None),
    medical_scan: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Validate medical scan file
    filename = medical_scan.filename or "uploaded_scan"
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS and ext != "":
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Supported formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Validate breast cancer module gender restriction
    if cancer_type.lower().strip() == "breast" and patient_gender.lower().strip() != "female":
        raise HTTPException(
            status_code=400,
            detail="Breast cancer diagnosis module is restricted to female patients only."
        )

    # Save uploaded scan to disk
    unique_filename = f"{uuid.uuid4().hex}_{filename}"
    file_path = UPLOADS_DIR / unique_filename

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(medical_scan.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded medical scan: {str(e)}")

    # Execute ML prediction via router
    try:
        res = predict(cancer_type, str(file_path))
    except InvalidCancerTypeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except ModelUnavailableError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

    # Get or create Patient record in database
    patient = None
    if patient_id_code:
        patient = db.query(PatientDB).filter(PatientDB.patient_id_code == patient_id_code).first()

    if not patient:
        patient = PatientDB(
            id=str(uuid.uuid4()),
            name=patient_name,
            age=patient_age,
            gender=patient_gender,
            patient_id_code=patient_id_code or f"PAT-{uuid.uuid4().hex[:6].upper()}"
        )
        db.add(patient)
        db.commit()
        db.refresh(patient)

    # Store Diagnosis record in database
    diagnosis_record = DiagnosisDB(
        id=str(uuid.uuid4()),
        patient_id=patient.id,
        cancer_type=res["cancer_type"],
        uploaded_file=unique_filename,
        prediction=res["prediction"],
        confidence=res.get("confidence"),
        model_used=res["model_used"],
        visualization_path=res.get("visualization_url"),
        details=res.get("details"),
        status="completed"
    )
    db.add(diagnosis_record)
    db.commit()
    db.refresh(diagnosis_record)

    return DiagnosisResponse(
        success=True,
        diagnosis_id=diagnosis_record.id,
        patient_id=patient.id,
        patient_name=patient.name,
        patient_age=patient.age,
        patient_gender=patient.gender,
        cancer_type=diagnosis_record.cancer_type,
        prediction=diagnosis_record.prediction,
        confidence=diagnosis_record.confidence,
        model_used=diagnosis_record.model_used,
        visualization_url=diagnosis_record.visualization_path,
        details=diagnosis_record.details,
        created_at=diagnosis_record.created_at,
        status=diagnosis_record.status
    )
