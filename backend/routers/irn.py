from fastapi import APIRouter, HTTPException
from typing import List, Dict
from services.irn_service import irn_engine
from services.risk_scorer import get_institution_risk_stats
import os, json

router = APIRouter(prefix="/irn", tags=["irn"])

def _get_all_data():
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    with open(path, "r") as f:
        complaints = json.load(f)["complaints"]
    institutions = get_institution_risk_stats()
    return complaints, institutions

@router.get("/alerts")
async def get_alerts():
    complaints, institutions = _get_all_data()
    # Continuous scan or triggered scan
    irn_engine.scan_for_escalations(complaints, institutions)
    return {
        "success": True,
        "alerts": irn_engine.alerts
    }

@router.get("/reports/{alert_id}")
async def get_report(alert_id: str):
    report = irn_engine.generate_intelligence_report(alert_id)
    if "error" in report:
        raise HTTPException(status_code=404, detail=report["error"])
    return {
        "success": True,
        "report": report
    }

@router.post("/test-trigger")
async def test_trigger():
    """Manually triggers a scan for testing purposes."""
    complaints, institutions = _get_all_data()
    alerts = irn_engine.scan_for_escalations(complaints, institutions)
    return {"success": True, "new_alerts": alerts}
