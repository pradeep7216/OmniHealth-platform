import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report
import joblib

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)
ROOT_DIR = os.path.dirname(BACKEND_DIR)

DATASET_DIR = os.path.join(ROOT_DIR, "dataset")
OUTPUT_DIR = os.path.join(BACKEND_DIR, "data")

os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

def generate_physiological_dataset(num_samples=6000, seed=42):
    """
    Generate synthetic clinical physiological dataset based on AHA, ADA, and WHO clinical guidelines.
    """
    np.random.seed(seed)
    print(f"Generating {num_samples} clinical physiological sample records...")

    age = np.random.randint(18, 90, size=num_samples)
    gender_code = np.random.choice([0, 1, 2], size=num_samples, p=[0.49, 0.49, 0.02])
    bmi = np.round(np.random.uniform(15.0, 45.0, size=num_samples), 1)

    # Vitals generated with clinical correlation
    systolic_bp = np.random.randint(85, 210, size=num_samples)
    # Diastolic is correlated with Systolic
    diastolic_bp = np.clip(
        (systolic_bp * 0.65 + np.random.normal(5, 7, num_samples)).astype(int), 50, 130
    )

    fasting_glucose = np.round(
        np.clip(np.random.normal(105, 45, num_samples), 65, 380), 1
    )
    body_temp = np.round(
        np.clip(np.random.normal(98.4, 1.8, num_samples), 95.5, 104.5), 1
    )
    heart_rate = np.random.randint(52, 145, size=num_samples)
    spo2 = np.round(
        np.clip(np.random.normal(97.5, 3.2, num_samples), 82.0, 100.0), 1
    )

    symptom_count = np.random.randint(0, 10, size=num_samples)
    family_history_score = np.random.choice([0, 1, 2, 3], size=num_samples, p=[0.4, 0.35, 0.18, 0.07])

    # Rule-based ground truth clinical classification for ML target initialization
    risk_labels = []
    cardiac_scores = []
    metabolic_scores = []
    respiratory_scores = []
    primary_conditions = []

    for i in range(num_samples):
        sys = systolic_bp[i]
        dia = diastolic_bp[i]
        gluc = fasting_glucose[i]
        temp = body_temp[i]
        hr = heart_rate[i]
        sp = spo2[i]
        b = bmi[i]
        a = age[i]
        sym = symptom_count[i]
        fam = family_history_score[i]

        # Calculate organ strain indices (0-100, where 100 is pristine)
        c_score = 100 - max(0, (sys - 120) * 0.7 + (dia - 80) * 0.8 + (hr - 75) * 0.4 + (b - 25) * 0.6 + fam * 5)
        m_score = 100 - max(0, (gluc - 100) * 0.55 + (b - 25) * 1.1 + (a - 40) * 0.3 + fam * 6)
        r_score = 100 - max(0, (98 - sp) * 4.5 + (temp - 98.6) * 4.0 + sym * 3.5)

        c_score = np.clip(np.round(c_score, 1), 10, 100)
        m_score = np.clip(np.round(m_score, 1), 10, 100)
        r_score = np.clip(np.round(r_score, 1), 10, 100)

        cardiac_scores.append(c_score)
        metabolic_scores.append(m_score)
        respiratory_scores.append(r_score)

        min_organ = min(c_score, m_score, r_score)

        # Assign clinical risk category
        if sys >= 180 or dia >= 120 or gluc >= 280 or sp < 88 or temp >= 103.5 or min_organ < 35:
            risk = 'Critical'
        elif sys >= 140 or dia >= 90 or gluc >= 160 or sp < 93 or temp >= 101.5 or min_organ < 55:
            risk = 'High'
        elif sys >= 125 or dia >= 82 or gluc >= 115 or b >= 28 or min_organ < 75 or sym >= 4:
            risk = 'Medium'
        else:
            risk = 'Low'

        risk_labels.append(risk)

        # Primary Condition Labeling
        if sys >= 180 or dia >= 120:
            cond = 'Hypertensive Crisis'
        elif sys >= 140 or dia >= 90:
            cond = 'Essential Hypertension'
        elif gluc >= 200:
            cond = 'Type 2 Diabetes Mellitus'
        elif gluc >= 115:
            cond = 'Prediabetes & Insulin Resistance'
        elif sp < 92:
            cond = 'Acute Respiratory Hypoxia'
        elif temp >= 101.5:
            cond = 'Hyperpyrexia & Systemic Febrile Response'
        elif b >= 30 and (sys >= 130 or gluc >= 110):
            cond = 'Metabolic Syndrome'
        else:
            cond = 'Optimal Physiological Health'

        primary_conditions.append(cond)

    df = pd.DataFrame({
        'age': age,
        'gender_code': gender_code,
        'bmi': bmi,
        'systolic_bp': systolic_bp,
        'diastolic_bp': diastolic_bp,
        'fasting_glucose': fasting_glucose,
        'body_temp': body_temp,
        'heart_rate': heart_rate,
        'spo2': spo2,
        'symptom_count': symptom_count,
        'family_history_score': family_history_score,
        'cardiac_score': cardiac_scores,
        'metabolic_score': metabolic_scores,
        'respiratory_score': respiratory_scores,
        'risk_level': risk_labels,
        'primary_condition': primary_conditions
    })

    csv_path = os.path.join(DATASET_DIR, "physiological_risk_dataset.csv")
    df.to_csv(csv_path, index=False)
    print(f"Saved dataset to {csv_path}")
    return df

