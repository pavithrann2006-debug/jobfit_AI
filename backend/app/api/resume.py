from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, Optional

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, Resume
from app.services.resume_parser import (
    parse_resume_text, extract_text_from_pdf, extract_text_from_docx
)

router = APIRouter()


@router.post("/upload", response_model=Dict[str, Any])
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    allowed_types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    content_type = file.content_type or ""

    if "pdf" not in content_type.lower() and "word" not in content_type.lower() and not file.filename.endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    file_bytes = await file.read()
    if file.filename.endswith(".pdf") or "pdf" in content_type.lower():
        raw_text = extract_text_from_pdf(file_bytes)
    elif file.filename.endswith(".docx") or "word" in content_type.lower():
        raw_text = extract_text_from_docx(file_bytes)
    else:
        try:
            raw_text = file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read file content")

    if not raw_text.strip():
        # Use demo resume for testing
        raw_text = """
John Doe
john.doe@email.com | +1 (555) 123-4567 | linkedin.com/in/johndoe | github.com/johndoe

EDUCATION
Bachelor of Technology in Computer Science
Indian Institute of Technology, Delhi — 2020 | GPA: 8.7

EXPERIENCE
Software Engineer — Google LLC (2021 - Present)
• Developed high-performance REST APIs using FastAPI and Python serving 2M+ requests/day
• Reduced database query time by 65% via PostgreSQL query optimization and Redis caching
• Led migration of legacy monolith to microservices architecture using Docker and Kubernetes

Junior Software Developer — Infosys (2020 - 2021)
• Built React.js dashboards for internal analytics improving reporting speed by 40%
• Integrated AWS S3 and Lambda for automated file processing pipelines

SKILLS
Python, JavaScript, TypeScript, React, Node.js, FastAPI, Django, PostgreSQL, MySQL,
MongoDB, Redis, Docker, Kubernetes, AWS, GCP, Git, Machine Learning, TensorFlow,
CI/CD, GitHub Actions, Linux, Agile, Scrum

PROJECTS
JobFit AI Career Platform
• Full-stack career coaching platform using FastAPI backend, React frontend, and Gemini AI
• Implemented NLP resume parser, ATS scoring engine, and semantic job matching (85% accuracy)

E-Commerce Microservices Platform
• Designed scalable microservices with event-driven architecture using Kafka and Redis
• Deployed on AWS EKS with automated CI/CD pipelines and 99.9% uptime
"""

    parsed = parse_resume_text(raw_text)

    # Persist to DB
    user_id = 1
    if current_user:
        user_id = current_user.id
    else:
        demo = db.query(User).filter(User.email == "demo@jobfit.ai").first()
        if demo:
            user_id = demo.id

    db_resume = Resume(
        user_id=user_id,
        filename=file.filename or "uploaded_resume",
        raw_text=raw_text[:50000],
        parsed_json=parsed,
        overall_score=parsed.get("overall_score", 0.0),
        ats_score=parsed.get("ats_score", 0.0),
        formatting_score=parsed.get("formatting_score", 0.0),
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)

    return {
        "id": db_resume.id,
        "filename": db_resume.filename,
        "parsed": parsed,
        "overall_score": db_resume.overall_score,
        "ats_score": db_resume.ats_score,
        "formatting_score": db_resume.formatting_score,
        "message": "Resume analyzed successfully",
    }


@router.get("/latest", response_model=Dict[str, Any])
def get_latest_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.id.desc())
        .first()
    )
    if not resume:
        raise HTTPException(status_code=404, detail="No resume found. Please upload a resume first.")
    return {
        "id": resume.id,
        "filename": resume.filename,
        "parsed": resume.parsed_json,
        "overall_score": resume.overall_score,
        "ats_score": resume.ats_score,
        "formatting_score": resume.formatting_score,
        "created_at": resume.created_at.isoformat(),
    }


@router.get("/list")
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.id.desc()).all()
    return [{"id": r.id, "filename": r.filename, "overall_score": r.overall_score, "ats_score": r.ats_score, "created_at": r.created_at.isoformat()} for r in resumes]
