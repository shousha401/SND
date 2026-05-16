"""Audio notes router - real file upload for audio recordings"""
import os
import uuid
import time
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from database import get_db, log_action, AUDIO_DIR
from models import AudioCreate, AudioUpdate, Audio
import sqlite3
from typing import List

router = APIRouter(tags=["Audio"])


def _row_to_audio(row: sqlite3.Row) -> Audio:
    return Audio(id=row["id"], case_id=row["case_id"], title=row["title"],
                 filename=row["filename"], file_path=row["file_path"],
                 duration=row["duration"], recorded_by=row["recorded_by"],
                 recorded_at=row["recorded_at"], transcript_status=row["transcript_status"],
                 transcript=row["transcript"], summary=row["summary"],
                 approved_for_ai=row["approved_for_ai"],
                 confidentiality_level=row["confidentiality_level"])


@router.get("/cases/{case_id}/audio", response_model=List[Audio])
def get_audio_notes(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM case_audio_notes WHERE case_id = ? ORDER BY recorded_at DESC", (case_id,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_audio(r) for r in rows]


@router.post("/cases/{case_id}/audio", response_model=Audio)
async def upload_audio(case_id: int, title: str = Form(...), duration: str = Form(None),
                       recorded_by: str = Form(None), file: UploadFile = File(...)):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT id FROM cases WHERE id = ?", (case_id,))
    if not cursor.fetchone():
        raise HTTPException(status_code=404, detail="Case not found")

    # Save audio file
    case_folder = os.path.join(AUDIO_DIR, f"cases", f"{case_id}")
    os.makedirs(case_folder, exist_ok=True)

    ext = ".webm"
    stored_name = f"{case_id}_{int(time.time() * 1000)}_{str(uuid.uuid4())[:8]}{ext}"
    file_path = os.path.join(case_folder, stored_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    cursor.execute(
        """INSERT INTO case_audio_notes
        (case_id, title, filename, file_path, duration, recorded_by, recorded_at)
        VALUES (?,?,?,?,?,?,CURRENT_TIMESTAMP)""",
        (case_id, title, stored_name, file_path, duration, recorded_by),
    )
    audio_id = cursor.lastrowid
    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "Audio Recorded", f"Audio: {title} ({duration or 'unknown'})", recorded_by or "system"),
    )
    db.commit()
    cursor.execute("SELECT * FROM case_audio_notes WHERE id = ?", (audio_id,))
    row = cursor.fetchone()
    db.close()
    log_action("audio_recorded", "Audio", str(audio_id), case_id, f"Recorded audio: {title}")
    return _row_to_audio(row)


@router.put("/audio/{audio_id}", response_model=Audio)
def update_audio(audio_id: int, update: AudioUpdate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT case_id FROM case_audio_notes WHERE id = ?", (audio_id,))
    old = cursor.fetchone()
    if not old:
        raise HTTPException(status_code=404, detail="Audio note not found")

    fields = []
    params = []
    for k, v in update.model_dump(exclude_unset=True).items():
        if v is not None:
            fields.append(f"{k} = ?")
            params.append(v)
    if fields:
        params.append(audio_id)
        cursor.execute(f"UPDATE case_audio_notes SET {', '.join(fields)} WHERE id = ?", params)
        db.commit()
    cursor.execute("SELECT * FROM case_audio_notes WHERE id = ?", (audio_id,))
    row = cursor.fetchone()
    db.close()
    log_action("audio_updated", "Audio", str(audio_id), old["case_id"], f"Updated audio note")
    return _row_to_audio(row)


@router.get("/audio/{audio_id}/download")
def download_audio(audio_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT file_path, filename FROM case_audio_notes WHERE id = ?", (audio_id,))
    row = cursor.fetchone()
    db.close()
    if not row or not os.path.exists(row["file_path"]):
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(row["file_path"], filename=row["filename"])


@router.delete("/audio/{audio_id}")
def delete_audio(audio_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT file_path, title, case_id FROM case_audio_notes WHERE id = ?", (audio_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Audio note not found")
    if os.path.exists(row["file_path"]):
        os.remove(row["file_path"])
    cursor.execute("DELETE FROM case_audio_notes WHERE id = ?", (audio_id,))
    db.commit()
    db.close()
    log_action("audio_deleted", "Audio", str(audio_id), row["case_id"], f"Deleted audio: {row['title']}")
    return {"message": "Audio note deleted"}
