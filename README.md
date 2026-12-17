# ScamSathi AI
### Indian Digital Scam Detection & Protection

ScamSathi AI is a machine-learning-powered web application that analyzes SMS, WhatsApp, and other text messages to identify potentially suspicious content and help users recognize common digital scam patterns.

## Features

- ML-based suspicious message detection.
- Two-stage classification pipeline.
- Suspicious message category identification.
- Risk score and risk-level display.
- Warning signs and safety recommendations.
- Scan history stored using SQLite.
- Analytics dashboard.
- REST API built with FastAPI.
- React-based interactive frontend.

## Technology Stack

**Machine Learning**
- Python
- Pandas, NumPy
- Scikit-learn
- TF-IDF (word and character features)
- Logistic Regression

**Backend**
- FastAPI
- SQLite
- Uvicorn
- Joblib

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- Recharts
- Lucide React

## ML Architecture

ScamSathi AI uses a two-stage machine learning pipeline.

1. **Binary Classification:** A TF-IDF and Logistic Regression model classifies a message as Suspicious or Likely Legitimate.
2. **Category Classification:** Messages classified as suspicious are passed to a second model to identify their likely category.

The application displays an ML-derived risk score, predicted category, warning signs, and recommended safety actions.

The displayed score is not a calibrated probability of fraud.

## Model Evaluation

Results on the held-out test set:

| Metric | Binary Classifier |
|---|---:|
| Accuracy | 97.71% |
| Precision | 96.94% |
| Recall | 96.81% |
| F1 Score | 96.88% |
| ROC-AUC | 99.65% |

Category classifier:

| Metric | Result |
|---|---:|
| Accuracy | 97.68% |
| Macro F1 Score | 90.90% |

These are offline test-set evaluation results and do not guarantee equivalent real-world performance.

## Dataset

The project uses the ScamShield dataset:

`sidzzz07/scamshield-dataset`

The dataset contains messages from multiple sources and languages. It includes legitimate messages, suspicious messages, and general spam.

The suspicious label should not be interpreted as confirmation that a message is fraudulent.

Dataset preparation is handled by `backend/prepare_dataset.py`. Dataset files are excluded from this repository to avoid unnecessarily large uploads.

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
│   ├── detector.py
│   ├── main.py
│   ├── prepare_dataset.py
│   ├── train.py
│   ├── train_categories.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Run Locally

### 1. Clone or download the project

Download the project and open the `ScamSathi-AI` folder in your terminal.

### 2. Start the backend

```bash
cd backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend:
`http://127.0.0.1:8000`

API documentation:
`http://127.0.0.1:8000/docs`

The trained model files must be present in `backend/models/`.

### 3. Start the frontend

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
| GET | `/` | API information |
| GET | `/api/health` | Backend health check |
| POST | `/api/analyze` | Analyze a message |
| GET | `/api/history` | Retrieve scan history |
| GET | `/api/analytics` | Retrieve analytics |

## Limitations

- The model may produce false positives and false negatives.
- Performance can vary across languages, message styles, and data sources.
- Hindi-language detection requires further improvement.
- The risk score is model-derived and is not a calibrated fraud probability.
- A suspicious classification does not establish that a message is fraudulent.
- Users should independently verify payment requests, links, and sender identities.

## Future Improvements

- Improve Hindi and Hinglish detection.
- Expand evaluation using diverse real-world Indian messages.
- Improve robustness against evolving scam patterns.
- Explore multilingual transformer-based models.
- Add further explainability and model monitoring.

## Disclaimer

ScamSathi AI is an educational machine learning project intended to help identify potentially suspicious messages. It is not a substitute for official verification, professional advice, or bank and law-enforcement reporting channels.
