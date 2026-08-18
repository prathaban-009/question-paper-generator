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

class AIDistributionService:
    async def distribute_questions(self, request: AutoDistributeRequest) -> List[Section]:
        # Simulate an AI thinking delay for UI effect (and representing a real LLM call)
        await asyncio.sleep(2)
        
        course_context = request.course_context or {}
        syllabus = course_context.get("syllabus", {})
        units = syllabus.get("units", [])
        
        unit_idx = 0
        global_q_number = 1
        
        distributed_sections = []
        
        for sec in request.sections:
            num_q = sec.number_of_questions
            if num_q <= 0:
                if sec.main_questions:
                    num_q = len(sec.main_questions)
                else:
                    num_q = 1
            
            marks_per_q = round(sec.section_total_marks / num_q, 2) if num_q > 0 else 0
            
            main_questions = []
            
            for _ in range(num_q):
                unit_ids = []
                if units:
                    unit_ids = [units[unit_idx % len(units)].get("id")]
                    unit_idx += 1
                
                # We can inject some "AI" logic here to pick difficulty/knowledge level based on unit text, etc.
                # For now, we mock the intelligence by cycling through levels
                k_levels = [KnowledgeLevel.K1, KnowledgeLevel.K2, KnowledgeLevel.K3]
                k_level = k_levels[global_q_number % len(k_levels)]
                
                sq = SubQuestion(
                    sub_question_id=str(uuid.uuid4()),
                    label="a",
                    marks=marks_per_q,
                    difficulty=DifficultyLevel.MEDIUM,
                    knowledge_level=k_level,
                    question_type="DESCRIPTIVE",
                    topic_selection=TopicSelection(
                        mode=TopicMode.MANUAL,
                        unit_ids=unit_ids,
                        topic_ids=[],
                        subtopic_ids=[],
                        manual_topics=[]
                    )
                )
                
                mq = MainQuestion(
                    question_id=str(uuid.uuid4()),
                    question_number=str(global_q_number),
                    total_marks=marks_per_q,
                    is_verified=True,
                    sub_questions=[sq],
                    alternative_question=None
                )
                
                main_questions.append(mq)
                global_q_number += 1
                
            sec.main_questions = main_questions
            distributed_sections.append(sec)
            
        return distributed_sections

ai_distribution_service = AIDistributionService()
