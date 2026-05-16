"""Settings router"""
from fastapi import APIRouter
from database import get_db
from models import AppSettings, SettingsUpdate
import json

router = APIRouter(tags=["Settings"])


def _get_setting(key: str, default: str = "") -> str:
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT value FROM settings WHERE key = ?", (key,))
    row = cursor.fetchone()
    db.close()
    return row["value"] if row else default


@router.get("/settings")
def get_settings():
    return AppSettings(
        theme=_get_setting("theme", "dark"),
        language=_get_setting("language", "ar"),
        accent_color=_get_setting("accent_color", "coral"),
        snd_casedesk_path=_get_setting("snd_casedesk_path", r"C:\SND_CaseDesk"),
        snd_legalai_path=_get_setting("snd_legalai_path", r"C:\LegalAI"),
        snd_fresh_path=_get_setting("snd_fresh_path", r"C:\SND_Fresh"),
        uploads_path=_get_setting("uploads_path", r"C:\SND_CaseDesk\uploads"),
        audio_path=_get_setting("audio_path", r"C:\SND_CaseDesk\audio"),
        indexes_path=_get_setting("indexes_path", r"C:\SND_CaseDesk\indexes"),
        local_llm_url=_get_setting("local_llm_url", "http://localhost:11434"),
        deepseek_api_key=_get_setting("deepseek_api_key", ""),
        ai_model=_get_setting("ai_model", "deepseek-chat"),
    )


@router.put("/settings")
def update_settings(update: SettingsUpdate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) "
        "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP",
        (update.key, update.value),
    )
    db.commit()
    db.close()
    return {"key": update.key, "value": update.value}


@router.put("/settings/batch")
def update_settings_batch(settings: AppSettings):
    db = get_db()
    cursor = db.cursor()
    data = settings.model_dump()
    for key, value in data.items():
        cursor.execute(
            "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP",
            (key, str(value)),
        )
    db.commit()
    db.close()
    return {"message": "Settings updated"}
