import json
import os
import math


def _euclidean_distance(p1: dict, p2: dict) -> float:
    return math.sqrt((p1["lat"] - p2["lat"])**2 + (p1["lng"] - p2["lng"])**2)


def detect_clusters(complaints: list, eps: float = 0.05, min_samples: int = 2) -> list:
    """
    Simplified DBSCAN-like clustering on complaint geo-coordinates.
    eps: max distance (degrees) between points in same cluster
    min_samples: minimum points to form a cluster
    """
    locations = []
    for c in complaints:
        loc = c.get("location", {})
        if loc.get("lat") and loc.get("lng"):
            locations.append({
                "id": c["id"],
                "lat": loc["lat"],
                "lng": loc["lng"],
                "category": c.get("category", "unknown"),
                "severity": c.get("severity", "medium")
            })

    n = len(locations)
    visited = [False] * n
    cluster_id = [-1] * n
    current_cluster = 0

    for i in range(n):
        if visited[i]:
            continue
        visited[i] = True

        neighbors = [j for j in range(n) if i != j and _euclidean_distance(locations[i], locations[j]) <= eps]

        if len(neighbors) < min_samples:
            continue  # noise point

        cluster_id[i] = current_cluster
        seed_set = list(neighbors)

        while seed_set:
            q = seed_set.pop(0)
            if not visited[q]:
                visited[q] = True
                q_neighbors = [k for k in range(n) if q != k and _euclidean_distance(locations[q], locations[k]) <= eps]
                if len(q_neighbors) >= min_samples:
                    seed_set.extend([k for k in q_neighbors if k not in seed_set])
            if cluster_id[q] == -1:
                cluster_id[q] = current_cluster

        current_cluster += 1

    # Build cluster summary
    clusters = {}
    for i, cid in enumerate(cluster_id):
        if cid == -1:
            continue
        if cid not in clusters:
            clusters[cid] = []
        clusters[cid].append(locations[i])

    result = []
    for cid, points in clusters.items():
        center_lat = sum(p["lat"] for p in points) / len(points)
        center_lng = sum(p["lng"] for p in points) / len(points)
        categories = [p["category"] for p in points]
        dominant = max(set(categories), key=categories.count)
        severities = [p["severity"] for p in points]
        has_high = any(s in ["high", "critical"] for s in severities)

        result.append({
            "cluster_id": cid,
            "center": {"lat": center_lat, "lng": center_lng},
            "size": len(points),
            "complaint_ids": [p["id"] for p in points],
            "dominant_category": dominant,
            "risk_level": "high" if has_high and len(points) >= 3 else "medium" if len(points) >= 2 else "low"
        })

    return sorted(result, key=lambda x: x["size"], reverse=True)


def get_complaint_clusters() -> list:
    complaints_path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    with open(complaints_path, "r") as f:
        complaints = json.load(f)["complaints"]
    return detect_clusters(complaints)
