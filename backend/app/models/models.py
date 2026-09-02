from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

class Field:
    def __init__(self, name: str):
        self.name = name

    def __eq__(self, other: Any) -> Dict[str, Any]:
        return {self.name: other}

    def __ne__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$ne": other}}

    def desc(self) -> tuple[str, int]:
        return (self.name, -1)

    def asc(self) -> tuple[str, int]:
        return (self.name, 1)


class MongoModel:
    collection_name: str = ""
    fields: List[str] = []

    def to_document(self) -> Dict[str, Any]:
        doc = {}
        for field in self.fields:
            value = getattr(self, field, None)
            if value is not None:
                doc[field] = value
        return doc

    def refresh_from_document(self, doc: Dict[str, Any]) -> None:
        for key, value in doc.items():
            if key != "_id":
                setattr(self, key, value)

    @classmethod
    def from_document(cls, doc: Dict[str, Any]) -> "MongoModel":
        data = {k: v for k, v in doc.items() if k != "_id"}
        return cls(**data)


class User(MongoModel):
    collection_name = "users"
    id = Field("id")
    email = Field("email")

    fields = [
        "id",
        "full_name",
        "email",
        "hashed_password",
        "education",
        "skills",
        "target_role",
        "is_active",
        "is_superuser",
        "created_at",
    ]

    def __init__(
        self,
        full_name: str,
        email: str,
        hashed_password: str,
        education: str = "",
        skills: str = "",
        target_role: str = "Software Engineer",
        is_active: bool = True,
        is_superuser: bool = False,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.full_name = full_name
        self.email = email
        self.hashed_password = hashed_password
        self.education = education
        self.skills = skills
        self.target_role = target_role
        self.is_active = is_active
        self.is_superuser = is_superuser
        self.created_at = created_at or datetime.now(timezone.utc)


class Resume(MongoModel):
    collection_name = "resumes"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "filename",
        "raw_text",
        "parsed_json",
        "overall_score",
        "ats_score",
        "formatting_score",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        filename: str,
        raw_text: str = "",
        parsed_json: Optional[dict] = None,
        overall_score: float = 0.0,
        ats_score: float = 0.0,
        formatting_score: float = 0.0,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.filename = filename
        self.raw_text = raw_text
        self.parsed_json = parsed_json or {}
        self.overall_score = overall_score
        self.ats_score = ats_score
        self.formatting_score = formatting_score
        self.created_at = created_at or datetime.now(timezone.utc)


class JobDescription(MongoModel):
    collection_name = "job_descriptions"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "title",
        "company",
        "raw_text",
        "extracted_skills_json",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        title: str,
        company: str = "",
        raw_text: str = "",
        extracted_skills_json: Optional[dict] = None,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.title = title
        self.company = company
        self.raw_text = raw_text
        self.extracted_skills_json = extracted_skills_json or {}
        self.created_at = created_at or datetime.now(timezone.utc)


class JobMatchResult(MongoModel):
    collection_name = "job_match_results"
    id = Field("id")
    user_id = Field("user_id")
    resume_id = Field("resume_id")
    job_id = Field("job_id")

    fields = [
        "id",
        "user_id",
        "resume_id",
        "job_id",
        "match_percentage",
        "matching_skills_json",
        "missing_skills_json",
        "breakdown_json",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        resume_id: int,
        job_id: int,
        match_percentage: float = 0.0,
        matching_skills_json: Optional[dict] = None,
        missing_skills_json: Optional[dict] = None,
        breakdown_json: Optional[dict] = None,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.resume_id = resume_id
        self.job_id = job_id
        self.match_percentage = match_percentage
        self.matching_skills_json = matching_skills_json or {}
        self.missing_skills_json = missing_skills_json or {}
        self.breakdown_json = breakdown_json or {}
        self.created_at = created_at or datetime.now(timezone.utc)


class LearningRoadmap(MongoModel):
    collection_name = "learning_roadmaps"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "target_role",
        "total_weeks",
        "skill_gaps_json",
        "strategy",
        "weeks_json",
        "certifications_json",
        "projects_json",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        target_role: str,
        weeks_json: dict,
        certifications_json: Optional[dict] = None,
        projects_json: Optional[dict] = None,
        skill_gaps_json: Optional[list] = None,
        strategy: Optional[str] = "",
        total_weeks: Optional[int] = 12,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.target_role = target_role
        self.total_weeks = total_weeks or 12
        self.skill_gaps_json = skill_gaps_json or []
        self.strategy = strategy or ""
        self.weeks_json = weeks_json
        self.certifications_json = certifications_json or []
        self.projects_json = projects_json or []
        self.created_at = created_at or datetime.now(timezone.utc)


class ApplicationTracker(MongoModel):
    collection_name = "application_trackers"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "company",
        "position",
        "status",
        "salary",
        "location",
        "applied_date",
        "notes",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        company: str,
        position: str,
        status: str = "Applied",
        salary: str = "",
        location: str = "",
        applied_date: str = "",
        notes: str = "",
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.company = company
        self.position = position
        self.status = status
        self.salary = salary
        self.location = location
        self.applied_date = applied_date
        self.notes = notes
        self.created_at = created_at or datetime.now(timezone.utc)


class MockInterviewResult(MongoModel):
    collection_name = "mock_interview_results"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "target_role",
        "overall_score",
        "eye_contact_score",
        "smile_expressiveness",
        "speech_clarity_score",
        "rubric_json",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        target_role: str,
        overall_score: float = 0.0,
        eye_contact_score: float = 0.0,
        smile_expressiveness: float = 0.0,
        speech_clarity_score: float = 0.0,
        rubric_json: Optional[dict] = None,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.target_role = target_role
        self.overall_score = overall_score
        self.eye_contact_score = eye_contact_score
        self.smile_expressiveness = smile_expressiveness
        self.speech_clarity_score = speech_clarity_score
        self.rubric_json = rubric_json or {}
        self.created_at = created_at or datetime.now(timezone.utc)


class CommunityPost(MongoModel):
    collection_name = "community_posts"
    id = Field("id")
    user_id = Field("user_id")

    fields = [
        "id",
        "user_id",
        "author_name",
        "title",
        "content",
        "category",
        "likes_count",
        "is_flagged",
        "created_at",
    ]

    def __init__(
        self,
        user_id: int,
        author_name: str,
        title: str,
        content: str,
        category: str = "General",
        likes_count: int = 0,
        is_flagged: bool = False,
        created_at: Optional[datetime] = None,
        id: Optional[int] = None,
    ):
        self.id = id
        self.user_id = user_id
        self.author_name = author_name
        self.title = title
        self.content = content
        self.category = category
        self.likes_count = likes_count
        self.is_flagged = is_flagged
        self.created_at = created_at or datetime.now(timezone.utc)
