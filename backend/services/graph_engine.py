"""
Graph Engine — Builds a NetworkX corruption/complaint graph.
Nodes = complaints / institutions, Edges = shared sector/institution.
"""
import os
import json
from typing import Dict, List, Any

try:
    import networkx as nx
    NETWORKX_AVAILABLE = True
except ImportError:
    NETWORKX_AVAILABLE = False


def _load_complaints() -> List[Dict]:
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return json.load(f)["complaints"]


def _build_graph(complaints: List[Dict]):
    """Build a directed graph from complaint data."""
    if not NETWORKX_AVAILABLE:
        return None
    G = nx.DiGraph()

    # Add complaint nodes
    for c in complaints:
        G.add_node(c["id"], type="complaint",
                   category=c.get("category", ""),
                   sector=c.get("sector", ""),
                   severity=c.get("severity", ""),
                   risk=c.get("risk_score", 0))

    # Add institution nodes and edges from complaint → institution
    institutions = {}
    for c in complaints:
        sector = c.get("sector", "unknown")
        inst_id = f"INST:{sector.upper()}"
        if inst_id not in institutions:
            institutions[inst_id] = {"count": 0, "total_risk": 0}
            G.add_node(inst_id, type="institution", sector=sector)
        institutions[inst_id]["count"] += 1
        institutions[inst_id]["total_risk"] += c.get("risk_score", 0)
        G.add_edge(c["id"], inst_id, weight=c.get("risk_score", 0.5))

    # Update institution attributes
    for inst_id, stats in institutions.items():
        if inst_id in G.nodes:
            G.nodes[inst_id]["complaint_count"] = stats["count"]
            G.nodes[inst_id]["avg_risk"] = round(stats["total_risk"] / stats["count"], 3)

    return G


def get_network_data(complaints: List[Dict] = None) -> Dict:
    """Return nodes + edges JSON for frontend graph rendering."""
    if complaints is None:
        complaints = _load_complaints()

    if not NETWORKX_AVAILABLE:
        return _stub_network(complaints)

    G = _build_graph(complaints)
    nodes = []
    for n, data in G.nodes(data=True):
        nodes.append({
            "id": n,
            "label": n if data.get("type") == "institution" else n,
            "type": data.get("type", "complaint"),
            "sector": data.get("sector", ""),
            "risk": data.get("risk", data.get("avg_risk", 0.5)),
            "complaint_count": data.get("complaint_count", 1),
        })

    edges = []
    for src, dst, data in G.edges(data=True):
        edges.append({
            "source": src,
            "target": dst,
            "weight": data.get("weight", 0.5)
        })

    return {"nodes": nodes, "edges": edges, "node_count": len(nodes), "edge_count": len(edges)}


def get_centrality(complaints: List[Dict] = None) -> List[Dict]:
    """Return top institutions ranked by in-degree centrality."""
    if complaints is None:
        complaints = _load_complaints()

    if not NETWORKX_AVAILABLE:
        return _stub_centrality(complaints)

    G = _build_graph(complaints)
    centrality = nx.in_degree_centrality(G)

    results = []
    for node, score in sorted(centrality.items(), key=lambda x: x[1], reverse=True):
        if G.nodes[node].get("type") == "institution":
            results.append({
                "institution": node.replace("INST:", "").title(),
                "centrality_score": round(score, 4),
                "complaint_count": G.nodes[node].get("complaint_count", 0),
                "avg_risk": G.nodes[node].get("avg_risk", 0),
            })
    return results[:10]


def get_communities(complaints: List[Dict] = None) -> List[Dict]:
    """Detect corruption clusters using connected components."""
    if complaints is None:
        complaints = _load_complaints()

    if not NETWORKX_AVAILABLE:
        return _stub_communities(complaints)

    G_undirected = _build_graph(complaints).to_undirected()
    communities = []
    for i, component in enumerate(nx.connected_components(G_undirected)):
        members = list(component)
        institutions = [n for n in members if "INST:" in n]
        complaint_nodes = [n for n in members if "DH-" in n]
        if len(complaint_nodes) >= 2:
            communities.append({
                "cluster_id": i + 1,
                "complaint_count": len(complaint_nodes),
                "institutions": [inst.replace("INST:", "").title() for inst in institutions],
                "risk_level": "High" if len(complaint_nodes) >= 5 else "Moderate",
            })

    communities.sort(key=lambda x: x["complaint_count"], reverse=True)
    return communities[:8]


# --- Stubs if networkx not installed ---
def _stub_network(complaints):
    nodes = [{"id": c["id"], "type": "complaint", "sector": c.get("sector"), "risk": c.get("risk_score", 0.5), "complaint_count": 1} for c in complaints[:20]]
    inst_map = {}
    edges = []
    for c in complaints[:20]:
        s = c.get("sector", "unknown")
        inst_id = f"INST:{s.upper()}"
        if inst_id not in inst_map:
            inst_map[inst_id] = {"id": inst_id, "type": "institution", "sector": s, "risk": 0, "complaint_count": 0}
        inst_map[inst_id]["complaint_count"] += 1
        edges.append({"source": c["id"], "target": inst_id, "weight": c.get("risk_score", 0.5)})
    nodes += list(inst_map.values())
    return {"nodes": nodes, "edges": edges, "node_count": len(nodes), "edge_count": len(edges)}


def _stub_centrality(complaints):
    from collections import Counter
    counts = Counter(c.get("sector", "unknown") for c in complaints)
    return [{"institution": s.title(), "centrality_score": round(n / len(complaints), 4), "complaint_count": n, "avg_risk": 0.7} for s, n in counts.most_common(8)]


def _stub_communities(complaints):
    from collections import defaultdict
    groups = defaultdict(list)
    for c in complaints:
        groups[c.get("sector", "unknown")].append(c["id"])
    result = []
    for i, (sector, ids) in enumerate(sorted(groups.items(), key=lambda x: -len(x[1]))):
        if len(ids) >= 2:
            result.append({"cluster_id": i + 1, "complaint_count": len(ids), "institutions": [sector.title()], "risk_level": "High" if len(ids) >= 5 else "Moderate"})
    return result[:8]
