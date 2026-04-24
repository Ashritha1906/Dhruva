import os
import json
import hashlib
import re

DATA_DIR = os.path.join(os.path.dirname(__file__), "../data")
LEGAL_DOCS_PATH = os.path.join(DATA_DIR, "legal_documents")
KB_PATH = os.path.join(DATA_DIR, "legal_knowledge.json")

# Singleton
_engine = None

def get_engine() -> "RAGEngine":
    global _engine
    if _engine is None:
        _engine = RAGEngine()
    return _engine

class RAGEngine:
    def __init__(self):
        self.documents = []
        self._load_local_data()

    def _load_local_data(self):
        """Load documents from JSON files in data directory."""
        self.documents = []
        
        # 1. Load from legal_knowledge.json
        if os.path.exists(KB_PATH):
            try:
                with open(KB_PATH, "r", encoding="utf-8") as f:
                    kb = json.load(f)
                for domain_key, domain_data in kb.get("domains", {}).items():
                    for faq in domain_data.get("faqs", []):
                        text = f"Q: {faq['question']}\nA: {faq['answer']}"
                        self.documents.append({
                            "id": hashlib.md5(text[:100].encode()).hexdigest(),
                            "text": text,
                            "law": ", ".join(faq.get("citations", [])),
                            "section": faq.get("question", "")[:80],
                            "topic": domain_data.get("name", domain_key),
                            "jurisdiction": "India",
                            "keywords": [k.lower() for k in faq.get("keywords", [])]
                        })
            except Exception as e:
                print(f"Error loading KB: {e}")

        # 2. Load from legal_documents/ directory
        if os.path.exists(LEGAL_DOCS_PATH):
            for filename in os.listdir(LEGAL_DOCS_PATH):
                if not filename.endswith(".json"): continue
                try:
                    with open(os.path.join(LEGAL_DOCS_PATH, filename), "r", encoding="utf-8") as f:
                        doc = json.load(f)
                    chunks = doc.get("chunks", [])
                    for chunk in chunks:
                        chunk_text = chunk.get("text", "")
                        self.documents.append({
                            "id": hashlib.md5(chunk_text[:100].encode()).hexdigest(),
                            "text": chunk_text,
                            "law": chunk.get("law", ""),
                            "section": chunk.get("section", ""),
                            "topic": chunk.get("topic", ""),
                            "jurisdiction": chunk.get("jurisdiction", "India"),
                            "keywords": [] # Will extract from text
                        })
                except Exception as e:
                    print(f"Error loading {filename}: {e}")

    def ingest_all(self) -> dict:
        """Refresh local data from disk."""
        old_count = len(self.documents)
        self._load_local_data()
        return {
            "added": len(self.documents) - old_count if len(self.documents) > old_count else 0,
            "skipped": old_count,
            "files": os.listdir(LEGAL_DOCS_PATH) if os.path.exists(LEGAL_DOCS_PATH) else [],
            "total_docs": len(self.documents)
        }

    def retrieve(self, query: str, k: int = 4) -> list:
        """Keyword-based search with basic relevance scoring."""
        if not self.documents:
            return []
            
        query_terms = re.findall(r'\w+', query.lower())
        if not query_terms:
            return []

        scored_docs = []
        for doc in self.documents:
            score = 0.0
            doc_text_lower = doc["text"].lower()
            
            # Exact phrase match booster
            if query.lower() in doc_text_lower:
                score += 5.0
                
            # Keyword matches
            for term in query_terms:
                if term in doc_text_lower:
                    score += 1.0
                if any(term in kw for kw in doc.get("keywords", [])):
                    score += 2.0
            
            if score > 0:
                # Normalize score (simplified)
                relevance = min(0.95, score / (len(query_terms) + 2.0))
                scored_docs.append({**doc, "relevance": round(float(relevance), 3)})

        # Sort by relevance and return top-k
        scored_docs.sort(key=lambda x: x["relevance"], reverse=True)
        return scored_docs[:k]

    def get_status(self) -> dict:
        return {
            "total_documents": len(self.documents),
            "collection_name": "local_json_kb",
            "db_path": KB_PATH,
            "ready": len(self.documents) > 0
        }
