from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional
import json

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User
from app.services.resume_parser import extract_text_from_pdf, parse_resume_text
from app.services.job_matcher import compute_match_score
from app.core.llm import llm_service

router = APIRouter()


@router.post("/rank-candidates", response_model=Dict[str, Any])
async def rank_candidates(
    job_description: str,
    files: List[UploadFile] = File(...),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    if len(files) > 100:
        raise HTTPException(status_code=400, detail="Maximum 100 resumes allowed per batch")

    candidates = []
    for file in files:
        file_bytes = await file.read()
        if file.filename.endswith(".pdf") or (file.content_type and "pdf" in file.content_type):
            raw_text = extract_text_from_pdf(file_bytes)
        else:
            try:
                raw_text = file_bytes.decode("utf-8", errors="ignore")
            except Exception:
                raw_text = ""

        if not raw_text.strip():
            candidates.append({
                "filename": file.filename,
                "candidate_name": "Unknown",
                "match_percentage": 0.0,
                "error": "Could not extract text from file",
            })
            continue

        parsed = parse_resume_text(raw_text)
        match_result = compute_match_score(parsed, job_description, raw_text)

        candidates.append({
            "filename": file.filename,
            "candidate_name": parsed.get("name") or file.filename.replace(".pdf", ""),
            "email": parsed.get("email") or "",
            "match_percentage": match_result["match_percentage"],
            "matching_skills": match_result["matching_skills"][:8],
            "missing_skills": match_result["missing_skills"][:5],
            "ats_score": parsed.get("ats_score", 0.0),
            "overall_resume_score": parsed.get("overall_score", 0.0),
            "skills_count": len(parsed.get("skills", [])),
        })

    # Sort by match percentage descending
    candidates.sort(key=lambda x: x.get("match_percentage", 0), reverse=True)

    # Add rank
    for i, c in enumerate(candidates):
        c["rank"] = i + 1

    # AI Recruiter Briefing
    top_candidates_summary = ", ".join([f"{c['candidate_name']} ({c['match_percentage']}%)" for c in candidates[:3]])
    ai_prompt = f"""
As a Lead Technical Recruiter, summarize the applicant pool for this role:
Job Description: {job_description[:400]}
Top Applicants: {top_candidates_summary or 'None'}

Provide a 2-sentence executive hiring recommendation and the key differentiating factor to look for.
"""
    ai_verdict = await llm_service.generate_text(ai_prompt, system_instruction="You are a senior tech talent executive.")

    return {
        "total_candidates": len(candidates),
        "job_description_preview": job_description[:200] + "..." if len(job_description) > 200 else job_description,
        "ranked_candidates": candidates,
        "top_candidate": candidates[0] if candidates else None,
        "ai_recruiter_verdict": ai_verdict.strip(),
    }


@router.get("/salary-estimate", response_model=Dict[str, Any])
async def estimate_salary(
    role: str = "Software Engineer",
    experience_years: int = 3,
    skills: str = "Python,React,AWS",
    location: str = "United States",
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Rule-based and AI-enhanced salary estimation based on role, skills, and experience."""
    skill_list = [s.strip() for s in skills.split(",")]

    base_ranges = {
        "software engineer": (75000, 180000),
        "data scientist": (80000, 185000),
        "frontend developer": (65000, 155000),
        "backend developer": (70000, 170000),
        "devops engineer": (85000, 190000),
        "machine learning engineer": (95000, 210000),
        "product manager": (90000, 200000),
        "data analyst": (55000, 120000),
        "data engineer": (85000, 185000),
        "default": (60000, 150000),
    }

    role_lower = role.lower()
    base_min, base_max = next(
        (v for k, v in base_ranges.items() if k in role_lower), base_ranges["default"]
    )

    premium_skills = {"Machine Learning", "AWS", "GCP", "Kubernetes", "Spark", "Kafka", "Deep Learning", "LLM", "Go", "Rust"}
    premium_count = sum(1 for s in skill_list if s in premium_skills)
    premium_bonus = premium_count * 5000

    exp_multiplier = 1.0 + min(experience_years * 0.07, 0.7)

    location_multipliers = {
        "san francisco": 1.35, "new york": 1.28, "seattle": 1.22, "los angeles": 1.18,
        "austin": 1.08, "chicago": 1.10, "boston": 1.15, "remote": 1.05,
        "india": 0.18, "united kingdom": 0.85, "canada": 0.82, "germany": 0.80,
    }
    loc_multiplier = next((v for k, v in location_multipliers.items() if k in location.lower()), 1.0)

    est_min = int((base_min + premium_bonus) * exp_multiplier * loc_multiplier)
    est_max = int((base_max + premium_bonus) * exp_multiplier * loc_multiplier)
    est_mid = (est_min + est_max) // 2

    # AI compensation insight
    ai_prompt = f"""
Provide 2 brief bullet points of market compensation advice and negotiation leverage for a {role} with {experience_years} years of experience in {location} skilled in {skills}.
"""
    ai_insights = await llm_service.generate_text(ai_prompt, system_instruction="You are a compensation consultant.")

    return {
        "role": role,
        "experience_years": experience_years,
        "location": location,
        "salary_range": {"min": est_min, "max": est_max, "median": est_mid},
        "currency": "USD" if location_multipliers.get(location.lower(), 1.0) > 0.5 else "Local",
        "premium_skills_detected": [s for s in skill_list if s in premium_skills],
        "ai_market_advice": ai_insights.strip(),
        "note": "Estimate based on role, experience level, premium skills, and location benchmarks.",
    }

