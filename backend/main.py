from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import chat, complaints, evidence, analytics, rag, reports, graph, sms, irn, auth
import asyncio
from services.irn_service import irn_engine

app = FastAPI(
    title="Dhruva API",
    description="AI-Powered Justice & Governance Intelligence Platform",
    version="1.0.0"
)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(irn_engine.run_automated_audit())

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(complaints.router, prefix="/api")
app.include_router(evidence.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(graph.router, prefix="/api")
app.include_router(irn.router, prefix="/api")
app.include_router(rag.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(sms.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Dhruva API is operational", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}
