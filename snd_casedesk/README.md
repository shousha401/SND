# SND CaseDesk | مكتب سند للقضايا

Local-first legal case management system with AI integration for law firms.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + Python 3.10+
- **Database**: SQLite (local file)
- **File Storage**: Local Windows folders
- **AI**: Placeholder for Ollama / LM Studio / DeepSeek API

## Project Structure

```
C:\SND_CaseDesk
├── app\                    # Next.js / React frontend
│   ├── src\api\           # API client
│   ├── src\i18n\          # Bilingual support
│   └── ...
├── backend\               # FastAPI backend
│   ├── main.py            # App entry point
│   ├── database.py        # SQLite schema
│   ├── models.py          # Pydantic models
│   ├── routers\           # API routes
│   ├── services\          # AI service placeholders
│   └── requirements.txt
├── data\                  # SQLite database
├── uploads\               # Uploaded documents
├── audio\                 # Recorded audio files
├── logs\                  # Application logs
├── exports\               # Data exports
├── indexes\               # Search indexes
├── run_backend.bat        # Start backend
└── run_frontend.bat       # Start frontend
```

## Quick Start (Windows)

### Step 1: Start Backend

```batch
cd C:\SND_CaseDesk
run_backend.bat
```

Or manually:
```batch
cd C:\SND_CaseDesk\backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

API docs available at: http://localhost:8000/docs

### Step 2: Start Frontend

In a new terminal window:

```batch
cd C:\SND_CaseDesk
run_frontend.bat
```

Or manually:
```batch
cd C:\SND_CaseDesk\app
npm install
npm run dev
```

App available at: http://localhost:3000

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `SND_CASEDESK_PATH` | `C:\SND_CaseDesk` | Base project path |
| `SND_LEGALAI_PATH` | `C:\LegalAI` | Legal AI data path |
| `SND_FRESH_PATH` | `C:\SND_Fresh` | SND Fresh data path |
| `SND_LOCAL_LLM_URL` | `http://localhost:11434` | Local LLM (Ollama) |
| `DEEPSEEK_API_KEY` | `` | DeepSeek API key |

## Database Tables

- `users` - System users with roles
- `firms` - Law firms
- `cases` - Legal cases
- `case_documents` - Uploaded documents
- `case_notes` - Lawyer notes
- `case_audio_notes` - Audio recordings
- `case_verdicts` - Court verdicts
- `case_events` - Timeline events
- `snd_questions` - SND AI questions
- `memory_items` - Memory review items
- `input_audit_logs` - Audit trail
- `settings` - App configuration

## Features

- Case CRUD (Create, Read, Update, Delete)
- Document upload (PDF, DOCX, TXT, images)
- Audio recording via browser MediaRecorder
- Lawyer structured notes
- Verdict recording
- Ask SND (AI legal queries)
- Memory review (approve/reject/anonymize)
- Audit logging
- Bilingual: Arabic / English
- RTL support for Arabic
- Settings management
- Local-first: all data stays on your PC

## AI Integration (Future)

Connect these backends:

1. **Ollama**: http://localhost:11434
2. **LM Studio**: http://localhost:1234
3. **DeepSeek API**: Set `DEEPSEEK_API_KEY`
4. **Local legal data**: `C:\LegalAI`, `C:\SND_Fresh`

Service files ready in `backend/services/`:
- `ai_service.py` - LLM connector
- `snd_retrieval_service.py` - Document retrieval
- `audio_transcription_service.py` - Whisper transcription
- `memory_index_service.py` - Memory indexing

## License

Private - Internal law firm use only.
