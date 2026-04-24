import re

CATEGORY_RULES = {
    "corruption": ["bribe", "bribery", "demanded money", "payment", "illegal fee", "extra charge", "under the table", "demanded cash"],
    "abuse": ["threatened", "harassed", "beaten", "assaulted", "abused", "forced", "unlawful detention", "illegal"],
    "negligence": ["refused", "delayed", "ignored", "failed to act", "did not respond", "slow", "pending for months", "not provided"],
    "fraud": ["cheated", "scam", "fake", "forged", "misled", "deceived", "overcharged", "false"],
}

SECTOR_RULES = {
    "police": ["police", "officer", "station", "fir", "constable", "inspector", "cop", "thana"],
    "healthcare": ["hospital", "doctor", "nurse", "medical", "clinic", "medicine", "treatment", "health"],
    "transport": ["rto", "vehicle", "license", "driving", "traffic", "bus", "automobile", "registration"],
    "municipality": ["municipal", "ghmc", "corporation", "road", "water supply", "drainage", "civic", "garbage"],
    "judiciary": ["court", "judge", "peon", "file", "hearing", "case", "magistrate", "advocate"],
    "labour": ["worker", "employee", "salary", "wage", "factory", "employer", "job", "work"],
    "finance": ["bank", "loan", "interest", "account", "atm", "credit", "debit", "financial"],
    "education": ["school", "college", "university", "admission", "teacher", "principal", "student", "fees"],
    "consumer": ["product", "refund", "purchase", "shop", "seller", "ecommerce", "delivery", "goods"],
    "cyber": ["online", "internet", "digital", "otp", "upi", "cybercrime", "hack", "fraud"],
    "customs": ["customs", "airport", "import", "export", "border", "duty", "cargo"],
    "utilities": ["electricity", "power", "water", "gas", "connection", "meter", "bill"],
}

SEVERITY_RULES = {
    "critical": ["threatened", "assault", "death", "violence", "life", "missing child", "kidnap", "illegal detention"],
    "high": ["bribe", "refused", "demanded", "corruption", "fraud", "cheated", "abuse", "extortion"],
    "medium": ["delayed", "overcharged", "neglect", "pending", "failed"],
    "low": ["minor", "inconvenience", "small amount", "slow service"],
}

def classify_complaint(description: str) -> dict:
    text = description.lower()

    # Determine category
    category = "other"
    max_matches = 0
    for cat, keywords in CATEGORY_RULES.items():
        matches = sum(1 for kw in keywords if kw in text)
        if matches > max_matches:
            max_matches = matches
            category = cat

    # Determine sector
    sector = "general"
    max_matches = 0
    for sec, keywords in SECTOR_RULES.items():
        matches = sum(1 for kw in keywords if kw in text)
        if matches > max_matches:
            max_matches = matches
            sector = sec

    # Determine severity
    severity = "medium"
    for sev in ["critical", "high", "medium", "low"]:
        if any(kw in text for kw in SEVERITY_RULES[sev]):
            severity = sev
            break

    # Confidence based on keyword matches
    confidence = min(0.95, 0.55 + max_matches * 0.1)

    return {
        "category": category,
        "sector": sector,
        "severity": severity,
        "confidence": round(confidence, 2),
        "tags": [category, sector, severity]
    }
