import cv2
import numpy as np
import torch
from torchvision import models, transforms
from PIL import Image
from skimage.feature import hog, graycomatrix, graycoprops

_resnet50_extractor = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def get_resnet50_extractor():
    global _resnet50_extractor
    if _resnet50_extractor is None:
        resnet = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
        resnet.fc = torch.nn.Identity()
        resnet = resnet.to(_device)
        resnet.eval()
        _resnet50_extractor = resnet
    return _resnet50_extractor


def preprocess_cv2_image(image_path: str, target_size=(224, 224)):
    image = cv2.imread(str(image_path), cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise FileNotFoundError(f"Unable to read image file: {image_path}")

    image = cv2.resize(image, target_size, interpolation=cv2.INTER_AREA)
    image = cv2.GaussianBlur(image, (3, 3), 0)
    kernel = np.ones((3, 3), np.uint8)
    image = cv2.morphologyEx(image, cv2.MORPH_OPEN, kernel)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    image = clahe.apply(image)
    image_float = image.astype(np.float32) / 255.0
    return image_float, image


def extract_resnet_features(image_float: np.ndarray) -> np.ndarray:
    extractor = get_resnet50_extractor()
    image_uint8 = np.uint8(np.clip(image_float * 255.0, 0, 255))
    rgb_image = cv2.cvtColor(image_uint8, cv2.COLOR_GRAY2RGB)
    pil_image = Image.fromarray(rgb_image)

    resnet_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])

    tensor = resnet_transform(pil_image).unsqueeze(0).to(_device)
    with torch.no_grad():
        features = extractor(tensor).detach().cpu().numpy().reshape(-1)

    return features.astype(np.float32)


def extract_hog_features(image_float: np.ndarray) -> np.ndarray:
    features = hog(
        image_float,
        orientations=9,
        pixels_per_cell=(16, 16),
        cells_per_block=(2, 2),
        block_norm="L2-Hys"
    )
    return features.astype(np.float32)


def extract_glcm_features(image_float: np.ndarray) -> np.ndarray:
    image_uint8 = np.uint8(np.clip(image_float * 255.0, 0, 255))
    image_quantized = (image_uint8 // 32).astype(np.uint8)

    glcm = graycomatrix(
        image_quantized,
        distances=[1, 2, 3],
        angles=[0, np.pi / 4, np.pi / 2, 3 * np.pi / 4],
        levels=8,
        symmetric=True,
        normed=True
    )

    properties = ["contrast", "dissimilarity", "homogeneity", "energy", "correlation", "ASM"]
    feature_values = []
    for prop in properties:
        values = graycoprops(glcm, prop)
        feature_values.extend(values.flatten())

    return np.asarray(feature_values, dtype=np.float32)


def extract_fused_8204_features(image_path: str):
    image_float, raw_uint8 = preprocess_cv2_image(image_path, target_size=(224, 224))
    resnet_feats = extract_resnet_features(image_float)
    hog_feats = extract_hog_features(image_float)
    glcm_feats = extract_glcm_features(image_float)

    fused = np.concatenate([resnet_feats, hog_feats, glcm_feats]).astype(np.float32)
    return fused, raw_uint8
