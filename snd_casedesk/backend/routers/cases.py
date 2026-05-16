"""Cases router"""
from fastapi import APIRouter, HTTPException, Query
from database import get_db, log_action
from models import CaseCreate, CaseUpdate, Case
import sqlite3
from typing import List, Optional

router = APIRouter(tags=["Cases"])


def _row_to_case(row: sqlite3.Row) -> Case:
    return Case(id=row["id"], case_number=row["case_number"], case_year=row["case_year"],
                title=row["title"], client_name=row["client_name"], opponent_name=row["opponent_name"],
                court=row["court"], city=row["city"], practice_area=row["practice_area"],
                case_stage=row["case_stage"], assigned_lawyer=row["assigned_lawyer"],
                facts_summary=row["facts_summary"], legal_issue=row["legal_issue"],
                current_status=row["current_status"], next_hearing_date=row["next_hearing_date"],
                internal_notes=row["internal_notes"], confidentiality_level=row["confidentiality_level"],
                status=row["status"], created_by=row["created_by"],
                created_at=row["created_at"], updated_at=row["updated_at"])


@router.get("/cases", response_model=List[Case])
def get_cases(
    status: Optional[str] = None,
    practice_area: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    db = get_db()
    cursor = db.cursor()
    query = "SELECT * FROM cases WHERE 1=1"
    params = []
    if status:
        query += " AND status = ?"
        params.append(status)
    if practice_area:
        query += " AND practice_area = ?"
        params.append(practice_area)
    if search:
        query += " AND (title LIKE ? OR client_name LIKE ? OR case_number LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])
    query += " ORDER BY updated_at DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])
    cursor.execute(query, params)
    rows = cursor.fetchall()
    db.close()
    return [_row_to_case(r) for r in rows]


@router.post("/cases", response_model=Case)
def create_case(case: CaseCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """INSERT INTO cases (case_number, case_year, title, client_name, opponent_name, court, city,
        practice_area, case_stage, assigned_lawyer, facts_summary, legal_issue, current_status,
        next_hearing_date, internal_notes, confidentiality_level, status, created_by, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,CURRENT_TIMESTAMP)""",
        (case.case_number, case.case_year, case.title, case.client_name, case.opponent_name,
         case.court, case.city, case.practice_area, case.case_stage, case.assigned_lawyer,
         case.facts_summary, case.legal_issue, case.current_status, case.next_hearing_date,
         case.internal_notes, case.confidentiality_level, "open"),
    )
    case_id = cursor.lastrowid
    # Create timeline event
    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "Case Created", f"Case created: {case.title}", "system"),
    )
    db.commit()
    cursor.execute("SELECT * FROM cases WHERE id = ?", (case_id,))
    row = cursor.fetchone()
    db.close()
    log_action("case_created", "Case", str(case_id), case_id, f"Created case: {case.title}")
    return _row_to_case(row)


@router.get("/cases/{case_id}", response_model=Case)
def get_case(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM cases WHERE id = ?", (case_id,))
    row = cursor.fetchone()
    db.close()
    if not row:
        raise HTTPException(status_code=404, detail="Case not found")
    return _row_to_case(row)


@router.put("/cases/{case_id}", response_model=Case)
def update_case(case_id: int, case: CaseUpdate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM cases WHERE id = ?", (case_id,))
    old = cursor.fetchone()
    if not old:
        raise HTTPException(status_code=404, detail="Case not found")

    update_fields = []
    params = []
    for field, value in case.model_dump(exclude_unset=True).items():
        if value is not None:
            update_fields.append(f"{field} = ?")
            params.append(value)
    if not update_fields:
        return _row_to_case(old)

    update_fields.append("updated_at = CURRENT_TIMESTAMP")
    params.append(case_id)
    cursor.execute(f"UPDATE cases SET {', '.join(update_fields)} WHERE id = ?", params)
    db.commit()
    cursor.execute("SELECT * FROM cases WHERE id = ?", (case_id,))
    row = cursor.fetchone()
    db.close()
    log_action("case_updated", "Case", str(case_id), case_id, f"Updated case: {old['title']}")
    return _row_to_case(row)


@router.delete("/cases/{case_id}")
def delete_case(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT title FROM cases WHERE id = ?", (case_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Case not found")
    title = row["title"]
    cursor.execute("DELETE FROM cases WHERE id = ?", (case_id,))
    db.commit()
    db.close()
    log_action("case_deleted", "Case", str(case_id), case_id, f"Deleted case: {title}")
    return {"message": "Case deleted"}
