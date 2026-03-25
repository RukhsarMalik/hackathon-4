"""
PHASE 3 — Web App Chat Proxy (NOT part of Phase 1 / ChatGPT App)
================================================================
This router implements POST /chat for the Next.js Web App's floating assistant only.

COMPLIANCE NOTE (Zero-Backend-LLM rule):
- Phase 1 endpoints (auth, chapters, quizzes, progress, search, access) make ZERO LLM calls.
- This /chat endpoint is EXCLUSIVELY used by the Phase 3 Next.js Web App.
- It is NOT part of the ChatGPT App integration and NOT registered in the OpenAPI manifest.
- The ChatGPT App uses GPT's own model; it never calls this endpoint.
- All course data queries still go through the deterministic Phase 1 endpoints.

Architecture:
  Next.js Web App (phase 3) → POST /chat → OpenAI gpt-4o-mini (proxy)
  ChatGPT App (phase 1 & 2) → GPT native model → Phase 1/2 deterministic endpoints
"""
from __future__ import annotations

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any
from app.config import get_settings

router = APIRouter()


class ChatRequest(BaseModel):
    messages: list[dict[str, Any]]
    tools: list[dict[str, Any]] | None = None


@router.post("/chat")
async def chat_proxy(req: ChatRequest):
    api_key = get_settings().openai_api_key
    if not api_key:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY not configured on server")

    payload = {
        "model": "gpt-4o-mini",
        "messages": req.messages,
        "temperature": 0.7,
        "max_tokens": 1500,
    }
    if req.tools:
        payload["tools"] = req.tools
        payload["tool_choice"] = "auto"

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
        )

    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail=response.text)

    return response.json()
