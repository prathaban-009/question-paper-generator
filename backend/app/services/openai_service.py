import json
from openai import OpenAI
from app.core.config import settings
from app.schemas.question import QuestionRequest, QuestionPaperResponse, QuestionItem

class OpenAIService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.client = OpenAI(api_key=self.api_key) if self.api_key else None

    def generate_question_paper(self, request: QuestionRequest) -> QuestionPaperResponse:
        """
        Generate structured question paper using OpenAI API.
        Falls back to mock data if API key is not configured yet.
        """
        if not self.client:
            return self._mock_generation(request)

        prompt = f"""
You are an expert academic professor. Generate a high-quality university exam question paper.
Subject: {request.subject}
Topic Focus: {request.topic or 'Full Syllabus'}
Difficulty: {request.difficulty}
Total Marks: {request.total_marks}
Part A Questions (2 marks each): {request.num_part_a_questions}
Part B Questions (10 marks each): {request.num_part_b_questions}

Respond strictly in valid JSON with format:
{{
  "title": "Question Paper for {request.subject}",
  "subject": "{request.subject}",
  "total_marks": {request.total_marks},
  "questions": [
    {{
      "id": 1,
      "part": "Part A",
      "marks": 2,
      "question_text": "Sample short question...",
      "bloom_taxonomy_level": "Remember"
    }}
  ]
}}
"""
        response = self.client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=[
                {"role": "system", "content": "You are a professional question paper generator."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.7,
        )

        content = response.choices[0].message.content
        data = json.loads(content)
        return QuestionPaperResponse(**data)

    def _mock_generation(self, request: QuestionRequest) -> QuestionPaperResponse:
        questions = []
        q_id = 1
        for i in range(request.num_part_a_questions):
            questions.append(QuestionItem(
                id=q_id,
                part="Part A",
                marks=2,
                question_text=f"Define the key principles of {request.subject} related to concept #{i+1}.",
                bloom_taxonomy_level="Remember"
            ))
            q_id += 1

        for i in range(request.num_part_b_questions):
            questions.append(QuestionItem(
                id=q_id,
                part="Part B",
                marks=10,
                question_text=f"Explain in detail the architecture and implementation of {request.subject} topic #{i+1} with diagrams.",
                bloom_taxonomy_level="Analyze"
            ))
            q_id += 1

        return QuestionPaperResponse(
            title=f"Examination Paper - {request.subject}",
            subject=request.subject,
            total_marks=request.total_marks,
            questions=questions
        )

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict:
        """
        Generic helper to generate strict JSON using the OpenAI API.
        """
        if not self.client:
            raise ValueError("OPENAI_API_KEY is not configured.")

        response = self.client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.7,
        )

        content = response.choices[0].message.content
        return json.loads(content)

openai_service = OpenAIService()
