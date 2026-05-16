"""Memory Review router"""
import sqlite3
import datetime
from fastapi import APIRouter, HTTPException
from database import get_db, log_action
from models import MemoryItem, MemoryItemUpdate
from typing import List

router = APIRouter(tags=["Memory Review"])


def _row_to_memory(row: sqlite3.Row) -> MemoryItem:
    return MemoryItem(id=row["id"], source_type=row["source_type"], case_id=row["case_id"],
                      title=row["title"], preview_text=row["preview_text"],
                      suggested_practice_area=row["suggested_practice_area"],
                      suggested_legal_issue=row["suggested_legal_issue"],
                      status=row["status"], approved_by=row["approved_by"],
                      approved_at=row["approved_at"], rejected_by=row["rejected_by"],
                      rejected_at=row["rejected_at"], anonymized_text=row["anonymized_text"],
                      approved_for_indexing=row["approved_for_indexing"],
                      confidence_score=row["confidence_score"], created_at=row["created_at"])


@router.get("/memory/pending", response_model=List[MemoryItem])
def get_pending_memory(status: str = None):
    db = get_db()
    cursor = db.cursor()
    query = "SELECT * FROM memory_items WHERE 1=1"
    params = []
    if status:
        query += " AND status = ?"
        params.append(status)
    query += " ORDER BY created_at DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    db.close()
    return [_row_to_memory(r) for r in rows]


@router.post("/memory/{memory_id}/approve")
def approve_memory(memory_id: int, update: MemoryItemUpdate):
    db = get_db()
    cursor = db.cursor()
    now = datetime.datetime.now().isoformat()
    cursor.execute(
        """UPDATE memory_items SET status='approved', approved_by=?, approved_at=?,
        anonymized_text=?, approved_for_indexing=1 WHERE id=?""",
        (update.approved_by or "system", now, update.anonymized_text, memory_id),
    )
    db.commit()
    cursor.execute("SELECT * FROM memory_items WHERE id = ?", (memory_id,))
    row = cursor.fetchone()
    db.close()
    if not row:
        raise HTTPException(status_code=404, detail="Memory item not found")
    log_action("memory_approved", "Memory", str(memory_id), row["case_id"], f"Approved memory item: {row['title'] or row['id']}")
    return _row_to_memory(row)


@router.post("/memory/{memory_id}/reject")
def reject_memory(memory_id: int, update: MemoryItemUpdate):
    db = get_db()
    cursor = db.cursor()
    now = datetime.datetime.now().isoformat()
    cursor.execute(
        "UPDATE memory_items SET status='rejected', rejected_by=?, rejected_at=? WHERE id=?",
        (update.rejected_by or "system", now, memory_id),
    )
    db.commit()
    cursor.execute("SELECT * FROM memory_items WHERE id = ?", (memory_id,))
    row = cursor.fetchone()
    db.close()
    if not row:
        raise HTTPException(status_code=404, detail="Memory item not found")
    log_action("memory_rejected", "Memory", str(memory_id), row["case_id"], f"Rejected memory item: {row['title'] or row['id']}")
    return _row_to_memory(row)


@router.put("/memory/{memory_id}")
def update_memory(memory_id: int, update: MemoryItemUpdate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM memory_items WHERE id = ?", (memory_id,))
    old = cursor.fetchone()
    if not old:
        raise HTTPException(status_code=404, detail="Memory item not found")

    fields = []
    params = []
    for k, v in update.model_dump(exclude_unset=True).items():
        if v is not None:
            fields.append(f"{k} = ?")
            params.append(v)
    if fields:
        params.append(memory_id)
        cursor.execute(f"UPDATE memory_items SET {', '.join(fields)} WHERE id = ?", params)
        db.commit()

    cursor.execute("SELECT * FROM memory_items WHERE id = ?", (memory_id,))
    row = cursor.fetchone()
    db.close()
    return _row_to_memory(row)


@router.post("/memory/create")
def create_memory_item(item: MemoryItem):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """INSERT INTO memory_items
        (source_type, case_id, title, preview_text, suggested_practice_area,
         suggested_legal_issue, status, confidence_score)
        VALUES (?,?,?,?,?,?,?,?)""",
        (item.source_type, item.case_id, item.title, item.preview_text,
         item.suggested_practice_area, item.suggested_legal_issue,
         item.status or "pending", item.confidence_score),
    )
    mem_id = cursor.lastrowid
    db.commit()
    cursor.execute("SELECT * FROM memory_items WHERE id = ?", (mem_id,))
    row = cursor.fetchone()
    db.close()
    return _row_to_memory(row)
