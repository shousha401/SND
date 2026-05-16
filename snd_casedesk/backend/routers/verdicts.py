"""Verdicts router"""
import sqlite3
from fastapi import APIRouter, HTTPException
from database import get_db, log_action
from models import VerdictCreate, Verdict
from typing import List

router = APIRouter(tags=["Verdicts"])


def _row_to_verdict(row: sqlite3.Row) -> Verdict:
    return Verdict(id=row["id"], case_id=row["case_id"], court=row["court"],
                   verdict_date=row["verdict_date"], judgment_text=row["judgment_text"],
                   judgment_result=row["judgment_result"], reasons_of_judgment=row["reasons_of_judgment"],
                   accepted_arguments=row["accepted_arguments"], rejected_arguments=row["rejected_arguments"],
                   lesson_learned=row["lesson_learned"], linked_documents=row["linked_documents"],
                   linked_articles=row["linked_articles"], lawyer_evaluation=row["lawyer_evaluation"],
                   approved_for_ai=row["approved_for_ai"], confidentiality_level=row["confidentiality_level"],
                   created_at=row["created_at"], updated_at=row["updated_at"])


@router.get("/cases/{case_id}/verdicts", response_model=List[Verdict])
def get_verdicts(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM case_verdicts WHERE case_id = ? ORDER BY created_at DESC", (case_id,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_verdict(r) for r in rows]


@router.post("/cases/{case_id}/verdicts", response_model=Verdict)
def create_verdict(case_id: int, verdict: VerdictCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """INSERT INTO case_verdicts
        (case_id, court, verdict_date, judgment_text, judgment_result, reasons_of_judgment,
         accepted_arguments, rejected_arguments, lesson_learned, linked_documents,
         linked_articles, lawyer_evaluation, confidentiality_level)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (case_id, verdict.court, verdict.verdict_date, verdict.judgment_text,
         verdict.judgment_result, verdict.reasons_of_judgment, verdict.accepted_arguments,
         verdict.rejected_arguments, verdict.lesson_learned, verdict.linked_documents,
         verdict.linked_articles, verdict.lawyer_evaluation, verdict.confidentiality_level),
    )
    verdict_id = cursor.lastrowid
    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "Verdict Added", f"Verdict: {verdict.judgment_result or 'recorded'}", "system"),
    )
    db.commit()
    cursor.execute("SELECT * FROM case_verdicts WHERE id = ?", (verdict_id,))
    row = cursor.fetchone()
    db.close()
    log_action("verdict_added", "Verdict", str(verdict_id), case_id, "Verdict recorded")
    return _row_to_verdict(row)


@router.put("/verdicts/{verdict_id}", response_model=Verdict)
def update_verdict(verdict_id: int, verdict: VerdictCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """UPDATE case_verdicts SET
        court=?, verdict_date=?, judgment_text=?, judgment_result=?, reasons_of_judgment=?,
        accepted_arguments=?, rejected_arguments=?, lesson_learned=?, linked_documents=?,
        linked_articles=?, lawyer_evaluation=?, confidentiality_level=?, updated_at=CURRENT_TIMESTAMP
        WHERE id=?""",
        (verdict.court, verdict.verdict_date, verdict.judgment_text, verdict.judgment_result,
         verdict.reasons_of_judgment, verdict.accepted_arguments, verdict.rejected_arguments,
         verdict.lesson_learned, verdict.linked_documents, verdict.linked_articles,
         verdict.lawyer_evaluation, verdict.confidentiality_level, verdict_id),
    )
    db.commit()
    cursor.execute("SELECT * FROM case_verdicts WHERE id = ?", (verdict_id,))
    row = cursor.fetchone()
    db.close()
    return _row_to_verdict(row)
