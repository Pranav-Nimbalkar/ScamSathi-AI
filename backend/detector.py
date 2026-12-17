
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

binary_pipeline = joblib.load(MODEL_DIR / "scam_detector.pkl")

vectorizer = binary_pipeline["vectorizer"]
binary_model = binary_pipeline["model"]
THRESHOLD = binary_pipeline["threshold"]

category_model = joblib.load(MODEL_DIR / "category_classifier.pkl")


def detect_message(message):
    text = message.strip()

    if not text:
        raise ValueError("Message cannot be empty")

    features = vectorizer.transform([text])

    probability = float(binary_model.predict_proba(features)[0][1])
    is_suspicious = probability >= THRESHOLD

    risk_score = round(probability * 100, 2)

    # A message classified as legitimate must never display Medium or High Risk.
    if not is_suspicious:
        risk_level = "Low"
        classification = "Likely Legitimate"
        categories = ["No suspicious classification detected"]
        category_confidence = None

        red_flags = [
            "The trained ML classifier did not identify strong suspicious signals."
        ]

        recommendation = (
            "No strong suspicious signals were detected. "
            "Still verify the sender before sharing sensitive information "
            "or making payments."
        )

    else:
        classification = "Suspicious"
        risk_level = "High" if risk_score >= 70 else "Medium"

        category_probabilities = category_model.predict_proba(features)[0]
        category_index = category_probabilities.argmax()

        predicted_category = str(category_model.classes_[category_index])
        category_confidence = round(
            float(category_probabilities[category_index]) * 100, 2
        )

        if category_confidence >= 60:
            categories = [predicted_category]
        else:
            categories = ["Suspicious Message - Category Uncertain"]

        red_flags = [
            "The trained ML classifier identified this message as suspicious.",
            (
                f"Predicted category: {predicted_category} "
                f"({category_confidence}% model confidence)."
                if category_confidence >= 60
                else (
                    f"Category prediction is uncertain "
                    f"({category_confidence}% model confidence)."
                )
            )
        ]

        recommendation = (
            "Do not click links, transfer money or share OTPs/PINs. "
            "Verify the sender independently using official contact details."
        )

    return {
        "message": message,
        "classification": classification,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "ml_spam_probability": risk_score,
        "category_confidence": category_confidence,
        "categories": categories,
        "red_flags": red_flags,
        "recommendation": recommendation
    }
