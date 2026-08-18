from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class CourseOutcome(BaseModel):
    co_id: str = Field(..., description="Course Outcome ID, e.g., 'CO1'")
    description: str = Field(..., description="Description of the course outcome")
    po_mapping: Optional[List[str]] = Field(default_factory=list, description="Program Outcomes mapped to this CO")


class SubtopicNode(BaseModel):
    id: str = Field(..., description="Subtopic identifier")
    name: str = Field(..., description="Subtopic name or title")


class TopicNode(BaseModel):
    id: str = Field(..., description="Topic identifier")
    name: str = Field(..., description="Topic name or title")
    subtopics: List[SubtopicNode] = Field(default_factory=list)


class UnitNode(BaseModel):
    id: str = Field(..., description="Unit identifier, e.g., 'Unit 1'")
    name: str = Field(..., description="Unit title")
    topics: List[TopicNode] = Field(default_factory=list)


class SyllabusHierarchy(BaseModel):
    units: List[UnitNode] = Field(default_factory=list)


class CourseContextResponse(BaseModel):
    course_id: str = Field(..., description="Course Code, e.g., '21ASO304T'")
    course_name: str = Field(default="Unknown Course", description="Course name")
    syllabus: SyllabusHierarchy = Field(default_factory=SyllabusHierarchy)
    course_outcomes: List[CourseOutcome] = Field(default_factory=list)

    # Optional metadata or raw data for fallback
    raw_data: Optional[Dict[str, Any]] = None
