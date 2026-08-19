import requests
import sys
import os
from dotenv import load_dotenv

# Load environment variables from backend/.env if it exists
load_dotenv()

def import_syllabus(course_code: str):
    base_url = os.environ.get("EXTERNAL_SYLLABUS_API_URL", "http://172.16.157.3:8000/api/syllabus")
    external_api = f"{base_url}/{course_code}"
    local_api = os.environ.get("LOCAL_SYLLABUS_API_URL", "http://localhost:8000/api/local-syllabus/")
    
    print(f"Fetching {course_code} from {external_api}...")
    try:
        res = requests.get(external_api, timeout=10)
        res.raise_for_status()
        data = res.json()
    except Exception as e:
        print(f"Failed to fetch data from external API: {e}")
        return

    # Extract Course Data
    course_info = data.get("course", {})
    title = course_info.get("title", "Unknown Title")
    code = course_info.get("code", course_code)
    regulation = course_info.get("regulation") or "N/A"
    
    # Extract Course Outcomes
    cos = []
    for out in data.get("outcomes", []):
        cos.append({
            "id": out.get("code", "UNKNOWN_CO"),
            "description": out.get("description", out.get("statement", ""))
        })
        
    # Extract Units & Topics
    parsed_units = []
    for u in data.get("units", []):
        parsed_topics = []
        for t in u.get("topics", []):
            topic_name = t.get("title") or t.get("name") or "Unnamed Topic"
            parsed_topics.append({
                "id": t.get("id", ""),
                "name": topic_name
            })
            
        unit_name = u.get("title") or u.get("name") or f"Unit {u.get('unit_number', len(parsed_units)+1)}"
        parsed_units.append({
            "id": u.get("id", ""),
            "unit_name": unit_name,
            "topics": parsed_topics,
            "course_outcomes": [] # Initialize empty
        })
        
    # Attach all Course Outcomes to the first unit 
    # (Our question_context_service will aggregate them globally)
    if parsed_units and cos:
        parsed_units[0]["course_outcomes"] = cos
        
    # Build LocalSyllabusCreate payload
    payload = {
        "syllabus_title": title,
        "course_code": code,
        "course_name": title,
        "regulation": regulation,
        "number_of_units": len(parsed_units),
        "units": parsed_units,
        "status": "CONFIRMED"
    }
    
    print(f"Sending transformed data to local database at {local_api}...")
    try:
        post_res = requests.post(local_api, json=payload, timeout=5)
        post_res.raise_for_status()
        print(f"Successfully imported {course_code} into local syllabus database!")
    except Exception as e:
        print(f"Failed to post data to local API: {e}")
        if 'post_res' in locals():
            print(f"Response: {post_res.text}")

if __name__ == "__main__":
    target_course = sys.argv[1] if len(sys.argv) > 1 else "CS3501"
    import_syllabus(target_course)
