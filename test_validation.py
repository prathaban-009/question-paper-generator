import requests

payload = {
    "sections": [{
        "section_id": "b3e944b5-901e-450a-9d93-dc2db7151e36",
        "section_name": "Section A",
        "instructions": "",
        "section_total_marks": 10,
        "number_of_questions": 1,
        "equally_split_marks": False,
        "main_questions": [{
            "question_id": "some-id",
            "question_number": "1",
            "total_marks": 10,
            "is_verified": False,
            "sub_questions": [{
                "sub_question_id": "some-sub-id",
                "label": "i",
                "marks": 10,
                "difficulty": "EASY",
                "co_ids": [],
                "knowledge_level": "K1",
                "question_type": "DESCRIPTIVE",
                "topic_selection": {
                    "mode": "MANUAL",
                    "unit_ids": [],
                    "topic_ids": [],
                    "subtopic_ids": [],
                    "manual_topics": []
                },
                "custom_instruction": "",
                "manual_question_text": "",
                "manual_fields": {}
            }],
            "alternative_question": None,
            "manual_question_text": "",
            "manual_fields": {}
        }],
        "manual_fields": {}
    }],
    "total_marks": 10,
    "difficulty_distribution": {
        "easy_percent": 30,
        "medium_percent": 50,
        "hard_percent": 20
    },
    "section_k_levels": [{
        "section_id": "b3e944b5-901e-450a-9d93-dc2db7151e36",
        "allowed_k_levels": ["K1"],
        "k_level_distribution": {"K1": 100}
    }]
}

try:
    r = requests.post('http://localhost:8000/api/question-papers/auto-distribute-ai', json=payload)
    print("STATUS:", r.status_code)
    print("BODY:", r.text)
except Exception as e:
    print(e)
