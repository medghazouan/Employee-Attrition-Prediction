"""
IBM HR Analytics - Employee Attrition Prediction
Modified to fetch data from HR Data API
"""

import os
import pandas as pd
import numpy as np
import requests
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.feature_selection import mutual_info_classif
import warnings

warnings.filterwarnings('ignore')

# ============================================================================
# CONFIGURATION
# ============================================================================

HR_DATA_API_URL = "http://localhost:8000"
CSV_FILE = 'HR_Analytics.csv'

TARGET_COLUMN = 'Attrition'
EXCLUDE_FEATURES = ['EmployeeNumber', 'EmployeeCount', 'Over18', 'StandardHours']
TOP_N_FEATURES = 12

# ============================================================================
# GLOBAL MODEL STATE
# ============================================================================

model = None
scaler = None
encoders = None
selected_features = None
feature_values = None

def fetch_data_from_api(api_url=HR_DATA_API_URL):
    """Fetch HR data from API instead of CSV file"""
    try:
        print(f"[INFO] Fetching data from {api_url}/data/csv ...")
        response = requests.get(f"{api_url}/data/csv", timeout=10)
        response.raise_for_status()
        
        data = response.json()
        df = pd.DataFrame(data)
        
        print(f"[INFO] Successfully loaded {len(df)} records from API")
        return df
    
    except Exception as e:
        print(f"[WARNING] Failed to fetch from API: {e}")
        print(f"[INFO] Falling back to local CSV: {CSV_FILE}")
        try:
            df = pd.read_csv(CSV_FILE)
            print(f"[INFO] Loaded {len(df)} records from local CSV")
            return df
        except Exception as csv_error:
            print(f"[ERROR] Failed to load CSV: {csv_error}")
            raise

def train_model(csv_file=CSV_FILE, top_n_features=TOP_N_FEATURES, verbose=False, use_api=True):
    """Train the model - with API data fetching"""
    global model, scaler, encoders, selected_features, feature_values
    
    try:
        # Fetch data
        if use_api:
            df = fetch_data_from_api(HR_DATA_API_URL)
        else:
            df = pd.read_csv(csv_file)
        
        # Convert target to binary
        if df[TARGET_COLUMN].dtype == 'object':
            df[TARGET_COLUMN] = (df[TARGET_COLUMN] == 'Yes').astype(int)
        
        # Get feature columns
        feature_cols = [col for col in df.columns
                       if col != TARGET_COLUMN and col not in EXCLUDE_FEATURES]
        
        numerical_cols = df[feature_cols].select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df[feature_cols].select_dtypes(include=['object']).columns.tolist()
        
        # Calculate feature importance
        importance_scores = {}
        
        # Numerical features - correlation with target
        for col in numerical_cols:
            try:
                corr = abs(df[col].corr(df[TARGET_COLUMN]))
                importance_scores[col] = corr
            except:
                pass
        
        # Categorical features - mutual information
        if categorical_cols:
            X_temp = df[categorical_cols].copy()
            y_temp = df[TARGET_COLUMN].copy()
            
            for col in X_temp.columns:
                le = LabelEncoder()
                X_temp[col] = le.fit_transform(X_temp[col].fillna('missing'))
            
            mi_scores = mutual_info_classif(X_temp, y_temp, random_state=42)
            for col, score in zip(categorical_cols, mi_scores):
                importance_scores[col] = score
        
        # Select top features
        sorted_features = sorted(importance_scores.items(),
                               key=lambda x: x[1], reverse=True)
        selected_features = [feat for feat, _ in sorted_features[:top_n_features]]
        
        if verbose:
            print(f"[INFO] Top {top_n_features} features selected: {selected_features}")
        
        # Prepare data
        X = df[selected_features].copy()
        y = df[TARGET_COLUMN].copy()
        
        # Initialize encoders and feature values
        encoders = {}
        feature_values = {}
        
        for col in X.columns:
            if X[col].dtype == 'object':
                le = LabelEncoder()
                X[col] = le.fit_transform(X[col].fillna('missing'))
                encoders[col] = le
                feature_values[col] = {
                    'type': 'categorical',
                    'options': df[col].dropna().unique().tolist()
                }
            else:
                feature_values[col] = {
                    'type': 'numerical',
                    'min': float(df[col].min()),
                    'max': float(df[col].max()),
                    'mean': float(df[col].mean())
                }
        
        # Train test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale and train
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)
        
        model = LogisticRegression(max_iter=1000, random_state=42,
                                  class_weight='balanced')
        model.fit(X_train_scaled, y_train)
        
        # Calculate accuracy
        train_score = model.score(X_train_scaled, y_train)
        test_score = model.score(X_test_scaled, y_test)
        
        if verbose:
            print(f"[INFO] Model trained successfully")
            print(f"[INFO] Train accuracy: {train_score:.4f}")
            print(f"[INFO] Test accuracy: {test_score:.4f}\n")
        
        return {
            'model': model,
            'scaler': scaler,
            'encoders': encoders,
            'selected_features': selected_features,
            'feature_values': feature_values,
            'train_score': train_score,
            'test_score': test_score
        }
    
    except Exception as e:
        print(f"[ERROR] Training failed: {e}")
        raise

def set_model_artifacts(artifacts):
    """Set global model artifacts"""
    global model, scaler, encoders, selected_features, feature_values
    
    model = artifacts['model']
    scaler = artifacts['scaler']
    encoders = artifacts['encoders']
    selected_features = artifacts['selected_features']
    feature_values = artifacts['feature_values']

def predict_attrition(user_data):
    """Make prediction"""
    global model, scaler, encoders, selected_features, feature_values
    
    if model is None:
        raise ValueError("Model not initialized")
    
    # Check required features
    missing = [f for f in selected_features if f not in user_data]
    if missing:
        raise ValueError(f"Missing features: {missing}")
    
    # Create input
    input_data = {feature: user_data[feature] for feature in selected_features}
    input_df = pd.DataFrame([input_data])
    
    # Encode categorical
    for col in input_df.columns:
        if col in encoders:
            try:
                value = input_df[col].iloc[0]
                encoded_value = encoders[col].transform([value])[0]
                input_df[col] = encoded_value
            except ValueError:
                input_df[col] = encoders[col].transform([encoders[col].classes_[0]])[0]
    
    # Scale and predict
    input_scaled = scaler.transform(input_df)
    prediction = model.predict(input_scaled)[0]
    probabilities = model.predict_proba(input_scaled)[0]
    
    return int(prediction), [float(p) for p in probabilities]

def main():
    """Main"""
    global model
    print("Initializing model...")
    artifacts = train_model(top_n_features=TOP_N_FEATURES, verbose=True, use_api=True)
    set_model_artifacts(artifacts)
    print("Model ready!\n")

if __name__ == "__main__":
    main()
