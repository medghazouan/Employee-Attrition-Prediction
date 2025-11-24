"""
Flask API for Employee Attrition Prediction
Fixed to work correctly with App.jsx React frontend
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os

from App import train_model, set_model_artifacts, predict_attrition, TOP_N_FEATURES

app = Flask(__name__)
CORS(app)

model_artifacts = None

@app.before_request
def ensure_model_initialized():
    """Ensure model is loaded"""
    global model_artifacts
    if model_artifacts is None:
        success = initialize_model()
        if not success:
            print("Warning: Model not initialized")

def initialize_model():
    """Initialize the ML model"""
    global model_artifacts
    try:
        print("Initializing model from API data...")
        model_artifacts = train_model(top_n_features=TOP_N_FEATURES, verbose=True, use_api=True)
        set_model_artifacts(model_artifacts)
        print("[INFO] Model initialized successfully\n")
        return True
    except Exception as e:
        print(f"[ERROR] Model initialization failed: {e}\n")
        import traceback
        traceback.print_exc()
        return False

# ============================================================================
# ENDPOINTS
# ============================================================================

@app.route('/', methods=['GET'])
def root():
    """API Documentation"""
    return jsonify({
        "name": "Employee Attrition Prediction API",
        "version": "1.0",
        "endpoints": {
            "GET /": "This documentation",
            "GET /health": "Health check",
            "GET /features": "Get required features and their types",
            "POST /predict": "Make prediction (send all features as JSON)",
            "POST /train": "Retrain model with latest data"
        }
    })

@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({
        "status": "healthy",
        "model_loaded": model_artifacts is not None
    })

@app.route('/features', methods=['GET'])
def get_features():
    """Get features and their types"""
    try:
        if not model_artifacts:
            return jsonify({"error": "Model not initialized"}), 500
        
        # Get selected_features and feature_values from model_artifacts
        current_selected_features = model_artifacts.get('selected_features')
        current_feature_values = model_artifacts.get('feature_values')
        
        if not current_selected_features or not current_feature_values:
            return jsonify({"error": "Feature data not available in model artifacts"}), 500
        
        features_list = []
        for feature_name in current_selected_features:
            if feature_name not in current_feature_values:
                print(f"Warning: {feature_name} not found in feature_values")
                continue
                
            feature_info = current_feature_values[feature_name]
            
            if feature_info.get('type') == 'categorical':
                features_list.append({
                    "name": feature_name,
                    "type": "categorical",
                    "options": feature_info.get('options', [])
                })
            else:
                features_list.append({
                    "name": feature_name,
                    "type": "numerical",
                    "min": feature_info.get('min'),
                    "max": feature_info.get('max'),
                    "mean": feature_info.get('mean')
                })
        
        return jsonify({
            "features": features_list,
            "total_features": len(features_list)
        })
    
    except Exception as e:
        print(f"[ERROR] /features endpoint error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/predict', methods=['POST'])
def predict():
    """Make prediction"""
    try:
        if not model_artifacts:
            return jsonify({
                "success": False,
                "error": "Model not initialized"
            }), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided"
            }), 400
        
        print(f"[INFO] Received prediction request with data: {list(data.keys())}")
        
        # Make prediction
        prediction, probabilities = predict_attrition(data)
        
        # Calculate risk level
        leave_prob = probabilities[1] * 100
        if leave_prob >= 70:
            risk_level = "VERY HIGH RISK"
        elif leave_prob >= 50:
            risk_level = "HIGH RISK"
        elif leave_prob >= 30:
            risk_level = "MODERATE RISK"
        else:
            risk_level = "LOW RISK"
        
        print(f"[INFO] Prediction: {prediction}, Leave probability: {leave_prob:.2f}%, Risk: {risk_level}")
        
        # Return response matching App.jsx expectations
        return jsonify({
            "success": True,
            "prediction": int(prediction),
            "prediction_text": "Employee will leave" if prediction == 1 else "Employee will stay",
            "risk_level": risk_level,
            "details": {
                "will_leave": bool(prediction == 1),  # Critical field for App.jsx
                "stay_probability": float(probabilities[0]),  # As decimal (0-1)
                "leave_probability": float(probabilities[1]),  # As decimal (0-1)
                "stay_probability_percent": float(probabilities[0] * 100),  # As percentage
                "leave_probability_percent": float(probabilities[1] * 100)  # As percentage
            }
        })
    
    except ValueError as e:
        print(f"[ERROR] Validation error: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 400
    except Exception as e:
        print(f"[ERROR] Prediction error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/train', methods=['POST'])
def train():
    """Retrain model"""
    try:
        global model_artifacts
        print("[INFO] Retraining model...")
        model_artifacts = train_model(top_n_features=TOP_N_FEATURES, verbose=True, use_api=True)
        set_model_artifacts(model_artifacts)
        
        return jsonify({
            "status": "success",
            "message": "Model retrained successfully",
            "train_accuracy": model_artifacts.get('train_score'),
            "test_accuracy": model_artifacts.get('test_score')
        })
    
    except Exception as e:
        print(f"[ERROR] Training error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "error": str(e)
        }), 500

# ============================================================================

if __name__ == '__main__':
    print("\n" + "="*80)
    print("Employee Attrition Prediction API")
    print("="*80)
    print("\nInitializing model...")
    
    if not initialize_model():
        print("\n⚠️  WARNING: Starting server without initialized model")
        print("Make sure:")
        print("  1. HR Data API is running at http://localhost:8000")
        print("  2. HR_Analytics.csv exists in the current directory")
    else:
        print("\n✓ Model initialized successfully")
    
    print("\n" + "="*80)
    print("API Server Information")
    print("="*80)
    print("\nPrediction API: http://localhost:5000")
    print("Data API (required): http://localhost:8000")
    print("\nEndpoints:")
    print("  GET  /          - API documentation")
    print("  GET  /health    - Health check")
    print("  GET  /features  - Get feature list and types")
    print("  POST /predict   - Make prediction")
    print("  POST /train     - Retrain model")
    print("\n" + "="*80 + "\n")
    
    app.run(debug=False, host='127.0.0.1', port=5000, threaded=True)