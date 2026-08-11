import os
import json
import logging
from contextlib import asynccontextmanager
from typing import List, Dict, Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np
import joblib

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ml_service")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
BACKEND_DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "backend", "data")

def find_model_file(filename: str) -> str:
    path1 = os.path.join(ARTIFACTS_DIR, filename)
    if os.path.exists(path1):
        return path1
    path2 = os.path.join(BACKEND_DATA_DIR, filename)
    if os.path.exists(path2):
        return path2
    return path1

MODEL_PATH = find_model_file("rf_health_model.joblib")
if not os.path.exists(MODEL_PATH):
    MODEL_PATH = find_model_file("physiological_rf_model.joblib")

SCALER_PATH = find_model_file("scaler.joblib")
if not os.path.exists(SCALER_PATH):
    SCALER_PATH = find_model_file("physiological_scaler.joblib")

METADATA_PATH = find_model_file("physiological_metadata.json")

models: Dict[str, Any] = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing FastAPI ML Service models...")
    try:
        if os.path.exists(MODEL_PATH):
            models["rf_model"] = joblib.load(MODEL_PATH)
            logger.info(f"Loaded Random Forest Model from {MODEL_PATH}")
        else:
            logger.warning(f"Model file not found at {MODEL_PATH}")

        if os.path.exists(SCALER_PATH):
            models["scaler"] = joblib.load(SCALER_PATH)
            logger.info(f"Loaded Scaler from {SCALER_PATH}")
        else:
            logger.warning(f"Scaler file not found at {SCALER_PATH}")

        if os.path.exists(METADATA_PATH):
            with open(METADATA_PATH, "r", encoding="utf-8") as f:
                models["metadata"] = json.load(f)
            logger.info(f"Loaded Metadata from {METADATA_PATH}")

    except Exception as e:
        logger.error(f"Error loading models on startup: {e}")

    yield
    models.clear()
    logger.info("FastAPI ML Service shut down cleanly.")

app = FastAPI(
    title="Smart Health Predictor ML Microservice",
    description="FastAPI Service for clinical physiological risk assessment & disease prediction",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PhysiologicalPayload(BaseModel):
    age: float = Field(default=35.0, ge=0, le=120)
    gender: str = Field(default="Male")
    bmi: float = Field(default=24.5, ge=10, le=60)
    systolic: float = Field(default=120.0, ge=50, le=250)
    diastolic: float = Field(default=80.0, ge=30, le=150)
    sugar: float = Field(default=95.0, ge=40, le=500)
    temperature: float = Field(default=98.6, ge=90, le=110)
    hr: float = Field(default=72.0, ge=30, le=220)
    spo2: float = Field(default=98.0, ge=50, le=100)
    symptomCount: int = Field(default=0, ge=0)
    familyHistoryScore: int = Field(default=0, ge=0)

class SymptomPayload(BaseModel):
    symptoms: List[str] = Field(default_factory=list)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "FastAPI ML Microservice",
        "models_loaded": "rf_model" in models and "scaler" in models
    }

@app.post("/predict/physiological")
def predict_physiological_risk(payload: PhysiologicalPayload):
    if "rf_model" not in models or "scaler" not in models:
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            models["rf_model"] = joblib.load(MODEL_PATH)
            models["scaler"] = joblib.load(SCALER_PATH)
        else:
            raise HTTPException(status_code=503, detail="ML model artifacts not trained or available.")

    gender_str = payload.gender.lower()
    gender_code = 1 if "male" in gender_str and "female" not in gender_str else (0 if "female" in gender_str else 2)

    sample_df = pd.DataFrame([{
        "age": payload.age,
        "gender_code": gender_code,
        "bmi": payload.bmi,
        "systolic_bp": payload.systolic,
        "diastolic_bp": payload.diastolic,
        "fasting_glucose": payload.sugar,
        "body_temp": payload.temperature,
        "heart_rate": payload.hr,
        "spo2": payload.spo2,
        "symptom_count": payload.symptomCount,
        "family_history_score": payload.familyHistoryScore
    }])

    try:
        model = models["rf_model"]

        predicted_risk = str(model.predict(sample_df)[0])
        probs = model.predict_proba(sample_df)[0]
        classes = [str(c) for c in model.classes_]

        prob_map = {classes[i]: round(float(probs[i]) * 100, 2) for i in range(len(classes))}
        confidence = prob_map.get(predicted_risk, round(float(np.max(probs)) * 100, 2))

        return {
            "status": "success",
            "mlPredictedRisk": predicted_risk,
            "confidenceScore": confidence,
            "classProbabilities": prob_map,
            "modelInfo": {
                "name": "Random Forest Classifier",
                "featuresEvaluated": 11
            }
        }
    except Exception as e:
        logger.error(f"Inference error: {e}")
        raise HTTPException(status_code=500, detail=f"Inference computation error: {str(e)}")

@app.post("/predict/symptoms")
def predict_symptoms(payload: SymptomPayload):
    symptoms = [s.lower().strip() for s in payload.symptoms]
    predictions = []

    if any(s in symptoms for s in ["chest pain", "shortness of breath"]):
        predictions.append({"condition": "Cardiovascular Risk / Angina", "probability": 85.0, "urgency": "High"})
    if any(s in symptoms for s in ["frequent urination", "excessive thirst"]):
        predictions.append({"condition": "Hyperglycemia / Pre-Diabetes", "probability": 78.0, "urgency": "Medium"})
    if any(s in symptoms for s in ["high fever", "chills"]):
        predictions.append({"condition": "Acute Viral Infection", "probability": 82.0, "urgency": "Medium"})

    if not predictions:
        predictions.append({"condition": "General Symptomatic Malaise", "probability": 45.0, "urgency": "Low"})

    return {
        "status": "success",
        "symptomsEvaluated": len(payload.symptoms),
        "predictions": predictions
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
