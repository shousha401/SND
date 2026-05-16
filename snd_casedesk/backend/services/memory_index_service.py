"""
SND Memory Index Service
Manages approved memory items for AI indexing.
Later connects to: Qdrant, BM25, vector DB
"""

from typing import List
from database import get_db


class MemoryIndexService:
    """Indexes approved memory for AI retrieval."""

    def __init__(self):
        self.index_path = None

    async def get_pending_items(self) -> List[dict]:
        """Get all pending memory items."""
        db = get_db()
        cursor = db.cursor()
        cursor.execute(
            """SELECT m.*, c.title as case_title
            FROM memory_items m LEFT JOIN cases c ON m.case_id = c.id
            WHERE m.status = 'pending' ORDER BY m.created_at DESC"""
        )
        rows = [dict(r) for r in cursor.fetchall()]
        db.close()
        return rows

    async def add_to_index(self, memory_item: dict) -> bool:
        """Add approved item to search index. Placeholder."""
        # TODO: Index in Qdrant/BM25
        return True

    async def search_index(self, query: str, top_k: int = 5) -> List[dict]:
        """Search the memory index. Placeholder."""
        return []


memory_index_service = MemoryIndexService()
