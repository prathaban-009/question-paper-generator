import React from 'react';
import { Eye, Save, X } from 'lucide-react';

export default function QuestionPaperPreview({ paper, onClose, onGenerate, isSaving }) {
  
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '2rem' }}>
      <div style={{ background: 'white', color: '#111827', borderRadius: '8px', width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, background: 'white', zIndex: 10 }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#111827' }}>
            <Eye size={24} /> Review & Generate
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 0.5rem 0', color: '#111827' }}>{paper.title}</h1>
            <div style={{ fontSize: '1.125rem', color: '#374151', marginBottom: '0.25rem' }}>{paper.department_name}</div>
            <div style={{ color: '#4b5563' }}>
              Date: {paper.exam_date} | Max Marks: {paper.total_marks} | Duration: {paper.duration_minutes} Mins
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {paper.sections.map((section, sIdx) => (
              <div key={section.frontendId || section.section_id || sIdx} style={{ borderBottom: sIdx < paper.sections.length - 1 ? '1px dashed #d1d5db' : 'none', paddingBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', textAlign: 'center', margin: '0 0 1rem 0' }}>{section.section_name}</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {section.main_questions.map((mq, qIdx) => (
                    <div key={mq.frontendId || mq.question_id || qIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                        <div>Q{mq.question_number}.</div>
                        <div>({mq.total_marks} Marks)</div>
                      </div>
                      
                      <div style={{ paddingLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {mq.sub_questions.map((sq, sqIdx) => (
                          <div key={sq.frontendId || sq.sub_question_id || sqIdx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>({String.fromCharCode(97 + sqIdx)}) [CO: {sq.co_ids.join(', ')}] [Level: {sq.knowledge_level}] 
                              <span style={{ color: '#6b7280', fontStyle: 'italic', marginLeft: '0.5rem' }}>
                                (Topics: {sq.topic_selection?.topic_ids?.join(', ') || 'None'})
                              </span>
                            </div>
                            <div>({sq.marks})</div>
                          </div>
                        ))}
                      </div>

                      {mq.alternative_question && (
                        <div style={{ paddingLeft: '1rem', marginTop: '0.5rem', borderLeft: '2px solid #e5e7eb' }}>
                          <div style={{ fontWeight: 'bold', color: '#6b7280', marginBottom: '0.5rem', textAlign: 'center' }}>OR</div>
                          <div style={{ paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {mq.alternative_question.sub_questions.map((sq, sqIdx) => (
                              <div key={sq.frontendId || sq.sub_question_id || sqIdx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <div>({String.fromCharCode(97 + sqIdx)}) [CO: {sq.co_ids.join(', ')}] [Level: {sq.knowledge_level}]</div>
                                <div>({sq.marks})</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', padding: '1.5rem', borderTop: '1px solid #e5e7eb', background: '#f9fafb', position: 'sticky', bottom: 0 }}>
          <button 
            onClick={onClose}
            disabled={isSaving}
            style={{ padding: '0.75rem 1.5rem', background: 'white', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}
          >
            Cancel
          </button>
          
          <button 
            onClick={onGenerate}
            disabled={isSaving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
          >
            <Save size={18} /> {isSaving ? 'Generating...' : 'Confirm & Generate'}
          </button>
        </div>

      </div>
    </div>
  );
}
