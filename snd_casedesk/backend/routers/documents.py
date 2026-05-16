"""Documents router - file upload/download"""
import os
import uuid
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from database import get_db, log_action, UPLOADS_DIR
from models import Document
import sqlite3
from typing import List

router = APIRouter(tags=["Documents"])


def _row_to_doc(row: sqlite3.Row) -> Document:
    return Document(id=row["id"], case_id=row["case_id"], original_filename=row["original_filename"],
                    stored_filename=row["stored_filename"], file_path=row["file_path"],
                    file_type=row["file_type"], document_type=row["document_type"],
                    file_size=row["file_size"], uploaded_by=row["uploaded_by"],
                    uploaded_at=row["uploaded_at"], ocr_status=row["ocr_status"],
                    extracted_text=row["extracted_text"], ai_summary=row["ai_summary"],
                    approved_for_ai=row["approved_for_ai"], confidentiality_level=row["confidentiality_level"])


@router.get("/cases/{case_id}/documents", response_model=List[Document])
def get_case_documents(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM case_documents WHERE case_id = ? ORDER BY uploaded_at DESC", (case_id,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_doc(r) for r in rows]


@router.post("/cases/{case_id}/documents", response_model=Document)
async def upload_document(case_id: int, file: UploadFile = File(...), document_type: str = Form("أخرى")):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT id FROM cases WHERE id = ?", (case_id,))
    if not cursor.fetchone():
        raise HTTPException(status_code=404, detail="Case not found")

    # Save file
    case_folder = os.path.join(UPLOADS_DIR, f"cases", f"{case_id}", "documents")
    os.makedirs(case_folder, exist_ok=True)

    ext = os.path.splitext(file.filename)[1].lower()
    stored_name = f"{case_id}_{int(os.times().system * 1000)}_{str(uuid.uuid4())[:8]}{ext}"
    file_path = os.path.join(case_folder, stored_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    file_size = os.path.getsize(file_path)

    cursor.execute(
        """INSERT INTO case_documents
        (case_id, original_filename, stored_filename, file_path, file_type, document_type,
         file_size, uploaded_by, uploaded_at)
        VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)""",
        (case_id, file.filename, stored_name, file_path, ext.lstrip("."), document_type, file_size, "system"),
    )
    doc_id = cursor.lastrowid
    db.commit()

    # Timeline event
    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "Document Uploaded", f"Uploaded: {file.filename}", "system"),
    )
    db.commit()

    cursor.execute("SELECT * FROM case_documents WHERE id = ?", (doc_id,))
    row = cursor.fetchone()
    db.close()

    log_action("document_uploaded", "Document", str(doc_id), case_id, f"Uploaded: {file.filename}")
    return _row_to_doc(row)


@router.get("/documents/{document_id}", response_model=Document)
def get_document(document_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM case_documents WHERE id = ?", (document_id,))
    row = cursor.fetchone()
    db.close()
    if not row:
        raise HTTPException(status_code=404, detail="Document not found")
    return _row_to_doc(row)


@router.get("/documents/{document_id}/download")
def download_document(document_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT file_path, original_filename FROM case_documents WHERE id = ?", (document_id,))
    row = cursor.fetchone()
    db.close()
    if not row or not os.path.exists(row["file_path"]):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(row["file_path"], filename=row["original_filename"])


@router.put("/documents/{document_id}", response_model=Document)
def update_document(document_id: int, document_type: str = None, ocr_status: str = None):
    db = get_db()
    cursor = db.cursor()
    updates = []
    params = []
    if document_type:
        updates.append("document_type = ?")
        params.append(document_type)
    if ocr_status:
        updates.append("ocr_status = ?")
        params.append(ocr_status)
    if updates:
        params.append(document_id)
        cursor.execute(f"UPDATE case_documents SET {', '.join(updates)} WHERE id = ?", params)
        db.commit()
    cursor.execute("SELECT * FROM case_documents WHERE id = ?", (document_id,))
    row = cursor.fetchone()
    db.close()
    return _row_to_doc(row)


@router.delete("/documents/{document_id}")
def delete_document(document_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT file_path, original_filename, case_id FROM case_documents WHERE id = ?", (document_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = row["file_path"]
    if os.path.exists(file_path):
        os.remove(file_path)

    cursor.execute("DELETE FROM case_documents WHERE id = ?", (document_id,))
    db.commit()
    db.close()

    log_action("document_deleted", "Document", str(document_id), row["case_id"], f"Deleted: {row['original_filename']}")
    return {"message": "Document deleted"}
