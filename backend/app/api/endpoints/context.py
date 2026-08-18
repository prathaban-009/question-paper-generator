from fastapi import APIRouter
from app.services.question_context_service import question_context_service
from app.schemas.course_context import CourseContextResponse

router = APIRouter()

@router.get("/{course_id}", response_model=CourseContextResponse)
async def get_course_context_endpoint(course_id: str):
    """
    Retrieve and normalize the course context (syllabus, COs) from the Syllabus Service.
    """
    context = await question_context_service.get_course_context(course_id)
    return context
