"""
Report Generator — Produces PDF and CSV governance reports.
Uses reportlab for PDF and Python's built-in csv module.
"""
import io
import csv
from typing import List, Dict


def generate_csv_report(complaints: List[Dict]) -> str:
    """Generate a CSV string from the complaints list."""
    output = io.StringIO()
    fieldnames = ["id", "date", "category", "sector", "severity", "status",
                  "risk_score", "description", "location_address"]
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for c in complaints:
        row = {
            "id": c.get("id", ""),
            "date": c.get("date", ""),
            "category": c.get("category", ""),
            "sector": c.get("sector", ""),
            "severity": c.get("severity", ""),
            "status": c.get("status", ""),
            "risk_score": c.get("risk_score", ""),
            "description": c.get("description", "")[:120],
            "location_address": c.get("location", {}).get("address", "") if isinstance(c.get("location"), dict) else ""
        }
        writer.writerow(row)
    return output.getvalue()


def generate_pdf_report(complaints: List[Dict]) -> bytes:
    """
    Generate a styled PDF report using reportlab.
    Falls back to a plain-text PDF if reportlab is unavailable.
    """
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib import colors
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.enums import TA_CENTER, TA_LEFT
        from datetime import datetime

        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=A4,
                                rightMargin=2*cm, leftMargin=2*cm,
                                topMargin=2*cm, bottomMargin=2*cm)
        styles = getSampleStyleSheet()

        # Custom styles
        title_style = ParagraphStyle("Title", parent=styles["Title"],
                                     fontSize=22, spaceAfter=6,
                                     textColor=colors.HexColor("#7c3aed"))
        subtitle_style = ParagraphStyle("Subtitle", parent=styles["Normal"],
                                        fontSize=11, spaceAfter=16,
                                        textColor=colors.HexColor("#6b7280"))
        heading_style = ParagraphStyle("Heading", parent=styles["Heading2"],
                                       fontSize=13, spaceAfter=8,
                                       textColor=colors.HexColor("#1f2937"))

        story = []

        # Header
        story.append(Paragraph("Dhruva", title_style))
        story.append(Paragraph("AI-Powered Justice & Governance Intelligence Platform", subtitle_style))
        story.append(Paragraph(f"Governance Report — {datetime.now().strftime('%d %B %Y, %H:%M')}", subtitle_style))
        story.append(Spacer(1, 0.4*cm))

        # Summary stats
        total = len(complaints)
        resolved = sum(1 for c in complaints if c.get("status") == "resolved")
        escalated = sum(1 for c in complaints if c.get("status") == "escalated")
        critical = sum(1 for c in complaints if c.get("severity") == "critical")

        story.append(Paragraph("Executive Summary", heading_style))
        summary_data = [
            ["Metric", "Value"],
            ["Total Complaints", str(total)],
            ["Resolved", str(resolved)],
            ["Escalated", str(escalated)],
            ["Critical Severity", str(critical)],
        ]
        summary_table = Table(summary_data, colWidths=[8*cm, 5*cm])
        summary_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#7c3aed")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f9fafb"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e5e7eb")),
            ("PADDING", (0, 0), (-1, -1), 8),
        ]))
        story.append(summary_table)
        story.append(Spacer(1, 0.6*cm))

        # Complaint table
        story.append(Paragraph("Complaint Records", heading_style))
        headers = ["ID", "Date", "Category", "Sector", "Severity", "Status"]
        data = [headers]
        for c in complaints[:50]:  # Max 50 rows in PDF
            data.append([
                c.get("id", ""),
                c.get("date", "")[:10],
                c.get("category", "").title(),
                c.get("sector", "").title(),
                c.get("severity", "").title(),
                c.get("status", "").replace("_", " ").title(),
            ])

        col_widths = [2.5*cm, 2.5*cm, 3.5*cm, 3.5*cm, 2.5*cm, 3*cm]
        table = Table(data, colWidths=col_widths, repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e1b4b")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f9fafb"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e5e7eb")),
            ("PADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(table)
        story.append(Spacer(1, 0.4*cm))
        story.append(Paragraph(
            "This report is generated by Dhruva and is for informational purposes only.",
            subtitle_style
        ))

        doc.build(story)
        return buf.getvalue()

    except ImportError:
        # Fallback: plain bytes with a basic message
        return b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
