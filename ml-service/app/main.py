"""
ML Service - FastAPI Application
Provides risk evaluation endpoint for authentication framework
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import joblib
import os
import numpy as np
from datetime import datetime

from app.models.risk_model import RiskModel

app = FastAPI(title="ML Risk Evaluation Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model at startup
model_path = os.getenv("MODEL_PATH", "./models/risk_model.pkl")
risk_model = RiskModel(model_path)

# Request/Response models
class ContextRequest(BaseModel):
    context: Dict[str, Any]

class RiskEvaluationResponse(BaseModel):
    risk_score: float
    decision: str
    reason: str

class ModelMetricsResponse(BaseModel):
    model_name: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    confusion_matrix: Dict[str, int]
    false_positives: int
    false_negatives: int
    training_date: str

@app.get("/")
async def root():
    return {
        "service": "ML Risk Evaluation Service",
        "status": "running",
        "model_loaded": risk_model.is_loaded()
    }

@app.post("/risk-evaluate", response_model=RiskEvaluationResponse)
async def evaluate_risk(request: ContextRequest):
    """
    Evaluate risk for an access request based on contextual features.
    
    Returns:
    - risk_score: Float between 0 and 1 (0 = low risk, 1 = high risk)
    - decision: "ALLOW", "MFA_REQUIRED", or "DENY"
    - reason: Explanation of the decision
    """
    try:
        context = request.context
        
        # Evaluate risk using the model
        risk_score, decision, reason = risk_model.evaluate(context)
        
        return RiskEvaluationResponse(
            risk_score=float(risk_score),
            decision=decision,
            reason=reason
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error evaluating risk: {str(e)}"
        )

@app.get("/ml/metrics", response_model=ModelMetricsResponse)
async def get_metrics():
    """
    Get ML model performance metrics.
    """
    try:
        metrics = risk_model.get_metrics()
        if not metrics:
            raise HTTPException(
                status_code=503,
                detail="Model metrics not available. Model may not be trained yet."
            )
        
        return ModelMetricsResponse(**metrics)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error fetching metrics: {str(e)}"
        )

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": risk_model.is_loaded(),
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)



