from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List

from app.db.session import get_db
from app.api.auth import get_current_user
from app.models.models import User, Resume, JobMatchResult
from app.schemas.schemas import ChatMessageRequest
from app.core.llm import llm_service

router = APIRouter()


@router.post("/message", response_model=Dict[str, Any])
async def chat_message(
    request: ChatMessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Build RAG context from user's data
    context_parts = []
    sources_used = []

    resume = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.id.desc()).first()
    if resume and resume.parsed_json:
        parsed = resume.parsed_json
        skills_str = ", ".join(parsed.get("skills", [])[:15])
        context_parts.append(f"CANDIDATE RESUME SKILLS: {skills_str}")
        context_parts.append(f"ATS SCORE: {resume.ats_score}/100")
        context_parts.append(f"OVERALL RESUME SCORE: {resume.overall_score}/100")
        sources_used.append("Resume Analysis")

    latest_match = db.query(JobMatchResult).filter(JobMatchResult.user_id == current_user.id).order_by(JobMatchResult.id.desc()).first()
    if latest_match:
        context_parts.append(f"LATEST JOB MATCH: {latest_match.match_percentage}%")
        missing = ", ".join(latest_match.missing_skills_json[:5]) if latest_match.missing_skills_json else "None"
        context_parts.append(f"MISSING SKILLS FOR TARGET ROLE: {missing}")
        sources_used.append("Job Match Results")

    context_parts.append(f"CANDIDATE NAME: {current_user.full_name}")
    context_parts.append(f"TARGET ROLE: {current_user.target_role or 'Software Engineer'}")

    system_instruction = """You are JobFit AI Career Assistant — an empathetic, data-driven career coach.
You MUST only answer career-related questions based on the candidate's data provided.
Be concise, actionable, encouraging, and specific. Use bullet points for clarity.
If asked about irrelevant topics, redirect back to career guidance."""

    prompt = f"""
CANDIDATE CONTEXT:
{chr(10).join(context_parts)}

USER QUESTION: {request.message}

Provide a concise, helpful career coaching response in 3-5 sentences or bullet points.
"""

    reply = await llm_service.generate_text(prompt, system_instruction=system_instruction)

    return {
        "reply": reply.strip(),
        "sources_used": sources_used,
    }
