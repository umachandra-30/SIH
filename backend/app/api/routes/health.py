from fastapi import APIRouter
from app.services.model_router import check_models_availability

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health")
def health_check():
    models_status = check_models_availability()
    all_healthy = any(models_status.values())
    status_str = "healthy" if all_healthy else "degraded"

    return {
        "status": status_str,
        "models": models_status,
        "details": {
            "platform": "AI Cancer Detection Platform",
            "version": "1.0.0"
        }
    }
