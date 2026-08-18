import React from 'react';
import SubQuestionList from './SubQuestionList';
import AlternativeQuestionCard from './AlternativeQuestionCard';
import { ArrowUp, ArrowDown, Trash2, PlusCircle, CheckCircle } from 'lucide-react';

export default function MainQuestionCard({
  mainQuestion,
  sectionIndex,
  questionIndex,
  questionNumber,
  moveMainQuestion,
  deleteMainQuestion,
  updateMainQuestion,
  addSubQuestion,
  updateSubQuestion,
  deleteSubQuestion,
  toggleAlternative,
  updateAlternative,
  addAlternativeSubQuestion,
  updateAlternativeSubQuestion,
  deleteAlternativeSubQuestion,
  getSubQuestionLabel,
  courseContext
}) {
  const handleVerify = () => {
    if (mainQuestion.total_marks <= 0) {
      alert(`Validation Failed: Main Question total marks must be strictly greater than 0.`);
      return;
    }

    let totalSubMarks = 0;
    if (mainQuestion.sub_questions && mainQuestion.sub_questions.length > 0) {
      for (const sq of mainQuestion.sub_questions) {
        if ((parseFloat(sq.marks) || 0) <= 0) {
          alert(`Validation Failed: All sub-questions must have marks strictly greater than 0.`);
          return;
        }
      }
      totalSubMarks = mainQuestion.sub_questions.reduce((sum, sq) => sum + (parseFloat(sq.marks) || 0), 0);
    }
    
    if (totalSubMarks !== mainQuestion.total_marks) {
      alert(`Validation Failed: Sum of sub-question marks (${totalSubMarks}) does not equal the Main Question total marks (${mainQuestion.total_marks}).`);
      return;
    }
    
    if (mainQuestion.alternative_question) {
      if (mainQuestion.alternative_question.total_marks !== mainQuestion.total_marks) {
        alert(`Validation Failed: OR Alternative marks (${mainQuestion.alternative_question.total_marks}) does not equal the Main Question total marks (${mainQuestion.total_marks}).`);
        return;
      }
      
      if (mainQuestion.alternative_question.sub_questions && mainQuestion.alternative_question.sub_questions.length > 0) {
        let altTotal = 0;
        for (const sq of mainQuestion.alternative_question.sub_questions) {
          if ((parseFloat(sq.marks) || 0) <= 0) {
            alert(`Validation Failed: All OR Alternative sub-questions must have marks strictly greater than 0.`);
            return;
          }
          altTotal += (parseFloat(sq.marks) || 0);
        }
        
        if (altTotal !== mainQuestion.alternative_question.total_marks) {
           alert(`Validation Failed: OR Alternative sub-question sum (${altTotal}) does not equal Alternative total marks (${mainQuestion.alternative_question.total_marks}).`);
           return;
        }
      }
    }
    
    updateMainQuestion(sectionIndex, questionIndex, 'is_verified', true);
  };

  const isVerified = mainQuestion.is_verified;

  return (
    <div style={{ border: `2px solid ${isVerified ? '#10b981' : '#f59e0b'}`, borderRadius: '8px', marginBottom: '1rem', background: '#ffffff', overflow: 'hidden' }}>
      <div style={{ background: isVerified ? '#d1fae5' : '#fef3c7', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${isVerified ? '#34d399' : '#fcd34d'}` }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', color: isVerified ? '#065f46' : '#92400e' }}>
          Question {questionNumber} 
          {isVerified && <CheckCircle size={16} />}
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button onClick={() => moveMainQuestion(sectionIndex, questionIndex, -1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563' }} title="Move Up"><ArrowUp size={18} /></button>
          <button onClick={() => moveMainQuestion(sectionIndex, questionIndex, 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563' }} title="Move Down"><ArrowDown size={18} /></button>
          <button onClick={() => deleteMainQuestion(sectionIndex, questionIndex)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Delete Question"><Trash2 size={18} /></button>
        </div>
      </div>

      <div style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Main Question Total Marks</label>
            <input 
              type="number" 
              value={mainQuestion.total_marks} 
              onChange={e => {
                updateMainQuestion(sectionIndex, questionIndex, 'total_marks', parseFloat(e.target.value) || 0);
                updateMainQuestion(sectionIndex, questionIndex, 'is_verified', false);
              }}
              style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px', width: '200px' }}
            />
          </div>
          
          <button
            onClick={handleVerify}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', background: isVerified ? '#059669' : '#d97706', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {isVerified ? 'Verified' : 'Verify Question'}
          </button>
        </div>

        <SubQuestionList 
          subQuestions={mainQuestion.sub_questions}
          getSubQuestionLabel={getSubQuestionLabel}
          updateSubQuestion={(subIndex, field, value) => {
            updateSubQuestion(sectionIndex, questionIndex, subIndex, field, value);
            updateMainQuestion(sectionIndex, questionIndex, 'is_verified', false);
          }}
          deleteSubQuestion={(subIndex) => deleteSubQuestion(sectionIndex, questionIndex, subIndex)}
          courseContext={courseContext}
        />

        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => addSubQuestion(sectionIndex, questionIndex)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}
          >
            <PlusCircle size={16} /> Add Subquestion
          </button>
          
          <button 
            onClick={() => toggleAlternative(sectionIndex, questionIndex)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: mainQuestion.alternative_question ? '#fee2e2' : '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', color: mainQuestion.alternative_question ? '#b91c1c' : '#111827' }}
          >
            <PlusCircle size={16} /> {mainQuestion.alternative_question ? 'Remove OR Alternative' : 'Add OR Alternative'}
          </button>
        </div>

        {mainQuestion.alternative_question && (
          <AlternativeQuestionCard 
            alternativeQuestion={mainQuestion.alternative_question}
            updateAlternative={(field, value) => {
              updateAlternative(sectionIndex, questionIndex, field, value);
              updateMainQuestion(sectionIndex, questionIndex, 'is_verified', false);
            }}
            addAlternativeSubQuestion={() => addAlternativeSubQuestion(sectionIndex, questionIndex)}
            updateAlternativeSubQuestion={(subIndex, field, value) => {
              updateAlternativeSubQuestion(sectionIndex, questionIndex, subIndex, field, value);
              updateMainQuestion(sectionIndex, questionIndex, 'is_verified', false);
            }}
            deleteAlternativeSubQuestion={(subIndex) => deleteAlternativeSubQuestion(sectionIndex, questionIndex, subIndex)}
            deleteAlternative={() => toggleAlternative(sectionIndex, questionIndex)}
            getSubQuestionLabel={getSubQuestionLabel}
            courseContext={courseContext}
          />
        )}
      </div>
    </div>
  );
}
