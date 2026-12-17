
import pandas as pd
import joblib

from pathlib import Path
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score, f1_score

DATA = Path("data/processed")
MODELS = Path("models")

MODELS.mkdir(exist_ok=True)

print("Loading datasets...")

train = pd.read_csv(DATA / "train.csv")
val = pd.read_csv(DATA / "validation.csv")
test = pd.read_csv(DATA / "test.csv")

# Train category model only on suspicious messages
train = train[train["is_scam"] == 1].copy()
val = val[val["is_scam"] == 1].copy()
test = test[test["is_scam"] == 1].copy()

print("Training records:", len(train))
print("Validation records:", len(val))
print("Test records:", len(test))

print("\nCategory distribution:")
print(train["category"].value_counts())

# Reuse the already-trained TF-IDF vectorizer
binary_pipeline = joblib.load(MODELS / "scam_detector.pkl")
vectorizer = binary_pipeline["vectorizer"]

X_train = vectorizer.transform(train["text"].fillna(""))
X_val = vectorizer.transform(val["text"].fillna(""))
X_test = vectorizer.transform(test["text"].fillna(""))

y_train = train["category"]
y_val = val["category"]
y_test = test["category"]

print("\nTraining category classifier...")

category_model = LogisticRegression(
    max_iter=2000,
    class_weight="balanced",
    C=2.0,
    random_state=42
)

category_model.fit(X_train, y_train)

print("\nValidation performance:")
val_predictions = category_model.predict(X_val)

print("Accuracy:", round(accuracy_score(y_val, val_predictions), 4))
print("Macro F1:", round(f1_score(y_val, val_predictions, average="macro"), 4))

print("\nFinal test performance:")
test_predictions = category_model.predict(X_test)

print("Accuracy:", round(accuracy_score(y_test, test_predictions), 4))
print("Macro F1:", round(f1_score(y_test, test_predictions, average="macro"), 4))

print("\nClassification report:")
print(classification_report(
    y_test,
    test_predictions,
    zero_division=0
))

joblib.dump(
    category_model,
    MODELS / "category_classifier.pkl"
)

print("\nSaved: models/category_classifier.pkl")
print("Category training completed.")
