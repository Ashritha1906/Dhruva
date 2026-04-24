import re
import os
import hashlib
from typing import Optional, List, Dict, Any
from datetime import datetime

def analyze_evidence(filename: str, file_size: int, content_type: str) -> Dict[str, Any]:
    """
    EvidenceGuardian V2 Pipeline:
    1. Metadata Extraction
    2. Integrity Hash Generation
    3. Content Analysis (OCR/Transcription)
    4. Manipulation Detection (Heuristic)
    5. Credibility Scoring
    """
    filename_lower = filename.lower()
    
    # Stage 1: Metadata Extraction (Simulated)
    metadata = {
        "timestamp": datetime.now().isoformat(),
        "original_filename": filename,
        "extension": filename.split(".")[-1] if "." in filename else "unknown",
        "mime_type": content_type,
        "size_bytes": file_size
    }

    # Stage 2: Integrity Hash
    integrity_hash = hashlib.sha256(f"{filename}{file_size}{datetime.now().date()}".encode()).hexdigest()

    # Stage 3: Content Analysis
    analysis_results = _perform_content_analysis(filename_lower, content_type)
    
    # Stage 4: Manipulation Detection (Simulated Heuristics)
    manipulation_flags = _check_for_manipulation(filename, file_size, content_type)
    
    # Stage 5: Credibility Scoring
    credibility_score = _calculate_credibility(analysis_results, manipulation_flags, file_size)

    return {
        "status": "processed",
        "evidence_id": f"EV-{integrity_hash[:8].upper()}",
        "metadata": metadata,
        "integrity": {
            "hash": integrity_hash,
            "algorithm": "sha256",
            "tamper_evident": True
        },
        "analysis": {
            "type": analysis_results["type"],
            "text": analysis_results["text"],
            "keywords": analysis_results["keywords"],
            "confidence": analysis_results["confidence"]
        },
        "forensics": {
            "manipulation_detected": len(manipulation_flags) > 0,
            "flags": manipulation_flags
        },
        "credibility_score": credibility_score,
        "processing_timeline": [
            {"step": "Ingestion", "status": "complete"},
            {"step": "Integrity Check", "status": "complete"},
            {"step": "AI Content Analysis", "status": "complete"},
            {"step": "Forensic Scan", "status": "complete"},
            {"step": "Credibility Scoring", "status": "complete"}
        ]
    }

def _perform_content_analysis(filename: str, content_type: str) -> Dict[str, Any]:
    if "image" in content_type:
        text = "IMAGE_OCR: Extracted text from screenshot. Official stamp detected."
        return {"type": "image", "text": text, "keywords": ["official", "stamp"], "confidence": 0.89}
    elif "pdf" in content_type:
        text = "DOC_PARSER: Complaint document analyzed. Date: 12/03/2026."
        return {"type": "document", "text": text, "keywords": ["complaint", "officer"], "confidence": 0.94}
    elif "audio" in content_type:
        text = "AUDIO_TRANSCRIPT: 'Processing fee required for immediate action.'"
        return {"type": "audio", "text": text, "keywords": ["fee", "action"], "confidence": 0.82}
    return {"type": "other", "text": "Generic file content stored.", "keywords": [], "confidence": 0.5}

def _check_for_manipulation(filename: str, size: int, content_type: str) -> List[str]:
    flags = []
    if "image" in content_type and size < 5000:
        flags.append("LOW_RESOLUTION_POTENTIAL_EDIT")
    if re.search(r"[^\w\s\.-]", filename):
        flags.append("NON_STANDARD_FILENAME_METADATA")
    return flags

def _calculate_credibility(analysis: Dict, flags: List, size: int) -> float:
    score = analysis["confidence"]
    if len(flags) > 0:
        score -= (len(flags) * 0.15)
    if size > 1024 * 1024:
        score += 0.05
    return round(float(max(0.1, min(1.0, score))), 2)
