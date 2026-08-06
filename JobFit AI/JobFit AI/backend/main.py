from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.db.session import engine
from app.models import models
from app.api import auth, resume, job_match, roadmap, ai_writer, interview, chat, github_linkedin, tracker, community, recruiter

logging.basicConfig(level=logging.INFO, format="%(asctime)s — %(name)s — %(levelname)s — %(message)s")
logger = logging.getLogger("jobfit")


from app.core.security import get_password_hash
from app.db.session import SessionLocal


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all DB tables on startup
    models.Base.metadata.create_all(bind=engine)
    logger.info("✅ JobFit AI Backend started — Database tables created")

    # Seed demo user for instant app preview
    db = SessionLocal()
    try:
        demo = db.query(models.User).filter(models.User.email == "demo@jobfit.ai").first()
        if not demo:
            demo_user = models.User(
                full_name="Alex Mercer",
                email="demo@jobfit.ai",
                hashed_password=get_password_hash("password123"),
                target_role="Senior Full-Stack Engineer",
                education="B.S. Computer Science",
                skills="React, Node.js, Python, FastAPI, TypeScript, PostgreSQL, Docker"
            )
            db.add(demo_user)
            db.commit()
            logger.info("🎉 Seeded demo user: demo@jobfit.ai / password123")
    except Exception as e:
        logger.error(f"Seeding error: {e}")
    finally:
        db.close()

    yield
    logger.info("👋 JobFit AI Backend shutting down")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack Intelligent Career Success Platform API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS Middleware — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = settings.API_V1_STR

app.include_router(auth.router, prefix=f"{API_PREFIX}/auth", tags=["Authentication"])
app.include_router(resume.router, prefix=f"{API_PREFIX}/resume", tags=["Resume"])
app.include_router(job_match.router, prefix=f"{API_PREFIX}/job-match", tags=["Job Matching"])
app.include_router(roadmap.router, prefix=f"{API_PREFIX}/roadmap", tags=["Learning Roadmap"])
app.include_router(ai_writer.router, prefix=f"{API_PREFIX}/ai-writer", tags=["AI Writing Tools"])
app.include_router(interview.router, prefix=f"{API_PREFIX}/interview", tags=["Mock Interview"])
app.include_router(chat.router, prefix=f"{API_PREFIX}/chat", tags=["AI Career Chat"])
app.include_router(github_linkedin.router, prefix=f"{API_PREFIX}/analyze", tags=["GitHub & LinkedIn"])
app.include_router(tracker.router, prefix=f"{API_PREFIX}/tracker", tags=["Application Tracker"])
app.include_router(community.router, prefix=f"{API_PREFIX}/community", tags=["Community Hub"])
app.include_router(recruiter.router, prefix=f"{API_PREFIX}/recruiter", tags=["Recruiter Tools"])


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "version": "1.0.0",
        "docs": "/docs",
        "environment": settings.ENVIRONMENT,
    }


@app.get("/api/v1/health", tags=["Health"])
def api_health():
    return {"status": "healthy", "api_version": "v1"}
