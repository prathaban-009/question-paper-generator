from fastapi import APIRouter
from app.api.endpoints import health, questions, question_papers, context, local_syllabus

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(questions.router, tags=["Question Generation"])
api_router.include_router(question_papers.router, prefix="/question-papers", tags=["Question Papers"])
api_router.include_router(context.router, prefix="/course-context", tags=["Course Context"])
api_router.include_router(local_syllabus.router, prefix="/local-syllabus", tags=["Local Syllabus Manager"])

