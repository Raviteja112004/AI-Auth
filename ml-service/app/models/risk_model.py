"""
Risk Evaluation Model
Handles loading and using trained ML models for risk assessment
"""

import joblib
import os
import numpy as np
from typing import Dict, Any, Tuple, Optional

class RiskModel:
    """
    Wrapper class for risk evaluation model.
    
    The model takes contextual features and returns:
    - risk_score: 0-1 (probability of high risk)
    - decision: ALLOW, MFA_REQUIRED, or DENY
    - reason: Explanation
    """
    
    def __init__(self, model_path: str = "./models/risk_model.pkl"):
        self.model_path = model_path
        self.model = None
        self.feature_names = None
        self.metrics = None
        self.load_model()
    
    def load_model(self):
        """Load trained model from disk"""
        try:
            if os.path.exists(self.model_path):
                model_data = joblib.load(self.model_path)
                self.model = model_data.get('model')
                self.feature_names = model_data.get('feature_names', [])
                self.metrics = model_data.get('metrics', None)
                print(f"Model loaded successfully from {self.model_path}")
            else:
                print(f"Model file not found at {self.model_path}. Using default risk assessment.")
                self.model = None
        except Exception as e:
            print(f"Error loading model: {e}. Using default risk assessment.")
            self.model = None
    
    def is_loaded(self) -> bool:
        """Check if model is loaded"""
        return self.model is not None
    
    def _extract_features(self, context: Dict[str, Any]) -> np.ndarray:
        """
        Extract and encode features from context dictionary.
        
        This function converts the context dictionary into a feature vector
        that the ML model expects.
        """
        # Define feature order (must match training)
        feature_order = [
            'user_role_ADMIN',
            'user_role_MANAGER',
            'user_role_USER',
            'user_role_GUEST',
            'account_age_days',
            'is_new_ip',
            'is_new_device',
            'impossible_travel',
            'hour_sin',
            'hour_cos',
            'day_sin',
            'day_cos',
            'is_weekend',
            'is_business_hours',
            'recent_failed_attempts',
            'failed_attempts',
            'resource_sensitivity_HIGH',
            'resource_sensitivity_MEDIUM',
            'resource_sensitivity_LOW'
        ]
        
        features = []
        
        # One-hot encode user role
        role = context.get('user_role', 'USER')
        features.append(1.0 if role == 'ADMIN' else 0.0)
        features.append(1.0 if role == 'MANAGER' else 0.0)
        features.append(1.0 if role == 'USER' else 0.0)
        features.append(1.0 if role == 'GUEST' else 0.0)
        
        # Account age (normalized)
        account_age = context.get('account_age_days', 0)
        features.append(min(account_age / 365.0, 1.0))  # Normalize to 0-1 (max 1 year)
        
        # Binary features
        features.append(float(context.get('is_new_ip', 0)))
        features.append(float(context.get('is_new_device', 0)))
        features.append(float(context.get('impossible_travel', 0)))
        
        # Time features (cyclic encoding)
        features.append(context.get('hour_sin', 0.0))
        features.append(context.get('hour_cos', 0.0))
        features.append(context.get('day_sin', 0.0))
        features.append(context.get('day_cos', 0.0))
        
        # Binary time features
        features.append(float(context.get('is_weekend', 0)))
        features.append(float(context.get('is_business_hours', 0)))
        
        # Security features
        recent_failed = context.get('recent_failed_attempts', 0)
        features.append(min(recent_failed / 10.0, 1.0))  # Normalize to 0-1
        
        failed_attempts = context.get('failed_attempts', 0)
        features.append(min(failed_attempts / 10.0, 1.0))  # Normalize to 0-1
        
        # Resource sensitivity (one-hot)
        sensitivity = context.get('resource_sensitivity', 'LOW')
        features.append(1.0 if sensitivity == 'HIGH' else 0.0)
        features.append(1.0 if sensitivity == 'MEDIUM' else 0.0)
        features.append(1.0 if sensitivity == 'LOW' else 0.0)
        
        return np.array(features).reshape(1, -1)
    
    def _default_risk_assessment(self, context: Dict[str, Any]) -> Tuple[float, str, str]:
        """
        Default risk assessment when model is not loaded.
        Uses rule-based heuristics.
        """
        risk_score = 0.0
        reasons = []
        
        # Check for high-risk indicators
        if context.get('impossible_travel', 0):
            risk_score += 0.4
            reasons.append("Impossible travel detected")
        
        if context.get('is_new_device', 0) and context.get('is_new_ip', 0):
            risk_score += 0.3
            reasons.append("New device and IP address")
        elif context.get('is_new_device', 0):
            risk_score += 0.2
            reasons.append("New device")
        elif context.get('is_new_ip', 0):
            risk_score += 0.15
            reasons.append("New IP address")
        
        if context.get('recent_failed_attempts', 0) >= 3:
            risk_score += 0.3
            reasons.append("Multiple recent failed attempts")
        
        # Do not add extra risk for admins on high-sensitivity resources
        if context.get('resource_sensitivity') == 'HIGH' and context.get('user_role') != 'ADMIN':
            risk_score += 0.2
            reasons.append("High-sensitivity resource")
        
        if not context.get('is_business_hours', 0):
            risk_score += 0.1
            reasons.append("Outside business hours")
        
        # Cap at 1.0
        risk_score = min(risk_score, 1.0)
        
        # Make decision
        if risk_score >= 0.7:
            decision = "DENY"
            reason = f"High risk: {', '.join(reasons) if reasons else 'Multiple risk factors'}"
        elif risk_score >= 0.4:
            decision = "MFA_REQUIRED"
            reason = f"Medium risk: {', '.join(reasons) if reasons else 'Additional verification required'}"
        else:
            decision = "ALLOW"
            reason = "Low risk - access granted"
        
        return risk_score, decision, reason
    
    def evaluate(self, context: Dict[str, Any]) -> Tuple[float, str, str]:
        """
        Evaluate risk for given context.
        
        Returns:
            Tuple of (risk_score, decision, reason)
        """
        if not self.is_loaded():
            return self._default_risk_assessment(context)
        
        try:
            # Extract features
            features = self._extract_features(context)
            
            # Predict risk probability
            risk_score = float(self.model.predict_proba(features)[0][1])  # Probability of high risk
            
            # Make decision based on thresholds
            if risk_score >= 0.7:
                decision = "DENY"
                reason = f"High risk detected (score: {risk_score:.3f})"
            elif risk_score >= 0.4:
                decision = "MFA_REQUIRED"
                reason = f"Medium risk detected (score: {risk_score:.3f}) - MFA required"
            else:
                decision = "ALLOW"
                reason = f"Low risk (score: {risk_score:.3f})"
            
            return risk_score, decision, reason
            
        except Exception as e:
            print(f"Error in model evaluation: {e}")
            # Fallback to default assessment
            return self._default_risk_assessment(context)
    
    def get_metrics(self) -> Optional[Dict[str, Any]]:
        """Get model performance metrics"""
        return self.metrics



