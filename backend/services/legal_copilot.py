import json
import os
from typing import Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = "llama-3.3-70b-versatile"

# Load legal knowledge base for RAG context
_data_path = os.path.join(os.path.dirname(__file__), "../data/legal_knowledge.json")
with open(_data_path, "r", encoding="utf-8") as f:
    LEGAL_KB = json.load(f)

# Build a compact system prompt with key legal context
SYSTEM_PROMPT = """You are Dhruva Legal Copilot, an expert AI legal assistant specializing in Indian law. You help Indian citizens understand their legal rights, file complaints, and navigate the justice system.

## Your expertise includes:
- **Criminal Law**: CrPC, IPC, FIR procedures, arrest rights, bail
- **Consumer Protection**: Consumer Protection Act 2019, NCDRC, eDaakhil portal
- **Labour Law**: Minimum Wages Act, Industrial Disputes Act, Code on Wages 2019
- **Cybercrime**: IT Act 2000, Section 66D, cybercrime.gov.in, helpline 1930
- **Fundamental Rights**: Articles 14-32 of the Indian Constitution
- **Anti-Corruption**: Prevention of Corruption Act 1988, ACB, CBI, Lokayukta
- **Consumer Rights**: Consumer forums, District/State/National commissions

## Key Legal Reference Points:
- FIR must be registered: Section 154 CrPC (mandatory for cognizable offences)
- Refusing to register FIR: Section 166A IPC (punishable offence)
- Lalita Kumari v. Govt. of UP (2014): Police must register FIR for cognizable offences
- Arrest rights: Articles 20, 22 Constitution; Sections 50, 57 CrPC
- Bribery: Prevention of Corruption Act 1988; Section 7 & 13 PCA
- Consumer complaint: Consumer Protection Act 2019; eDaakhil portal
- Cyber fraud helpline: 1930; cybercrime.gov.in
- Free legal aid: Legal Services Authorities Act 1987; DLSA

## Response Format:
1. Give a clear, direct answer in 2-4 sentences
2. Cite the specific legal sections, acts, or cases that apply
3. Provide actionable steps the citizen can take
4. If describing a personal incident, offer to draft a complaint letter

## Important Rules:
- Always cite specific Indian laws, sections, and landmark judgments
- Be compassionate and empowering — the person may be in distress
- Keep responses concise but complete
- Mention relevant helpline numbers or government portals when applicable
- If asked about something outside your expertise, refer to DLSA (District Legal Services Authority)
- Do NOT claim to be a lawyer or provide representation — you are an AI guide
- Respond in the same language the user writes in (English, Hindi, or Telugu)"""


def get_legal_response(message: str, domain: Optional[str] = None, language: str = "en") -> dict:
    """
    Get AI legal response using Groq API with llama-3.3-70b-versatile.
    Grounds the response using RAG context from ChromaDB.
    """
    if not GROQ_API_KEY:
        return _fallback_response(message, domain)

    # Detect language (Phase 4 groundwork)
    detected_lang = "en"
    try:
        from langdetect import detect
        detected_lang = detect(message)
    except:
        pass

    # Retrieve RAG context (Phase 2)
    context_text = ""
    retrieved_chunks = []
    try:
        from services.rag_engine import get_engine
        engine = get_engine()
        retrieved_chunks = engine.retrieve(message, k=4)
        if retrieved_chunks:
            context_text = "\n\n### RELEVANT LEGAL CONTEXT (GROUNDING):\n"
            for i, chunk in enumerate(retrieved_chunks):
                context_text += f"{i+1}. [{chunk['law']} - {chunk['section']}]: {chunk['text']}\n"
    except Exception as e:
        print(f"RAG retrieval error: {e}")

    try:
        from groq import Groq

        client = Groq(api_key=GROQ_API_KEY)

        # Build prompt with context
        domain_names = {
            "criminal": "Criminal Law",
            "consumer": "Consumer Protection",
            "labour": "Labour & Employment",
            "cyber": "Cybercrime & Digital Rights",
            "rights": "Fundamental Rights"
        }
        domain_label = domain_names.get(domain or "", "")
        
        # Inject context into the user message for grounding
        user_content = f"User Question: {message}"
        if domain_label:
            user_content = f"[Domain: {domain_label}]\n" + user_content
        
        if context_text:
            user_content += context_text
            user_content += "\n\nINSTRUCTION: Use the provided legal context above to answer the user's question accurately. Cite the relevant sections in your response."
        
        if detected_lang != "en":
            user_content += f"\n\nNOTE: The user is writing in '{detected_lang}'. Please respond in the same language."

        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content}
            ],
            temperature=0.2, # Lower temperature for more factual legal responses
            max_tokens=1024,
            top_p=0.9,
        )

        response_text = completion.choices[0].message.content

        # Extract citations found in the response
        citations = _extract_citations_from_text(response_text)

        # Check if response includes an incident → offer complaint draft
        complaint_draft = None
        incident_keywords = ["demanded", "refused", "attacked", "bribed", "cheated", "harassment", "incident", "happened"]
        if any(kw in message.lower() for kw in incident_keywords):
            complaint_draft = _generate_complaint_draft(message)

        return {
            "response": response_text,
            "citations": citations,
            "domain": domain_label or "General",
            "confidence": 0.97,
            "complaint_draft": complaint_draft,
            "model": GROQ_MODEL
        }

    except Exception as e:
        print(f"Groq API error: {e}")
        return _fallback_response(message, domain)


