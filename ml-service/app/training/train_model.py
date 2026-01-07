"""
Model Training Script
Generates synthetic data and trains ML models for risk evaluation
"""

import os
import sys
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report
)
import joblib
from datetime import datetime

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def generate_synthetic_data(n_samples=10000):
    """
    Generate synthetic access log data with labeled risk levels.
    
    This simulates:
    - Normal logins (low risk)
    - Suspicious behavior (medium risk)
    - High-risk actions (high risk)
    """
    np.random.seed(42)
    
    data = []
    
    for i in range(n_samples):
        # Random user role
        role = np.random.choice(['ADMIN', 'MANAGER', 'USER', 'GUEST'], p=[0.1, 0.2, 0.6, 0.1])
        
        # Account age (days)
        account_age = np.random.exponential(180)  # Most accounts are relatively new
        
        # Device and IP features
        is_new_device = np.random.choice([0, 1], p=[0.7, 0.3])
        is_new_ip = np.random.choice([0, 1], p=[0.8, 0.2])
        impossible_travel = 0
        
        # Time features
        hour = np.random.randint(0, 24)
        day_of_week = np.random.randint(0, 7)
        hour_sin = np.sin(2 * np.pi * hour / 24)
        hour_cos = np.cos(2 * np.pi * hour / 24)
        day_sin = np.sin(2 * np.pi * day_of_week / 7)
        day_cos = np.cos(2 * np.pi * day_of_week / 7)
        is_weekend = 1 if day_of_week in [0, 6] else 0
        is_business_hours = 1 if (9 <= hour <= 17 and day_of_week < 6) else 0
        
        # Security features
        recent_failed_attempts = np.random.poisson(0.5)
        failed_attempts = np.random.poisson(1)
        
        # Resource sensitivity
        if role == 'ADMIN':
            sensitivity = np.random.choice(['HIGH', 'MEDIUM', 'LOW'], p=[0.6, 0.3, 0.1])
        elif role == 'MANAGER':
            sensitivity = np.random.choice(['HIGH', 'MEDIUM', 'LOW'], p=[0.2, 0.5, 0.3])
        else:
            sensitivity = np.random.choice(['HIGH', 'MEDIUM', 'LOW'], p=[0.05, 0.15, 0.8])
        
        # Calculate risk score based on features (ground truth)
        risk_score = 0.0
        
        # High-risk scenarios
        if impossible_travel:
            risk_score += 0.5
        if is_new_device and is_new_ip and role == 'ADMIN':
            risk_score += 0.4
        if recent_failed_attempts >= 3:
            risk_score += 0.4
        if role == 'ADMIN' and sensitivity == 'HIGH' and (is_new_device or is_new_ip):
            risk_score += 0.3
        if not is_business_hours and role == 'ADMIN':
            risk_score += 0.2
        if is_new_device and sensitivity == 'HIGH':
            risk_score += 0.2
        
        # Medium-risk scenarios
        if is_new_device or is_new_ip:
            risk_score += 0.15
        if not is_business_hours:
            risk_score += 0.1
        if recent_failed_attempts >= 1:
            risk_score += 0.1
        if sensitivity == 'HIGH':
            risk_score += 0.1
        
        # Add some randomness
        risk_score += np.random.normal(0, 0.1)
        risk_score = np.clip(risk_score, 0, 1)
        
        # Label based on risk score
        if risk_score >= 0.7:
            label = 1  # High risk
        elif risk_score >= 0.4:
            label = 1  # Medium risk (also label as 1 for MFA requirement)
        else:
            label = 0  # Low risk
        
        # Create feature vector
        features = {
            'user_role': role,
            'account_age_days': account_age,
            'is_new_ip': is_new_ip,
            'is_new_device': is_new_device,
            'impossible_travel': impossible_travel,
            'hour_sin': hour_sin,
            'hour_cos': hour_cos,
            'day_sin': day_sin,
            'day_cos': day_cos,
            'is_weekend': is_weekend,
            'is_business_hours': is_business_hours,
            'recent_failed_attempts': recent_failed_attempts,
            'failed_attempts': failed_attempts,
            'resource_sensitivity': sensitivity,
            'risk_score': risk_score,
            'label': label
        }
        
        data.append(features)
    
    return pd.DataFrame(data)

