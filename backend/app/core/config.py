import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Question Paper Generator"
    API_V1_STR: str = "/api"
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o")
    SYLLABUS_API_URL: str = os.getenv("SYLLABUS_API_URL", "http://localhost:8000/api/local-syllabus")
    EXTERNAL_SYLLABUS_API_URL: str = os.getenv("EXTERNAL_SYLLABUS_API_URL", "http://172.16.157.3:8000/api/syllabus")
    LOCAL_SYLLABUS_API_URL: str = os.getenv("LOCAL_SYLLABUS_API_URL", "http://localhost:8000/api/local-syllabus/")
    MONGODB_URL: str = os.getenv("MONGODB_URL", "mongodb://myuser:mypassword@localhost:27017/mydatabase?authSource=admin")
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "*"]
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
