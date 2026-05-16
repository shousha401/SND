"""
SND Legal AI Service
Placeholder for AI model connections.
Later connects to: Ollama, LM Studio, DeepSeek API
"""

import os
import json
from typing import Optional, List


class SNDLegalAI:
    """Interface for SND Legal AI queries."""

    def __init__(self):
        self.local_llm_url = os.environ.get("SND_LOCAL_LLM_URL", "http://localhost:11434")
        self.deepseek_api_key = os.environ.get("DEEPSEEK_API_KEY", "")
        self.model = os.environ.get("SND_AI_MODEL", "deepseek-chat")

    async def ask(
        self,
        question: str,
        case_facts: Optional[str] = None,
        use_official_law: bool = False,
        use_research_index: bool = False,
        use_firm_memory: bool = False,
    ) -> dict:
        """
        Placeholder: Returns a structured placeholder response.
        TODO: Connect to actual LLM backend.
        """
        sources = []
        if use_official_law:
            sources.append("Official Law Database")
        if use_research_index:
            sources.append("SND Research Index")
        if use_firm_memory:
            sources.append("Firm Memory Index")

        return {
            "answer": (
                f"[SND Legal AI - Placeholder]\n\nQuestion: {question[:100]}...\n\n"
                "This is a placeholder response. To get real legal analysis:\n"
                "1. Connect Ollama at http://localhost:11434\n"
                "2. Or configure DeepSeek API key in Settings\n"
                "3. Or load local legal documents into the Research Index\n"
            ),
            "confidence_level": "medium",
            "sources_used": sources,
            "legal_issue_detected": "General Legal Inquiry",
            "recommended_next_action": "Connect AI backend for real analysis.",
        }

    async def summarize_document(self, text: str) -> str:
        """Placeholder document summarization."""
        return f"[Summary Placeholder] Document contains {len(text)} characters. Connect AI for real summarization."

    async def suggest_legal_issues(self, facts: str) -> List[str]:
        """Placeholder legal issue detection."""
        return ["General Legal Issue (placeholder - connect AI backend)"]


ai_service = SNDLegalAI()
