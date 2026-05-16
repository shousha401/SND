"""
SND CaseDesk - Pydantic Models
"""

from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime


class User(BaseModel):
    id: int
    name: str
    email: str
    role: str
    avatar: Optional[str] = None
    is_active: int = 1
    created_at: str

    class Config:
        from_attributes = True


class CaseCreate(BaseModel):
    case_number: str
    case_year: int = 2026
    title: str
    client_name: str
    opponent_name: Optional[str] = None
    court: Optional[str] = None
    city: Optional[str] = None
    practice_area: str = "أخرى"
    case_stage: str = "الإيداع"
    assigned_lawyer: Optional[str] = None
    facts_summary: Optional[str] = None
    legal_issue: Optional[str] = None
    current_status: Optional[str] = None
    next_hearing_date: Optional[str] = None
    internal_notes: Optional[str] = None
    confidentiality_level: str = "private_case"


class CaseUpdate(BaseModel):
    case_number: Optional[str] = None
    case_year: Optional[int] = None
    title: Optional[str] = None
    client_name: Optional[str] = None
    opponent_name: Optional[str] = None
    court: Optional[str] = None
    city: Optional[str] = None
    practice_area: Optional[str] = None
    case_stage: Optional[str] = None
    assigned_lawyer: Optional[str] = None
    facts_summary: Optional[str] = None
    legal_issue: Optional[str] = None
    current_status: Optional[str] = None
    next_hearing_date: Optional[str] = None
    internal_notes: Optional[str] = None
    confidentiality_level: Optional[str] = None
    status: Optional[str] = None


class Case(CaseCreate):
    id: int
    status: str = "open"
    created_by: Optional[int] = None
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class DocumentCreate(BaseModel):
    document_type: str = "أخرى"
    confidentiality_level: str = "private_case"


class Document(DocumentCreate):
    id: int
    case_id: int
    original_filename: str
    stored_filename: str
    file_path: str
    file_type: str
    file_size: int = 0
    uploaded_by: Optional[str] = None
    uploaded_at: str
    ocr_status: str = "pending"
    extracted_text: Optional[str] = None
    ai_summary: Optional[str] = None
    approved_for_ai: int = 0

    class Config:
        from_attributes = True


class NoteCreate(BaseModel):
    title: str
    practice_area: Optional[str] = None
    situation: Optional[str] = None
    legal_issue: Optional[str] = None
    what_usually_happens: Optional[str] = None
    best_argument: Optional[str] = None
    weak_argument: Optional[str] = None
    common_mistake: Optional[str] = None
    related_article: Optional[str] = None
    related_case: Optional[str] = None
    confidence_level: Optional[str] = None
    written_by: Optional[str] = None
    reviewed_by_senior: int = 0
    approved_for_ai: int = 0
    confidentiality_level: str = "private_case"


class Note(NoteCreate):
    id: int
    case_id: int
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class AudioCreate(BaseModel):
    title: str
    duration: Optional[str] = None
    recorded_by: Optional[str] = None
    confidentiality_level: str = "private_case"


class AudioUpdate(BaseModel):
    title: Optional[str] = None
    transcript: Optional[str] = None
    summary: Optional[str] = None
    transcript_status: Optional[str] = None
    approved_for_ai: Optional[int] = None


class Audio(AudioCreate):
    id: int
    case_id: int
    filename: str
    file_path: str
    recorded_at: str
    transcript_status: str = "pending"
    transcript: Optional[str] = None
    summary: Optional[str] = None
    approved_for_ai: int = 0

    class Config:
        from_attributes = True


class VerdictCreate(BaseModel):
    court: Optional[str] = None
    verdict_date: Optional[str] = None
    judgment_text: Optional[str] = None
    judgment_result: Optional[str] = None
    reasons_of_judgment: Optional[str] = None
    accepted_arguments: Optional[str] = None
    rejected_arguments: Optional[str] = None
    lesson_learned: Optional[str] = None
    linked_documents: Optional[str] = None
    linked_articles: Optional[str] = None
    lawyer_evaluation: Optional[str] = None
    confidentiality_level: str = "private_case"


class Verdict(VerdictCreate):
    id: int
    case_id: int
    approved_for_ai: int = 0
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class SNDQuestionCreate(BaseModel):
    question: str
    use_current_case_facts: int = 1
    use_official_law: int = 1
    use_research_index: int = 0
    use_firm_memory: int = 0


class SNDAnswerResponse(BaseModel):
    answer: str
    confidence_level: str
    sources_used: List[str]
    missing_source_warning: Optional[str] = None
    legal_issue_detected: Optional[str] = None
    recommended_next_action: Optional[str] = None


class SNDQuestion(SNDQuestionCreate):
    id: int
    case_id: Optional[int] = None
    answer: Optional[str] = None
    confidence_level: Optional[str] = None
    sources_used: Optional[str] = None
    missing_source_warning: Optional[str] = None
    legal_issue_detected: Optional[str] = None
    recommended_next_action: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True


class MemoryItemUpdate(BaseModel):
    status: Optional[str] = None
    approved_by: Optional[str] = None
    rejected_by: Optional[str] = None
    anonymized_text: Optional[str] = None
    approved_for_indexing: Optional[int] = None


class MemoryItem(BaseModel):
    id: int
    source_type: str
    case_id: Optional[int] = None
    title: Optional[str] = None
    preview_text: Optional[str] = None
    suggested_practice_area: Optional[str] = None
    suggested_legal_issue: Optional[str] = None
    status: str = "pending"
    approved_by: Optional[str] = None
    approved_at: Optional[str] = None
    rejected_by: Optional[str] = None
    rejected_at: Optional[str] = None
    anonymized_text: Optional[str] = None
    approved_for_indexing: int = 0
    confidence_score: Optional[float] = None
    created_at: str

    class Config:
        from_attributes = True


class AuditLog(BaseModel):
    id: int
    timestamp: str
    action_type: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    case_id: Optional[int] = None
    description: Optional[str] = None
    user_name: Optional[str] = None

    class Config:
        from_attributes = True


class SettingsUpdate(BaseModel):
    key: str
    value: str


class AppSettings(BaseModel):
    theme: str = "dark"
    language: str = "ar"
    accent_color: str = "coral"
    snd_casedesk_path: str = r"C:\SND_CaseDesk"
    snd_legalai_path: str = r"C:\LegalAI"
    snd_fresh_path: str = r"C:\SND_Fresh"
    uploads_path: str = r"C:\SND_CaseDesk\uploads"
    audio_path: str = r"C:\SND_CaseDesk\audio"
    indexes_path: str = r"C:\SND_CaseDesk\indexes"
    local_llm_url: str = "http://localhost:11434"
    deepseek_api_key: str = ""
    ai_model: str = "deepseek-chat"


class TimelineEvent(BaseModel):
    id: int
    case_id: int
    event_type: str
    description: str
    user_name: Optional[str] = None
    event_at: str

    class Config:
        from_attributes = True
