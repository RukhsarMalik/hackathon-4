"""Chat proxy router — forwards messages to OpenAI using server-side API key.
The frontend still executes all tool calls against the deterministic backend.
Zero-Backend-LLM rule applies to course data endpoints; this is the frontend proxy.
"""
from __future__ import annotations

import os
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any

router = APIRouter()


class ChatRequest(BaseModel):
    messages: list[dict[str, Any]]
    tools: list[dict[str, Any]] | None = None


@router.post("/chat")
async def chat_proxy(req: ChatRequest):
    api_key = os.getenv("OPENAI_API_KEY", "")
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
