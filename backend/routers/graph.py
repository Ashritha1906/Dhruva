from fastapi import APIRouter
import os, json
from services.knowledge_graph import graph_engine
from services.risk_scorer import get_institution_risk_stats

router = APIRouter()

def _load_data():
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    with open(path, "r") as f:
        complaints = json.load(f)["complaints"]
    institutions = get_institution_risk_stats()
    return complaints, institutions

@router.get("/graph/network")
async def get_network():
    complaints, institutions = _load_data()
    graph_engine.build_graph(complaints, institutions)
    return graph_engine.get_network_data()

@router.get("/graph/communities")
async def get_communities():
    complaints, institutions = _load_data()
    graph_engine.build_graph(complaints, institutions)
    return {
        "success": True,
        "communities": graph_engine.detect_corroboration_clusters()
    }
