from typing import List, Optional
from fastapi import APIRouter, Query, status

from app.schemas.question_paper import (
    QuestionPaperCreate,
    QuestionPaperUpdate,
    QuestionPaperResponse
)
from app.services.question_paper_service import question_paper_service
from app.services.export_service import export_service
from fastapi.responses import StreamingResponse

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

from app.schemas.question_paper import AutoDistributeRequest, GeneratePaperContentRequest, Section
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

@router.post(
    "/generate-paper-content",
    response_model=List[Section],
    summary="Generate question texts using LLM",
    description="Fills in the manual_question_text fields using the AI service based on constraints."
)
async def generate_paper_content(payload: GeneratePaperContentRequest):
    return await ai_distribution_service.generate_paper_content(payload)

from app.schemas.question_paper import RegenerateQuestionRequest, MainQuestion

@router.post(
    "/regenerate-question",
    response_model=MainQuestion,
    status_code=status.HTTP_200_OK,
    summary="Regenerate a specific question using AI"
)
async def regenerate_question(payload: RegenerateQuestionRequest):
    return await ai_distribution_service.regenerate_question(payload)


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

@router.get(
    "/{paper_id}/export/docx",
    summary="Export Question Paper as DOCX",
    description="Dynamically generates a Word Document (.docx) for the requested paper."
)
async def export_question_paper_docx(paper_id: str):
    # Fetch paper data
    paper_dict = await question_paper_service.get_question_paper_by_id(paper_id)
    
    # Generate the file
    file_stream = export_service.generate_docx(paper_dict)
    
    # Return as StreamingResponse
    headers = {
        'Content-Disposition': f'attachment; filename="Question_Paper_{paper_id}.docx"'
    }
    return StreamingResponse(
        file_stream, 
        headers=headers, 
        media_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