def prepare_features(df):
    """Prepare features for ML model"""
    # One-hot encode categorical variables
    features_df = pd.get_dummies(df[['user_role', 'resource_sensitivity']], prefix=['user_role', 'resource_sensitivity'])
    
    # Add numerical features
    numerical_features = [
        'account_age_days', 'is_new_ip', 'is_new_device', 'impossible_travel',
        'hour_sin', 'hour_cos', 'day_sin', 'day_cos',
        'is_weekend', 'is_business_hours',
        'recent_failed_attempts', 'failed_attempts'
    ]
    
    for feat in numerical_features:
        features_df[feat] = df[feat]
    
    # Normalize account age
    features_df['account_age_days'] = features_df['account_age_days'] / 365.0
    features_df['account_age_days'] = features_df['account_age_days'].clip(0, 1)
    
    # Normalize failed attempts
    features_df['recent_failed_attempts'] = features_df['recent_failed_attempts'] / 10.0
    features_df['recent_failed_attempts'] = features_df['recent_failed_attempts'].clip(0, 1)
    features_df['failed_attempts'] = features_df['failed_attempts'] / 10.0
    features_df['failed_attempts'] = features_df['failed_attempts'].clip(0, 1)
    
    # Ensure all expected columns exist
    expected_cols = [
        'user_role_ADMIN', 'user_role_MANAGER', 'user_role_USER', 'user_role_GUEST',
        'account_age_days', 'is_new_ip', 'is_new_device', 'impossible_travel',
        'hour_sin', 'hour_cos', 'day_sin', 'day_cos',
        'is_weekend', 'is_business_hours',
        'recent_failed_attempts', 'failed_attempts',
        'resource_sensitivity_HIGH', 'resource_sensitivity_MEDIUM', 'resource_sensitivity_LOW'
    ]
    
    for col in expected_cols:
        if col not in features_df.columns:
            features_df[col] = 0
    
    # Reorder columns
    features_df = features_df[expected_cols]
    
    return features_df

def train_models(X_train, y_train, X_val, y_val):
    """Train multiple models and return the best one"""
    models = {
        'RandomForest': RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            class_weight='balanced'
        ),
        'LogisticRegression': LogisticRegression(
            max_iter=1000,
            random_state=42,
            class_weight='balanced'
        )
    }
    
    best_model = None
    best_score = 0
    best_name = None
    best_metrics = None
    
    for name, model in models.items():
        print(f"\nTraining {name}...")
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = model.predict(X_val)
        y_pred_proba = model.predict_proba(X_val)[:, 1]
        
        accuracy = accuracy_score(y_val, y_pred)
        precision = precision_score(y_val, y_pred, zero_division=0)
        recall = recall_score(y_val, y_pred, zero_division=0)
        f1 = f1_score(y_val, y_pred, zero_division=0)
        roc_auc = roc_auc_score(y_val, y_pred_proba)
        
        print(f"{name} - Accuracy: {accuracy:.4f}, Precision: {precision:.4f}, Recall: {recall:.4f}, F1: {f1:.4f}, ROC-AUC: {roc_auc:.4f}")
        
        # Use F1 score to select best model
        if f1 > best_score:
            best_score = f1
            best_model = model
            best_name = name
            
            cm = confusion_matrix(y_val, y_pred)
            best_metrics = {
                'model_name': name,
                'accuracy': float(accuracy),
                'precision': float(precision),
                'recall': float(recall),
                'f1_score': float(f1),
                'roc_auc': float(roc_auc),
                'confusion_matrix': {
                    'true_negative': int(cm[0, 0]),
                    'false_positive': int(cm[0, 1]),
                    'false_negative': int(cm[1, 0]),
                    'true_positive': int(cm[1, 1])
                },
                'false_positives': int(cm[0, 1]),
                'false_negatives': int(cm[1, 0]),
                'training_date': datetime.now().isoformat()
            }
    
    return best_model, best_name, best_metrics

def main():
    """Main training function"""
    print("Generating synthetic data...")
    df = generate_synthetic_data(n_samples=10000)
    
    print("Preparing features...")
    X = prepare_features(df)
    y = df['label']
    
    print(f"Feature shape: {X.shape}")
    print(f"Label distribution: {y.value_counts().to_dict()}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
    )
    
    print(f"\nTrain set: {X_train.shape[0]} samples")
    print(f"Validation set: {X_val.shape[0]} samples")
    print(f"Test set: {X_test.shape[0]} samples")
    
    # Train models
    model, model_name, metrics = train_models(X_train, y_train, X_val, y_val)
    
    # Final evaluation on test set
    print(f"\nEvaluating {model_name} on test set...")
    y_test_pred = model.predict(X_test)
    y_test_pred_proba = model.predict_proba(X_test)[:, 1]
    
    test_accuracy = accuracy_score(y_test, y_test_pred)
    test_precision = precision_score(y_test, y_test_pred, zero_division=0)
    test_recall = recall_score(y_test, y_test_pred, zero_division=0)
    test_f1 = f1_score(y_test, y_test_pred, zero_division=0)
    test_roc_auc = roc_auc_score(y_test, y_test_pred_proba)
    
    print(f"Test - Accuracy: {test_accuracy:.4f}, Precision: {test_precision:.4f}, Recall: {test_recall:.4f}, F1: {test_f1:.4f}, ROC-AUC: {test_roc_auc:.4f}")
    
    # Update metrics with test set performance
    metrics['test_accuracy'] = float(test_accuracy)
    metrics['test_precision'] = float(test_precision)
    metrics['test_recall'] = float(test_recall)
    metrics['test_f1_score'] = float(test_f1)
    metrics['test_roc_auc'] = float(test_roc_auc)
    
    # Save model
    os.makedirs('models', exist_ok=True)
    model_path = 'models/risk_model.pkl'
    
    model_data = {
        'model': model,
        'feature_names': list(X.columns),
        'metrics': metrics
    }
    
    joblib.dump(model_data, model_path)
    print(f"\nModel saved to {model_path}")
    print(f"Best model: {model_name}")
    print(f"Feature names: {list(X.columns)}")
    
    return model, metrics

if __name__ == "__main__":
    main()



