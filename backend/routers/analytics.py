from fastapi import APIRouter
import json, os, sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from services.risk_scorer import get_institution_risk_stats
from services.pattern_detector import get_complaint_clusters

router = APIRouter()

def _load_complaints():
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    with open(path, "r") as f:
        return json.load(f)["complaints"]

@router.get("/analytics/complaints")
async def get_complaint_analytics():
    complaints = _load_complaints()

    # Category distribution
    categories = {}
    sectors = {}
    severities = {}
    for c in complaints:
        cat = c.get("category", "other")
        sec = c.get("sector", "general")
        sev = c.get("severity", "medium")
        categories[cat] = categories.get(cat, 0) + 1
        sectors[sec] = sectors.get(sec, 0) + 1
        severities[sev] = severities.get(sev, 0) + 1

    # Timeline (monthly aggregation)
    monthly = {}
    for c in complaints:
        month = c.get("date", "2026-01")[:7]
        monthly[month] = monthly.get(month, 0) + 1

    # Geo data for heatmap
    geo_points = [
        {
            "id": c["id"],
            "lat": c["location"]["lat"],
            "lng": c["location"]["lng"],
            "category": c.get("category"),
            "severity": c.get("severity"),
            "sector": c.get("sector"),
            "address": c["location"].get("address", "")
        }
        for c in complaints if c.get("location")
    ]

    # Clusters
    clusters = get_complaint_clusters()

    return {
        "success": True,
        "total": len(complaints),
        "categories": categories,
        "sectors": sectors,
        "severities": severities,
        "monthly_trend": monthly,
        "geo_points": geo_points,
        "clusters": clusters,
        "stats": {
            "resolved": sum(1 for c in complaints if c.get("status") == "resolved"),
            "pending": sum(1 for c in complaints if c.get("status") == "pending"),
            "escalated": sum(1 for c in complaints if c.get("status") == "escalated"),
            "avg_risk_score": round(sum(c.get("risk_score", 0) for c in complaints) / len(complaints), 2)
        }
    }

@router.get("/analytics/institutions")
async def get_institutions():
    institutions = get_institution_risk_stats()
    return {
        "success": True,
        "institutions": institutions,
        "high_risk_count": sum(1 for i in institutions if i["risk_score"] >= 0.7),
        "total": len(institutions)
    }

@router.get("/analytics/trends")
async def get_trends():
    complaints = _load_complaints()
    monthly = {}
    for c in complaints:
        date = c.get("date", "2026-01-01")
        month = date[:7]
        if month not in monthly:
            monthly[month] = {"total": 0, "corruption": 0, "abuse": 0, "negligence": 0, "fraud": 0}
        monthly[month]["total"] += 1
        cat = c.get("category", "other")
        if cat in monthly[month]:
            monthly[month][cat] += 1

    return {
        "success": True,
        "timeline": monthly,
        "months": sorted(monthly.keys())
    }
