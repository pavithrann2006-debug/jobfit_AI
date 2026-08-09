from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    education: Optional[str] = ""
    skills: Optional[str] = ""
    target_role: Optional[str] = "Software Engineer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    education: Optional[str] = ""
    skills: Optional[str] = ""
    target_role: Optional[str] = "Software Engineer"
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# --- Resume Schemas ---
class ResumeParsedData(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: List[str] = []
    education: List[Dict[str, Any]] = []
    experience: List[Dict[str, Any]] = []
    projects: List[Dict[str, Any]] = []

class ResumeResponse(BaseModel):
    id: int
    filename: str
    overall_score: float
    ats_score: float
    formatting_score: float
    parsed_json: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

# --- Job Match Schemas ---
class JobMatchRequest(BaseModel):
    job_title: str
    company: Optional[str] = ""
    job_description: str

class JobMatchResponse(BaseModel):
    job_id: int
    job_title: str
    company: str
    match_percentage: float
    matching_skills: List[str]
    missing_skills: List[str]
    breakdown: Dict[str, Any]

# --- AI Writing Schemas ---
class BulletRewriteRequest(BaseModel):
    weak_bullet: str
    target_role: Optional[str] = "Software Engineer"

class BulletRewriteResponse(BaseModel):
    original_bullet: str
    rewritten_bullet: str
    improvements: List[str]

class CoverLetterRequest(BaseModel):
    company: str
    role_title: str
    job_description: Optional[str] = ""
    user_notes: Optional[str] = ""

class CoverLetterResponse(BaseModel):
    cover_letter: str

# --- Interview Schemas ---
class InterviewQuestionRequest(BaseModel):
    target_role: str
    experience_level: Optional[str] = "Mid-Level"

class MockInterviewSubmit(BaseModel):
    target_role: str
    frames_processed: int
    eye_contact_ratio: float
    smile_ratio: float
    words_per_minute: float
    transcript: str

class MockInterviewResponse(BaseModel):
    overall_score: float
    eye_contact_score: float
    smile_expressiveness: float
    speech_clarity_score: float
    feedback: Dict[str, Any]

# --- Chat Schemas ---
class ChatMessageRequest(BaseModel):
    message: str

class ChatMessageResponse(BaseModel):
    reply: str
    sources_used: List[str]

# --- Application Tracker Schemas ---
class ApplicationCreate(BaseModel):
    company: str
    position: str
    status: str = "Applied"
    salary: Optional[str] = ""
    location: Optional[str] = ""
    applied_date: Optional[str] = ""
    notes: Optional[str] = ""

class ApplicationResponse(ApplicationCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Community Schemas ---
class CommunityPostCreate(BaseModel):
    title: str
    content: str
    category: Optional[str] = "General"

class CommunityPostResponse(BaseModel):
    id: int
    author_name: str
    title: str
    content: str
    category: str
    likes_count: int
    is_flagged: bool
    created_at: datetime

    class Config:
        from_attributes = True
