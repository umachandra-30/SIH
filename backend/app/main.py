import sys
from pathlib import Path

# Add backend directory to python path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database.database import engine, Base
from app.config import UPLOADS_DIR, VISUALIZATIONS_DIR
from app.api.routes import health, diagnosis, history, patients

# Create Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Cancer Detection Platform API",
    description="Unified API integrating Lung, Brain, Kidney, Breast, and Liver Cancer AI detection models.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directories for uploaded medical scans and visualizations
app.mount("/static/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
app.mount("/static/visualizations", StaticFiles(directory=str(VISUALIZATIONS_DIR)), name="visualizations")

# Register Routers
app.include_router(health.router)
app.include_router(diagnosis.router)
app.include_router(history.router)
app.include_router(patients.router)


@app.get("/")
def root():
    return {
        "message": "AI Cancer Detection Platform API is operational",
        "docs": "/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
