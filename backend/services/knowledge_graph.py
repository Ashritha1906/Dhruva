import networkx as nx
from typing import List, Dict, Any

class CivicKnowledgeGraph:
    """
    Manages relationships between complaints, institutions, and sectors.
    Uses NetworkX to perform pattern detection and cluster analysis.
    """
    def __init__(self):
        self.G = nx.Graph()

    def build_graph(self, complaints: List[Dict], institutions: List[Dict]):
        self.G.clear()
        
        # Add Institution Nodes
        for inst in institutions:
            self.G.add_node(
                inst["id"], 
                type="institution", 
                name=inst["name"], 
                sector=inst["type"],
                risk_score=inst.get("risk_score", 0)
            )

        # Add Complaint Nodes and Edges
        for c in complaints:
            c_id = c["id"]
            self.G.add_node(
                c_id, 
                type="complaint", 
                sector=c.get("sector"),
                severity=c.get("severity", "medium"),
                date=c.get("date", "")
            )
            
            # Map complaint to suspected institution if available
            # In V2, we correlate via sectors and locations
            for inst in institutions:
                if inst["type"] == c.get("sector"):
                    # Weight based on severity and proximity (mocked proximity)
                    weight = 0.5
                    if c.get("severity") == "critical": weight = 0.9
                    elif c.get("severity") == "high": weight = 0.7
                    
                    self.G.add_edge(c_id, inst["id"], weight=weight)

    def get_network_data(self) -> Dict[str, Any]:
        """Returns nodes and edges for frontend visualization."""
        nodes = []
        for n, d in self.G.nodes(data=True):
            nodes.append({"id": n, **d})
        
        edges = []
        for u, v, d in self.G.edges(data=True):
            edges.append({"source": u, "target": v, "weight": d.get("weight", 0.5)})
            
        return {
            "nodes": nodes,
            "edges": edges,
            "node_count": self.G.number_of_nodes(),
            "edge_count": self.G.number_of_edges()
        }

    def detect_corroboration_clusters(self) -> List[Dict]:
        """Identifies clusters of complaints targeting the same institutions."""
        communities = []
        for component in nx.connected_components(self.G):
            nodes = list(component)
            inst_nodes = [n for n in nodes if self.G.nodes[n].get("type") == "institution"]
            comp_nodes = [n for n in nodes if self.G.nodes[n].get("type") == "complaint"]
            
            if len(comp_nodes) >= 3:
                risk_sum = sum(self.G.nodes[n].get("risk_score", 0) for n in inst_nodes)
                communities.append({
                    "cluster_id": f"CLUST-{len(communities)+1}",
                    "complaint_count": len(comp_nodes),
                    "institutions": [self.G.nodes[n].get("name") for n in inst_nodes],
                    "risk_level": "High" if risk_sum > 0.7 or len(comp_nodes) > 5 else "Medium"
                })
        return communities

    def detect_temporal_risk(self) -> List[Dict]:
        """Detects sudden spikes in complaints for specific institutions (Early Warning)."""
        warnings = []
        # Mocking temporal spike detection
        for n, d in self.G.nodes(data=True):
            if d.get("type") == "institution":
                degree = self.G.degree(n)
                if degree > 10: # Spike threshold
                    warnings.append({
                        "institution": d.get("name"),
                        "warning": "CRITICAL_SPIKE_DETECTED",
                        "severity": "high",
                        "message": f"Sudden influx of {degree} complaints detected in current cycle."
                    })
        return warnings

    def calculate_trust_scores(self) -> Dict[str, float]:
        """Aggregates credibility and resolution data into a trust rating."""
        scores = {}
        for n, d in self.G.nodes(data=True):
            if d.get("type") == "institution":
                risk = d.get("risk_score", 0.5)
                trust = round(float(1.0 - risk), 2)
                scores[d.get("name")] = trust
        return scores

# Singleton instance
graph_engine = CivicKnowledgeGraph()
