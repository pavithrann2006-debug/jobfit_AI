from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, Optional
import json

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, Resume, JobDescription, JobMatchResult
from app.schemas.schemas import JobMatchRequest
from app.services.job_matcher import compute_match_score, extract_jd_requirements
from app.core.llm import llm_service

router = APIRouter()


@router.post("/analyze", response_model=Dict[str, Any])
async def analyze_job_match(
    request: JobMatchRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1

    # Get latest resume
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .order_by(Resume.id.desc())
        .first()
    )
    if not resume:
        # Check if demo resume exists
        resume = db.query(Resume).order_by(Resume.id.desc()).first()

    resume_text = resume.raw_text if resume else "Software Engineer experienced in Python, React, FastAPI, Docker."
    resume_parsed = resume.parsed_json if (resume and resume.parsed_json) else {"skills": ["Python", "FastAPI", "React", "Docker", "PostgreSQL"]}

    # Store Job Description
    jd = JobDescription(
        user_id=user_id,
        title=request.job_title,
        company=request.company or "",
        raw_text=request.job_description,
        extracted_skills_json=extract_jd_requirements(request.job_description),
    )
    db.add(jd)
    db.commit()
    db.refresh(jd)

    # Compute match algorithmically
    result = compute_match_score(
        resume_parsed=resume_parsed,
        jd_text=request.job_description,
        resume_text=resume_text,
    )

    # AI-powered deep semantic fit analysis using API key
    ai_prompt = f"""
Compare this candidate's resume with the job description and provide targeted guidance:

Role: {request.job_title} at {request.company or 'Target Company'}
Job Description:
{request.job_description[:1500]}

Candidate Skills: {', '.join(result.get('matching_skills', []) + result.get('missing_skills', []))}
Matching Skills: {', '.join(result.get('matching_skills', []))}
Missing Skills: {', '.join(result.get('missing_skills', []))}

Provide a JSON response with:
1. "ai_fit_summary": 2 sentence executive analysis of candidate compatibility
2. "key_strengths": array of 3 top selling points for this application
3. "gap_strategy": array of 2 practical ways candidate can compensate for missing skills
4. "interview_talking_points": array of 3 impactful answers/points candidate should emphasize in an interview

Respond ONLY with valid JSON.
"""
    try:
        raw_ai = await llm_service.generate_text(ai_prompt, system_instruction="You are an expert technical recruiter and hiring manager. Output valid JSON only.")
        clean_ai = raw_ai.strip()
        if "```" in clean_ai:
            parts = clean_ai.split("```")
            for part in parts:
                p = part.strip()
                if p.startswith("json"):
                    p = p[4:].strip()
                if p.startswith("{") and p.endswith("}"):
                    clean_ai = p
                    break
        start_idx = clean_ai.find("{")
        end_idx = clean_ai.rfind("}")
        if start_idx != -1 and end_idx != -1:
            clean_ai = clean_ai[start_idx:end_idx + 1]
        ai_insights = json.loads(clean_ai.strip())
    except Exception:
        ai_insights = {
            "ai_fit_summary": f"Candidate demonstrates {result.get('match_percentage')}% core alignment with {request.job_title}.",
            "key_strengths": [
                f"Strong match on core skills: {', '.join(result.get('matching_skills', [])[:3]) or 'software development'}",
                "Demonstrated hands-on experience relevant to role requirements",
                "Proven problem solving and execution abilities"
            ],
            "gap_strategy": [
                f"Highlight transferable skills to bridge: {', '.join(result.get('missing_skills', [])[:2]) or 'niche tools'}",
                "Reference relevant hands-on projects or self-directed learning"
            ],
            "interview_talking_points": [
                f"Frame past achievements around {request.job_title} responsibilities",
                "Discuss technical architecture decisions with business impact",
                "Emphasize rapid learning agility for any unlisted technologies"
            ]
        }

    # Store Match Result
    match_record = JobMatchResult(
        user_id=user_id,
        resume_id=resume.id if resume else None,
        job_id=jd.id,
        match_percentage=result["match_percentage"],
        matching_skills_json=result["matching_skills"],
        missing_skills_json=result["missing_skills"],
        breakdown_json=result["breakdown"],
    )
    db.add(match_record)
    db.commit()

    return {
        "job_id": jd.id,
        "job_title": request.job_title,
        "company": request.company or "",
        "resume_id": resume.id if resume else None,
        **result,
        "ai_insights": ai_insights,
    }


@router.get("/history")
def get_match_history(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    matches = (
        db.query(JobMatchResult)
        .filter(JobMatchResult.user_id == user_id)
        .order_by(JobMatchResult.id.desc())
        .limit(10)
        .all()
    )
    results = []
    for m in matches:
        jd = db.query(JobDescription).filter(JobDescription.id == m.job_id).first()
        results.append({
            "id": m.id,
            "job_title": jd.title if jd else "Unknown",
            "company": jd.company if jd else "",
            "match_percentage": m.match_percentage,
            "matching_skills": m.matching_skills_json or [],
            "missing_skills": m.missing_skills_json or [],
            "created_at": m.created_at.isoformat(),
        })
    return results
