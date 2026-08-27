import uuid
from typing import List, Dict, Any
import asyncio
from app.schemas.question_paper import (
    AutoDistributeRequest, 
    Section, 
    MainQuestion, 
    SubQuestion, 
    TopicSelection,
    DifficultyLevel,
    KnowledgeLevel,
    TopicMode
)
from app.services.openai_service import openai_service
import json

class AIDistributionService:
    async def distribute_questions(self, request: AutoDistributeRequest) -> List[Section]:
        course_context = request.course_context or {}
        syllabus = course_context.get("syllabus", {})
        
        # We process each section by building a schema for the LLM
        # The user can either do this in parallel or sequentially. We will do it sequentially to avoid rate limits on standard tier keys, but we'll optimize the prompt to do it all at once if possible.
        # Actually doing it all at once is best because it guarantees no duplication across sections!
        
        system_prompt = """
You are an expert academic professor. You are tasked with generating a high-quality university exam question paper based on the provided syllabus context and strict user constraints.
You must return the ENTIRE question paper structure in a strict JSON format matching exactly the schema provided.

Rules for generation:
1. Distribute questions evenly across the provided syllabus units/topics.
2. Ensure you adhere to the Global Difficulty Distribution requested (Easy/Medium/Hard).
3. Ensure you adhere strictly to the allowed Knowledge Levels (Bloom's Taxonomy e.g. K1, K2, K3) for EACH section.
4. Each SubQuestion must have actual question text relevant to the course, assigned marks, difficulty, and knowledge level.
5. If a section requires an "OR" Alternative Question (e.g. choice-based), you must generate it with identical marks and difficulty/K-level as the main question.
        """
        
        # Build schema instructions
        schema_instruction = {
            "sections": [
                {
                    "section_id": "string",
                    "main_questions": [
                        {
                            "question_id": "string",
                            "question_number": "string",
                            "total_marks": "float",
                            "sub_questions": [
                                {
                                    "sub_question_id": "string",
                                    "label": "a",
                                    "marks": "float",
                                    "difficulty": "EASY/MEDIUM/HARD",
                                    "knowledge_level": "K1/K2/K3/K4/K5/K6",
                                    "question_type": "DESCRIPTIVE",
                                    "manual_question_text": "string (the actual question)",
                                    "co_ids": ["string (e.g. CO1)"]
                                }
                            ],
                            "alternative_question": None # Or a dict with 'alternative_id', 'total_marks', 'sub_questions' if required
                        }
                    ]
                }
            ]
        }
        
        # Build the user prompt
        user_prompt = {
            "course_syllabus": syllabus,
            "global_difficulty_distribution_percent": request.difficulty_distribution.dict() if request.difficulty_distribution else None,
            "section_knowledge_level_constraints": [s.dict() for s in request.section_k_levels] if request.section_k_levels else None,
            "sections_to_fill": [],
            "expected_output_json_schema": schema_instruction
        }
        
        global_q_num = 1
        for sec in request.sections:
            num_q = sec.number_of_questions
            if num_q <= 0:
                num_q = len(sec.main_questions) if sec.main_questions else 1
            
            marks_per_q = round(sec.section_total_marks / num_q, 2) if num_q > 0 else 0
            
            # Identify if this section should have alternatives (usually high mark sections have internal choice)
            # We'll just ask the AI to generate it if the user had it in the schema, but we'll default to False for simplicity unless specified
            
            user_prompt["sections_to_fill"].append({
                "section_id": sec.section_id,
                "section_name": sec.section_name,
                "number_of_main_questions": num_q,
                "marks_per_main_question": marks_per_q
            })

        print("Calling OpenAI API for Auto-Distribution...")
        
        try:
            # We use generate_json to get the structured output
            response_json = await openai_service.generate_json(system_prompt, json.dumps(user_prompt, indent=2))
            
            generated_sections = response_json.get("sections", [])
            
            # Map the response back to our models
            distributed_sections = []
            
            for original_sec in request.sections:
                matched_ai_sec = next((s for s in generated_sections if s.get("section_id") == original_sec.section_id), None)
                if not matched_ai_sec:
                    # Fallback if AI missed a section
                    distributed_sections.append(original_sec)
                    continue
                
                main_questions = []
                for mq_data in matched_ai_sec.get("main_questions", []):
                    # parse sub questions
                    sub_qs = []
                    for sq_data in mq_data.get("sub_questions", []):
                        sub_qs.append(SubQuestion(
                            sub_question_id=sq_data.get("sub_question_id") or str(uuid.uuid4()),
                            label=sq_data.get("label", "a"),
                            marks=sq_data.get("marks", 0),
                            difficulty=DifficultyLevel(sq_data.get("difficulty", "MEDIUM")),
                            knowledge_level=KnowledgeLevel(sq_data.get("knowledge_level", "K2")),
                            question_type=sq_data.get("question_type", "DESCRIPTIVE"),
                            manual_question_text=sq_data.get("manual_question_text", "No text generated."),
                            co_ids=sq_data.get("co_ids", [])
                        ))
                    
                    alt_q = None
                    if mq_data.get("alternative_question"):
                        alt_data = mq_data.get("alternative_question")
                        alt_sub_qs = []
                        for sq_data in alt_data.get("sub_questions", []):
                            alt_sub_qs.append(SubQuestion(
                                sub_question_id=sq_data.get("sub_question_id") or str(uuid.uuid4()),
                                label=sq_data.get("label", "a"),
                                marks=sq_data.get("marks", 0),
                                difficulty=DifficultyLevel(sq_data.get("difficulty", "MEDIUM")),
                                knowledge_level=KnowledgeLevel(sq_data.get("knowledge_level", "K2")),
                                question_type=sq_data.get("question_type", "DESCRIPTIVE"),
                                manual_question_text=sq_data.get("manual_question_text", "No text generated."),
                                co_ids=sq_data.get("co_ids", [])
                            ))
                        alt_q = {
                            "alternative_id": alt_data.get("alternative_id") or str(uuid.uuid4()),
                            "type": "OR",
                            "total_marks": alt_data.get("total_marks", 0),
                            "sub_questions": alt_sub_qs
                        }
                    
                    mq = MainQuestion(
                        question_id=mq_data.get("question_id") or str(uuid.uuid4()),
                        question_number=str(global_q_num),
                        total_marks=mq_data.get("total_marks", 0),
                        is_verified=True,
                        sub_questions=sub_qs,
                        alternative_question=alt_q
                    )
                    global_q_num += 1
                    main_questions.append(mq)
                
                original_sec.main_questions = main_questions
                distributed_sections.append(original_sec)
            
            return distributed_sections
            
        except Exception as e:
            print(f"AI Generation Failed: {e}")
            # If AI fails, we must raise or return empty
            raise ValueError(f"AI Generation failed: {str(e)}")

    async def regenerate_question(self, request: Any) -> MainQuestion:
        system_prompt = """
You are an academic professor. Regenerate a SINGLE main question based on the user's constraints. 
CRITICAL INSTRUCTIONS:
1. BLOOM'S TAXONOMY: You MUST strictly adhere to the provided knowledge_level (K1-K6).
   - K1 (Remember): Define, List, State, Identify
   - K2 (Understand): Explain, Describe, Summarize, Discuss
   - K3 (Apply): Solve, Apply, Calculate, Demonstrate
   - K4 (Analyze): Analyze, Compare, Contrast, Differentiate
   - K5 (Evaluate): Evaluate, Assess, Justify, Recommend
   - K6 (Create): Design, Formulate, Propose, Create
2. MARKS: The complexity, depth, and expected length of the answer MUST scale with the `marks` provided for the question. A 2-mark question should be brief, while a 10-mark question should require extensive detail or complex problem-solving.
3. SYLLABUS ALIGNMENT: You MUST base the question strictly on the provided `course_context` (units and topics).
4. MISSING CONTEXT: If the CO (Course Outcome) or topic assigned to this question is null or empty, you MUST logically infer and assign a relevant topic/unit from the syllabus to ensure appropriate weightage.
5. JSON STRUCTURE: Return strict JSON matching the expected output schema.
        """
        
        user_prompt = {
            "course_context": request.course_context,
            "target_question_structure": request.target_question.dict(),
            "custom_instruction": request.custom_instruction,
            "difficulty_override": request.difficulty_override,
            "k_level_override": request.k_level_override,
            "existing_paper_context_to_avoid_duplicates": [s.dict() for s in request.paper_context],
            "expected_output_json_schema": {
                "question_number": "string",
                "total_marks": "float",
                "sub_questions": [
                    {
                        "label": "a",
                        "marks": "float",
                        "difficulty": "EASY/MEDIUM/HARD",
                        "knowledge_level": "K1/K2/K3/K4/K5/K6",
                        "manual_question_text": "string (the new question)",
                        "co_ids": ["CO1"]
                    }
                ]
            }
        }
        
        try:
            response_json = await openai_service.generate_json(system_prompt, json.dumps(user_prompt, indent=2))
            
            mq = request.target_question
            
            sub_qs = []
            for sq_data in response_json.get("sub_questions", []):
                sub_qs.append(SubQuestion(
                    sub_question_id=str(uuid.uuid4()),
                    label=sq_data.get("label", "a"),
                    marks=sq_data.get("marks", 0),
                    difficulty=DifficultyLevel(sq_data.get("difficulty", "MEDIUM")),
                    knowledge_level=KnowledgeLevel(sq_data.get("knowledge_level", "K2")),
                    question_type="DESCRIPTIVE",
                    manual_question_text=sq_data.get("manual_question_text", "No text generated."),
                    co_ids=sq_data.get("co_ids", [])
                ))
            
            mq.sub_questions = sub_qs
            return mq
        except Exception as e:
            print(f"AI Regeneration Failed: {e}")
    async def generate_paper_content(self, request: Any) -> List[Section]:
        system_prompt = """
You are an expert academic professor. Your task is to generate the textual content for an exam question paper based on the exact structure provided.
CRITICAL INSTRUCTIONS:
1. BLOOM'S TAXONOMY: You MUST strictly adhere to the provided knowledge_level (K1-K6).
   - K1 (Remember): Define, List, State, Identify
   - K2 (Understand): Explain, Describe, Summarize, Discuss
   - K3 (Apply): Solve, Apply, Calculate, Demonstrate
   - K4 (Analyze): Analyze, Compare, Contrast, Differentiate
   - K5 (Evaluate): Evaluate, Assess, Justify, Recommend
   - K6 (Create): Design, Formulate, Propose, Create
2. MARKS: The complexity, depth, and expected length of the answer MUST scale with the `marks` provided for the question. A 2-mark question should be brief, while a 10-mark question should require extensive detail or complex problem-solving.
3. SYLLABUS ALIGNMENT: You MUST base the question strictly on the provided `course_context` (units and topics).
4. MISSING CONTEXT: If the CO (Course Outcome) or topic assigned to a particular question is null or empty, you MUST logically infer and assign a relevant topic/unit from the syllabus to ensure appropriate weightage and distribution across the overall question paper.
5. JSON STRUCTURE: The output MUST be a strict JSON matching the input sections array exactly, but with `manual_question_text` filled in with high-quality academic questions.
        """
        
        user_prompt = {
            "course_context": request.course_context,
            "sections_to_populate": [s.dict() for s in request.sections],
            "expected_output_json_schema": {
                "sections": [
                    {
                        "section_id": "string",
                        "main_questions": [
                            {
                                "question_id": "string",
                                "sub_questions": [
                                    {
                                        "sub_question_id": "string",
                                        "manual_question_text": "string (the generated question text)"
                                    }
                                ],
                                "alternative_question": {
                                    "alternative_id": "string",
                                    "sub_questions": [
                                        {
                                            "sub_question_id": "string",
                                            "manual_question_text": "string (the generated question text)"
                                        }
                                    ]
                                }
                            }
                        ]
                    }
                ]
            }
        }
        
        try:
            print("Calling OpenAI API for Content Generation...")
            response_json = await openai_service.generate_json(system_prompt, json.dumps(user_prompt, indent=2))
            
            # Map generated texts back to the original sections
            generated_sections = response_json.get("sections", [])
            
            # Quick lookup map for O(1) text retrieval
            text_map = {}
            for ai_sec in generated_sections:
                for ai_mq in ai_sec.get("main_questions", []):
                    for ai_sq in ai_mq.get("sub_questions", []):
                        text_map[ai_sq.get("sub_question_id")] = ai_sq.get("manual_question_text", "")
                    if ai_mq.get("alternative_question"):
                        for ai_alt_sq in ai_mq["alternative_question"].get("sub_questions", []):
                            text_map[ai_alt_sq.get("sub_question_id")] = ai_alt_sq.get("manual_question_text", "")
            
            populated_sections = []
            for sec in request.sections:
                for mq in sec.main_questions:
                    # Update main sub-questions
                    for sq in mq.sub_questions:
                        if not sq.manual_question_text or sq.manual_question_text == "No text generated.":
                            sq.manual_question_text = text_map.get(sq.sub_question_id, sq.manual_question_text)
                    
                    # Update alternative sub-questions
                    if mq.alternative_question:
                        for alt_sq in mq.alternative_question.sub_questions:
                            if not alt_sq.manual_question_text or alt_sq.manual_question_text == "No text generated.":
                                alt_sq.manual_question_text = text_map.get(alt_sq.sub_question_id, alt_sq.manual_question_text)
                populated_sections.append(sec)
                
            return populated_sections
        except Exception as e:
            print(f"AI Content Generation Failed: {e}")
            raise ValueError(f"AI Content Generation failed: {str(e)}")

ai_distribution_service = AIDistributionService()
