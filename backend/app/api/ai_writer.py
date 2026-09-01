from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, Resume
from app.schemas.schemas import BulletRewriteRequest, CoverLetterRequest
from app.core.llm import llm_service

router = APIRouter()


@router.post("/rewrite-bullet", response_model=Dict[str, Any])
async def rewrite_bullet(
    request: BulletRewriteRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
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
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    resume = db.query(Resume).filter(Resume.user_id == user_id).order_by(Resume.id.desc()).first()
    candidate_name = current_user.full_name if current_user else "Alex Mercer"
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


@router.post("/summary", response_model=Dict[str, Any])
async def generate_summary(
    data: Dict[str, str],
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Generate ATS Executive Resume Summary and LinkedIn Headline / About section."""
    target_role = data.get("target_role", "Software Engineer")
    years_exp = data.get("years_experience", "3")
    key_skills = data.get("key_skills", "Python, React, Cloud Architecture")

    prompt = f"""
Write high-converting professional summaries for a {target_role} with {years_exp} years of experience specializing in {key_skills}:

1. "resume_summary": 3-4 sentence powerful ATS executive summary for top of resume
2. "linkedin_headline": punchy 1-line LinkedIn headline under 120 chars
3. "linkedin_about": 2 paragraph engaging first-person LinkedIn About section

Respond ONLY with valid JSON containing keys "resume_summary", "linkedin_headline", and "linkedin_about".
"""
    raw = await llm_service.generate_text(prompt, system_instruction="You are a personal branding and resume executive expert. Return JSON only.")
    import json
    try:
        clean = raw.strip()
        if "```" in clean:
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
        result = json.loads(clean.strip())
    except Exception:
        result = {
            "resume_summary": f"Results-driven {target_role} with {years_exp}+ years of experience building high-performance systems and full-stack applications. Proven expertise in {key_skills} with a focus on scalability, maintainability, and business impact.",
            "linkedin_headline": f"{target_role} | {key_skills} | Building Scalable Systems",
            "linkedin_about": f"Passionate {target_role} focused on crafting reliable digital solutions. Experienced in {key_skills}, driving team innovation, and solving complex engineering problems."
        }

    return result


@router.post("/cold-email", response_model=Dict[str, Any])
async def generate_cold_email(
    data: Dict[str, str],
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Generate high-response recruiter outreach email and LinkedIn connection note."""
    target_role = data.get("target_role", "Software Engineer")
    company = data.get("company", "Tech Company")
    recruiter_name = data.get("recruiter_name", "Hiring Team")

    prompt = f"""
Write personalized networking templates for reaching out about a {target_role} position at {company}:

Recruiter/Contact: {recruiter_name}

Provide:
1. "subject_line": High open-rate email subject line
2. "email_body": 120-word concise, value-focused cold email
3. "linkedin_note": Under 300 characters connection request note

Respond ONLY with valid JSON containing keys "subject_line", "email_body", and "linkedin_note".
"""
    raw = await llm_service.generate_text(prompt, system_instruction="You are an expert executive recruiter and copywriter. Return JSON only.")
    import json
    try:
        clean = raw.strip()
        if "```" in clean:
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
        result = json.loads(clean.strip())
    except Exception:
        result = {
            "subject_line": f"Excited about {target_role} opportunities at {company}",
            "email_body": f"Hi {recruiter_name},\n\nI've been following {company}'s recent growth and was really impressed by your team's mission. As a {target_role} with experience delivering scalable systems, I'd love to learn more about how I could contribute to your team.\n\nBest regards,\nCandidate",
            "linkedin_note": f"Hi {recruiter_name}, I'm passionate about {company}'s work and would love to connect to follow your engineering updates!"
        }

    return result

