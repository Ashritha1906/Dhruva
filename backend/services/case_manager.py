"""
Case Manager — State machine and timeline logic for complaints.
Handles status transitions (submitted -> under_review -> investigating -> action_taken -> closed).
"""
from datetime import datetime
from typing import List, Dict, Optional

# Valid status transitions
VALID_TRANSITIONS = {
    "submitted": ["under_review"],
    "under_review": ["investigating", "closed"],
    "investigating": ["action_taken", "closed"],
    "action_taken": ["closed"],
    "closed": ["under_review"] # Re-open
}

STATUS_DETAILS = {
    "submitted": "Complaint has been successfully received by Dhruva.",
    "under_review": "Authorities are reviewing the complaint and evidence.",
    "investigating": "An active investigation has been initiated.",
    "action_taken": "Legal or disciplinary action has been initiated based on findings.",
    "closed": "The case has been resolved or dismissed."
}

class CaseManager:
    @staticmethod
    def validate_transition(current_status: str, next_status: str) -> bool:
        """Check if a status transition is valid."""
        return next_status in VALID_TRANSITIONS.get(current_status, [])

    @staticmethod
    def create_timeline_event(status: str, note: Optional[str] = None) -> Dict:
        """Create a new timeline event object."""
        return {
            "status": status,
            "timestamp": datetime.now().isoformat(),
            "note": note or STATUS_DETAILS.get(status, ""),
            "actor": "System"
        }

    @staticmethod
    def update_complaint_status(complaint: Dict, new_status: str, note: Optional[str] = None) -> Dict:
        """
        Updates complaint status and adds a timeline event.
        Returns the updated complaint or raises ValueError.
        """
        current_status = complaint.get("status", "submitted")
        
        if not CaseManager.validate_transition(current_status, new_status):
            raise ValueError(f"Invalid transition from {current_status} to {new_status}")
        
        # Add event to timeline
        event = CaseManager.create_timeline_event(new_status, note)
        if "timeline" not in complaint:
            complaint["timeline"] = []
        
        complaint["timeline"].append(event)
        complaint["status"] = new_status
        complaint["updated_at"] = datetime.now().isoformat()
        
        return complaint

    @staticmethod
    def get_initial_timeline(description: str) -> List[Dict]:
        """Provides the first entry for a new complaint."""
        return [
            {
                "status": "submitted",
                "timestamp": datetime.now().isoformat(),
                "note": "Complaint submitted successfully.",
                "actor": "Citizen"
            }
        ]
