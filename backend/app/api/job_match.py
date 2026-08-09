from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any

from app.db.session import get_db
from app.api.auth import get_current_user
from app.models.models import User, Resume, JobDescription, JobMatchResult
from app.schemas.schemas import JobMatchRequest
from app.services.job_matcher import compute_match_score, extract_jd_requirements

router = APIRouter()


@router.post("/analyze", response_model=Dict[str, Any])
def analyze_job_match(
    request: JobMatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get latest resume
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.id.desc())
        .first()
    )
    if not resume:
        raise HTTPException(status_code=404, detail="No resume found. Please upload a resume first.")

    # Store Job Description
    jd = JobDescription(
        user_id=current_user.id,
        title=request.job_title,
        company=request.company or "",
        raw_text=request.job_description,
        extracted_skills_json=extract_jd_requirements(request.job_description),
    )
    db.add(jd)
    db.commit()
    db.refresh(jd)

    # Compute match
    result = compute_match_score(
        resume_parsed=resume.parsed_json or {},
        jd_text=request.job_description,
        resume_text=resume.raw_text or "",
    )

    # Store Match Result
    match_record = JobMatchResult(
        user_id=current_user.id,
        resume_id=resume.id,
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
        "resume_id": resume.id,
        **result,
    }


@router.get("/history")
def get_match_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    matches = (
        db.query(JobMatchResult)
        .filter(JobMatchResult.user_id == current_user.id)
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
