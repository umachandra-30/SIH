from app.services import (
    lung_service,
    brain_service,
    kidney_service,
    breast_service,
    liver_service
)


class InvalidCancerTypeError(ValueError):
    pass


class ModelUnavailableError(RuntimeError):
    pass


def check_models_availability():
    return {
        "lung": lung_service.is_available(),
        "brain": brain_service.is_available(),
        "kidney": kidney_service.is_available(),
        "breast": breast_service.is_available(),
        "liver": liver_service.is_available(),
    }


def predict(cancer_type: str, image_path: str):
    cancer_type_clean = cancer_type.lower().strip()

    if cancer_type_clean == "lung":
        if not lung_service.is_available():
            raise ModelUnavailableError("The Lung model is currently unavailable because its required weight files could not be loaded.")
        res = lung_service.predict_lung(image_path)

    elif cancer_type_clean == "brain":
        if not brain_service.is_available():
            raise ModelUnavailableError("The Brain AI model is currently unavailable because its required files are missing.")
        res = brain_service.predict_brain(image_path)

    elif cancer_type_clean == "kidney":
        if not kidney_service.is_available():
            raise ModelUnavailableError("The Kidney model is currently unavailable because required model components were not found.")
        res = kidney_service.predict_kidney(image_path)

    elif cancer_type_clean == "breast":
        if not breast_service.is_available():
            raise ModelUnavailableError("The Breast model is currently unavailable.")
        res = breast_service.predict_breast(image_path)

    elif cancer_type_clean == "liver":
        if not liver_service.is_available():
            raise ModelUnavailableError("The Liver U-Net model is currently unavailable because required model weights were not found.")
        res = liver_service.predict_liver(image_path)

    else:
        raise InvalidCancerTypeError(f"Unsupported cancer type: '{cancer_type}'. Expected one of: lung, brain, kidney, breast, liver.")

    return res

