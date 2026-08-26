import uuid
from datetime import datetime
from typing import Optional, Any, Dict
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from pydantic import BaseModel, Field
from app.database.database import Base


# SQLAlchemy ORM Models
class PatientDB(Base):
    __tablename__ = "patients"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    patient_id_code = Column(String, unique=True, index=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    diagnoses = relationship("DiagnosisDB", back_populates="patient")


class DiagnosisDB(Base):
    __tablename__ = "diagnoses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_id = Column(String, ForeignKey("patients.id"), nullable=False)
    cancer_type = Column(String, nullable=False)  # lung, brain, kidney, breast
    uploaded_file = Column(String, nullable=False)
    prediction = Column(String, nullable=False)
    confidence = Column(Float, nullable=True)
    model_used = Column(String, nullable=False)
    visualization_path = Column(String, nullable=True)
    details = Column(JSON, nullable=True)
    status = Column(String, default="completed")
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("PatientDB", back_populates="diagnoses")


# Pydantic Schemas for API Requests & Responses
class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    patient_id_code: Optional[str] = None


class PatientCreate(PatientBase):
    pass


class PatientResponse(PatientBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


class DiagnosisResponse(BaseModel):
    success: bool = True
    diagnosis_id: str
    patient_id: str
    patient_name: str
    patient_age: int
    patient_gender: str
    cancer_type: str
    prediction: str
    confidence: Optional[float] = None
    model_used: str
    visualization_url: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    created_at: datetime
    status: str = "completed"

    class Config:
        from_attributes = True


class HealthResponse(BaseModel):
    status: str
    models: Dict[str, bool]
    details: Dict[str, Any]
