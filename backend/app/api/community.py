from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List

from app.db.session import get_db
from app.api.auth import get_current_user
from app.models.models import User, CommunityPost
from app.schemas.schemas import CommunityPostCreate

router = APIRouter()


@router.get("/posts", response_model=List[Dict[str, Any]])
def get_posts(
    category: str = "all",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(CommunityPost).filter(CommunityPost.is_flagged == False)
    if category and category != "all":
        query = query.filter(CommunityPost.category == category)
    posts = query.order_by(CommunityPost.id.desc()).limit(30).all()
    return [
        {
            "id": p.id,
            "author_name": p.author_name,
            "title": p.title,
            "content": p.content,
            "category": p.category,
            "likes_count": p.likes_count,
            "is_mine": p.user_id == current_user.id,
            "created_at": p.created_at.isoformat(),
        }
        for p in posts
    ]


@router.post("/posts", response_model=Dict[str, Any])
def create_post(
    data: CommunityPostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = CommunityPost(
        user_id=current_user.id,
        author_name=current_user.full_name,
        title=data.title,
        content=data.content,
        category=data.category or "General",
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return {"id": post.id, "title": post.title, "content": post.content, "category": post.category,
            "author_name": post.author_name, "likes_count": 0, "created_at": post.created_at.isoformat()}


@router.post("/posts/{post_id}/like")
def like_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    post.likes_count += 1
    db.commit()
    return {"likes_count": post.likes_count}


@router.delete("/posts/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id, CommunityPost.user_id == current_user.id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found or not authorized")
    db.delete(post)
    db.commit()
    return {"message": "Post deleted"}
