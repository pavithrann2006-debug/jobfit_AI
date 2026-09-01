from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional

from app.db.session import get_db
from app.api.auth import get_current_user, get_current_user_optional
from app.models.models import User, ApplicationTracker
from app.schemas.schemas import ApplicationCreate, ApplicationUpdate, ApplicationResponse

router = APIRouter()

VALID_STATUSES = ["Applied", "Interview Scheduled", "Offer Received", "Rejected", "Withdrawn"]


@router.get("/", response_model=List[Dict[str, Any]])
def list_applications(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    apps = db.query(ApplicationTracker).filter(ApplicationTracker.user_id == user_id).order_by(ApplicationTracker.id.desc()).all()
    return [
        {
            "id": a.id,
            "company": a.company,
            "position": a.position,
            "status": a.status,
            "salary": a.salary,
            "location": a.location,
            "applied_date": a.applied_date,
            "notes": a.notes,
            "created_at": a.created_at.isoformat(),
        }
        for a in apps
    ]


@router.post("/", response_model=Dict[str, Any])
def create_application(
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    if data.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {', '.join(VALID_STATUSES)}")

    user_id = current_user.id if current_user else 1
    app = ApplicationTracker(
        user_id=user_id,
        company=data.company,
        position=data.position,
        status=data.status,
        salary=data.salary or "",
        location=data.location or "",
        applied_date=data.applied_date or "",
        notes=data.notes or "",
    )
    db.add(app)
    db.commit()
    db.refresh(app)

    return {"id": app.id, "company": app.company, "position": app.position, "status": app.status,
            "salary": app.salary, "location": app.location, "applied_date": app.applied_date,
            "notes": app.notes, "created_at": app.created_at.isoformat()}


@router.put("/{app_id}", response_model=Dict[str, Any])
def update_application(
    app_id: int,
    data: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    app = db.query(ApplicationTracker).filter(ApplicationTracker.id == app_id, ApplicationTracker.user_id == user_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    update_data = data.dict(exclude_unset=True)
    if "status" in update_data and update_data["status"] not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {', '.join(VALID_STATUSES)}")

    for field, value in update_data.items():
        setattr(app, field, value)
        
    db.commit()
    db.refresh(app)
    return {"id": app.id, "company": app.company, "position": app.position, "status": app.status,
            "salary": app.salary, "location": app.location, "applied_date": app.applied_date,
            "notes": app.notes, "created_at": app.created_at.isoformat()}


@router.delete("/{app_id}")
def delete_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    app = db.query(ApplicationTracker).filter(ApplicationTracker.id == app_id, ApplicationTracker.user_id == user_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(app)
    db.commit()
    return {"message": "Application deleted successfully"}


@router.get("/stats", response_model=Dict[str, Any])
def get_tracker_stats(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    user_id = current_user.id if current_user else 1
    apps = db.query(ApplicationTracker).filter(ApplicationTracker.user_id == user_id).all()
    stats = {"total": len(apps)}
    for status in VALID_STATUSES:
        stats[status.lower().replace(" ", "_")] = len([a for a in apps if a.status == status])
    return stats

