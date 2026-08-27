from fastapi import APIRouter, HTTPException
from typing import List, Optional

from app.schemas.question_paper import (
    QuestionPaperCreate,
    QuestionPaperUpdate,
    QuestionPaperResponse,
    AutoDistributeRequest,
    GeneratePaperContentRequest,
    Section
)
from app.services.question_paper_service import question_paper_service
from app.services.ai_distribution_service import ai_distribution_service

router = APIRouter()

@router.post("/auto-distribute-ai", response_model=List[Section])
async def auto_distribute_ai(payload: AutoDistributeRequest):
    try:
        distributed_sections = await ai_distribution_service.distribute_questions(payload)
        return distributed_sections
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-paper-content", response_model=List[Section])
async def generate_paper_content(payload: GeneratePaperContentRequest):
    try:
        updated_sections = await ai_distribution_service.generate_paper_content(payload)
        return updated_sections
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/", response_model=QuestionPaperResponse)
async def create_question_paper(payload: QuestionPaperCreate):
    created = await question_paper_service.create_question_paper(payload)
    return created

@router.get("/{qp_id}", response_model=QuestionPaperResponse)
async def get_question_paper(qp_id: str):
    paper = await question_paper_service.get_question_paper_by_id(qp_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Question paper not found")
    return paper

@router.get("/", response_model=List[QuestionPaperResponse])
async def list_question_papers(
    course_id: Optional[str] = None,
    academic_year: Optional[str] = None,
    exam_type: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
):
    papers = await question_paper_service.get_question_papers(
        course_id=course_id,
        academic_year=academic_year,
        exam_type=exam_type,
        status_filter=status,
    )
    return papers[skip: skip + limit]

@router.put("/{qp_id}", response_model=QuestionPaperResponse)
async def update_question_paper(qp_id: str, payload: QuestionPaperUpdate):
    updated = await question_paper_service.update_question_paper(qp_id, payload)
    return updated

@router.delete("/{qp_id}")
async def delete_question_paper(qp_id: str):
    result = await question_paper_service.delete_question_paper(qp_id)
    return result
