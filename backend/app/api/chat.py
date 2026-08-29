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
from app.api.auth import get_current_user
from app.models.models import User, Resume, JobMatchResult
from app.schemas.schemas import ChatMessageRequest
from app.core.llm import llm_service

router = APIRouter()
@router.get("/practice", response_model=Dict[str, List[str]])
async def practice(session: Optional[str] = None):
    """
    Return predefined interview and/or aptitude questions.
    - If `session=interview` → only interview questions.
    - If `session=aptitude` → only aptitude questions.
    - If omitted or unknown → both sets.
    """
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
    """
    Overview of practice resources: returns both interview and aptitude questions.
    """
    return {
        "interview_questions": INTERVIEW_QUESTIONS,
        "aptitude_questions": APTITUDE_QUESTIONS,
    }


# Helper to detect if a user question is career‑related
def is_career_intent(message: str) -> bool:
    career_keywords = [
        "ats", "skill", "resume", "interview", "job", "career", "hiring",
        "position", "role", "salary", "application", "linkedin", "networking",
        "cover letter", "profile", "experience", "education"
    ]
    pattern = re.compile(r"\b(" + "|".join(career_keywords) + r")\b", re.IGNORECASE)
    return bool(pattern.search(message))


@router.post("/message", response_model=Dict[str, Any])
async def chat_message(
    request: ChatMessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Determine if the question is career‑related
    career_intent = is_career_intent(request.message)

    context_parts: List[str] = []
    sources_used: List[str] = []

    # Build RAG context only for career intents
    if career_intent:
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

    # Choose system instruction based on intent
    if career_intent:
        system_instruction = """You are JobFit AI Career Assistant — an empathetic, data-driven career coach.
You MUST only answer career‑related questions based on the candidate's data provided.
Be concise, actionable, encouraging, and specific. Use bullet points for clarity.
If asked about irrelevant topics, redirect back to career guidance."""
        prompt = f"""
CANDIDATE CONTEXT:
{chr(10).join(context_parts)}

USER QUESTION: {request.message}

Provide a concise, helpful career coaching response in 3-5 sentences or bullet points.
"""
    else:
        system_instruction = "You are a helpful AI assistant. Answer the user's question clearly and accurately."
        prompt = f"""USER QUESTION: {request.message}

Provide a concise answer without referencing resume data."""

    # Provide built‑in interview and/or aptitude preparation if requested
    lowered_msg = request.message.lower()
    # If both interview and aptitude are requested, return both sections
    if career_intent and ("interview" in lowered_msg or "question" in lowered_msg) and "aptitude" in lowered_msg:
        reply = (
            "Interview Questions:\n- " + "\n- ".join(INTERVIEW_QUESTIONS) +
            "\n\nAptitude Questions:\n- " + "\n- ".join(APTITUDE_QUESTIONS)
        )
        return {"reply": reply, "sources_used": ["Built‑in Interview Prep", "Built‑in Aptitude Prep"]}
    # Interview only
    if career_intent and ("interview" in lowered_msg or "question" in lowered_msg):
        reply = "Here are some common interview questions to consider:\n- " + "\n- ".join(INTERVIEW_QUESTIONS)
        return {"reply": reply, "sources_used": ["Built‑in Interview Prep"]}
    # Aptitude only
    if career_intent and "aptitude" in lowered_msg:
        reply = "Here are a few aptitude practice questions:\n- " + "\n- ".join(APTITUDE_QUESTIONS)
        return {"reply": reply, "sources_used": ["Built‑in Aptitude Prep"]}

    # If using the mock LLM (no real provider), generate a simple placeholder response
    if llm_service.client_type != "gemini":
        if career_intent:
            # Build a concise career‑focused mock answer using available context
            # Extract key pieces from context_parts for demonstration
            ats_part = next((c for c in context_parts if c.startswith("ATS SCORE")), "ATS SCORE: N/A")
            missing_part = next((c for c in context_parts if c.startswith("MISSING SKILLS")), "MISSING SKILLS: N/A")
            reply = f"{ats_part}. {missing_part}. (This is a mock response in the absence of a real LLM.)"
        else:
            reply = f"Here is a concise answer based on your request: {request.message[:100]}..."
    else:
        reply = await llm_service.generate_text(prompt, system_instruction=system_instruction)

    return {
        "reply": reply.strip(),
        "sources_used": sources_used,
    }
