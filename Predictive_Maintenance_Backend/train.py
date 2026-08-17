import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
from utils.preprocessing import preprocess_features

def generate_synthetic_data(filepath, n_samples=2000):
    """
    Generates realistic predictive maintenance dataset with correlations matching NALCO plant conditions.
    """
    print("Generating synthetic predictive maintenance dataset...")
    np.random.seed(42)
    
    # Generate random baseline variables
    temperature = np.random.normal(loc=75.0, scale=10.0, size=n_samples) 
    pressure = np.random.normal(loc=100.0, scale=20.0, size=n_samples)   
    rpm = np.random.normal(loc=1500.0, scale=300.0, size=n_samples)      
    torque = np.random.normal(loc=400.0, scale=100.0, size=n_samples)    
    tool_wear = np.random.uniform(low=0.0, high=120.0, size=n_samples)   
    
    # Establish realistic correlation failure logic
    fault = np.zeros(n_samples, dtype=int)
    
    for i in range(n_samples):
        score = 0
        # High Temperature risk
        if temperature[i] > 90:
            score += 30
        elif temperature[i] > 80:
            score += 15
            
        # High Pressure risk
        if pressure[i] > 140:
            score += 25
        elif pressure[i] > 120:
            score += 10
            
        # RPM anomalies (under-speed/over-speed)
        if rpm[i] > 2500 or rpm[i] < 500:
            score += 20
            
        # High Torque risk
        if torque[i] > 600:
            score += 25
            
        # Critical Tool Wear risk
        if tool_wear[i] > 80:
            score += 45
        elif tool_wear[i] > 50:
            score += 20
            
        # Probability of random/induced failure
        prob = score / 100.0
        if np.random.rand() < prob or score >= 50:
            fault[i] = 1
            
    df = pd.DataFrame({
        'temperature': temperature,
        'pressure': pressure,
        'rpm': rpm,
        'torque': torque,
        'tool_wear': tool_wear,
        'fault': fault
    })
    
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    df.to_csv(filepath, index=False)
    print(f"Dataset saved to {filepath}. Total samples: {n_samples}, Faults: {fault.sum()}")

def train_model():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base_dir, "data")
    csv_path = os.path.join(data_dir, "maintenance.csv")
    
    # Ensure dataset is generated if not found
    if not os.path.exists(csv_path):
        generate_synthetic_data(csv_path)
        
    df = pd.read_csv(csv_path)
    X_raw = df.drop(columns=['fault'])
    y = df['fault']
    
    # Preprocess features & fit the scaler
    X_scaled, scaler = preprocess_features(X_raw)
    
    # Split dataset (80% train, 20% validation)
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Training RandomForest classifier model on {X_train.shape[0]} samples...")
    # Train the Random Forest Classifier
    clf = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    clf.fit(X_train, y_train)
    
    # Evaluate model accuracy
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model validation accuracy: {acc:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Package model, scaler and feature metadata into a single export payload
    model_payload = {
        'model': clf,
        'scaler': scaler,
        'feature_names': ['temperature', 'pressure', 'rpm', 'torque', 'tool_wear']
    }
    
    # Save the bundle
    model_path = os.path.join(base_dir, "model.pkl")
    joblib.dump(model_payload, model_path)
    print(f"Model bundle successfully saved to {model_path}")

if __name__ == "__main__":
    train_model()