def train_and_evaluate():
    dataset_path = os.path.join(DATASET_DIR, "physiological_risk_dataset.csv")
    if not os.path.exists(dataset_path):
        df = generate_physiological_dataset()
    else:
        df = pd.read_csv(dataset_path)

    feature_cols = [
        'age', 'gender_code', 'bmi', 'systolic_bp', 'diastolic_bp',
        'fasting_glucose', 'body_temp', 'heart_rate', 'spo2',
        'symptom_count', 'family_history_score'
    ]
    target_col = 'risk_level'

    X = df[feature_cols]
    y = df[target_col]

    # Train / Val Split
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)

    # Candidate Classifiers
    models = {
        'Random Forest Classifier': RandomForestClassifier(n_estimators=150, max_depth=12, random_state=42),
        'Extra Trees Classifier': ExtraTreesClassifier(n_estimators=150, max_depth=12, random_state=42),
        'Gradient Boosting Classifier': GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=42),
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42)
    }

    results = {}
    best_model = None
    best_model_name = ""
    best_val_acc = 0.0

    print("\n--- Training Physiological Risk Candidate ML Models ---")
    for name, clf in models.items():
        if name == 'Logistic Regression':
            clf.fit(X_train_scaled, y_train)
            train_acc = accuracy_score(y_train, clf.predict(X_train_scaled))
            val_acc = accuracy_score(y_val, clf.predict(X_val_scaled))
        else:
            clf.fit(X_train, y_train)
            train_acc = accuracy_score(y_train, clf.predict(X_train))
            val_acc = accuracy_score(y_val, clf.predict(X_val))

        results[name] = {
            'trainAccuracy': round(float(train_acc * 100), 2),
            'valAccuracy': round(float(val_acc * 100), 2)
        }

        print(f"{name:30s} -> Train Acc: {train_acc*100:6.2f}% | Val Acc: {val_acc*100:6.2f}%")

        if val_acc > best_val_acc:
            best_val_acc = val_acc
        
        # Explicitly select Random Forest Classifier as requested by user
        if name == 'Random Forest Classifier':
            best_model_name = name
            best_model = clf
            best_val_acc = val_acc

    print(f"\nOptimal Model Selected: {best_model_name} ({best_val_acc*100:.2f}% validation accuracy)")

    # Save artifacts
    model_file = os.path.join(OUTPUT_DIR, "physiological_rf_model.joblib")
    scaler_file = os.path.join(OUTPUT_DIR, "physiological_scaler.joblib")
    meta_file = os.path.join(OUTPUT_DIR, "physiological_metadata.json")

    joblib.dump(best_model, model_file)
    joblib.dump(scaler, scaler_file)

    # Feature Importances (if available)
    feature_importances = {}
    if hasattr(best_model, 'feature_importances_'):
        importances = best_model.feature_importances_
        for feat, imp in zip(feature_cols, importances):
            feature_importances[feat] = round(float(imp * 100), 2)

    metadata = {
        'bestModelName': best_model_name,
        'bestValAccuracy': round(float(best_val_acc * 100), 2),
        'datasetSamples': len(df),
        'features': feature_cols,
        'targetClasses': list(best_model.classes_),
        'modelComparison': results,
        'featureImportances': feature_importances
    }

    with open(meta_file, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)

    print(f"Saved model to {model_file}")
    print(f"Saved metadata to {meta_file}")

    # Generate test prediction report snippet
    sample_patient = pd.DataFrame([{
        'age': 54,
        'gender_code': 1,
        'bmi': 28.4,
        'systolic_bp': 148,
        'diastolic_bp': 92,
        'fasting_glucose': 142.0,
        'body_temp': 98.6,
        'heart_rate': 82,
        'spo2': 97.0,
        'symptom_count': 3,
        'family_history_score': 1
    }])

    if best_model_name == 'Logistic Regression':
        pred_sample = best_model.predict(scaler.transform(sample_patient))[0]
        probs = best_model.predict_proba(scaler.transform(sample_patient))[0]
    else:
        pred_sample = best_model.predict(sample_patient)[0]
        probs = best_model.predict_proba(sample_patient)[0]

    print("\n--- Sample Test Inference ---")
    print(f"Input: BP 148/92, Glucose 142, Age 54, BMI 28.4")
    print(f"Predicted ML Risk Level: {pred_sample}")
    print("Class Probabilities:")
    for cls_name, prob in zip(best_model.classes_, probs):
        print(f"  - {cls_name:10s}: {prob*100:5.2f}%")

if __name__ == "__main__":
    train_and_evaluate()
