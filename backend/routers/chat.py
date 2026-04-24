from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import sys, os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from services.legal_copilot import get_legal_response

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    domain: Optional[str] = None
    language: str = "en"
    session_id: Optional[str] = None

@router.post("/chat")
async def chat(request: ChatRequest):
    result = get_legal_response(
        message=request.message,
        domain=request.domain,
        language=request.language
    )
    return {
        "success": True,
        "message": request.message,
        "response": result["response"],
        "citations": result.get("citations", []),
        "domain": result.get("domain", "General"),
        "confidence": result.get("confidence", 0.7),
        "complaint_draft": result.get("complaint_draft"),
        "matched_question": result.get("matched_question"),
        "detected_language": result.get("detected_language", "en")
    }
