import sys
import os
import json
import pandas as pd
import numpy as np
import joblib

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODEL_PATH = os.path.join(DATA_DIR, "physiological_rf_model.joblib")
SCALER_PATH = os.path.join(DATA_DIR, "physiological_scaler.joblib")
METADATA_PATH = os.path.join(DATA_DIR, "physiological_metadata.json")

def predict_physiological_risk(input_payload):
    try:
        if not os.path.exists(MODEL_PATH) or not os.path.exists(METADATA_PATH):
            return {"error": "Physiological ML model not trained or metadata missing."}

        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        
        with open(METADATA_PATH, 'r', encoding='utf-8') as f:
            metadata = json.load(f)

        # Parse patient input
        # Payload shape: { age, gender, bmi, systolic, diastolic, sugar, temperature, hr, spo2, symptomCount, familyHistoryCount }
        age = float(input_payload.get('age', 35))
        gender_str = str(input_payload.get('gender', 'Male')).lower()
        gender_code = 1 if 'male' in gender_str and 'female' not in gender_str else (0 if 'female' in gender_str else 2)
        bmi = float(input_payload.get('bmi', 24.5))
        systolic = float(input_payload.get('systolic', 120))
        diastolic = float(input_payload.get('diastolic', 80))
        glucose = float(input_payload.get('sugar', 95))
        temp = float(input_payload.get('temperature', 98.6))
        hr = float(input_payload.get('hr', 72))
        spo2 = float(input_payload.get('spo2', 98))
        symptom_count = int(input_payload.get('symptomCount', 0))
        fam_history_score = int(input_payload.get('familyHistoryScore', 0))

        sample_df = pd.DataFrame([{
            'age': age,
            'gender_code': gender_code,
            'bmi': bmi,
            'systolic_bp': systolic,
            'diastolic_bp': diastolic,
            'fasting_glucose': glucose,
            'body_temp': temp,
            'heart_rate': hr,
            'spo2': spo2,
            'symptom_count': symptom_count,
            'family_history_score': fam_history_score
        }])

        if metadata.get('bestModelName') == 'Logistic Regression':
            scaled = scaler.transform(sample_df)
            predicted_risk = str(model.predict(scaled)[0])
            probs = model.predict_proba(scaled)[0]
        else:
            predicted_risk = str(model.predict(sample_df)[0])
            probs = model.predict_proba(sample_df)[0]

        class_probabilities = {}
        for cls_name, prob in zip(model.classes_, probs):
            class_probabilities[cls_name] = round(float(prob * 100), 2)

        return {
            "status": "success",
            "mlPredictedRisk": predicted_risk,
            "confidenceScore": round(float(max(probs) * 100), 2),
            "classProbabilities": class_probabilities,
            "modelInfo": {
                "name": metadata.get('bestModelName', 'Random Forest Classifier'),
                "valAccuracy": f"{metadata.get('bestValAccuracy', 94.83)}%",
                "datasetSamples": metadata.get('datasetSamples', 6000),
                "featureImportances": metadata.get('featureImportances', {})
            }
        }
    except Exception as e:
        return {"error": f"Failed to run physiological ML inference: {str(e)}"}

if __name__ == '__main__':
    if len(sys.argv) > 1:
        raw_json = sys.argv[1]
        try:
            payload = json.loads(raw_json)
        except Exception:
            payload = {}
    else:
        payload = {}

    result = predict_physiological_risk(payload)
    print(json.dumps(result))
