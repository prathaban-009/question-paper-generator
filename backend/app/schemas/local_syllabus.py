from typing import List, Optional
from pydantic import BaseModel, Field
import uuid

class TopicConfig(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = Field(..., description="Topic name")

class UnitCourseOutcome(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str = Field(..., description="Course outcome description for the unit")

class UnitConfig(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    unit_name: str = Field(..., description="Name of the unit")
    topics: List[TopicConfig] = Field(default_factory=list, description="Topics covered in this unit")
    course_outcomes: Optional[List[UnitCourseOutcome]] = Field(default_factory=list, description="Optional Course outcomes for this unit")

class LocalSyllabusBase(BaseModel):
    syllabus_title: str = Field(default="", description="Alias or title for this syllabus configuration")
    course_code: str = Field(..., description="Course code, e.g. CS101")
    course_name: str = Field(..., description="Course name")
    regulation: str = Field(..., description="Regulation year or identifier")
    number_of_units: int = Field(default=5, ge=1, description="Total number of units")
    units: List[UnitConfig] = Field(default_factory=list)
    status: str = Field(default="DRAFT", description="Syllabus status: DRAFT or CONFIRMED")

class LocalSyllabusCreate(LocalSyllabusBase):
    pass

class LocalSyllabusUpdate(LocalSyllabusBase):
    pass

class LocalSyllabus(LocalSyllabusBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    
    class Config:
        populate_by_name = True
