from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .graph import analyze
from .schemas import AnalyzeRequest, AnalyzeResponse


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="RiskRadar Agent Service", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health() -> dict[str, object]:
        return {
            "status": "ok",
            "service": "riskradar-agent-service",
            "llm_enabled": settings.llm_enabled,
            "model": settings.openai_model if settings.llm_enabled else None,
        }

    @app.post("/api/analyze", response_model=AnalyzeResponse)
    def analyze_endpoint(payload: AnalyzeRequest) -> AnalyzeResponse:
        return analyze(payload)

    # Mount frontend dist/ if available (deployment mode)
    project_root = Path(__file__).resolve().parents[2]
    dist_path = project_root / "dist"
    if dist_path.is_dir():
        app.mount("/", StaticFiles(directory=str(dist_path), html=True), name="static")

    return app


app = create_app()
