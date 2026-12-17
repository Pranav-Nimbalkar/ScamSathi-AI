# ScamSathi AI — Indian Digital Scam Detection & Protection

ScamSathi AI is an ML-powered web application that analyzes SMS and digital messages to identify suspicious or scam-like content. It uses machine learning to classify messages, estimate suspicious-message scores, identify potential scam categories, and provide safety recommendations.

## Features

- **ML-Based Message Detection:** Classifies messages as Suspicious or Likely Legitimate.
- **Risk Assessment:** Displays an ML-derived score and risk level.
- **Scam Category Prediction:** Identifies categories such as Fake KYC, UPI Fraud, Courier Scam, Lottery / Prize, Loan Scam, and Electricity Disconnection.
- **Category Confidence:** Displays the classifier's confidence in its predicted category.
- **Scan History:** Stores and displays previously analyzed messages.
- **Analytics Dashboard:** Tracks total scans, suspicious messages, high-risk messages, and average scores.
- **REST API:** Provides message analysis and scan-history endpoints.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Text Processing | Word and Character TF-IDF |
| Classification | Logistic Regression |
| Data Processing | Pandas |
| Model Persistence | Joblib |
| Database | SQLite |
| API Documentation | Swagger / OpenAPI |

## Machine Learning Architecture

ScamSathi AI uses a two-stage classification pipeline.

**Stage 1 — Binary Classification**

A TF-IDF feature extraction pipeline combines word-level and character-level features. A Logistic Regression classifier predicts whether a message is suspicious.

**Stage 2 — Category Classification**

If a message is classified as suspicious, a second Logistic Regression model predicts its likely category.

The category classifier supports:

- Bank Account Freeze
- Courier Scam
- Electricity Disconnection
- Fake KYC
- General Spam / Telemarketing
- Loan Scam
- Lottery / Prize
- OTP / Credential Theft
- Telegram Job
- Traffic e-Challan
- UPI Fraud

## Model Evaluation

### Binary Classifier

| Metric | Test Result |
|---|---:|
| Accuracy | 97.71% |
| Precision | 96.94% |
| Recall | 96.81% |
| F1-score | 96.88% |
| ROC-AUC | 99.65% |

### Category Classifier

| Metric | Test Result |
|---|---:|
| Accuracy | 97.68% |
| Macro F1-score | 90.90% |

These results are from the available dataset test split. They should not be interpreted as guaranteed real-world scam detection accuracy.

## Dataset

The project uses the ScamShield dataset from Hugging Face:

`sidzzz07/scamshield-dataset`

The dataset contains English, Hindi, and Hinglish messages from multiple sources. Its labels include legitimate messages, general spam, and scam-related categories.

The dataset has mixed provenance, and its suspicious class includes general spam and telemarketing. Therefore, the model identifies suspicious or spam-like messages rather than confirming criminal fraud.

## Project Structure

```text
ScamSathi-AI/
│
├── backend/
│   ├── models/
│   │   ├── scam_detector.pkl
│   │   ├── category_classifier.pkl
│   │   └── training_metrics.json
│   │
│   ├── data/
│   │   └── processed/
│   │
│   ├── train.py
│   ├── train_categories.py
│   ├── detector.py
│   ├── main.py
│   ├── prepare_dataset.py
│   ├── scamsathi.db
│   └── requirements.txt
│
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── index.html
```

## Running Locally

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ScamSathi-AI
```

### 2. Set up the backend

```bash
cd backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

Ensure the trained model files are available inside `backend/models/`.

### 3. Start the backend

```bash
uvicorn main:app --reload
```

Backend:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 4. Start the frontend

Open another terminal:

```bash
cd frontend

npm install
npm run dev
```

Frontend:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/health` | Health check |
| POST | `/api/analyze` | Analyze a message |
| GET | `/api/history` | Retrieve scan history |
| GET | `/api/analytics` | Retrieve analytics |

## Limitations

- Model predictions are based on the training dataset and may produce false positives or false negatives.
- Hindi performance is weaker than English performance on the evaluated test split.
- The displayed ML-derived score is not a calibrated probability of fraud.
- Predicted categories are not proof that a message belongs to that scam type.
- The model should be treated as a decision-support tool, not a replacement for independent verification.

## Future Improvements

- Improve Hindi and Hinglish message understanding.
- Evaluate performance on independently collected real-world Indian scam messages.
- Improve robustness against spelling variations and obfuscated URLs.
- Explore multilingual transformer-based classification.
- Add privacy-conscious reporting and feedback mechanisms.

## Disclaimer

ScamSathi AI is an educational machine learning project. It does not guarantee detection of every scam or establish whether a sender is legitimate. Always independently verify payment requests, links, OTP requests, and financial communications.

---

**Built as an applied Machine Learning and Full-Stack Development project.**