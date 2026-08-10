from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "JobFit AI - Intelligent Career Success Platform"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "jobfit_secret_key_super_secure_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    MONGODB_URL: str = os.getenv("MONGODB_URL", "mongodb+srv://pavithrann2006_db_user:pavi19102006@cluster0.j0drnkp.mongodb.net/")
    MONGODB_DB_NAME: str = "jobfit"
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
