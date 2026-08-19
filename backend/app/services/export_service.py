import io
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

class ExportService:
    def generate_docx(self, paper: dict) -> io.BytesIO:
        doc = Document()
        
        # Heading
        title = doc.add_heading(paper.get('title', 'Question Paper'), 0)
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        # Meta info
        meta_para = doc.add_paragraph()
        meta_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        meta_para.add_run(f"Course: {paper.get('course_id', 'N/A')} - {paper.get('assessment_alias', 'N/A')}\n")
        meta_para.add_run(f"Max Marks: {paper.get('total_marks', 'N/A')} | Duration: {paper.get('exam_date', 'N/A')}")
        
        doc.add_page_break()

        for section in paper.get("sections", []):
            sec_heading = doc.add_heading(section.get('section_name', 'Section'), level=1)
            
            # Sub-heading for Section Marks
            doc.add_paragraph(f"Answer all questions. ({section.get('number_of_questions', 0)} x {section.get('section_total_marks', 0) / max(1, section.get('number_of_questions', 1))} = {section.get('section_total_marks', 0)} Marks)")
            
            for q_idx, mq in enumerate(section.get("main_questions", [])):
                q_num = mq.get("question_number", f"{q_idx + 1}")
                
                if mq.get("sub_questions"):
                    doc.add_paragraph(f"Q{q_num}.")
                    for sq in mq.get("sub_questions", []):
                        p = doc.add_paragraph(style='List Number')
                        # In word, 'List Number' handles the indent, we just add the text
                        p.add_run(f"{sq.get('question_text', '')} ")
                        
                        # Add marks aligned right
                        marks_run = p.add_run(f"[{sq.get('marks', '')}]")
                        marks_run.bold = True
                else:
                    p = doc.add_paragraph(f"Q{q_num}. {mq.get('question_text', '')} ")
                    marks_run = p.add_run(f"[{mq.get('total_marks', '')}]")
                    marks_run.bold = True
                
                # Check for alternative question
                alt_q = mq.get("alternative_question")
                if alt_q:
                    or_para = doc.add_paragraph("OR")
                    or_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    or_para.runs[0].bold = True
                    
                    if alt_q.get("sub_questions"):
                        doc.add_paragraph(f"Q{q_num} (Alt).")
                        for sq in alt_q.get("sub_questions", []):
                            p = doc.add_paragraph(style='List Number')
                            p.add_run(f"{sq.get('question_text', '')} ")
                            marks_run = p.add_run(f"[{sq.get('marks', '')}]")
                            marks_run.bold = True
                    else:
                        p = doc.add_paragraph(f"Q{q_num} (Alt). {alt_q.get('question_text', '')} ")
                        marks_run = p.add_run(f"[{alt_q.get('total_marks', '')}]")
                        marks_run.bold = True
                
                doc.add_paragraph("") # Space between questions

        # Save to memory stream
        file_stream = io.BytesIO()
        doc.save(file_stream)
        file_stream.seek(0)
        
        return file_stream

export_service = ExportService()
