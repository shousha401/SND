"""Notes router"""
import sqlite3
from fastapi import APIRouter, HTTPException
from database import get_db, log_action
from models import NoteCreate, Note
from typing import List

router = APIRouter(tags=["Notes"])


def _row_to_note(row: sqlite3.Row) -> Note:
    return Note(id=row["id"], case_id=row["case_id"], title=row["title"],
                practice_area=row["practice_area"], situation=row["situation"],
                legal_issue=row["legal_issue"], what_usually_happens=row["what_usually_happens"],
                best_argument=row["best_argument"], weak_argument=row["weak_argument"],
                common_mistake=row["common_mistake"], related_article=row["related_article"],
                related_case=row["related_case"], confidence_level=row["confidence_level"],
                written_by=row["written_by"], reviewed_by_senior=row["reviewed_by_senior"],
                approved_for_ai=row["approved_for_ai"], confidentiality_level=row["confidentiality_level"],
                created_at=row["created_at"], updated_at=row["updated_at"])


@router.get("/cases/{case_id}/notes", response_model=List[Note])
def get_notes(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM case_notes WHERE case_id = ? ORDER BY created_at DESC", (case_id,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_note(r) for r in rows]


@router.post("/cases/{case_id}/notes", response_model=Note)
def create_note(case_id: int, note: NoteCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """INSERT INTO case_notes
        (case_id, title, practice_area, situation, legal_issue, what_usually_happens,
         best_argument, weak_argument, common_mistake, related_article, related_case,
         confidence_level, written_by, reviewed_by_senior, approved_for_ai, confidentiality_level)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (case_id, note.title, note.practice_area, note.situation, note.legal_issue,
         note.what_usually_happens, note.best_argument, note.weak_argument,
         note.common_mistake, note.related_article, note.related_case,
         note.confidence_level, note.written_by, note.reviewed_by_senior,
         note.approved_for_ai, note.confidentiality_level),
    )
    note_id = cursor.lastrowid
    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "Note Added", f"Note: {note.title}", note.written_by or "system"),
    )
    db.commit()
    cursor.execute("SELECT * FROM case_notes WHERE id = ?", (note_id,))
    row = cursor.fetchone()
    db.close()
    log_action("note_added", "Note", str(note_id), case_id, f"Added note: {note.title}")
    return _row_to_note(row)


@router.put("/notes/{note_id}", response_model=Note)
def update_note(note_id: int, note: NoteCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT case_id FROM case_notes WHERE id = ?", (note_id,))
    old = cursor.fetchone()
    if not old:
        raise HTTPException(status_code=404, detail="Note not found")

    cursor.execute(
        """UPDATE case_notes SET
        title=?, practice_area=?, situation=?, legal_issue=?, what_usually_happens=?,
        best_argument=?, weak_argument=?, common_mistake=?, related_article=?, related_case=?,
        confidence_level=?, written_by=?, reviewed_by_senior=?, approved_for_ai=?,
        confidentiality_level=?, updated_at=CURRENT_TIMESTAMP WHERE id=?""",
        (note.title, note.practice_area, note.situation, note.legal_issue,
         note.what_usually_happens, note.best_argument, note.weak_argument,
         note.common_mistake, note.related_article, note.related_case,
         note.confidence_level, note.written_by, note.reviewed_by_senior,
         note.approved_for_ai, note.confidentiality_level, note_id),
    )
    db.commit()
    cursor.execute("SELECT * FROM case_notes WHERE id = ?", (note_id,))
    row = cursor.fetchone()
    db.close()
    log_action("note_updated", "Note", str(note_id), old["case_id"], f"Updated note: {note.title}")
    return _row_to_note(row)


@router.delete("/notes/{note_id}")
def delete_note(note_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT case_id, title FROM case_notes WHERE id = ?", (note_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Note not found")
    cursor.execute("DELETE FROM case_notes WHERE id = ?", (note_id,))
    db.commit()
    db.close()
    log_action("note_deleted", "Note", str(note_id), row["case_id"], f"Deleted note: {row['title']}")
    return {"message": "Note deleted"}
