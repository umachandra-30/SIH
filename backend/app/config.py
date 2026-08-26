import os
from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR

# Repository directories for model artifacts
LUNG_MODEL_DIR = PROJECT_ROOT / "lung_model_optimized"
BRAIN_MODEL_DIR = PROJECT_ROOT / "models_brain_final" / "brain"
KIDNEY_MODEL_DIR = PROJECT_ROOT / "kidney_models"
BREAST_MODEL_DIR = PROJECT_ROOT / "datasetbusi" / "QuantumScan_Model"
LIVER_MODEL_DIR = PROJECT_ROOT / "sih_liver"

# Model paths
LUNG_MODEL_PATH = LUNG_MODEL_DIR / "models" / "lung_efficientnet_finetuned" / "efficientnet_b0_finetuned_best.pt"

BRAIN_RESNET_PATH = BRAIN_MODEL_DIR / "brain_mri_resnet50_v0.1.0.pt"
BRAIN_RF_PATH = BRAIN_MODEL_DIR / "brain_bqphy_rf.joblib"
BRAIN_SELECTED_240_PATH = BRAIN_MODEL_DIR / "selected_240.npy"
BRAIN_BQPHY_34_PATH = BRAIN_MODEL_DIR / "bqphy_34.npy"

KIDNEY_UNET_PATH = KIDNEY_MODEL_DIR / "3dunet_kits19_pytorch.ptc"
KIDNEY_SVM_PATH = KIDNEY_MODEL_DIR / "bqphy_svm_deployment.joblib"
KIDNEY_CONFIG_PATH = KIDNEY_MODEL_DIR / "model_config.json"

BREAST_MODEL_PATH = BREAST_MODEL_DIR / "models" / "quantumscan_final_model.joblib"
BREAST_SCALER_PATH = BREAST_MODEL_DIR / "models" / "standard_scaler.joblib"
BREAST_RFE_PATH = BREAST_MODEL_DIR / "models" / "rfe.joblib"
BREAST_RFE_INDICES_PATH = BREAST_MODEL_DIR / "deployment" / "final_rfe_indices.npy"

LIVER_MODEL_PATH = LIVER_MODEL_DIR / "liver_unet_tumor_best.pt"

# Storage paths
UPLOADS_DIR = PROJECT_ROOT / "uploads"
VISUALIZATIONS_DIR = UPLOADS_DIR / "visualizations"

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
VISUALIZATIONS_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = f"sqlite:///{PROJECT_ROOT}/cancer_detection.db"
