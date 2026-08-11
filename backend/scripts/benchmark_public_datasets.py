import os
import sys
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)
ROOT_DIR = os.path.dirname(BACKEND_DIR)
DATASET_DIR = os.path.join(ROOT_DIR, "dataset")

UCI_PATH = os.path.join(DATASET_DIR, "uci_heart_disease.csv")
PIMA_PATH = os.path.join(DATASET_DIR, "pima_indians_diabetes.csv")

def evaluate_dataset(file_path, target_col, dataset_name):
    print(f"\n=======================================================")
    print(f"[BENCHMARK] Dataset: {dataset_name}")
    print(f"=======================================================")

    if not os.path.exists(file_path):
        print(f"[ERROR] Dataset file not found at {file_path}")
        return None

    df = pd.read_csv(file_path)
    print(f"Dataset Shape: {df.shape[0]} records, {df.shape[1]} clinical attributes")
    
    X = df.drop(columns=[target_col])
    y = df[target_col]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

    model = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1] if len(np.unique(y)) == 2 else None

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, average='weighted', zero_division=0)
    rec = recall_score(y_test, y_pred, average='weighted', zero_division=0)
    f1 = f1_score(y_test, y_pred, average='weighted', zero_division=0)
    auc = roc_auc_score(y_test, y_proba) if y_proba is not None else 0.0

    cv_scores = cross_val_score(model, X, y, cv=5, scoring='accuracy')

    results = {
        "datasetName": dataset_name,
        "totalRecords": int(df.shape[0]),
        "featuresCount": int(df.shape[1] - 1),
        "accuracy": round(float(acc) * 100, 2),
        "precision": round(float(prec) * 100, 2),
        "recall": round(float(rec) * 100, 2),
        "f1Score": round(float(f1) * 100, 2),
        "rocAucScore": round(float(auc) * 100, 2) if auc else "N/A",
        "cvAccuracyMean": round(float(cv_scores.mean()) * 100, 2),
        "cvAccuracyStd": round(float(cv_scores.std()) * 100, 2)
    }

    print(f" [+] Accuracy:           {results['accuracy']}%")
    print(f" [+] Precision:          {results['precision']}%")
    print(f" [+] Recall:             {results['recall']}%")
    print(f" [+] F1-Score:           {results['f1Score']}%")
    print(f" [+] ROC-AUC Score:      {results['rocAucScore']}%")
    print(f" [+] 5-Fold CV Accuracy: {results['cvAccuracyMean']}% (+/- {results['cvAccuracyStd']}%)")
    
    return results

def main():
    print("Starting Public Clinical Medical Datasets Evaluation Benchmark...")
    
    heart_results = evaluate_dataset(UCI_PATH, "target", "UCI Cleveland Heart Disease Dataset")
    pima_results = evaluate_dataset(PIMA_PATH, "Outcome", "Pima Indians Diabetes Dataset")

    summary_path = os.path.join(BACKEND_DIR, "data", "public_dataset_benchmarks.json")
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump({
            "evaluatedAt": pd.Timestamp.now().isoformat(),
            "benchmarks": [heart_results, pima_results]
        }, f, indent=2)

    print(f"\n[SUCCESS] Benchmark complete! Summary saved to {summary_path}")

if __name__ == "__main__":
    main()
