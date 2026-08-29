from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List

from app.db.session import get_db
from app.api.auth import get_current_user
from app.models.models import User, Resume, JobMatchResult, LearningRoadmap
from app.services.roadmap_generator import generate_learning_roadmap

router = APIRouter()


@router.post("/generate", response_model=Dict[str, Any])
def generate_roadmap(
    target_role: str = "Software Engineer",
    weeks: int = 12,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate weeks parameter
    allowed_weeks = [12, 16, 24]
    if weeks not in allowed_weeks:
        raise HTTPException(status_code=400, detail=f"Weeks must be one of {allowed_weeks}")

    # Get latest job match for missing skills
    latest_match = (
        db.query(JobMatchResult)
        .filter(JobMatchResult.user_id == current_user.id)
        .order_by(JobMatchResult.id.desc())
        .first()
    )
    missing_skills = []
    if latest_match and latest_match.missing_skills_json:
        missing_skills = latest_match.missing_skills_json

    if not missing_skills:
        # Fallback: derive from resume skills gap vs common skills
        resume = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.id.desc()).first()
        if resume and resume.parsed_json:
            resume_skills = set(s.lower() for s in resume.parsed_json.get("skills", []))
            default_required = ["Docker", "Kubernetes", "AWS", "System Design", "CI/CD", "Machine Learning"]
            missing_skills = [s for s in default_required if s.lower() not in resume_skills]

    roadmap = generate_learning_roadmap(missing_skills, target_role, weeks)

    # Persist
    db_roadmap = LearningRoadmap(
        user_id=current_user.id,
        target_role=target_role,
        weeks_json=roadmap["weekly_plan"],
        certifications_json=roadmap["certifications"],
        projects_json=roadmap["recommended_projects"],
    )
    db.add(db_roadmap)
    db.commit()
    db.refresh(db_roadmap)

    return {**roadmap, "id": db_roadmap.id}


@router.get("/latest", response_model=Dict[str, Any])
def get_latest_roadmap(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.id.desc())
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=404, detail="No roadmap found. Generate one from the Roadmap page.")

    return {
        "id": roadmap.id,
        "target_role": roadmap.target_role,
        "weekly_plan": roadmap.weeks_json,
        "certifications": roadmap.certifications_json,
        "recommended_projects": roadmap.projects_json,
        "created_at": roadmap.created_at.isoformat(),
    }
