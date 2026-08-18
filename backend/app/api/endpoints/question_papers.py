from typing import List, Optional
from fastapi import APIRouter, Query, status

from app.schemas.question_paper import (
    QuestionPaperCreate,
    QuestionPaperUpdate,
    QuestionPaperResponse
)
from app.services.question_paper_service import question_paper_service

router = APIRouter()


@router.post(
    "",
    response_model=QuestionPaperResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new Question Paper Configuration",
    description="Creates a new dynamic Question Paper configuration in DRAFT status after executing business validation."
)
async def create_question_paper(payload: QuestionPaperCreate):
    return await question_paper_service.create_question_paper(payload)

from app.schemas.question_paper import AutoDistributeRequest, Section
from app.services.ai_distribution_service import ai_distribution_service

@router.post(
    "/auto-distribute-ai",
    response_model=List[Section],
    status_code=status.HTTP_200_OK,
    summary="Auto-Distribute Sections using AI",
    description="Sends the syllabus and section outlines to the AI to intelligently populate main and sub-questions."
)
async def auto_distribute_sections(payload: AutoDistributeRequest):
    return await ai_distribution_service.distribute_questions(payload)


@router.get(
    "",
    response_model=List[QuestionPaperResponse],
    summary="Get all Question Papers",
    description="Retrieve all active non-deleted Question Papers with optional filters."
)
async def get_question_papers(
    course_id: Optional[str] = Query(None, description="Filter by Course ID (e.g. '21ASO304T')"),
    academic_year: Optional[str] = Query(None, description="Filter by Academic Year (e.g. '2026-2027')"),
    exam_type: Optional[str] = Query(None, description="Filter by Exam Type"),
    status: Optional[str] = Query(None, description="Filter by Status (e.g. 'DRAFT', 'PUBLISHED')")
):
    return await question_paper_service.get_question_papers(
        course_id=course_id,
        academic_year=academic_year,
        exam_type=exam_type,
        status_filter=status
    )


@router.get(
    "/{paper_id}",
    response_model=QuestionPaperResponse,
    summary="Get Question Paper by ID",
    description="Retrieve a single nested Question Paper configuration by its paper_id."
)
async def get_question_paper(paper_id: str):
    return await question_paper_service.get_question_paper_by_id(paper_id)


@router.put(
    "/{paper_id}",
    response_model=QuestionPaperResponse,
    summary="Update Question Paper Configuration",
    description="Update an existing Question Paper structure and attributes."
)
async def update_question_paper(paper_id: str, payload: QuestionPaperUpdate):
    return await question_paper_service.update_question_paper(paper_id, payload)


@router.delete(
    "/{paper_id}",
    summary="Soft Delete Question Paper",
    description="Soft delete a Question Paper configuration (is_deleted: true)."
)
async def delete_question_paper(paper_id: str):
    return await question_paper_service.delete_question_paper(paper_id)
