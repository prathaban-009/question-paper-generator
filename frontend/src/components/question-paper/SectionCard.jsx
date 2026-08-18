import React from 'react';
import MainQuestionList from './MainQuestionList';
import { ArrowUp, ArrowDown, Trash2, PlusCircle } from 'lucide-react';

export default function SectionCard({
  section,
  sectionIndex,
  getSectionLabel,
  updateSection,
  deleteSection,
  moveSection,
  addMainQuestion,
  updateMainQuestion,
  deleteMainQuestion,
  moveMainQuestion,
  addSubQuestion,
  updateSubQuestion,
  deleteSubQuestion,
  toggleAlternative,
  updateAlternative,
  addAlternativeSubQuestion,
  updateAlternativeSubQuestion,
  deleteAlternativeSubQuestion,
  getQuestionNumber,
  getSubQuestionLabel,
  courseContext
}) {
  return (
    <div style={{ background: 'white', border: '1px solid #d1d5db', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <div style={{ background: '#1e3a8a', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>Section {getSectionLabel(sectionIndex)}</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => moveSection(sectionIndex, -1)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '0.4rem', borderRadius: '4px' }} title="Move Section Up"><ArrowUp size={18} /></button>
          <button onClick={() => moveSection(sectionIndex, 1)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '0.4rem', borderRadius: '4px' }} title="Move Section Down"><ArrowDown size={18} /></button>
          <button onClick={() => deleteSection(sectionIndex)} style={{ background: '#ef4444', border: 'none', color: 'white', cursor: 'pointer', padding: '0.4rem', borderRadius: '4px' }} title="Delete Section"><Trash2 size={18} /></button>
        </div>
      </div>

      <div style={{ padding: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Section Title / Name</label>
            <input 
              type="text" 
              value={section.section_name} 
              onChange={e => updateSection(sectionIndex, 'section_name', e.target.value)}
              placeholder="e.g. Part A"
              style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Section Total Marks</label>
            <input 
              type="number" 
              value={section.section_total_marks} 
              onChange={e => updateSection(sectionIndex, 'section_total_marks', parseFloat(e.target.value) || 0)}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
            />
          </div>
        </div>

        <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Instructions (Optional)</label>
            <textarea 
              value={section.instructions} 
              onChange={e => updateSection(sectionIndex, 'instructions', e.target.value)}
              placeholder="e.g. Answer all questions"
              style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px', minHeight: '60px', marginBottom: '1.5rem' }}
            />
        </div>

        <MainQuestionList 
          mainQuestions={section.main_questions}
          sectionIndex={sectionIndex}
          moveMainQuestion={moveMainQuestion}
          deleteMainQuestion={deleteMainQuestion}
          updateMainQuestion={updateMainQuestion}
          addSubQuestion={addSubQuestion}
          updateSubQuestion={updateSubQuestion}
          deleteSubQuestion={deleteSubQuestion}
          toggleAlternative={toggleAlternative}
          updateAlternative={updateAlternative}
          addAlternativeSubQuestion={addAlternativeSubQuestion}
          updateAlternativeSubQuestion={updateAlternativeSubQuestion}
          deleteAlternativeSubQuestion={deleteAlternativeSubQuestion}
          getQuestionNumber={getQuestionNumber}
          getSubQuestionLabel={getSubQuestionLabel}
          courseContext={courseContext}
        />

        <div style={{ marginTop: '1.5rem' }}>
          <button 
            onClick={() => addMainQuestion(sectionIndex)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
          >
            <PlusCircle size={20} /> Add Main Question
          </button>
        </div>
      </div>
    </div>
  );
}
