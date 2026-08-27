import logging
import uuid
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
import httpx
from fastapi import HTTPException, status

from app.core.config import settings
from app.database.mongodb import get_question_papers_collection
from app.schemas.question_paper import (
    QuestionPaperCreate,
    QuestionPaperUpdate,
    QuestionPaperResponse,
    Section,
    MainQuestion,
    SubQuestion,
    AlternativeQuestion
)

logger = logging.getLogger(__name__)


class QuestionPaperService:

    async def validate_course_and_cos(self, course_id: str, co_ids: List[str]):
        """
        Validates course_id and co_ids against the syllabus service.
        If syllabus service is unreachable, logs a warning and proceeds.
        """
        if not course_id or not course_id.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Course ID must not be empty."
            )

        syllabus_url = settings.SYLLABUS_API_URL
        try:
            async with httpx.AsyncClient(timeout=3.0, verify=False) as client:
                res = await client.get(f"{syllabus_url}/?search={course_id}")
                if res.status_code == 200:
                    data = res.json()
                    # Check if course exists in returned list or object
                    courses = data if isinstance(data, list) else data.get("courses", [])
                    matched_course = None
                    for c in courses:
                        if isinstance(c, dict) and (c.get("course_id") == course_id or c.get("code") == course_id):
                            matched_course = c
                            break

                    if matched_course:
                        # Validate COs if course outcomes exist in matched course
                        valid_cos = matched_course.get("course_outcomes", [])
                        if valid_cos:
                            valid_co_ids = {co.get("co_id") or co.get("id") for co in valid_cos if isinstance(co, dict)}
                            for co in co_ids:
                                if co not in valid_co_ids:
                                    logger.warning(f"CO ID '{co}' not found in course outcomes for course '{course_id}'.")
                    else:
                        logger.info(f"Course ID '{course_id}' checked via Syllabus API (no explicit match found in search results).")
                elif res.status_code == 404:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Course '{course_id}' was not found in the syllabus system."
                    )
        except HTTPException:
            raise
        except Exception as e:
            logger.warning(f"Could not connect to Syllabus API at {syllabus_url} to validate course '{course_id}': {e}")

    def validate_marks_and_structure(self, paper_dict: Dict[str, Any]):
        """
        Validates all mark sums across sections, main questions, subquestions, and alternatives.
        Ensures strictly positive marks (>0).
        """
        paper_total_marks = paper_dict.get("total_marks", 0)
        if paper_total_marks <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Question Paper total_marks must be greater than 0."
            )

        sections = paper_dict.get("sections", [])
        if not sections:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Question Paper must contain at least one section."
            )

        sum_sections_marks = 0.0

        for s_idx, section in enumerate(sections):
            sec_name = section.get("section_name", f"Section {s_idx + 1}")
            sec_total_marks = section.get("section_total_marks", 0)
            if sec_total_marks <= 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Section '{sec_name}' total_marks must be greater than 0."
                )

            main_questions = section.get("main_questions", [])
            if not main_questions:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Section '{sec_name}' must contain at least one main question."
                )

            sum_main_questions_marks = 0.0

            for q_idx, mq in enumerate(main_questions):
                q_num = mq.get("question_number", f"Q{q_idx + 1}")
                mq_total_marks = mq.get("total_marks", 0)
                if mq_total_marks <= 0:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Main Question '{q_num}' in '{sec_name}' total_marks must be greater than 0."
                    )

                sub_questions = mq.get("sub_questions", [])
                if sub_questions:
                    sum_sub_marks = 0.0
                    for sq in sub_questions:
                        sub_label = sq.get("label", "sub-question")
                        sq_marks = sq.get("marks", 0)
                        if sq_marks <= 0:
                            raise HTTPException(
                                status_code=status.HTTP_400_BAD_REQUEST,
                                detail=f"Sub-question '{sub_label}' under Main Question '{q_num}' must have marks > 0."
                            )
                        sum_sub_marks += sq_marks

                    # Rule 4: sum(sub_question.marks) == main_question.total_marks
                    if round(sum_sub_marks, 2) != round(mq_total_marks, 2):
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail=(
                                f"Validation Error in '{sec_name}', Main Question '{q_num}': "
                                f"Sum of sub-question marks ({sum_sub_marks}) does not equal "
                                f"main question total marks ({mq_total_marks})."
                            )
                        )

                alt = mq.get("alternative_question")
                if alt:
                    alt_marks = alt.get("total_marks", 0)
                    if alt_marks <= 0:
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail=f"Alternative (OR) question under '{q_num}' must have total_marks > 0."
                        )
                    # Rule 5: alternative.total_marks == main_question.total_marks
                    if round(alt_marks, 2) != round(mq_total_marks, 2):
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail=(
                                f"Validation Error in '{sec_name}', Main Question '{q_num}': "
                                f"Alternative (OR) question marks ({alt_marks}) does not equal "
                                f"main question total marks ({mq_total_marks})."
                            )
                        )

                sum_main_questions_marks += mq_total_marks

            # Rule 6: sum(main_question.total_marks) == section.section_total_marks
            if round(sum_main_questions_marks, 2) != round(sec_total_marks, 2):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Validation Error in '{sec_name}': "
                        f"Sum of main question total marks ({sum_main_questions_marks}) does not equal "
                        f"section total marks ({sec_total_marks})."
                    )
                )

            sum_sections_marks += sec_total_marks

        # Rule 7: sum(section.section_total_marks) == question_paper.total_marks
        if round(sum_sections_marks, 2) != round(paper_total_marks, 2):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Validation Error in Question Paper: "
                    f"Sum of section total marks ({sum_sections_marks}) does not equal "
                    f"paper total marks ({paper_total_marks})."
                )
            )

    def extract_all_co_ids(self, paper_dict: Dict[str, Any]) -> List[str]:
        co_ids = []
        for sec in paper_dict.get("sections", []):
            for mq in sec.get("main_questions", []):
                for sq in mq.get("sub_questions", []):
                    co_ids.extend(sq.get("co_ids", []))
                if mq.get("alternative_question"):
                    co_ids.extend(mq["alternative_question"].get("co_ids", []))
        return list(set(co_ids))

    def ensure_uuids(self, paper_dict: Dict[str, Any]) -> Dict[str, Any]:
        """Ensure every entity has a valid UUID if missing."""
        if not paper_dict.get("paper_id"):
            paper_dict["paper_id"] = str(uuid.uuid4())

        for sec in paper_dict.get("sections", []):
            if not sec.get("section_id"):
                sec["section_id"] = str(uuid.uuid4())
            for mq in sec.get("main_questions", []):
                if not mq.get("question_id"):
                    mq["question_id"] = str(uuid.uuid4())
                for sq in mq.get("sub_questions", []):
                    if not sq.get("sub_question_id"):
                        sq["sub_question_id"] = str(uuid.uuid4())
                if mq.get("alternative_question") and not mq["alternative_question"].get("alternative_id"):
                    mq["alternative_question"]["alternative_id"] = str(uuid.uuid4())
        return paper_dict

    async def create_question_paper(self, paper_data: QuestionPaperCreate) -> Dict[str, Any]:
        paper_dict = paper_data.model_dump()
        paper_dict = self.ensure_uuids(paper_dict)

        # Validate marks and hierarchy rules
        self.validate_marks_and_structure(paper_dict)

        # Validate course and COs
        co_ids = self.extract_all_co_ids(paper_dict)
        await self.validate_course_and_cos(paper_dict["course_id"], co_ids)

        now_iso = datetime.now(timezone.utc).isoformat()
        paper_dict["status"] = paper_dict.get("status") or "DRAFT"
        paper_dict["is_deleted"] = False
        paper_dict["created_at"] = now_iso
        paper_dict["updated_at"] = now_iso

        collection = get_question_papers_collection()
        await collection.insert_one(paper_dict)

        # Remove _id added by Motor for response output
        paper_dict.pop("_id", None)
        return paper_dict

    async def get_question_papers(
        self,
        course_id: Optional[str] = None,
        academic_year: Optional[str] = None,
        exam_type: Optional[str] = None,
        status_filter: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        collection = get_question_papers_collection()

        query: Dict[str, Any] = {"is_deleted": False}
        if course_id:
            query["course_id"] = course_id
        if academic_year:
            query["academic_year"] = academic_year
        if exam_type:
            query["exam_type"] = exam_type
        if status_filter:
            query["status"] = status_filter

        cursor = collection.find(query, {"_id": 0})
        papers = await cursor.to_list(length=1000)
        return papers

    async def get_question_paper_by_id(self, paper_id: str) -> Dict[str, Any]:
        collection = get_question_papers_collection()
        paper = await collection.find_one({"paper_id": paper_id, "is_deleted": False}, {"_id": 0})
        if not paper:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Question paper with ID '{paper_id}' not found."
            )
        return paper

    async def update_question_paper(self, paper_id: str, update_data: QuestionPaperUpdate) -> Dict[str, Any]:
        collection = get_question_papers_collection()

        existing = await collection.find_one({"paper_id": paper_id, "is_deleted": False})
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Question paper with ID '{paper_id}' not found."
            )

        update_dict = update_data.model_dump(exclude_unset=True)

        # Merge existing paper dict with update dict for full validation
        merged = {**existing, **update_dict}

        # Ensure UUIDs intact
        merged = self.ensure_uuids(merged)

        # Re-validate marks structure
        self.validate_marks_and_structure(merged)

        # Re-validate course & COs if modified
        if "course_id" in update_dict or "sections" in update_dict:
            co_ids = self.extract_all_co_ids(merged)
            await self.validate_course_and_cos(merged["course_id"], co_ids)

        now_iso = datetime.now(timezone.utc).isoformat()
        merged["updated_at"] = now_iso
        merged.pop("_id", None)

        await collection.replace_one({"paper_id": paper_id}, merged)
        return merged

    async def delete_question_paper(self, paper_id: str) -> Dict[str, Any]:
        collection = get_question_papers_collection()
        existing = await collection.find_one({"paper_id": paper_id, "is_deleted": False})
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Question paper with ID '{paper_id}' not found or already deleted."
            )

        now_iso = datetime.now(timezone.utc).isoformat()
        await collection.update_one(
            {"paper_id": paper_id},
            {"$set": {"is_deleted": True, "updated_at": now_iso}}
        )

        return {"message": f"Question paper '{paper_id}' soft deleted successfully.", "paper_id": paper_id}


question_paper_service = QuestionPaperService()
