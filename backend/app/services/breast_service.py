import joblib
import numpy as np
from app.config import (
    BREAST_MODEL_PATH,
    BREAST_SCALER_PATH,
    BREAST_RFE_PATH,
    BREAST_RFE_INDICES_PATH
)
from app.services.feature_extractor import extract_fused_8204_features

CLASS_MAPPING = {0: "benign", 1: "malignant"}

_final_model = None
_scaler = None
_rfe = None
_rfe_indices = None


def load_breast_model():
    global _final_model, _scaler, _rfe, _rfe_indices
    if _final_model is not None:
        return True

    if not BREAST_MODEL_PATH.exists():
        raise FileNotFoundError(f"Breast model file not found at: {BREAST_MODEL_PATH}")

    _final_model = joblib.load(BREAST_MODEL_PATH)
    if BREAST_SCALER_PATH.exists():
        _scaler = joblib.load(BREAST_SCALER_PATH)
    if BREAST_RFE_PATH.exists():
        _rfe = joblib.load(BREAST_RFE_PATH)
    if BREAST_RFE_INDICES_PATH.exists():
        _rfe_indices = np.load(BREAST_RFE_INDICES_PATH)

    return True


def is_available() -> bool:
    try:
        return BREAST_MODEL_PATH.exists()
    except Exception:
        return False


def predict_breast(image_path: str):
    load_breast_model()

    # Preprocess & extract 8204 fused features (ResNet50 + HOG + GLCM)
    fused_features, _ = extract_fused_8204_features(image_path)
    features_input = fused_features.reshape(1, -1)

    # Scale features
    if _scaler is not None:
        try:
            scaled_features = _scaler.transform(features_input)
        except Exception:
            scaled_features = features_input
    else:
        scaled_features = features_input

    # Feature selection (8204 -> 30 features expected by RandomForestClassifier)
    if _rfe_indices is not None:
        selected_features = scaled_features[:, _rfe_indices]
    elif _rfe is not None and hasattr(_rfe, "transform"):
        try:
            selected_features = _rfe.transform(scaled_features)
        except Exception:
            selected_features = scaled_features
    else:
        selected_features = scaled_features

    # Random Forest Predict
    prediction_idx = int(_final_model.predict(selected_features)[0])

    if hasattr(_final_model, "predict_proba"):
        probabilities = _final_model.predict_proba(selected_features)[0]
        confidence = float(probabilities[prediction_idx])
        class_probs = {
            CLASS_MAPPING.get(idx, f"class_{idx}"): float(prob)
            for idx, prob in enumerate(probabilities)
        }
    else:
        confidence = 1.0
        class_probs = {CLASS_MAPPING.get(prediction_idx, "unknown"): 1.0}

    prediction_str = CLASS_MAPPING.get(prediction_idx, "benign")

    return {
        "success": True,
        "cancer_type": "breast",
        "prediction": prediction_str,
        "confidence": confidence,
        "model_used": "QuantumScan CLAHE-ResNet50-HOG-GLCM + RFE + Random Forest",
        "details": {
            "class_probabilities": class_probs,
            "preprocessing": "Grayscale -> CLAHE -> Gaussian Blur -> Morph Open",
            "extracted_features": 8204,
            "selected_features": selected_features.shape[1]
        }
    }
