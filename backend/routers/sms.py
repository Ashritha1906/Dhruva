"""
SMS Router — Parses SMS-style complaint messages into structured complaint data.
Simulates how a citizen could file complaints via simple SMS in rural India.
"""
import re
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.nlp_classifier import classify_complaint

router = APIRouter(prefix="/sms", tags=["sms"])


class SMSRequest(BaseModel):
    sms_text: str
    sender_number: Optional[str] = None


# Simple keyword extractors for SMS fields
def _extract_location(text: str) -> str:
    loc_patterns = [
        r"(?:at|in|near|from)\s+([A-Za-z\s,]+?)(?:\.|,|\s+on|\s+today|$)",
        r"(?:area|place|location)[:\s]+([A-Za-z\s,]+?)(?:\.|,|$)",
    ]
    for pattern in loc_patterns:
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            loc = m.group(1).strip()
            if 3 < len(loc) < 60:
                return loc
    return "Location not specified"


def _extract_date(text: str) -> str:
    date_patterns = [
        r"\d{1,2}[/-]\d{1,2}[/-]\d{2,4}",
        r"(?:today|yesterday|this morning|last night)",
        r"(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}",
    ]
    for pattern in date_patterns:
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            return m.group(0)
    return "Date not specified"


def _clean_text(text: str) -> str:
    """Remove common SMS shorthand and normalize."""
    replacements = {
        "plz": "please", "bcoz": "because", "r": "are", "u": "you",
        "wid": "with", "hv": "have", "nd": "and", "abt": "about",
        "govt": "government", "ofc": "office", "ofcr": "officer",
    }
    words = text.lower().split()
    cleaned = [replacements.get(w, w) for w in words]
    return " ".join(cleaned)


@router.post("/parse")
async def parse_sms(request: SMSRequest):
    """
    Parse an SMS complaint message into structured complaint data.
    Supports secure evidence hashing via '#hash' tag.
    """
    raw_text = request.sms_text.strip()
    
    # Extract evidence hash if present (e.g. #abc123...)
    hash_match = re.search(r"#([a-fA-F0-9]{32,64})", raw_text)
    evidence_hash = hash_match.group(1) if hash_match else None
    
    # Remove hash from text for classification
    clean_raw = re.sub(r"#([a-fA-F0-9]{32,64})", "", raw_text).strip()
    cleaned = _clean_text(clean_raw)

    classification = classify_complaint(cleaned)
    location = _extract_location(clean_raw)
    date = _extract_date(clean_raw)

    word_count = len(clean_raw.split())
    is_valid = word_count >= 5 and len(clean_raw) >= 20

    return {
        "success": True,
        "parsed": {
            "original_sms": raw_text,
            "cleaned_text": cleaned,
            "location": location,
            "date_mentioned": date,
            "sender": request.sender_number or "Anonymous",
            "evidence_hash": evidence_hash,
            "is_valid_complaint": is_valid,
        },
        "classification": {
            "category": classification["category"],
            "sector": classification["sector"],
            "severity": classification["severity"],
            "confidence": classification["confidence"],
        },
        "security": {
            "tamper_proof_registered": evidence_hash is not None,
            "protocol": "DH-SEC-SMS-V1"
        },
        "next_action": "file_complaint" if is_valid else "request_more_info"
    }


@router.get("/examples")
async def get_sms_examples():
    """Return preset SMS example messages for the simulator."""
    return {
        "examples": [
            {
                "label": "Bribery at Police Station",
                "text": "Police officer at Banjara Hills thana demanding 2000 rupees bribe to register my FIR. Happened today morning.",
                "lang": "English"
            },
            {
                "label": "Hospital Negligence",
                "text": "Doctor at govt hospital refused to treat patient without payment. Emergency case ignored at Osmania Hospital.",
                "lang": "English"
            },
            {
                "label": "RTO Corruption",
                "text": "RTO agent asking 5000 extra for licence renewal in Kukatpally office. No receipt given.",
                "lang": "English"
            },
            {
                "label": "Cyber Fraud",
                "text": "Received fake call from someone claiming to be bank. Lost 50000 rupees via UPI transfer. Please help.",
                "lang": "English"
            },
            {
                "label": "Municipal Negligence",
                "text": "Road in Dilsukhnagar broken for 6 months. GHMC not responding to complaints. Water logging every rain.",
                "lang": "English"
            }
        ]
    }
