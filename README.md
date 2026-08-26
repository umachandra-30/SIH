# QuantumScan AI - Cancer Image Diagnostics Platform

Unified Multi-Modal AI Medical Platform for high-throughput diagnostic evaluations across **Lung CT**, **Brain MRI**, **Kidney CT**, and **Breast Ultrasound** medical scans.

---

## 🚀 Quick Start (One-Click Launcher)

Run the automated full-stack launcher to start both the FastAPI backend server and the React Vite frontend concurrently:

```bash
python RUN_APPLICATION.py
```

Upon launching:
- **Web Workstation Interface**: [http://localhost:5173](http://localhost:5173)
- **Interactive OpenAPI Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 🌐 Port Forwarding & Network Access Guide

This platform uses two main ports:
- **`5173`**: React Vite Frontend Web Interface
- **`8000`**: FastAPI Backend REST API Engine

### Method 1: Local Network (LAN) Sharing (`0.0.0.0`)
To allow other computers/mobiles on your local Wi-Fi network to access the platform:

1. **Backend**: Bind to `0.0.0.0`
   ```bash
   cd backend
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
2. **Frontend**: Bind to `0.0.0.0`
   ```bash
   cd frontend
   npx vite --host 0.0.0.0 --port 5173
   ```
   *Access via `http://<your-local-ip>:5173` on any device on your local network.*

### Method 2: IDE / VS Code Built-in Port Forwarding
1. Open the **Ports** tab at the bottom panel in your IDE (next to Terminal).
2. Click **Forward a Port**.
3. Type `5173` (Frontend) or `8000` (Backend).
4. Right-click the forwarded port to change visibility from **Private** to **Public** to generate an HTTPS preview link.

### Method 3: Public Tunnel via `ngrok`
To share an external public HTTPS link over the internet:
```bash
# Terminal 1: Forward Frontend
npx ngrok http 5173

# Terminal 2: Forward Backend API
npx ngrok http 8000
```

### Method 4: Remote SSH Tunneling
If running on a remote cloud server/GPU node:
```bash
ssh -L 5173:localhost:5173 -L 8000:localhost:8000 user@remote-server-ip
```

---

## 🛠️ Prerequisites

Ensure the following tools are installed on your environment:
- **Python**: `v3.9` or higher
- **Node.js**: `v18.0` or higher
- **npm**: `v9.0` or higher

---

## 🔧 Manual Setup & Execution

If you prefer starting the backend and frontend servers independently in separate terminals:

### 1. Backend Server (FastAPI)

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install fastapi uvicorn torch torchvision opencv-python scikit-learn joblib numpy sqlalchemy pydantic pillow
   ```

3. Start the FastAPI uvicorn development server:
   ```bash
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

   The backend API will be available at `http://127.0.0.1:8000`.

---

### 2. Frontend Application (React + Vite)

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

   The web workstation will open at `http://localhost:5173`.

---

## 📁 Project Architecture

```
SIH/
├── RUN_APPLICATION.py         # Automated full-stack launcher script
├── README.md                  # Project execution & setup documentation
├── cancer_detection.db        # SQLite database (Patients & Diagnoses)
├── uploads/                   # Stored scan images & 3D U-Net segmentation overlays
│
├── backend/                   # FastAPI Backend Application
│   └── app/
│       ├── main.py            # FastAPI entry point & CORS configuration
│       ├── config.py          # Storage directories & model path configurations
│       ├── api/routes/        # REST API Routes (/diagnosis, /history, /patients, /health)
│       ├── database/          # SQLAlchemy Database session & ORM schemas
│       ├── models/            # Pydantic schemas & DB models
│       └── services/          # AI Model Service Pipelines
│           ├── model_router.py   # Multi-modal AI routing & execution engine
│           ├── lung_service.py   # EfficientNet-B0 PyTorch pipeline
│           ├── brain_service.py  # ResNet50 + BQPhy hybrid model
│           ├── kidney_service.py # 3D Volumetric U-Net + SVM pipeline
│           └── breast_service.py # CLAHE ResNet50 ultrasound pipeline
│
└── frontend/                  # React Vite Frontend Application
    └── src/
        ├── App.jsx            # Core application router & main state
        ├── index.css          # Glassmorphism dark mode design system
        ├── components/        # Shared components (Navbar, status badges)
        ├── pages/             # Workstation Views (Landing, Dashboard, NewDiagnosis, Results, History)
        └── services/          # Axios HTTP API client
```

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/diagnosis/predict` | Submit medical scan & patient info for AI evaluation |
| `GET` | `/api/history` | Retrieve diagnostic record history log |
| `GET` | `/api/patients` | Retrieve registered patient records |
| `GET` | `/api/health` | Check live status of all 4 AI neural engines |

---

## 🧹 Maintenance & Database Cleaning

To reset database records and clear uploaded medical scan files:

```python
# Clear SQLite Database Records
python -c "import sqlite3; conn = sqlite3.connect('cancer_detection.db'); c = conn.cursor(); c.execute('DELETE FROM diagnoses'); c.execute('DELETE FROM patients'); conn.commit(); conn.close(); print('Database Reset Complete');"
```
