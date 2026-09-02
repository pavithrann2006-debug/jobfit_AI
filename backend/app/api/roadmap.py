from fastapi import APIRouter, Depends, HTTPException, Query, Body
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional
from pydantic import BaseModel

from app.db.session import get_db
from app.api.auth import get_current_user_optional
from app.models.models import User, Resume, JobMatchResult, JobDescription, LearningRoadmap
from app.services.roadmap_generator import generate_learning_roadmap

router = APIRouter()


class RoadmapRequest(BaseModel):
    target_role: Optional[str] = "Software Engineer"
    weeks: Optional[int] = 12


@router.post("/generate", response_model=Dict[str, Any])
async def generate_roadmap(
    body: Optional[RoadmapRequest] = None,
    target_role: Optional[str] = Query(None, description="Target job title / role"),
    weeks: Optional[int] = Query(None, description="Duration in weeks"),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    # Resolve target_role and weeks from body or query params
    effective_role = (target_role or (body.target_role if body else None) or "Software Engineer").strip()
    effective_weeks = weeks or (body.weeks if body else None) or 12

    # Validate weeks parameter
    allowed_weeks = [4, 8, 12, 16, 24]
    if effective_weeks not in allowed_weeks:
        raise HTTPException(
            status_code=400,
            detail=f"Duration must be one of {allowed_weeks} weeks"
        )

    user_id = current_user.id if current_user else 1

    # Extract candidate background from resume if uploaded
    candidate_skills: List[str] = []
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .order_by(Resume.id.desc())
        .first()
    )
    if resume and resume.parsed_json:
        candidate_skills = resume.parsed_json.get("skills", [])

    # Check if latest job match is genuinely relevant to this target role
    missing_skills: List[str] = []
    latest_match = (
        db.query(JobMatchResult)
        .filter(JobMatchResult.user_id == user_id)
        .order_by(JobMatchResult.id.desc())
        .first()
    )
    if latest_match and latest_match.missing_skills_json:
        jd = db.query(JobDescription).filter(JobDescription.id == latest_match.job_id).first()
        if jd and jd.title:
            jd_title_clean = jd.title.lower()
            role_clean = effective_role.lower()
            # Only use missing skills if the matched JD is for the same role
            if role_clean in jd_title_clean or jd_title_clean in role_clean:
                missing_skills = latest_match.missing_skills_json

    # Dynamically generate AI-powered learning roadmap tailored specifically to the target role
    roadmap = await generate_learning_roadmap(
        target_role=effective_role,
        weeks=effective_weeks,
        missing_skills=missing_skills,
        candidate_skills=candidate_skills,
    )

    # Persist in DB
    db_roadmap = LearningRoadmap(
        user_id=user_id,
        target_role=roadmap.get("target_role", target_role),
        total_weeks=roadmap.get("total_weeks", weeks),
        skill_gaps_json=roadmap.get("skill_gaps_addressed", []),
        strategy=roadmap.get("ai_study_strategy", ""),
        weeks_json=roadmap.get("weekly_plan", []),
        certifications_json=roadmap.get("certifications", []),
        projects_json=roadmap.get("recommended_projects", []),
    )
    db.add(db_roadmap)
    db.commit()
    db.refresh(db_roadmap)

    return {
        **roadmap,
        "id": db_roadmap.id,
    }


@router.get("/latest", response_model=Dict[str, Any])
def get_latest_roadmap(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == user_id)
        .order_by(LearningRoadmap.id.desc())
        .first()
    )
    if not roadmap:
        raise HTTPException(
            status_code=404,
            detail="No learning roadmap found. Generate your first personalized roadmap above!"
        )

    weeks_count = getattr(roadmap, "total_weeks", None) or (len(roadmap.weeks_json) if isinstance(roadmap.weeks_json, list) else 12)
    skill_gaps = getattr(roadmap, "skill_gaps_json", None) or []
    strategy = getattr(roadmap, "strategy", None) or ""

    return {
        "id": roadmap.id,
        "target_role": roadmap.target_role,
        "total_weeks": weeks_count,
        "estimated_completion": f"{weeks_count} weeks ({max(1, weeks_count // 4)} months)",
        "skill_gaps_addressed": skill_gaps,
        "ai_study_strategy": strategy,
        "weekly_plan": roadmap.weeks_json,
        "certifications": roadmap.certifications_json,
        "recommended_projects": roadmap.projects_json,
        "created_at": roadmap.created_at.isoformat() if hasattr(roadmap.created_at, "isoformat") else str(roadmap.created_at),
    }
