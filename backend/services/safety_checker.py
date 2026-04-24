"""
Safety Checker — Protects the system from spam, duplicates, and abuse.
Uses semantic similarity and rule-based checks.
"""
import os
import json
import re
from typing import Dict, List, Optional
from datetime import datetime

# Standard spam keywords / patterns
SPAM_KEYWORDS = ["buy now", "click here", "cheap", "viagra", "prize", "winner", "lottery"]

class SafetyChecker:
    @staticmethod
    def check_spam(content: str) -> Dict:
        """Simple spam detection based on keywords and length."""
        content_lower = content.lower()
        score = 0
        
        # 1. Keyword check
        for kw in SPAM_KEYWORDS:
            if kw in content_lower:
                score += 0.4
        
        # 2. Length check
        if len(content) < 15:
            score += 0.3 # Too short to be a serious complaint
        
        # 3. Caps lock check
        ups = sum(1 for c in content if c.isupper())
        if len(content) > 20 and ups / len(content) > 0.6:
            score += 0.4
            
        return {
            "score": min(score, 1.0),
            "is_spam": score >= 0.7,
            "reason": "High spam probability" if score >= 0.7 else "Safe"
        }

    @staticmethod
    def check_duplicate(description: str, existing_complaints: List[Dict]) -> Dict:
        """
        Check for duplicate complaints using fuzzy matching.
        In production, this would use vector embeddings (ChromaDB).
        """
        desc_clean = re.sub(r'[^\w\s]', '', description.lower())
        
        for c in existing_complaints:
            existing_clean = re.sub(r'[^\w\s]', '', c.get("description", "").lower())
            
            # Simple Jaccard similarity or overlap
            words1 = set(desc_clean.split())
            words2 = set(existing_clean.split())
            if not words1 or not words2: continue
            
            intersection = words1.intersection(words2)
            union = words1.union(words2)
            similarity = len(intersection) / len(union)
            
            if similarity > 0.8: # 80% word overlap
                return {
                    "is_duplicate": True,
                    "duplicate_id": c.get("id"),
                    "similarity": round(similarity, 2)
                }
                
        return {"is_duplicate": False}

    @staticmethod
    def get_disclaimer() -> str:
        return "Disclaimer: Dhruva provides informational legal guidance using AI. It is NOT a substitute for professional legal representation or advice from a qualified lawyer."
