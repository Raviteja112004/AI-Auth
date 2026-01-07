# ML Service

Python FastAPI service for risk evaluation in the authentication framework.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Train the model:
```bash
python -m app.training.train_model
```

This will generate synthetic data, train models, and save the best model to `models/risk_model.pkl`.

4. Start the service:
```bash
uvicorn app.main:app --reload --port 8000
```

## API Endpoints

- `POST /risk-evaluate` - Evaluate risk for an access request
- `GET /ml/metrics` - Get model performance metrics
- `GET /health` - Health check

## Model Training

The training script generates synthetic data that simulates:
- Normal logins (low risk)
- Suspicious behavior (medium risk)  
- High-risk actions (high risk)

Models trained:
- Random Forest Classifier
- Logistic Regression

The best model (by F1 score) is saved and used for inference.



