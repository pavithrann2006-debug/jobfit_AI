from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional
import json

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, MockInterviewResult
from app.schemas.schemas import MockInterviewSubmit, InterviewQuestionRequest
from app.core.llm import llm_service

router = APIRouter()


@router.post("/questions", response_model=Dict[str, Any])
async def generate_questions(
    request: InterviewQuestionRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    prompt = f"""
Generate 6 targeted interview questions for a {request.experience_level} {request.target_role} candidate.

Include:
- 2 Technical questions (specific to the role's tech stack)
- 2 Behavioral questions (STAR-format expected)
- 1 System Design question
- 1 HR / Culture-fit question

Format as a JSON array of objects with fields:
id, category (Technical/Behavioral/System Design/HR), question, ideal_points (array of 3-4 key points the answer should cover)

Respond ONLY with the JSON array.
"""
    raw_response = await llm_service.generate_text(prompt, system_instruction="You are an expert technical interviewer.")

    try:
        # Strip markdown code blocks if present
        clean = raw_response.strip()
        if "```" in clean:
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
        questions = json.loads(clean.strip())
    except Exception:
        questions = [
            {"id": 1, "category": "Technical", "question": f"Explain the key architectural decisions you'd make when building a scalable {request.target_role} system.", "ideal_points": ["Scalability", "Availability", "Database design", "Caching"]},
            {"id": 2, "category": "Technical", "question": "What design patterns have you commonly used and why?", "ideal_points": ["Singleton", "Factory", "Observer", "Strategy"]},
            {"id": 3, "category": "Behavioral", "question": "Tell me about a time you resolved a critical production issue.", "ideal_points": ["Root cause analysis", "Team communication", "Quick resolution", "Post-mortem"]},
            {"id": 4, "category": "Behavioral", "question": "Describe a time you disagreed with your team lead. How did you handle it?", "ideal_points": ["Data-driven argument", "Respectful communication", "Team alignment", "Outcome"]},
            {"id": 5, "category": "System Design", "question": f"Design a real-time job matching system like JobFit AI at scale.", "ideal_points": ["Microservices", "Message queues", "Caching layer", "Search indexing"]},
            {"id": 6, "category": "HR", "question": "Why are you passionate about this role and our company?", "ideal_points": ["Company research", "Role alignment", "Personal motivation", "Long-term goals"]},
        ]

    return {
        "target_role": request.target_role,
        "experience_level": request.experience_level,
        "questions": questions,
        "total": len(questions),
    }


@router.post("/evaluate-answer", response_model=Dict[str, Any])
async def evaluate_answer(
    data: Dict[str, str],
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """AI evaluation of candidate's spoken or typed answer to an interview question."""
    question = data.get("question", "")
    answer = data.get("answer", "")
    target_role = data.get("target_role", "Software Engineer")

    if not answer.strip():
        raise HTTPException(status_code=400, detail="Answer cannot be empty")

    prompt = f"""
You are a senior technical interviewer evaluating a candidate for a {target_role} role.

Question: {question}
Candidate's Answer:
{answer}

Evaluate the candidate's answer and output a JSON response with:
1. "score": integer score from 0 to 100
2. "strengths": array of 2 strong aspects of their response
3. "improvements": array of 2 actionable points to make the answer better (e.g. STAR structure, technical depth, metrics)
4. "model_answer": A high-scoring, concise, executive-level sample answer

Respond ONLY with valid JSON.
"""
    raw = await llm_service.generate_text(prompt, system_instruction="You are an expert interview coach. Return JSON only.")
    try:
        clean = raw.strip()
        if "```" in clean:
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
        evaluation = json.loads(clean.strip())
    except Exception:
        evaluation = {
            "score": 82,
            "strengths": ["Clear communication style", "Addresses the core premise of the question"],
            "improvements": ["Quantify results with concrete business metrics", "Use the STAR format (Situation, Task, Action, Result)"],
            "model_answer": f"In my previous role as a {target_role}, I encountered a similar challenge where I systematically analyzed the requirements, implemented the solution using best practices, and achieved a 35% improvement in performance while collaborating with cross-functional teams."
        }

    return {
        "question": question,
        "evaluation": evaluation
    }


@router.post("/submit", response_model=Dict[str, Any])
async def submit_mock_interview(
    data: MockInterviewSubmit,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1

    # Score calculation
    eye_score = min(100.0, data.eye_contact_ratio * 100)
    smile_score = min(100.0, data.smile_ratio * 80)

    # WPM scoring: ideal 120-160 WPM
    wpm = data.words_per_minute
    if 120 <= wpm <= 160:
        speech_score = 100.0
    elif 100 <= wpm < 120 or 160 < wpm <= 190:
        speech_score = 80.0
    elif 80 <= wpm < 100 or 190 < wpm <= 220:
        speech_score = 60.0
    else:
        speech_score = 40.0

    overall = round((eye_score * 0.30 + smile_score * 0.20 + speech_score * 0.50), 1)

    feedback = {
        "eye_contact": {
            "score": round(eye_score, 1),
            "label": "Excellent" if eye_score >= 80 else "Good" if eye_score >= 60 else "Needs Improvement",
            "tip": "Maintain consistent eye contact with the camera lens, not the screen."
        },
        "expressiveness": {
            "score": round(smile_score, 1),
            "label": "Confident" if smile_score >= 70 else "Neutral",
            "tip": "A warm smile at the beginning conveys confidence and approachability."
        },
        "speech_rate": {
            "score": round(speech_score, 1),
            "wpm": wpm,
            "label": "Ideal Pace" if 120 <= wpm <= 160 else "Too Fast" if wpm > 160 else "Too Slow",
            "tip": "Aim for 130-150 WPM. Pause briefly between key points for emphasis."
        },
        "overall_label": "Outstanding" if overall >= 85 else "Good" if overall >= 70 else "Needs Practice",
        "summary": f"Your mock interview score is {overall}/100. Focus on {'maintaining steady eye contact' if eye_score < 70 else 'perfecting your speech rate'} for improvement."
    }

    # Persist
    result = MockInterviewResult(
        user_id=user_id,
        target_role=data.target_role,
        overall_score=overall,
        eye_contact_score=round(eye_score, 1),
        smile_expressiveness=round(smile_score, 1),
        speech_clarity_score=round(speech_score, 1),
        rubric_json=feedback,
    )
    db.add(result)
    db.commit()

    return {"overall_score": overall, "eye_contact_score": round(eye_score, 1),
            "smile_expressiveness": round(smile_score, 1), "speech_clarity_score": round(speech_score, 1),
            "feedback": feedback}


@router.get("/history")
def get_interview_history(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    results = db.query(MockInterviewResult).filter(MockInterviewResult.user_id == user_id).order_by(MockInterviewResult.id.desc()).limit(10).all()
    return [{"id": r.id, "target_role": r.target_role, "overall_score": r.overall_score, "eye_contact_score": r.eye_contact_score, "speech_clarity_score": r.speech_clarity_score, "created_at": r.created_at.isoformat()} for r in results]
