from fastapi import APIRouter, HTTPException
from app.schemas.question import QuestionRequest, QuestionPaperResponse
from app.services.openai_service import openai_service

router = APIRouter()

@router.post("/questions/generate", response_model=QuestionPaperResponse)
def generate_questions(request: QuestionRequest):
    try:
        return openai_service.generate_question_paper(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
