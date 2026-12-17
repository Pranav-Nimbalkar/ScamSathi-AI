
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
from pathlib import Path
import sqlite3

from detector import detect_message

app = FastAPI(
    title="ScamSathi AI",
    description="Indian Digital Scam Detection API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = Path(__file__).parent / "scamsathi.db"


def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                message TEXT NOT NULL,
                classification TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                risk_level TEXT NOT NULL,
                category TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


initialize_database()


class MessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)


@app.get("/")
def home():
    return {
        "application": "ScamSathi AI",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy", "model": "loaded"}


@app.post("/api/analyze")
def analyze_message(request: MessageRequest):

    try:
        result = detect_message(request.message)

        with get_db() as conn:
            cursor = conn.execute("""
                INSERT INTO scans (
                    message,
                    classification,
                    risk_score,
                    risk_level,
                    category,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                result["message"],
                result["classification"],
                result["risk_score"],
                result["risk_level"],
                ", ".join(result["categories"]),
                datetime.now().isoformat()
            ))

            result["scan_id"] = cursor.lastrowid

        return result

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/history")
def get_history():

    with get_db() as conn:
        rows = conn.execute("""
            SELECT * FROM scans
            ORDER BY id DESC
            LIMIT 100
        """).fetchall()

    return [dict(row) for row in rows]


@app.get("/api/analytics")
def get_analytics():

    with get_db() as conn:

        total = conn.execute(
            "SELECT COUNT(*) FROM scans"
        ).fetchone()[0]

        suspicious = conn.execute(
            "SELECT COUNT(*) FROM scans WHERE classification = 'Suspicious'"
        ).fetchone()[0]

        high_risk = conn.execute(
            "SELECT COUNT(*) FROM scans WHERE risk_level = 'High'"
        ).fetchone()[0]

        average = conn.execute(
            "SELECT AVG(risk_score) FROM scans"
        ).fetchone()[0]

    return {
        "total_scans": total,
        "suspicious_messages": suspicious,
        "high_risk_messages": high_risk,
        "average_risk_score": round(average or 0, 2)
    }
