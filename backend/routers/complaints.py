import os
import json
import uuid
import datetime
from fastapi import APIRouter, HTTPException, Query, UploadFile, File
from typing import List, Optional
from pydantic import BaseModel
from services.nlp_classifier import classify_complaint
from services.case_manager import CaseManager
from services.safety_checker import SafetyChecker

router = APIRouter(prefix="/complaints", tags=["complaints"])

# In-memory store for demo (new complaints submitted during session)
_new_complaints = []

def _load_complaints():
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)["complaints"]

# Models
class LocationModel(BaseModel):
    lat: float
    lng: float
    address: Optional[str] = None

class ComplaintRequest(BaseModel):
    description: str
    location: Optional[LocationModel] = None
    contact_email: Optional[str] = None
    contact_info: Optional[str] = None # Phone or other
    anonymous: bool = False
    date_of_incident: Optional[str] = None
    user_id: Optional[str] = None

class StatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None

class TimelineEvent(BaseModel):
    note: str
    actor: Optional[str] = "Authority"

@router.post("")
async def submit_complaint(request: ComplaintRequest):
    """Submit a new complaint with AI auto-classification and safety checks."""
    # 1. Spam check
    spam_result = SafetyChecker.check_spam(request.description)
    if spam_result["is_spam"]:
        raise HTTPException(status_code=400, detail=f"Spam detected: {spam_result['reason']}")
    
    # 2. Duplicate check
    all_complaints = _load_complaints() + _new_complaints
    dup_result = SafetyChecker.check_duplicate(request.description, all_complaints)
    if dup_result["is_duplicate"]:
        return {
            "success": False,
            "error_type": "duplicate",
            "message": f"A similar complaint was already filed (ID: {dup_result['duplicate_id']}). To avoid redundancy, please track that case instead.",
            "duplicate_id": dup_result["duplicate_id"]
        }

    # 3. Classify and process
    classification = classify_complaint(request.description)
    complaint_id = f"DH-{1025 + len(_new_complaints) + 1}"

    complaint = {
        "id": complaint_id,
        "user_id": request.user_id,
        "description": request.description,
        "category": classification["category"],
        "sector": classification["sector"],
        "severity": classification["severity"],
        "status": "submitted",
        "location": request.location.dict() if request.location else {"lat": 17.385, "lng": 78.4867, "address": "Hyderabad"},
        "date": datetime.date.today().isoformat(),
        "created_at": datetime.datetime.now().isoformat(),
        "evidence_count": 0,
        "risk_score": round(classification["confidence"] * 0.8, 2),
        "anonymous": request.anonymous,
        "contact_info": request.contact_info or request.contact_email,
        "classification_confidence": classification["confidence"],
        "tags": classification["tags"],
        "timeline": CaseManager.get_initial_timeline(request.description)
    }
    _new_complaints.append(complaint)

    return {
        "success": True,
        "complaint_id": complaint_id,
        "message": "Your complaint has been submitted successfully.",
        "classification": {
            "category": classification["category"],
            "sector": classification["sector"],
            "severity": classification["severity"],
            "confidence": classification["confidence"]
        },
        "next_steps": [
            "Your complaint will be reviewed within 24-48 hours",
            "Track your complaint using ID: " + complaint_id,
            "Upload evidence to strengthen your case"
        ]
    }

@router.get("/{complaint_id}")
async def get_complaint(complaint_id: str):
    """Retrieve complaint details and investigation timeline."""
    all_complaints = _load_complaints() + _new_complaints
    complaint = next((c for c in all_complaints if c["id"] == complaint_id), None)

    if not complaint:
        raise HTTPException(status_code=404, detail=f"Complaint {complaint_id} not found")

    return {
        "success": True,
        "complaint": complaint,
        "timeline": complaint.get("timeline", [])
    }

@router.get("/user/{user_id}")
async def list_user_complaints(user_id: str):
    """Retrieve all complaints linked to a specific user node."""
    all_complaints = _load_complaints() + _new_complaints
    user_cases = [c for c in all_complaints if c.get("user_id") == user_id]
    return {"success": True, "complaints": user_cases, "count": len(user_cases)}

@router.get("")
async def list_complaints(limit: int = 20, category: Optional[str] = None, sector: Optional[str] = None):
    """List all complaints with filtering options."""
    all_complaints = _load_complaints() + _new_complaints
    if category:
        all_complaints = [c for c in all_complaints if c.get("category") == category]
    if sector:
        all_complaints = [c for c in all_complaints if c.get("sector") == sector]
    return {"success": True, "complaints": all_complaints[:limit], "count": len(all_complaints)}

@router.patch("/{complaint_id}/status")
async def update_complaint_status(complaint_id: str, update: StatusUpdate):
    """Update complaint status (with validation) and log to timeline."""
    global _new_complaints
    all_complaints = _load_complaints() + _new_complaints
    
    # In a real app, we'd update the DB. Here we find and update the list.
    target_idx = -1
    for i, c in enumerate(_new_complaints):
        if c["id"] == complaint_id:
            target_idx = i
            break
            
    if target_idx == -1:
        # Check mock data (we can't easily write back to mock JSON in this demo without file IO)
        raise HTTPException(status_code=404, detail="Only complaints submitted in this session can be updated in demo.")

    try:
        updated = CaseManager.update_complaint_status(_new_complaints[target_idx], update.status, update.note)
        _new_complaints[target_idx] = updated
        return {"success": True, "complaint": updated}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{complaint_id}/events")
async def add_timeline_event(complaint_id: str, event: TimelineEvent):
    """Add a manual event/note to the case timeline."""
    global _new_complaints
    target_idx = -1
    for i, c in enumerate(_new_complaints):
        if c["id"] == complaint_id:
            target_idx = i
            break
            
    if target_idx == -1:
        raise HTTPException(status_code=404, detail="Complaint not found or not editable.")

    new_event = {
        "status": _new_complaints[target_idx].get("status", "unknown"),
        "timestamp": datetime.datetime.now().isoformat(),
        "note": event.note,
        "actor": event.actor
    }
    
    if "timeline" not in _new_complaints[target_idx]:
        _new_complaints[target_idx]["timeline"] = []
    
    _new_complaints[target_idx]["timeline"].append(new_event)
    _new_complaints[target_idx]["updated_at"] = datetime.datetime.now().isoformat()
    
    return {"success": True, "event": new_event}
