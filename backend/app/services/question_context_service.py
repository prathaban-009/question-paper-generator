import logging
import httpx
from typing import Dict, Any, List
from fastapi import HTTPException, status

from app.core.config import settings
from app.schemas.course_context import (
    CourseContextResponse,
    SyllabusHierarchy,
    UnitNode,
    TopicNode,
    SubtopicNode,
    CourseOutcome
)

logger = logging.getLogger(__name__)

class QuestionContextService:
    def __init__(self):
        self.syllabus_url = settings.SYLLABUS_API_URL

    async def get_course_context(self, course_id: str) -> CourseContextResponse:
        """
        Retrieves course information, syllabus, and course outcomes from the Syllabus Service.
        """
        if not course_id or not course_id.strip():
            raise HTTPException(status_code=400, detail="Course ID must not be empty.")

        try:
            async with httpx.AsyncClient(timeout=5.0, verify=False) as client:
                res = await client.get(f"{self.syllabus_url}/?search={course_id}")
                
                if res.status_code == 404:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Course '{course_id}' was not found in the syllabus system."
                    )
                
                res.raise_for_status()
                data = res.json()
        except httpx.HTTPError as e:
            logger.error(f"Error communicating with Syllabus API: {e}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Syllabus service unavailable: {e}"
            )

        # The API can return a list of courses or a dict with a "courses" array
        courses_list = data if isinstance(data, list) else data.get("courses", [])
        matched_course = None
        for c in courses_list:
            if isinstance(c, dict) and (c.get("course_id") == course_id or c.get("code") == course_id or c.get("course_code") == course_id):
                matched_course = c
                break
        
        if not matched_course:
            # Maybe the search returned exactly the course we wanted if it's a single object
            if isinstance(data, dict) and (data.get("course_id") == course_id or data.get("code") == course_id or data.get("course_code") == course_id):
                matched_course = data
            else:
                # If there's no list and it just returned a single result, let's just use it assuming it's the right course
                if isinstance(data, dict) and "course_id" not in data and "course_code" not in data and "courses" not in data:
                   matched_course = data

        if not matched_course:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Course '{course_id}' not found in syllabus API response."
            )

        return self._normalize_course_data(course_id, matched_course)

    def _normalize_course_data(self, requested_course_id: str, raw_course: Dict[str, Any]) -> CourseContextResponse:
        # Extract basic info
        course_name = raw_course.get("course_name") or raw_course.get("name") or raw_course.get("title") or "Unknown Course"
        course_code = raw_course.get("course_id") or raw_course.get("code") or requested_course_id

        # Extract Course Outcomes
        cos_raw = raw_course.get("course_outcomes", [])
        parsed_cos = []
        if isinstance(cos_raw, list) and len(cos_raw) > 0:
            for co in cos_raw:
                if isinstance(co, dict):
                    co_id = co.get("co_id") or co.get("id") or "UNKNOWN_CO"
                    desc = co.get("description") or co.get("text") or "No description"
                    parsed_cos.append(CourseOutcome(co_id=co_id, description=desc))
                elif isinstance(co, str):
                    parsed_cos.append(CourseOutcome(co_id=f"CO{len(parsed_cos)+1}", description=co))

        # Extract Syllabus Hierarchy
        # Assume syllabus might be directly under "syllabus", or units directly under "units"
        syllabus_raw = raw_course.get("syllabus", {})
        units_raw = syllabus_raw.get("units", []) if isinstance(syllabus_raw, dict) else raw_course.get("units", [])
        
        parsed_units = []
        if isinstance(units_raw, list):
            for i, u in enumerate(units_raw):
                if isinstance(u, dict):
                    unit_id = u.get("unit_id") or u.get("id") or f"Unit {i+1}"
                    unit_name = u.get("name") or u.get("title") or f"Unit {i+1}"
                    
                    topics_raw = u.get("topics", [])
                    parsed_topics = []
                    if isinstance(topics_raw, list):
                        for j, t in enumerate(topics_raw):
                            if isinstance(t, dict):
                                topic_id = t.get("topic_id") or t.get("id") or f"T{j+1}"
                                topic_name = t.get("name") or t.get("title") or "Unnamed Topic"
                                
                                subtopics_raw = t.get("subtopics", [])
                                parsed_subtopics = []
                                if isinstance(subtopics_raw, list):
                                    for k, st in enumerate(subtopics_raw):
                                        if isinstance(st, dict):
                                            st_id = st.get("subtopic_id") or st.get("id") or f"ST{k+1}"
                                            st_name = st.get("name") or st.get("title") or "Unnamed Subtopic"
                                            parsed_subtopics.append(SubtopicNode(id=st_id, name=st_name))
                                        elif isinstance(st, str):
                                            parsed_subtopics.append(SubtopicNode(id=f"ST{k+1}", name=st))
                                            
                                parsed_topics.append(TopicNode(id=topic_id, name=topic_name, subtopics=parsed_subtopics))
                            elif isinstance(t, str):
                                parsed_topics.append(TopicNode(id=f"T{j+1}", name=t))
                                
                    parsed_units.append(UnitNode(id=unit_id, name=unit_name, topics=parsed_topics))
                    
                    # If global COs were empty, try to gather them from the unit's course_outcomes
                    if len(parsed_cos) == 0:
                        unit_cos = u.get("course_outcomes", [])
                        for co in unit_cos:
                            if isinstance(co, dict):
                                co_id = co.get("co_id") or co.get("id") or f"CO_{len(parsed_cos)+1}"
                                desc = co.get("description") or co.get("text") or "No description"
                                # Avoid duplicates by ID or description
                                if not any(existing.co_id == co_id for existing in parsed_cos):
                                    parsed_cos.append(CourseOutcome(co_id=co_id, description=desc))

                elif isinstance(u, str):
                    parsed_units.append(UnitNode(id=f"Unit {i+1}", name=u))

        syllabus_hierarchy = SyllabusHierarchy(units=parsed_units)

        return CourseContextResponse(
            course_id=course_code,
            course_name=course_name,
            syllabus=syllabus_hierarchy,
            course_outcomes=parsed_cos,
            raw_data=raw_course
        )

question_context_service = QuestionContextService()
