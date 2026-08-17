import pandas as pd
import numpy as np

def preprocess_features(df, scaler=None):
    """
    Cleans and prepares features. If scaler is provided, applies transform, 
    otherwise fits a new scaler (returns scaled data and the scaler).
    """
    feature_cols = ['temperature', 'pressure', 'rpm', 'torque', 'tool_wear']
    
    # Standardize column naming to ensure compatibility
    df_clean = df.copy()
    col_mapping = {
        'temp': 'temperature',
        'temperature': 'temperature',
        'pressure': 'pressure',
        'rpm': 'rpm',
        'torque': 'torque',
        'tool_wear': 'tool_wear',
        'toolWear': 'tool_wear'
    }
    
    # Rename existing columns to standard snake_case if matched
    renamed = {}
    for col in df_clean.columns:
        if col in col_mapping:
            renamed[col] = col_mapping[col]
    df_clean = df_clean.rename(columns=renamed)
    
    # Ensure all required features are present
    for col in feature_cols:
        if col not in df_clean.columns:
            df_clean[col] = 0.0
            
    X = df_clean[feature_cols].copy()
    
    # Handle missing values by replacing with median or 0
    X = X.fillna(0.0)
    
    # Apply scaling
    if scaler is None:
        from sklearn.preprocessing import StandardScaler
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        return X_scaled, scaler
    else:
        X_scaled = scaler.transform(X)
        return X_scaled

def get_reasons_and_recommendation(temp, pressure, rpm, torque, tool_wear, is_fault, probability):
    """
    Helper to provide details on predicted failures.
    Matches the dummyData.js logic to maintain front-end UI visual consistency.
    """
    reasons = []
    
    if temp > 90:
        reasons.append("High Operating Temperature")
    elif temp > 80:
        reasons.append("Elevated Temperature")
        
    if pressure > 140:
        reasons.append("Excessive Pressure")
    elif pressure > 120:
        reasons.append("Elevated Operating Pressure")
        
    if rpm > 2500:
        reasons.append("Over-speeding RPM")
    elif rpm < 500:
        reasons.append("Under-speeding/Stalling")
        
    if torque > 600:
        reasons.append("High Mechanical Torque")
        
    if tool_wear > 80:
        reasons.append("Critical Tool Wear")
    elif tool_wear > 50:
        reasons.append("Moderate Tool Wear")
        
    if not reasons:
        if is_fault:
            reasons.append("Anomalous Telemetry Combination")
        else:
            reasons.append("Parameters inside standard limits")
            
    fault_type = "Normal"
    recommendation = "Continue regular operation monitoring. Schedule routine service in next 100 operating hours."
    
    if is_fault:
        if tool_wear > 80:
            fault_type = "Tool Wear Failure"
            recommendation = "IMMEDIATE SHUTDOWN REQUIRED. Replace worn machine parts/inserts immediately to avoid catastrophic frame collapse."
        elif temp > 95:
            fault_type = "Heat Dissipation Failure"
            recommendation = "HIGH PRIORITY ACTION: Cool down machinery, inspect lubrication levels, and check heat exchange loops."
        elif torque > 600 and rpm > 2000:
            fault_type = "Overstrain Failure"
            recommendation = "REDUCE LOAD: The motor is overstraining. Lower speed and operating load. Inspect coupling bolts."
        elif pressure > 140:
            fault_type = "Power Failure / Flow Contraction"
            recommendation = "RELEASE PRESSURE: Depressurize hydraulic loops, inspect pressure valves, and check seals for leakage."
        else:
            fault_type = "Random Mechanical Fault"
            recommendation = "INSPECT MACHINERY: Conduct a manual diagnostic check on the drivetrain and electrical lines within 24 hours."
            
    return fault_type, reasons, recommendation