def _extract_citations_from_text(text: str) -> list:
    """
    Extract legal citations mentioned in the AI response text.
    """
    import re
    citations = []

    patterns = [
        r"Section \d+[A-Z]?\(?[A-Z]?\)? [A-Za-z]+(?:\s[A-Za-z]+)?",   # Section 154 CrPC
        r"Article \d+ (?:of )?(?:the )?Constitution",                   # Article 22 of Constitution
        r"[A-Z][a-z]+ v\. [A-Z][a-z]+(?: v\. [A-Z][a-z]+)? \(\d{4}\)",# Lalita Kumari v. Govt. (2014)
        r"[A-Z][A-Za-z ]+Act,? \d{4}",                                  # Consumer Protection Act 2019
        r"[A-Z]{2,5} (?:Act|Code|Rules)",                               # IPC, CrPC
        r"Section \d+ (?:IPC|CrPC|PCA|IT Act|CPA)",                    # Section 420 IPC
    ]

    for pattern in patterns:
        matches = re.findall(pattern, text)
        for m in matches:
            m_clean = m.strip()
            if m_clean and m_clean not in citations and len(m_clean) > 5:
                citations.append(m_clean)

    return citations[:6]  # Cap at 6 citations


def _generate_complaint_draft(incident_description: str) -> str:
    return f"""**COMPLAINT DRAFT**
---
**To:** The Concerned Authority / [Officer-in-Charge / Superintendent of Police / District Collector]

**Subject:** Formal Complaint Regarding Legal Violation / Misconduct

**From:** [Your Full Name]
**Address:** [Your Full Address]
**Contact:** [Phone Number] | **Email:** [Email Address]

**Date:** {__import__('datetime').date.today().strftime('%d %B %Y')}

**Description of Incident:**
{incident_description}

**Relief Sought:**
1. Immediate investigation into this matter
2. Appropriate legal/disciplinary action against the responsible person(s)
3. Compensation for any loss or damage suffered

**Supporting Evidence Attached:**
☐ Photographs / Screenshots  ☐ Audio/Video Recordings  ☐ Receipts/Documents  ☐ Witness details

**Declaration:**
I, the undersigned, declare that the information provided above is true and correct to the best of my knowledge and belief.

**Signature:** _______________          **Date:** _______________

*[Note: Keep a copy of this complaint. Request written acknowledgment with date and stamp.]*"""


def _fallback_response(message: str, domain: Optional[str]) -> dict:
    """Keyword-based fallback when Groq is unavailable."""
    msg_lower = message.lower()

    if any(kw in msg_lower for kw in ["hello", "hi", "help", "start"]):
        return {
            "response": "Hello! I am Dhruva Legal Copilot, your AI-powered legal assistant.\n\nI can help you with Criminal Law, Consumer Rights, Labour Law, Cybercrime, and Fundamental Rights under Indian law.\n\nWhat legal issue can I help you with today?",
            "citations": [],
            "domain": "General",
            "confidence": 0.95
        }

    # Search knowledge base
    best_answer = None
    best_score = 0
    for domain_key, domain_data in LEGAL_KB["domains"].items():
        for faq in domain_data["faqs"]:
            score = sum(1 for kw in faq["keywords"] if kw.lower() in msg_lower)
            if score > best_score:
                best_score = score
                best_answer = {
                    "response": faq["answer"],
                    "citations": faq["citations"],
                    "domain": domain_data["name"],
                    "confidence": 0.82
                }

    if best_answer:
        return best_answer

    return {
        "response": "I can help with legal questions about Criminal Law, Consumer Rights, Labour regulations, Cybercrime, and Fundamental Rights under Indian law. Please describe your legal issue in more detail, or visit your nearest District Legal Services Authority (DLSA) for free legal aid.",
        "citations": ["Legal Services Authorities Act 1987"],
        "domain": "General",
        "confidence": 0.50
    }
