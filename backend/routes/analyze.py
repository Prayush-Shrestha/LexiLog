from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Header

from models.schemas import AnalyzeRequest, AnalyzeResponse
from services.gemini_analyzer import analyze_with_gemini_or_fallback

router = APIRouter(prefix="/api", tags=["analyze"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_entry(
    payload: AnalyzeRequest,
    x_gemini_api_key: Optional[str] = Header(default=None, alias="x-gemini-api-key"),
) -> AnalyzeResponse:
    return analyze_with_gemini_or_fallback(payload, header_api_key=x_gemini_api_key)
