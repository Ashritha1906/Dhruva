from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional
import sys, os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from services.evidence_analyzer import analyze_evidence

router = APIRouter()

@router.post("/evidence/upload")
async def upload_evidence(
    file: UploadFile = File(...),
    complaint_id: Optional[str] = Form(None)
):
    contents = await file.read()
    file_size = len(contents)

    analysis = analyze_evidence(
        filename=file.filename or "unknown",
        file_size=file_size,
        content_type=file.content_type or "application/octet-stream"
    )

    return {
        "success": True,
        "complaint_id": complaint_id,
        "filename": file.filename,
        "analysis": analysis,
        "message": f"Evidence '{file.filename}' processed successfully. Integrity Hash: {analysis['integrity']['hash'][:12]}... Credibility: {analysis['credibility_score']}"
    }
