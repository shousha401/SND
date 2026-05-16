"""Audit logs router"""
import sqlite3
from fastapi import APIRouter, Query
from database import get_db
from models import AuditLog
from typing import List, Optional

router = APIRouter(tags=["Audit Logs"])


def _row_to_log(row: sqlite3.Row) -> AuditLog:
    return AuditLog(id=row["id"], timestamp=row["timestamp"], action_type=row["action_type"],
                    entity_type=row["entity_type"], entity_id=row["entity_id"],
                    case_id=row["case_id"], description=row["description"],
                    user_name=row["user_name"])


@router.get("/audit", response_model=List[AuditLog])
def get_audit_logs(
    action_type: Optional[str] = None,
    entity_type: Optional[str] = None,
    case_id: Optional[int] = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    db = get_db()
    cursor = db.cursor()
    query = "SELECT * FROM input_audit_logs WHERE 1=1"
    params = []
    if action_type:
        query += " AND action_type = ?"
        params.append(action_type)
    if entity_type:
        query += " AND entity_type = ?"
        params.append(entity_type)
    if case_id:
        query += " AND case_id = ?"
        params.append(case_id)
    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])
    cursor.execute(query, params)
    rows = cursor.fetchall()
    db.close()
    return [_row_to_log(r) for r in rows]


@router.get("/cases/{case_id}/audit", response_model=List[AuditLog])
def get_case_audit(case_id: int, limit: int = Query(100, ge=1, le=1000)):
    return get_audit_logs(case_id=case_id, limit=limit)
