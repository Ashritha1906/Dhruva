"""
RAG Router — Legal document ingestion and semantic search endpoints.
"""
from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter(prefix="/rag", tags=["rag"])

def _get_engine():
    from services.rag_engine import get_engine
    return get_engine()


@router.post("/ingest")
async def ingest_documents():
    """Trigger ingestion of all legal documents into ChromaDB vector store."""
    engine = _get_engine()
    if not engine:
        return {"success": False, "error": "RAG engine not available (chromadb not installed)"}
    try:
        result = engine.ingest_all()
        return {"success": True, **result}
    except Exception as e:
        return {"success": False, "error": str(e)}


@router.get("/search")
async def search_legal(
    q: str = Query(..., description="Legal query to search"),
    k: int = Query(4, ge=1, le=10, description="Number of results"),
    domain: Optional[str] = Query(None, description="Filter by legal domain")
):
    """Semantic search across the legal knowledge base."""
    engine = _get_engine()
    if not engine:
        return {"success": False, "results": [], "error": "RAG engine not available"}
    try:
        results = engine.retrieve(q, k=k)
        if domain:
            results = [r for r in results if domain.lower() in r.get("topic", "").lower()]
        return {
            "success": True,
            "query": q,
            "results": results,
            "count": len(results)
        }
    except Exception as e:
        return {"success": False, "results": [], "error": str(e)}


@router.get("/status")
async def rag_status():
    """Get RAG database status, document count, and readiness."""
    engine = _get_engine()
    if not engine:
        return {"ready": False, "total_documents": 0, "error": "chromadb not installed"}
    try:
        return {"success": True, **engine.get_status()}
    except Exception as e:
        return {"ready": False, "total_documents": 0, "error": str(e)}
