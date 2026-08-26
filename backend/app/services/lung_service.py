import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms
from pathlib import Path
from app.config import LUNG_MODEL_PATH

CLASS_NAMES = ["benign", "malignant", "normal"]

_model = None
_image_size = 224
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def load_lung_model():
    global _model, _image_size, _device
    if _model is not None:
        return True

    if not LUNG_MODEL_PATH.exists():
        raise FileNotFoundError(f"Lung model weights not found at: {LUNG_MODEL_PATH}")

    checkpoint = torch.load(LUNG_MODEL_PATH, map_location="cpu")
    _image_size = checkpoint.get("config", {}).get("image_size", 224)

    model = models.efficientnet_b0(weights=None)
    model.classifier[1] = nn.Linear(model.classifier[1].in_features, len(CLASS_NAMES))

    state_dict = checkpoint.get("state_dict", checkpoint)
    clean_state_dict = {}
    for key, value in state_dict.items():
        if key.startswith("module."):
            key = key[7:]
        clean_state_dict[key] = value

    model.load_state_dict(clean_state_dict, strict=True)
    model = model.to(_device)
    model.eval()
    _model = model
    return True


def is_available() -> bool:
    try:
        return LUNG_MODEL_PATH.exists()
    except Exception:
        return False


def predict_lung(image_path: str):
    load_lung_model()

    transform = transforms.Compose([
        transforms.Resize((_image_size, _image_size)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])

    image = Image.open(image_path).convert("RGB")
    image_tensor = transform(image).unsqueeze(0).to(_device)

    with torch.inference_mode():
        output = _model(image_tensor)
        probabilities = torch.softmax(output, dim=1)[0]

    prediction_index = int(torch.argmax(probabilities).item())
    prediction = CLASS_NAMES[prediction_index]
    confidence = float(probabilities[prediction_index].item())

    class_probs = {
        name: float(prob)
        for name, prob in zip(CLASS_NAMES, probabilities.cpu().numpy())
    }

    return {
        "success": True,
        "cancer_type": "lung",
        "prediction": prediction,
        "confidence": confidence,
        "model_used": "EfficientNet-B0 Fine-Tuned",
        "details": {
            "class_probabilities": class_probs,
            "image_size": _image_size,
            "device": str(_device)
        }
    }
