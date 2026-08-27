import uuid
from datetime import datetime
from enum import Enum
from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field, field_validator, model_validator


class TopicMode(str, Enum):
    AI = "AI"
    MANUAL = "MANUAL"


class DifficultyLevel(str, Enum):
    EASY = "EASY"
    MEDIUM = "MEDIUM"
    HARD = "HARD"


class KnowledgeLevel(str, Enum):
    K1 = "K1"
    K2 = "K2"
    K3 = "K3"
    K4 = "K4"
    K5 = "K5"
    K6 = "K6"


class TopicSelection(BaseModel):
    mode: TopicMode = TopicMode.AI
    unit_ids: List[str] = Field(default_factory=list)
    topic_ids: List[str] = Field(default_factory=list)
    subtopic_ids: List[str] = Field(default_factory=list)
    manual_topics: List[str] = Field(default_factory=list, description="Manual topic text/entries when entering topics manually")


class SubQuestion(BaseModel):
    sub_question_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    label: str = Field(..., description="Dynamic sub-question label (e.g. i, ii, iii, a, b)")
    marks: float = Field(..., ge=0, description="Marks for this sub-question (must be >= 0)")
    difficulty: DifficultyLevel = DifficultyLevel.MEDIUM
    co_ids: List[str] = Field(default_factory=list, description="Course Outcome IDs (e.g. ['CO1', 'CO2'])")
    knowledge_level: KnowledgeLevel = KnowledgeLevel.K2
    question_type: Optional[str] = Field(default="DESCRIPTIVE")
    topic_selection: TopicSelection = Field(default_factory=TopicSelection)
    custom_instruction: Optional[str] = None
    manual_question_text: Optional[str] = Field(default=None, description="Optional manual question text if provided directly")
    manual_fields: Optional[Dict[str, Any]] = Field(default=None, description="Additional custom manual fields")


class AlternativeQuestion(BaseModel):
    alternative_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: Literal["OR"] = "OR"
    total_marks: float = Field(..., ge=0, description="Total marks for OR alternative (must equal main question total_marks)")
    sub_questions: List[SubQuestion] = Field(default_factory=list, description="Sub-questions within the OR alternative")


class MainQuestion(BaseModel):
    question_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question_number: str = Field(..., description="Main question identifier (e.g., '1', 'Q1')")
    total_marks: float = Field(..., ge=0, description="Total marks for this main question")
    is_verified: bool = Field(default=False, description="Whether this question has been mathematically validated")
    sub_questions: List[SubQuestion] = Field(default_factory=list, description="List of sub-questions")
    alternative_question: Optional[AlternativeQuestion] = None
    manual_question_text: Optional[str] = Field(default=None, description="Optional main question text")
    manual_fields: Optional[Dict[str, Any]] = Field(default=None, description="Additional custom manual fields")


class Section(BaseModel):
    section_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    section_name: str = Field(..., description="Section title (e.g. 'Section A')")
    instructions: Optional[str] = None
    section_total_marks: float = Field(..., ge=0, description="Total marks allocated to this section")
    number_of_questions: int = Field(default=0, description="Total number of main questions in this section")
    equally_split_marks: bool = Field(default=False, description="Whether to equally split marks among questions")
    main_questions: List[MainQuestion] = Field(default_factory=list, description="List of main questions in section")
    manual_fields: Optional[Dict[str, Any]] = Field(default=None, description="Additional custom manual fields")


class ContextConfig(BaseModel):
    include_syllabus: bool = True
    include_course_outcomes: bool = True
    include_paper_questions: bool = True


class QuestionPaperBase(BaseModel):
    course_id: str = Field(default="", description="Course Code (e.g., '21ASO304T')")
    exam_type: str = Field(default="", description="Exam type (e.g., 'Internal Assessment 1')")
    academic_year: str = Field(default="", description="Academic Year (e.g., '2026-2027')")
    title: str = Field(default="", description="Question Paper Title")
    assessment_alias: str = Field(default="", description="Alias or friendly name for internal use")
    department_name: str = Field(default="", description="Department name")
    branch: str = Field(default="", description="Branch")
    year: str = Field(default="", description="Year")
    semester: str = Field(default="", description="Semester")
    exam_date: str = Field(default="", description="Date of Exam")
    faculty_name: Optional[str] = Field(default=None, description="Faculty Name")
    total_marks: float = Field(default=100, ge=0, description="Total marks for the question paper")
    duration_minutes: int = Field(default=180, gt=0, description="Exam duration in minutes")
    created_by: str = Field(default="faculty_user", description="Creator User ID / Faculty Name")
    status: str = Field(default="DRAFT", description="Status of the paper")
    context_config: ContextConfig = Field(default_factory=ContextConfig)
    sections: List[Section] = Field(default_factory=list)
    manual_fields: Optional[Dict[str, Any]] = Field(default=None, description="Allow custom manual fields globally")


