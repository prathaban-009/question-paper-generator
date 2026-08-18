import React from 'react';
import { Trash2, PlusCircle } from 'lucide-react';
import SubQuestionList from './SubQuestionList';

export default function AlternativeQuestionCard({ 
  alternativeQuestion, 
  updateAlternative, 
  deleteAlternative,
  addAlternativeSubQuestion,
  updateAlternativeSubQuestion,
  deleteAlternativeSubQuestion,
  getSubQuestionLabel,
  courseContext 
}) {
  return (
    <div style={{ padding: '1.5rem', background: '#fffbeb', borderRadius: '8px', border: '2px dashed #f59e0b', marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h4 style={{ margin: 0, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#d97706', fontSize: '1.1rem' }}>
          <span>──────── OR ALTERNATIVE ────────</span>
        </h4>
        <button onClick={deleteAlternative} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Trash2 size={16} /> Remove OR
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#92400e' }}>Alternative Question Total Marks</label>
          <input 
            type="number" 
            placeholder="Marks"
            value={alternativeQuestion.total_marks} 
            onChange={e => updateAlternative('total_marks', parseFloat(e.target.value) || 0)}
            style={{ width: '200px', padding: '0.5rem', border: '1px solid #fcd34d', borderRadius: '4px' }}
          />
        </div>
      </div>

      <SubQuestionList 
        subQuestions={alternativeQuestion.sub_questions || []}
        getSubQuestionLabel={getSubQuestionLabel}
        updateSubQuestion={(subIndex, field, value) => updateAlternativeSubQuestion(subIndex, field, value)}
        deleteSubQuestion={(subIndex) => deleteAlternativeSubQuestion(subIndex)}
        courseContext={courseContext}
      />

      <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
        <button onClick={addAlternativeSubQuestion} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#fef3c7', color: '#d97706', border: '1px solid #fde68a', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
          <PlusCircle size={16} /> Add OR Subquestion
        </button>
      </div>
    </div>
  );
}
