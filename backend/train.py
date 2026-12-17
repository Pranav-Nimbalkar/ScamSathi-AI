
import pandas as pd
import joblib
import json

from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)

DATA_DIR = Path("data/processed")
MODEL_DIR = Path("models")

MODEL_DIR.mkdir(parents=True, exist_ok=True)

print("Loading processed datasets...")

train_df = pd.read_csv(DATA_DIR / "train.csv")
val_df = pd.read_csv(DATA_DIR / "validation.csv")
test_df = pd.read_csv(DATA_DIR / "test.csv")

X_train = train_df["text"].fillna("")
y_train = train_df["is_scam"]

X_val = val_df["text"].fillna("")
y_val = val_df["is_scam"]

X_test = test_df["text"].fillna("")
y_test = test_df["is_scam"]

print("\nTraining records:", len(X_train))
print("Validation records:", len(X_val))
print("Test records:", len(X_test))

print("\nBuilding TF-IDF features...")

vectorizer = FeatureUnion([
    (
        "word",
        TfidfVectorizer(
            analyzer="word",
            ngram_range=(1, 2),
            max_features=100000,
            sublinear_tf=True,
            min_df=2
        )
    ),
    (
        "char",
        TfidfVectorizer(
            analyzer="char",
            ngram_range=(2, 5),
            max_features=100000,
            sublinear_tf=True,
            min_df=2
        )
    )
])

X_train_vec = vectorizer.fit_transform(X_train)
X_val_vec = vectorizer.transform(X_val)
X_test_vec = vectorizer.transform(X_test)

print("Feature matrix:", X_train_vec.shape)

print("\nTraining Logistic Regression...")

model = LogisticRegression(
    max_iter=1500,
    class_weight="balanced",
    C=2.0,
    solver="liblinear",
    random_state=42
)

model.fit(X_train_vec, y_train)

print("\nSelecting threshold using validation data...")

val_probabilities = model.predict_proba(X_val_vec)[:, 1]

best_threshold = 0.5
best_f1 = 0

for threshold in [x / 100 for x in range(30, 71, 2)]:

    predictions = (val_probabilities >= threshold).astype(int)

    score = f1_score(y_val, predictions)

    if score > best_f1:
        best_f1 = score
        best_threshold = threshold

print("Selected threshold:", best_threshold)
print("Validation F1:", round(best_f1, 4))

print("\nEvaluating on untouched test data...")

test_probabilities = model.predict_proba(X_test_vec)[:, 1]
test_predictions = (test_probabilities >= best_threshold).astype(int)

print("\n========== TEST RESULTS ==========")

print("Accuracy:", round(accuracy_score(y_test, test_predictions), 4))
print("Precision:", round(precision_score(y_test, test_predictions), 4))
print("Recall:", round(recall_score(y_test, test_predictions), 4))
print("F1 Score:", round(f1_score(y_test, test_predictions), 4))
print("ROC-AUC:", round(roc_auc_score(y_test, test_probabilities), 4))

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        test_predictions,
        target_names=["Legitimate", "Suspicious/Scam-like"]
    )
)

print("Confusion Matrix:")
print(confusion_matrix(y_test, test_predictions))

print("\nSaving model...")

joblib.dump(
    {
        "vectorizer": vectorizer,
        "model": model,
        "threshold": best_threshold
    },
    MODEL_DIR / "scam_detector.pkl"
)

metrics = {
    "threshold": best_threshold,
    "accuracy": accuracy_score(y_test, test_predictions),
    "precision": precision_score(y_test, test_predictions),
    "recall": recall_score(y_test, test_predictions),
    "f1": f1_score(y_test, test_predictions),
    "roc_auc": roc_auc_score(y_test, test_probabilities)
}

with open(MODEL_DIR / "training_metrics.json", "w") as file:
    json.dump(metrics, file, indent=4)

print("\nModel saved to models/scam_detector.pkl")
print("Metrics saved to models/training_metrics.json")
print("\nTraining completed successfully.")
