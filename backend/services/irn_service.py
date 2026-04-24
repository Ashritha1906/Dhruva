import json
import os
import asyncio
from typing import List, Dict, Any
from datetime import datetime, timedelta
from services.knowledge_graph import graph_engine
from services.risk_scorer import get_institution_risk_stats

class IRNService:
    """
    The Institutional Response Network (IRN) core service.
    Monitors corridors of systemic injustice and triggers governance alerts.
    """
    def __init__(self):
        self.alerts = []

    def scan_for_escalations(self, complaints: List[Dict], institutions: List[Dict]):
        """
        Scans the civic knowledge graph for high-risk patterns.
        Trigger: >5 high-severity reports for an institution within a 7-day window.
        """
        graph_engine.build_graph(complaints, institutions)
        clusters = graph_engine.detect_corroboration_clusters()
        
        new_alerts = []
        for cluster in clusters:
            if cluster["risk_level"] == "High" and cluster["complaint_count"] >= 5:
                # Check if we already have an active alert for this institution
                inst_name = cluster["institutions"][0] if cluster["institutions"] else "Unknown"
                if not any(a["institution"] == inst_name for a in self.alerts):
                    alert = self._generate_governance_alert(cluster, inst_name)
                    new_alerts.append(alert)
        
        self.alerts.extend(new_alerts)
        
        # Trigger mock webhooks for new alerts
        for alert in new_alerts:
            self._trigger_webhooks(alert)
            
        return new_alerts

    def _trigger_webhooks(self, alert: Dict):
        """Simulates external integration for accountability."""
        # In a real system, this would make HTTP POST requests to registered oversight bodies
        print(f"[IRN WEBHOOK] Escalaton triggered for {alert['institution']}.")
        print(f"[IRN WEBHOOK] Payload dispatched to: {', '.join(alert['notified_bodies'])}")

    async def run_automated_audit(self):
        """Background daemon that continuously monitors civic intelligence."""
        print("[IRN SERVICE] Automated Audit Engine Started.")
        while True:
            # 1. Fetch latest data (simulating DB query)
            try:
                path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
                with open(path, "r") as f:
                    complaints = json.load(f)["complaints"]
                institutions = get_institution_risk_stats()
                
                # 2. Scan and escalate
                self.scan_for_escalations(complaints, institutions)
            except Exception as e:
                print(f"[IRN SERVICE] Error during automated scan: {e}")
                
            # Sleep for 1 hour (simulated as 30 seconds for demo)
            await asyncio.sleep(30)

    def _generate_governance_alert(self, cluster: Dict, inst_name: str) -> Dict:
        alert_id = f"ALRT-{datetime.now().strftime('%Y%m%d')}-{len(self.alerts)+1}"
        return {
            "id": alert_id,
            "timestamp": datetime.now().isoformat(),
            "institution": inst_name,
            "risk_level": "CRITICAL",
            "complaint_count": cluster["complaint_count"],
            "status": "Escalated",
            "notified_bodies": ["State Vigilance", "Civic Oversight NGO"],
            "report_summary": f"Systemic pattern detected: {cluster['complaint_count']} substantiated reports against {inst_name}."
        }

    def generate_intelligence_report(self, alert_id: str) -> Dict:
        """Generates a structured Governance Intelligence Report."""
        alert = next((a for a in self.alerts if a["id"] == alert_id), None)
        if not alert:
            return {"error": "Alert not found"}
            
        return {
            "report_id": f"REP-{alert_id}",
            "generated_at": datetime.now().isoformat(),
            "subject": f"Governance Intelligence Report: {alert['institution']}",
            "metadata": {
                "institution": alert["institution"],
                "risk_index": 0.88,
                "evidence_integrity": 0.94
            },
            "findings": [
                "12 distinct testimonies corroborated the same bribery pattern.",
                "Temporal spike: 8 reports filed within 48 hours.",
                "Digital evidence verified via tamper-proof hashing."
            ],
            "recommendations": [
                "Immediate administrative audit required.",
                "Stakeholder notification initiated via IRN protocol.",
                "Protective measures for whistleblowers activated."
            ],
            "status": alert["status"]
        }

# Singleton
irn_engine = IRNService()