class QuestionPaperCreate(QuestionPaperBase):
    @model_validator(mode='after')
    def validate_mathematical_correctness(self):
        total_sections_marks = sum(sec.section_total_marks for sec in self.sections)
        if total_sections_marks > 0 and total_sections_marks != self.total_marks:
            raise ValueError(f"Sum of section marks ({total_sections_marks}) does not equal total_marks ({self.total_marks})")
        
        for sec in self.sections:
            total_questions_marks = sum(mq.total_marks for mq in sec.main_questions)
            if total_questions_marks > 0 and total_questions_marks != sec.section_total_marks:
                raise ValueError(f"Section '{sec.section_name}': sum of questions ({total_questions_marks}) does not equal section_total_marks ({sec.section_total_marks})")
            
            for mq in sec.main_questions:
                if mq.sub_questions:
                    total_sub = sum(sq.marks for sq in mq.sub_questions)
                    if total_sub != mq.total_marks:
                        raise ValueError(f"Question {mq.question_number}: sum of subquestions ({total_sub}) does not equal total_marks ({mq.total_marks})")
                
                if mq.alternative_question:
                    if mq.alternative_question.total_marks != mq.total_marks:
                        raise ValueError(f"Section '{sec.section_name}' Question {mq.question_number}: Alternative Question marks ({mq.alternative_question.total_marks}) must equal Main Question marks ({mq.total_marks}).")
                    
                    alt_sq_sum = sum(sq.marks for sq in mq.alternative_question.sub_questions)
                    if abs(alt_sq_sum - mq.alternative_question.total_marks) > 0.01:
                        raise ValueError(f"Section '{sec.section_name}' Question {mq.question_number} (OR Alternative): Sum of sub-question marks ({alt_sq_sum}) does not equal Alternative Question total marks ({mq.alternative_question.total_marks}).")
        return self


class QuestionPaperUpdate(BaseModel):
    course_id: Optional[str] = None
    exam_type: Optional[str] = None
    academic_year: Optional[str] = None
    title: Optional[str] = None
    total_marks: Optional[float] = None
    duration_minutes: Optional[int] = None
    status: Optional[str] = None
    created_by: Optional[str] = None
    context_config: Optional[ContextConfig] = None
    sections: Optional[List[Section]] = None
    manual_fields: Optional[Dict[str, Any]] = None


class QuestionPaperResponse(QuestionPaperBase):
    paper_id: str
    is_deleted: bool = False
    created_at: str
    updated_at: str

class DifficultyDistribution(BaseModel):
    easy_percent: int = Field(default=30, ge=0, le=100)
    medium_percent: int = Field(default=50, ge=0, le=100)
    hard_percent: int = Field(default=20, ge=0, le=100)

class SectionKnowledgeLevelDistribution(BaseModel):
    section_id: str
    allowed_k_levels: List[str] = Field(default_factory=list, description="Allowed knowledge levels e.g. ['K1', 'K2']")
    k_level_distribution: Dict[str, int] = Field(default_factory=dict, description="e.g. {'K1': 50, 'K2': 50}")

class AutoDistributeRequest(BaseModel):
    course_context: Optional[Dict[str, Any]] = Field(default=None, description="The syllabus context containing units")
    sections: List[Section] = Field(..., description="The sections configuration to be distributed")
    total_marks: float = Field(..., ge=0, description="The total marks for the paper")
    difficulty_distribution: Optional[DifficultyDistribution] = Field(default=None, description="Global difficulty percentages")
    section_k_levels: Optional[List[SectionKnowledgeLevelDistribution]] = Field(default=None, description="Knowledge level constraints per section")

class RegenerateQuestionRequest(BaseModel):
    target_question: MainQuestion
    section_id: str
    course_context: Optional[Dict[str, Any]] = Field(default=None)
    difficulty_override: Optional[str] = Field(default=None)
    k_level_override: Optional[str] = Field(default=None)
    custom_instruction: Optional[str] = Field(default=None)
    paper_context: List[Section] = Field(default_factory=list, description="Existing generated questions for uniqueness constraint")

class GeneratePaperContentRequest(BaseModel):
    course_context: Optional[Dict[str, Any]] = Field(default=None, description="The syllabus context containing units")
    sections: List[Section] = Field(..., description="The fully structured sections to generate text for")
    total_marks: float = Field(..., ge=0, description="The total marks for the paper")

