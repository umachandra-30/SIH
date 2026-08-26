import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import numpy as np
import joblib
from app.config import (
    BRAIN_RESNET_PATH,
    BRAIN_RF_PATH,
    BRAIN_SELECTED_240_PATH,
    BRAIN_BQPHY_34_PATH
)

CLASS_NAMES = ["glioma", "meningioma", "notumor", "pituitary"]

_resnet_model = None
_rf_model = None
_selected_240 = None
_bqphy_34 = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def load_brain_model():
    global _resnet_model, _rf_model, _selected_240, _bqphy_34, _device
    if _rf_model is not None and _resnet_model is not None:
        return True

    if not (BRAIN_RESNET_PATH.exists() and BRAIN_RF_PATH.exists() and
            BRAIN_SELECTED_240_PATH.exists() and BRAIN_BQPHY_34_PATH.exists()):
        raise FileNotFoundError("One or more brain model artifact files are missing.")

    # Load ResNet50 base for feature extraction
    resnet = models.resnet50(weights=None)
    # The saved model might be a full state dict or feature extractor
    resnet_checkpoint = torch.load(BRAIN_RESNET_PATH, map_location="cpu")
    
    # Modify fc layer to identity so output is 2048 features
    if hasattr(resnet_checkpoint, "state_dict"):
        state_dict = resnet_checkpoint.state_dict()
    elif isinstance(resnet_checkpoint, dict) and "state_dict" in resnet_checkpoint:
        state_dict = resnet_checkpoint["state_dict"]
    else:
        state_dict = resnet_checkpoint

    # Filter out module. prefix if necessary
    clean_dict = {}
    for k, v in state_dict.items():
        key = k[7:] if k.startswith("module.") else k
        clean_dict[key] = v

    # If fc weights match, load into resnet
    if "fc.weight" in clean_dict:
        out_features = clean_dict["fc.weight"].shape[0]
        resnet.fc = nn.Linear(resnet.fc.in_features, out_features)
        resnet.load_state_dict(clean_dict, strict=False)
    else:
        resnet.load_state_dict(clean_dict, strict=False)
    
    resnet.fc = nn.Identity()
    resnet = resnet.to(_device)
    resnet.eval()
    _resnet_model = resnet

    # Load feature selection arrays and Random Forest classifier
    _selected_240 = np.load(BRAIN_SELECTED_240_PATH)
    _bqphy_34 = np.load(BRAIN_BQPHY_34_PATH)
    _rf_model = joblib.load(BRAIN_RF_PATH)

    return True


def is_available() -> bool:
    try:
        return (
            BRAIN_RESNET_PATH.exists() and
            BRAIN_RF_PATH.exists() and
            BRAIN_SELECTED_240_PATH.exists() and
            BRAIN_BQPHY_34_PATH.exists()
        )
    except Exception:
        return False


def predict_brain(image_path: str):
    load_brain_model()

    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])

    image = Image.open(image_path).convert("RGB")
    tensor = transform(image).unsqueeze(0).to(_device)

    with torch.no_grad():
        features_2048 = _resnet_model(tensor).cpu().numpy().reshape(-1)

    # Feature selection: 2048 -> 240 -> 34
    features_240 = features_2048[_selected_240]
    features_34 = features_240[_bqphy_34].reshape(1, -1)

    # RF Prediction
    prediction_idx = int(_rf_model.predict(features_34)[0])
    
    if hasattr(_rf_model, "predict_proba"):
        probabilities = _rf_model.predict_proba(features_34)[0]
        confidence = float(probabilities[prediction_idx])
        
        # Get class names from model if available or fallback to CLASS_NAMES
        model_classes = getattr(_rf_model, "classes_", list(range(len(CLASS_NAMES))))
        class_probs = {}
        for idx, prob in enumerate(probabilities):
            cls_label = str(model_classes[idx])
            if isinstance(cls_label, (int, np.integer)) or cls_label.isdigit():
                cls_name = CLASS_NAMES[int(cls_label)] if int(cls_label) < len(CLASS_NAMES) else cls_label
            else:
                cls_name = cls_label
            class_probs[cls_name] = float(prob)
    else:
        confidence = 1.0
        class_probs = {CLASS_NAMES[prediction_idx]: 1.0}

    # Map prediction index to name
    model_classes = getattr(_rf_model, "classes_", list(range(len(CLASS_NAMES))))
    predicted_val = model_classes[prediction_idx]
    if isinstance(predicted_val, (int, np.integer)) or str(predicted_val).isdigit():
        prediction_str = CLASS_NAMES[int(predicted_val)] if int(predicted_val) < len(CLASS_NAMES) else str(predicted_val)
    else:
        prediction_str = str(predicted_val)

    return {
        "success": True,
        "cancer_type": "brain",
        "prediction": prediction_str,
        "confidence": confidence,
        "model_used": "ResNet-50 + BQPhy + Random Forest",
        "details": {
            "class_probabilities": class_probs,
            "feature_pipeline": "ResNet50 (2048) -> Selected (240) -> BQPhy (34) -> RF",
            "device": str(_device)
        }
    }
