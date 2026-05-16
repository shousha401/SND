"""
SND CaseDesk - Database Module
SQLite database with full schema for legal case management.
"""

import os
import json
import sqlite3
from datetime import datetime
from contextlib import contextmanager
from typing import Optional

# Base path - configurable
BASE_PATH = os.environ.get("SND_CASEDESK_PATH", r"C:\SND_CaseDesk")
DATA_DIR = os.path.join(BASE_PATH, "data")
UPLOADS_DIR = os.path.join(BASE_PATH, "uploads")
AUDIO_DIR = os.path.join(BASE_PATH, "audio")
LOGS_DIR = os.path.join(BASE_PATH, "logs")
EXPORTS_DIR = os.path.join(BASE_PATH, "exports")
INDEXES_DIR = os.path.join(BASE_PATH, "indexes")

DB_PATH = os.path.join(DATA_DIR, "snd_casedesk.sqlite")


def ensure_dirs():
    """Ensure all required directories exist."""
    for d in [DATA_DIR, UPLOADS_DIR, AUDIO_DIR, LOGS_DIR, EXPORTS_DIR, INDEXES_DIR]:
        os.makedirs(d, exist_ok=True)


def get_db():
    """Get a database connection with row factory."""
    ensure_dirs()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


@contextmanager
def get_db_context():
    """Context manager for database connections."""
    conn = get_db()
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    """Initialize the database with all tables."""
    ensure_dirs()
    with get_db_context() as conn:
        cursor = conn.cursor()

        # Users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL DEFAULT '',
                role TEXT NOT NULL DEFAULT 'lawyer' CHECK(role IN ('admin', 'senior_lawyer', 'lawyer', 'assistant', 'viewer')),
                avatar TEXT,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Firms table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS firms (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                address TEXT,
                phone TEXT,
                email TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Cases table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_number TEXT NOT NULL,
                case_year INTEGER NOT NULL DEFAULT 2026,
                title TEXT NOT NULL,
                client_name TEXT NOT NULL,
                opponent_name TEXT,
                court TEXT,
                city TEXT,
                practice_area TEXT NOT NULL DEFAULT 'أخرى' CHECK(practice_area IN ('مدني','جنائي','أسرة','إيجارات','عمال','تجاري','إداري','إصلاح زراعي','ملكية / عقارات','أخرى')),
                case_stage TEXT NOT NULL DEFAULT 'الفiling' CHECK(case_stage IN ('الإيداع','التحقيق','ما قبل المحاكمة','المحاكمة','الاستئناف','التنفيذ','مغلقة')),
                assigned_lawyer TEXT,
                facts_summary TEXT,
                legal_issue TEXT,
                current_status TEXT,
                next_hearing_date TEXT,
                internal_notes TEXT,
                confidentiality_level TEXT NOT NULL DEFAULT 'private_case' CHECK(confidentiality_level IN ('public_internal','private_case','restricted','do_not_index')),
                status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed','on_hold')),
                firm_id INTEGER,
                created_by INTEGER,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id)
            )
        """)

        # Documents table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS case_documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                original_filename TEXT NOT NULL,
                stored_filename TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_type TEXT NOT NULL,
                document_type TEXT NOT NULL DEFAULT 'أخرى' CHECK(document_type IN ('صحيفة دعوى','مذكرة دفاع','حكم أول درجة','حكم استئناف','حكم نقض','عقد','توكيل','إنذار','محضر','تقرير خبير','مستندات العميل','أخرى')),
                file_size INTEGER DEFAULT 0,
                uploaded_by TEXT,
                uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                ocr_status TEXT NOT NULL DEFAULT 'pending' CHECK(ocr_status IN ('pending','in_progress','completed')),
                extracted_text TEXT,
                ai_summary TEXT,
                approved_for_ai INTEGER NOT NULL DEFAULT 0,
                confidentiality_level TEXT NOT NULL DEFAULT 'private_case' CHECK(confidentiality_level IN ('public_internal','private_case','restricted','do_not_index')),
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
            )
        """)

        # Notes table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS case_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                practice_area TEXT,
                situation TEXT,
                legal_issue TEXT,
                what_usually_happens TEXT,
                best_argument TEXT,
                weak_argument TEXT,
                common_mistake TEXT,
                related_article TEXT,
                related_case TEXT,
                confidence_level TEXT CHECK(confidence_level IN ('high','medium','low')),
                written_by TEXT,
                reviewed_by_senior INTEGER NOT NULL DEFAULT 0,
                approved_for_ai INTEGER NOT NULL DEFAULT 0,
                confidentiality_level TEXT NOT NULL DEFAULT 'private_case' CHECK(confidentiality_level IN ('public_internal','private_case','restricted','do_not_index')),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
            )
        """)

        # Audio notes table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS case_audio_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                filename TEXT NOT NULL,
                file_path TEXT NOT NULL,
                duration TEXT,
                recorded_by TEXT,
                recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                transcript_status TEXT NOT NULL DEFAULT 'pending' CHECK(transcript_status IN ('pending','transcribed','reviewed')),
                transcript TEXT,
                summary TEXT,
                approved_for_ai INTEGER NOT NULL DEFAULT 0,
                confidentiality_level TEXT NOT NULL DEFAULT 'private_case' CHECK(confidentiality_level IN ('public_internal','private_case','restricted','do_not_index')),
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
            )
        """)

        # Verdicts table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS case_verdicts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                court TEXT,
                verdict_date TEXT,
                judgment_text TEXT,
                judgment_result TEXT CHECK(judgment_result IN ('win','lose','partial')),
                reasons_of_judgment TEXT,
                accepted_arguments TEXT,
                rejected_arguments TEXT,
                lesson_learned TEXT,
                linked_documents TEXT,
                linked_articles TEXT,
                lawyer_evaluation TEXT,
                approved_for_ai INTEGER NOT NULL DEFAULT 0,
                confidentiality_level TEXT NOT NULL DEFAULT 'private_case' CHECK(confidentiality_level IN ('public_internal','private_case','restricted','do_not_index')),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
            )
        """)

        # Events/timeline table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS case_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                event_type TEXT NOT NULL,
                description TEXT NOT NULL,
                user_name TEXT,
                event_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
            )
        """)

        # SND Questions table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS snd_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER,
                question TEXT NOT NULL,
                use_current_case_facts INTEGER NOT NULL DEFAULT 1,
                use_official_law INTEGER NOT NULL DEFAULT 1,
                use_research_index INTEGER NOT NULL DEFAULT 0,
                use_firm_memory INTEGER NOT NULL DEFAULT 0,
                answer TEXT,
                confidence_level TEXT CHECK(confidence_level IN ('high','medium','low')),
                sources_used TEXT,
                missing_source_warning TEXT,
                legal_issue_detected TEXT,
                recommended_next_action TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE SET NULL
            )
        """)

        # Memory items table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS memory_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_type TEXT NOT NULL CHECK(source_type IN ('case_summary','lawyer_note','verdict_lesson','audio_transcript','snd_answer')),
                case_id INTEGER,
                title TEXT,
                preview_text TEXT,
                suggested_practice_area TEXT,
                suggested_legal_issue TEXT,
                status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
                approved_by TEXT,
                approved_at TEXT,
                rejected_by TEXT,
                rejected_at TEXT,
                anonymized_text TEXT,
                approved_for_indexing INTEGER NOT NULL DEFAULT 0,
                confidence_score REAL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE SET NULL
            )
        """)

        # Audit logs table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS input_audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                user_id INTEGER,
                user_name TEXT,
                action_type TEXT NOT NULL,
                entity_type TEXT,
                entity_id TEXT,
                case_id INTEGER,
                description TEXT,
                raw_input_json TEXT,
                old_value_json TEXT,
                new_value_json TEXT,
                ip_address TEXT,
                browser_info TEXT
            )
        """)

        # Settings table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key TEXT UNIQUE NOT NULL,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Insert default settings
        default_settings = {
            "theme": "dark",
            "language": "ar",
            "accent_color": "coral",
            "snd_casedesk_path": BASE_PATH,
            "snd_legalai_path": os.environ.get("SND_LEGALAI_PATH", r"C:\LegalAI"),
            "snd_fresh_path": os.environ.get("SND_FRESH_PATH", r"C:\SND_Fresh"),
            "uploads_path": UPLOADS_DIR,
            "audio_path": AUDIO_DIR,
            "indexes_path": INDEXES_DIR,
            "local_llm_url": os.environ.get("SND_LOCAL_LLM_URL", "http://localhost:11434"),
            "deepseek_api_key": os.environ.get("DEEPSEEK_API_KEY", ""),
            "ai_model": "deepseek-chat",
        }

        for key, value in default_settings.items():
            cursor.execute(
                "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
                (key, value),
            )

        # Insert default users if none exist
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            default_users = [
                ("admin", "admin@snd.law", "admin", "AD"),
                ("Senior Lawyer", "senior@snd.law", "senior_lawyer", "SL"),
                ("Lawyer", "lawyer@snd.law", "lawyer", "LW"),
            ]
            for name, email, role, avatar in default_users:
                cursor.execute(
                    "INSERT INTO users (name, email, password_hash, role, avatar) VALUES (?, ?, '', ?, ?)",
                    (name, email, role, avatar),
                )

        conn.commit()


def log_action(
    action_type: str,
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    case_id: Optional[int] = None,
    description: Optional[str] = None,
    user_name: str = "system",
    raw_input: Optional[dict] = None,
    old_value: Optional[dict] = None,
    new_value: Optional[dict] = None,
):
    """Log an action to the audit log."""
    with get_db_context() as conn:
        conn.execute(
            """
            INSERT INTO input_audit_logs
            (action_type, entity_type, entity_id, case_id, description, user_name,
             raw_input_json, old_value_json, new_value_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                action_type,
                entity_type,
                entity_id,
                case_id,
                description,
                user_name,
                json.dumps(raw_input) if raw_input else None,
                json.dumps(old_value) if old_value else None,
                json.dumps(new_value) if new_value else None,
            ),
        )
        conn.commit()


if __name__ == "__main__":
    init_db()
    print(f"Database initialized at: {DB_PATH}")
