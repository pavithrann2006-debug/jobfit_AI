from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List

from app.db.session import get_db
from app.api.auth import get_current_user
from app.models.models import User, Resume
from app.schemas.schemas import BulletRewriteRequest, CoverLetterRequest
from app.core.llm import llm_service

router = APIRouter()


@router.post("/rewrite-bullet", response_model=Dict[str, Any])
async def rewrite_bullet(
    request: BulletRewriteRequest,
    current_user: User = Depends(get_current_user),
):
    prompt = f"""
You are an expert career coach and resume writer specializing in ATS-optimized resumes.
Rewrite the following weak resume bullet point into a powerful, quantified, STAR-format bullet.

Target Role: {request.target_role}
Weak Bullet: {request.weak_bullet}

Rules:
1. Start with a strong action verb
2. Include a quantifiable result (%, numbers, scale)
3. Show impact and scope
4. Keep it under 2 lines
5. Make it ATS-friendly with relevant keywords

Respond ONLY with the rewritten bullet point text, no explanations.
"""
    rewritten = await llm_service.generate_text(prompt, system_instruction="You are an expert resume writer.")

    improvements = [
        "Added strong action verb at the start",
        "Incorporated quantifiable metrics",
        "Improved ATS keyword density",
        "Applied STAR format (Situation, Task, Action, Result)",
    ]

    return {
        "original_bullet": request.weak_bullet,
        "rewritten_bullet": rewritten.strip(),
        "improvements": improvements,
    }


@router.post("/cover-letter", response_model=Dict[str, Any])
async def generate_cover_letter(
    request: CoverLetterRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.id.desc()).first()
    candidate_name = current_user.full_name
    candidate_skills = ""
    if resume and resume.parsed_json:
        skills_list = resume.parsed_json.get("skills", [])
        candidate_skills = ", ".join(skills_list[:10])

    prompt = f"""
Write a highly professional, tailored cover letter for the following candidate:

Candidate Name: {candidate_name}
Target Company: {request.company}
Target Role: {request.role_title}
Key Skills: {candidate_skills or 'Software Engineering, Python, JavaScript'}
Job Description Highlights: {request.job_description[:500] if request.job_description else 'N/A'}
Candidate Notes: {request.user_notes or 'Passionate about innovation and impact.'}

Requirements:
- Professional tone, enthusiastic but not over the top
- 3 paragraphs: Opening hook, Value proposition, Closing call-to-action
- Reference specific company values or the role
- No generic boilerplate, make it feel genuine
- 300-400 words

Respond only with the cover letter text.
"""
    cover_letter = await llm_service.generate_text(prompt, system_instruction="You are an expert career coach and professional writer.")

    return {
        "cover_letter": cover_letter.strip(),
        "candidate_name": candidate_name,
        "company": request.company,
        "role": request.role_title,
    }
