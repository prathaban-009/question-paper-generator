from typing import List, Optional
from pydantic import BaseModel, Field

class QuestionRequest(BaseModel):
    subject: str = Field(..., example="Computer Networks")
    topic: Optional[str] = Field(None, example="TCP/IP Protocol Suite")
    difficulty: str = Field("Medium", example="Medium")
    total_marks: int = Field(50, example=50)
    num_part_a_questions: int = Field(5, description="Short answer questions (2 marks each)")
    num_part_b_questions: int = Field(4, description="Long answer questions (10 marks each)")

class QuestionItem(BaseModel):
    id: int
    part: str  # "Part A" or "Part B"
    marks: int
    question_text: str
    bloom_taxonomy_level: Optional[str] = "Understand"

class QuestionPaperResponse(BaseModel):
    title: str
    subject: str
    total_marks: int
    questions: List[QuestionItem]
    status: str = "success"
