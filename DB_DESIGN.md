# Database Schema Documentation

This document describes the current state of the backend database schema, based on the Pydantic models mapping to the MongoDB collections.

## 1. Question Papers (`QuestionPaperBase`)
This is the core structure for saved Question Papers, mapped in `app/schemas/question_paper.py`.

### Document Structure:
- `paper_id` (str): Unique identifier (UUID).
- `course_id` (str): e.g., '21ASO304T'.
- `exam_type` (str): Exam type identifier (e.g., 'Internal Assessment 1').
- `academic_year` (str): Academic year string.
- `title` (str): Question Paper title.
- `assessment_alias` (str): Internal friendly name.
- `department_name` (str), `branch` (str), `year` (str), `semester` (str).
- `exam_date` (str): Exam execution date.
- `faculty_name` (str), `created_by` (str).
- `total_marks` (float): Total marks allocated for the entire paper.
- `duration_minutes` (int): Duration.
- `status` (str): Currently defaults to `"DRAFT"`.
- `sections` (List[Section]): The hierarchical body of the paper.

### Section Model:
- `section_id` (str)
- `section_name` (str): e.g., "Section A"
- `instructions` (str): Optional text
- `section_total_marks` (float)
- `number_of_questions` (int)
- `equally_split_marks` (bool)
- `main_questions` (List[MainQuestion]): The actual questions belonging to the section.

### MainQuestion Model:
- `question_id` (str)
- `question_number` (str): e.g., "1" or "Q1"
- `total_marks` (float)
- `is_verified` (bool): Mathematical validation flag.
- `sub_questions` (List[SubQuestion])
- `alternative_question` (AlternativeQuestion): Contains a nested list of `SubQuestion` elements with an `"OR"` type.
- `manual_question_text` (str): If a question doesn't have sub-questions, it can be described here.

### SubQuestion Model:
- `sub_question_id` (str)
- `label` (str): "a", "b", "i", "ii".
- `marks` (float)
- `difficulty` (Enum: EASY, MEDIUM, HARD)
- `knowledge_level` (Enum: K1-K6)
- `co_ids` (List[str]): Course outcomes linked to this question.
- `manual_question_text` (str): The actual generated text from the LLM.

---

## 2. Local Syllabus (`LocalSyllabusBase`)
Defines the configured course syllabus, mapped in `app/schemas/local_syllabus.py`.

### Document Structure:
- `_id` / `id` (str)
- `syllabus_title` (str)
- `course_code` (str)
- `course_name` (str)
- `regulation` (str)
- `number_of_units` (int)
- `status` (str): "DRAFT" or "CONFIRMED".
- `units` (List[UnitConfig]): The individual course units.

### UnitConfig Model:
- `id` (str)
- `unit_name` (str)
- `topics` (List[TopicConfig]): Nested topic objects (id, name).
- `course_outcomes` (List[UnitCourseOutcome]): Course outcome definitions assigned to the unit.

---

## 3. General Question Formats (`QuestionRequest` / `QuestionItem`)
Defined in `app/schemas/question.py`, this acts as a lightweight standalone Question representation (e.g. for standalone generation endpoints outside the full Question Paper hierarchy).

- `subject` (str), `topic` (str)
- `difficulty` (str)
- `total_marks` (int)
- `num_part_a_questions`, `num_part_b_questions` (int)
