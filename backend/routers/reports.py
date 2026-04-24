"""
Reports Router — PDF, CSV, and JSON governance report downloads.
"""
import os
import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse, PlainTextResponse, JSONResponse
import io

from services.report_generator import generate_pdf_report, generate_csv_report

router = APIRouter(prefix="/reports", tags=["reports"])


def _load_all_complaints():
    path = os.path.join(os.path.dirname(__file__), "../data/mock_complaints.json")
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return json.load(f)["complaints"]


@router.get("/pdf")
async def download_pdf():
    """Generate and download a PDF governance report."""
    complaints = _load_all_complaints()
    pdf_bytes = generate_pdf_report(complaints)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=dhruva_report.pdf"}
    )


@router.get("/csv")
async def download_csv():
    """Generate and download a CSV complaints export."""
    complaints = _load_all_complaints()
    csv_str = generate_csv_report(complaints)

    return PlainTextResponse(
        csv_str,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=dhruva_complaints.csv"}
    )


@router.get("/json")
async def download_json():
    """Return all complaints as JSON."""
    complaints = _load_all_complaints()
    return JSONResponse(
        content={"complaints": complaints, "count": len(complaints)},
        headers={"Content-Disposition": "attachment; filename=dhruva_complaints.json"}
    )


@router.get("/summary")
async def get_summary():
    """Return aggregate stats for the dashboard export button."""
    complaints = _load_all_complaints()
    total = len(complaints)
    resolved = sum(1 for c in complaints if c.get("status") == "resolved")
    escalated = sum(1 for c in complaints if c.get("status") == "escalated")
    by_category = {}
    for c in complaints:
        k = c.get("category", "other")
        by_category[k] = by_category.get(k, 0) + 1
    return {
        "total": total,
        "resolved": resolved,
        "escalated": escalated,
        "by_category": by_category,
    }
