import json
import os
from typing import Optional


def compute_risk_score(complaint_count: int, severity_distribution: dict, evidence_confidence: float, trend: str = "stable") -> float:
    """
    Compute a risk score for an institution based on multiple factors.
    Score range: 0.0 (safe) to 1.0 (critical risk)
    """
    # Complaint frequency factor (normalized to max 50 complaints)
    freq_factor = min(complaint_count / 50.0, 1.0) * 0.35

    # Severity factor
    severity_weights = {"critical": 1.0, "high": 0.8, "medium": 0.5, "low": 0.2}
    total = sum(severity_distribution.values()) or 1
    sev_score = sum(severity_weights.get(k, 0) * v for k, v in severity_distribution.items()) / total
    sev_factor = sev_score * 0.40

    # Evidence confidence factor (higher evidence = more credible)
    evidence_factor = evidence_confidence * 0.15

    # Trend factor
    trend_bonus = {"increasing": 0.10, "stable": 0.05, "decreasing": 0.0}.get(trend, 0.05)

    score = freq_factor + sev_factor + evidence_factor + trend_bonus
    return round(min(score, 1.0), 2)


def get_institution_risk_stats() -> list:
    data_path = os.path.join(os.path.dirname(__file__), "../data/mock_institutions.json")
    complaints_path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")

    with open(data_path, "r") as f:
        institutions = json.load(f)["institutions"]
    with open(complaints_path, "r") as f:
        complaints = json.load(f)["complaints"]

    # Enrich institutions with computed data
    result = []
    for inst in institutions:
        inst_complaints = [c for c in complaints if c.get("institution_id") == inst["id"]]
        severity_dist = {}
        for c in inst_complaints:
            s = c.get("severity", "medium")
            severity_dist[s] = severity_dist.get(s, 0) + 1

        avg_evidence = (
            sum(c.get("evidence_count", 0) > 0 for c in inst_complaints) / len(inst_complaints)
            if inst_complaints else 0
        )

        computed_score = compute_risk_score(
            complaint_count=inst["complaint_count"],
            severity_distribution=severity_dist,
            evidence_confidence=avg_evidence,
            trend=inst.get("trend", "stable")
        )

        result.append({
            **inst,
            "risk_score": computed_score,
            "severity_distribution": severity_dist,
            "recent_complaints": [c["id"] for c in inst_complaints[:3]]
        })

    return sorted(result, key=lambda x: x["risk_score"], reverse=True)
