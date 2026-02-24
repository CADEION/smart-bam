import sqlite3
import math
from datetime import datetime
from config import DB_PATH


def _safe_float(val):
    """Sanitize float values: replace inf/NaN with safe defaults."""
    if val is None:
        return 0.0
    f = float(val)
    if math.isinf(f) or math.isnan(f):
        return 100.0 if f > 0 else 0.0
    return f


def get_connection():
    """Get a SQLite database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database and create tables if they don't exist."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            asset_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            decision TEXT NOT NULL,
            deepfake_score REAL DEFAULT 0.0,
            anomaly_score REAL DEFAULT 0.0,
            watermark_status TEXT DEFAULT 'N/A',
            confidence REAL DEFAULT 0.0,
            psnr REAL DEFAULT 0.0,
            ssim REAL DEFAULT 0.0,
            filename TEXT DEFAULT ''
        )
    """)
    conn.commit()
    conn.close()


def insert_audit_log(asset_id: str, decision: str, deepfake_score: float,
                     anomaly_score: float, watermark_status: str,
                     confidence: float, psnr: float, ssim: float,
                     filename: str = ""):
    """Insert a new audit log entry."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO audit_logs
        (asset_id, timestamp, decision, deepfake_score, anomaly_score,
         watermark_status, confidence, psnr, ssim, filename)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        asset_id,
        datetime.utcnow().isoformat(),
        decision,
        _safe_float(deepfake_score),
        _safe_float(anomaly_score),
        watermark_status,
        _safe_float(confidence),
        _safe_float(psnr),
        _safe_float(ssim),
        filename
    ))
    conn.commit()
    conn.close()


def get_audit_logs(limit: int = 50):
    """Retrieve the most recent audit logs."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?", (limit,)
    )
    rows = cursor.fetchall()
    conn.close()
    results = []
    for row in rows:
        d = dict(row)
        # Sanitize float fields
        for k in ('deepfake_score', 'anomaly_score', 'confidence', 'psnr', 'ssim'):
            if k in d:
                d[k] = _safe_float(d[k])
        results.append(d)
    return results

