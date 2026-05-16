"""
SND CaseDesk - FastAPI Backend
Local-first legal case management API.
"""

import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from database import init_db, ensure_dirs, BASE_PATH, UPLOADS_DIR, AUDIO_DIR

# Ensure directories exist before anything else
ensure_dirs()
init_db()

# Add routers directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from routers import cases, documents, notes, audio, verdicts, questions, memory, audit, settings_router

app = FastAPI(
    title="SND CaseDesk API",
    description="Local-first legal case management system",
    version="1.0.0",
)

# CORS - allow local frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

# Include routers
app.include_router(cases.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(notes.router, prefix="/api")
app.include_router(audio.router, prefix="/api")
app.include_router(verdicts.router, prefix="/api")
app.include_router(questions.router, prefix="/api")
app.include_router(memory.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(settings_router.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "name": "SND CaseDesk API",
        "version": "1.0.0",
        "data_path": BASE_PATH,
    }


@app.get("/api/stats")
def get_stats():
    """Get dashboard statistics."""
    from database import get_db
    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT COUNT(*) FROM cases")
    total_cases = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM cases WHERE status = 'open'")
    open_cases = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM cases WHERE status = 'closed'")
    closed_cases = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM case_documents")
    documents = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM case_audio_notes")
    audio_notes = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM memory_items WHERE status = 'pending'")
    pending_memory = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM input_audit_logs")
    total_logs = cursor.fetchone()[0]

    cursor.execute(
        """SELECT action_type, entity_type, description, timestamp, user_name
        FROM input_audit_logs ORDER BY timestamp DESC LIMIT 10"""
    )
    recent_logs = [dict(row) for row in cursor.fetchall()]

    db.close()

    return {
        "total_cases": total_cases,
        "open_cases": open_cases,
        "closed_cases": closed_cases,
        "documents": documents,
        "audio_notes": audio_notes,
        "pending_memory": pending_memory,
        "total_logs": total_logs,
        "recent_logs": recent_logs,
    }


# Serve frontend static files in production
frontend_dist = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "dist")
if os.path.exists(frontend_dist):
    app.mount("/static", StaticFiles(directory=frontend_dist, html=True), name="static")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        return FileResponse(os.path.join(frontend_dist, "index.html"))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
