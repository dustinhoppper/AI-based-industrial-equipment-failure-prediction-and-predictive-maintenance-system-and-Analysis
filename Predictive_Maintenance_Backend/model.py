import os
import joblib
import pandas as pd
from utils.preprocessing import preprocess_features, get_reasons_and_recommendation

class PredictiveModel:
    def __init__(self, model_path="model.pkl"):
        # Normalize relative path to locate model file correctly
        base_dir = os.path.dirname(os.path.abspath(__file__))
        self.model_path = os.path.join(base_dir, model_path)
        self.model = None
        self.scaler = None
        self.feature_names = None
        self.load()

    def load(self):
        if os.path.exists(self.model_path):
            try:
                payload = joblib.load(self.model_path)
                self.model = payload['model']
                self.scaler = payload['scaler']
                self.feature_names = payload.get('feature_names', ['temperature', 'pressure', 'rpm', 'torque', 'tool_wear'])
                print(f"Loaded trained model from {self.model_path} successfully.")
            except Exception as e:
                print(f"Error loading model from {self.model_path}: {e}")
        else:
            print(f"Model file {self.model_path} not found. Running with baseline heuristics until trained.")

    def is_loaded(self):
        return self.model is not None and self.scaler is not None

    def predict(self, temp: float, pressure: float, rpm: float, torque: float, tool_wear: float):
        if not self.is_loaded():
            # Fallback to simulated logic if the scikit-learn model has not been trained yet
            score = 0
            if temp > 90: score += 30
            elif temp > 80: score += 15
            if pressure > 140: score += 25
            if rpm > 2500 or rpm < 500: score += 20
            if torque > 600: score += 25
            if tool_wear > 80: score += 45
            elif tool_wear > 50: score += 20
            
            prob = min(max(score, 2.0), 99.8)
            is_fault_bool = prob >= 50.0
            
            fault_type, reasons, recommendation = get_reasons_and_recommendation(
                temp, pressure, rpm, torque, tool_wear, is_fault_bool, prob
            )
            return {
                "status": "Fault Detected" if is_fault_bool else "Normal",
                "probability": round(prob, 1),
                "faultType": fault_type,
                "reasons": reasons,
                "recommendedAction": recommendation,
                "recommendation": recommendation
            }

        # Format input data
        input_data = pd.DataFrame([{
            'temperature': temp,
            'pressure': pressure,
            'rpm': rpm,
            'torque': torque,
            'tool_wear': tool_wear
        }])
        
        # Scale features
        X_scaled = preprocess_features(input_data, scaler=self.scaler)
        
        # Run model prediction
        prob = float(self.model.predict_proba(X_scaled)[0][1]) * 100.0
        
        # Consistent status classification based on the standard 50% threshold
        is_fault_bool = (prob >= 50.0)
        status = "Fault Detected" if is_fault_bool else "Normal"
        
        # Determine failure details based on heuristics
        fault_type, reasons, recommendation = get_reasons_and_recommendation(
            temp, pressure, rpm, torque, tool_wear, is_fault_bool, prob
        )
        
        return {
            "status": status,
            "probability": round(prob, 1),
            "faultType": fault_type,
            "reasons": reasons,
            "recommendedAction": recommendation,
            "recommendation": recommendation
        }
