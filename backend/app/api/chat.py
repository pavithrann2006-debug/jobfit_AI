from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional
import re

# Predefined interview and aptitude preparation data
INTERVIEW_QUESTIONS = [
    "Tell me about yourself.",
    "Why do you want to work at our company?",
    "Describe a challenging project you completed.",
    "What are your strengths and weaknesses?",
    "Where do you see yourself in 5 years?",
]

APTITUDE_QUESTIONS = [
    "What is the time complexity of binary search?",
    "If a train travels 60 km in 45 minutes, what is its speed?",
    "Explain the difference between stacks and queues.",
    "Solve: 2x + 5 = 15",
    "What does the term 'Big O notation' represent?",
]

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, Resume, JobMatchResult
from app.schemas.schemas import ChatMessageRequest
from app.core.llm import llm_service

router = APIRouter()


def is_career_intent(message: str) -> bool:
    career_keywords = [
        "ats", "skill", "resume", "interview", "job", "career", "hiring",
        "position", "role", "salary", "application", "linkedin", "networking",
        "cover letter", "profile", "experience", "education", "score", "project"
    ]
    pattern = re.compile(r"\b(" + "|".join(career_keywords) + r")\b", re.IGNORECASE)
    return bool(pattern.search(message))


@router.get("/practice", response_model=Dict[str, List[str]])
async def practice(session: Optional[str] = None):
    result = {}
    if session is None or session.lower() == "both":
        result["interview_questions"] = INTERVIEW_QUESTIONS
        result["aptitude_questions"] = APTITUDE_QUESTIONS
    elif session.lower() == "interview":
        result["interview_questions"] = INTERVIEW_QUESTIONS
    elif session.lower() == "aptitude":
        result["aptitude_questions"] = APTITUDE_QUESTIONS
    else:
        result["interview_questions"] = INTERVIEW_QUESTIONS
        result["aptitude_questions"] = APTITUDE_QUESTIONS
    return result


@router.get("/overview", response_model=Dict[str, List[str]])
async def overview():
    return {
        "interview_questions": INTERVIEW_QUESTIONS,
        "aptitude_questions": APTITUDE_QUESTIONS,
    }


@router.post("/message", response_model=Dict[str, Any])
async def chat_message(
    request: ChatMessageRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    user_name = current_user.full_name if current_user else "Alex Mercer"
    user_role = (current_user.target_role if current_user and current_user.target_role else "Software Engineer")

    # Determine if the question is career‑related
    career_intent = is_career_intent(request.message)

    context_parts: List[str] = []
    sources_used: List[str] = []

    # Build RAG context only for career intents
    if career_intent:
        resume = db.query(Resume).filter(Resume.user_id == user_id).order_by(Resume.id.desc()).first()
        if resume and resume.parsed_json:
            parsed = resume.parsed_json
            skills_str = ", ".join(parsed.get("skills", [])[:15])
            context_parts.append(f"CANDIDATE RESUME SKILLS: {skills_str}")
            context_parts.append(f"ATS SCORE: {resume.ats_score}/100")
            context_parts.append(f"OVERALL RESUME SCORE: {resume.overall_score}/100")
            sources_used.append("Resume Analysis")

        latest_match = db.query(JobMatchResult).filter(JobMatchResult.user_id == user_id).order_by(JobMatchResult.id.desc()).first()
        if latest_match:
            context_parts.append(f"LATEST JOB MATCH: {latest_match.match_percentage}%")
            missing = ", ".join(latest_match.missing_skills_json[:5]) if latest_match.missing_skills_json else "None"
            context_parts.append(f"MISSING SKILLS FOR TARGET ROLE: {missing}")
            sources_used.append("Job Match Results")

        context_parts.append(f"CANDIDATE NAME: {user_name}")
        context_parts.append(f"TARGET ROLE: {user_role}")

    # Choose system instruction based on intent
    if career_intent:
        system_instruction = (
            "You are JobFit AI Career Assistant — an empathetic, expert, data-driven career coach and resume consultant. "
            "Help the candidate with their resume, career growth, interview preparation, ATS optimization, and job search strategies. "
            "Use the provided candidate context when relevant to give tailored, actionable, high-impact advice. "
            "Format responses clearly with bullet points and bold highlights."
        )
        context_block = f"CANDIDATE CONTEXT:\n{chr(10).join(context_parts)}\n\n" if context_parts else ""
        prompt = f"""{context_block}USER QUESTION: {request.message}

Provide an actionable, insightful career coaching response."""
    else:
        system_instruction = "You are JobFit AI Assistant. Answer the user's question clearly, concisely, and accurately."
        prompt = f"USER QUESTION: {request.message}\n\nProvide a helpful, direct answer."

    reply = await llm_service.generate_text(prompt, system_instruction=system_instruction)

    return {
        "reply": reply.strip(),
        "sources_used": sources_used,
    }
