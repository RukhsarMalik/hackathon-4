from __future__ import annotations

from sqlmodel import Session, select
from app.models.chapter import Chapter
from pydantic import BaseModel


class SearchResult(BaseModel):
    chapter_id: int
    chapter_title: str
    matched_excerpt: str
    relevance_score: int


class SectionResult(BaseModel):
    matched_excerpt: str
    relevance_score: int


def search_chapters(query: str, limit: int, session: Session) -> list[SearchResult]:
    if not query.strip():
        return []
    q = query.lower()
    all_chapters = list(session.exec(select(Chapter)).all())
    results = []
    for ch in all_chapters:
        haystack = f"{ch.title} {ch.description} {ch.content_markdown} {ch.tags}".lower()
        count = haystack.count(q)
        if count > 0:
            idx = ch.content_markdown.lower().find(q)
            if idx == -1:
                idx = 0
            start = max(0, idx - 50)
            excerpt = ch.content_markdown[start:start + 200].strip()
            results.append(SearchResult(
                chapter_id=ch.id,
                chapter_title=ch.title,
                matched_excerpt=excerpt,
                relevance_score=count
            ))
    results.sort(key=lambda x: x.relevance_score, reverse=True)
    return results[:limit]


def search_sections(query: str, chapter_id: int, session: Session) -> list[SectionResult]:
    if not query.strip():
        return []
    chapter = session.get(Chapter, chapter_id)
    if not chapter:
        return []
    q = query.lower()
    paragraphs = chapter.content_markdown.split("\n\n")
    results = []
    for para in paragraphs:
        count = para.lower().count(q)
        if count > 0:
            results.append(SectionResult(
                matched_excerpt=para[:200].strip(),
                relevance_score=count
            ))
    results.sort(key=lambda x: x.relevance_score, reverse=True)
    return results
