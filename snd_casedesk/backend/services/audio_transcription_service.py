""
SND Audio Transcription Service
Placeholder for audio transcription.
Later connects to: Whisper (local or OpenAI API)
"""

import os
from typing import Optional


class AudioTranscriptionService:
    """Transcribes audio recordings to text."""

    def __init__(self):
        self.whisper_model = None  # Load on first use

    async def transcribe(self, audio_file_path: str) -> Optional[str]:
        """
        Placeholder: Returns None (pending transcription).
        TODO: Connect to Whisper for real transcription.
        """
        return None

    async def summarize_transcript(self, transcript: str) -> Optional[str]:
        """Placeholder transcript summarization."""
        return None


transcription_service = AudioTranscriptionService()
