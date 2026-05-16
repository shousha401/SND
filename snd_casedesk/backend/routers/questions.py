"""Ask SND (questions/answers) router"""
import sqlite3
from fastapi import APIRouter, HTTPException
from database import get_db, log_action
from models import SNDQuestionCreate, SNDQuestion, SNDAnswerResponse
from typing import List, Optional

router = APIRouter(tags=["Ask SND"])


def _row_to_q(row: sqlite3.Row) -> SNDQuestion:
    return SNDQuestion(id=row["id"], case_id=row["case_id"], question=row["question"],
                       use_current_case_facts=row["use_current_case_facts"],
                       use_official_law=row["use_official_law"],
                       use_research_index=row["use_research_index"],
                       use_firm_memory=row["use_firm_memory"],
                       answer=row["answer"], confidence_level=row["confidence_level"],
                       sources_used=row["sources_used"], missing_source_warning=row["missing_source_warning"],
                       legal_issue_detected=row["legal_issue_detected"],
                       recommended_next_action=row["recommended_next_action"],
                       created_at=row["created_at"])


def _placeholder_answer(question: str, use_case_facts: int, use_law: int,
                        use_research: int, use_memory: int) -> SNDAnswerResponse:
    """Placeholder AI response - replace with real LLM later."""
    sources = []
    if use_law:
        sources.append("Official Law Database")
    if use_research:
        sources.append("SND Research Index")
    if use_memory:
        sources.append("Firm Memory Index")

    return SNDAnswerResponse(
        answer=f"[SND Legal AI - Placeholder Response]\n\nBased on your inquiry: \"{question[:80]}...\"\n\n"
               "1. Legal Framework: The relevant legal provisions would be analyzed based on your selected sources.\n"
               "2. Case Application: The specific facts of your matter would be mapped against established precedents.\n"
               "3. Recommended Strategy: Based on similar cases in the knowledge base, pursue the strongest documented arguments first.\n\n"
               "Note: This is a placeholder. Connect SND to a local LLM (Ollama/LM Studio) or DeepSeek API for real legal analysis.",
        confidence_level="medium",
        sources_used=sources if sources else ["General Knowledge"],
        missing_source_warning=None if sources else "No specialized sources were selected.",
        legal_issue_detected="General Legal Inquiry",
        recommended_next_action="Review this analysis with senior counsel and gather additional supporting documentation.",
    )


@router.get("/cases/{case_id}/questions", response_model=List[SNDQuestion])
def get_questions(case_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM snd_questions WHERE case_id = ? ORDER BY created_at DESC", (case_id,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_q(r) for r in rows]


@router.post("/cases/{case_id}/ask")
def ask_snd(case_id: int, q: SNDQuestionCreate):
    db = get_db()
    cursor = db.cursor()

    # Get case details for context
    cursor.execute("SELECT title, facts_summary, legal_issue FROM cases WHERE id = ?", (case_id,))
    case_row = cursor.fetchone()
    case_context = ""
    if case_row:
        case_context = f"Case: {case_row['title']}\nFacts: {case_row['facts_summary'] or 'N/A'}\nIssue: {case_row['legal_issue'] or 'N/A'}"

    # Generate placeholder answer
    answer = _placeholder_answer(q.question, q.use_current_case_facts, q.use_official_law,
                                  q.use_research_index, q.use_firm_memory)

    # Store question and answer
    sources_str = ",".join(answer.sources_used) if answer.sources_used else None
    cursor.execute(
        """INSERT INTO snd_questions
        (case_id, question, use_current_case_facts, use_official_law, use_research_index,
         use_firm_memory, answer, confidence_level, sources_used, missing_source_warning,
         legal_issue_detected, recommended_next_action)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
        (case_id, q.question, q.use_current_case_facts, q.use_official_law,
         q.use_research_index, q.use_firm_memory, answer.answer, answer.confidence_level,
         sources_str, answer.missing_source_warning, answer.legal_issue_detected,
         answer.recommended_next_action),
    )
    q_id = cursor.lastrowid

    cursor.execute(
        "INSERT INTO case_events (case_id, event_type, description, user_name) VALUES (?,?,?,?)",
        (case_id, "SND Question Asked", f"Q: {q.question[:60]}...", "system"),
    )
    db.commit()

    cursor.execute("SELECT * FROM snd_questions WHERE id = ?", (q_id,))
    row = cursor.fetchone()
    db.close()

    log_action("snd_question_asked", "Question", str(q_id), case_id, f"Asked SND: {q.question[:80]}")

    return {
        "question": _row_to_q(row),
        "answer": answer,
    }


@router.get("/questions", response_model=List[SNDQuestion])
def get_all_questions(limit: int = 50):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM snd_questions ORDER BY created_at DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    db.close()
    return [_row_to_q(r) for r in rows]
