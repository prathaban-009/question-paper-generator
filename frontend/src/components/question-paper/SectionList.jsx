import React from 'react';
import SectionCard from './SectionCard';
import { PlusCircle } from 'lucide-react';

export default function SectionList({
  sections,
  addSection,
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
  getQuestionNumber,
  getSubQuestionLabel,
  getSectionLabel,
  courseContext
}) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      {sections.map((section, index) => (
        <SectionCard 
          key={section.frontendId || index}
          section={section}
          sectionIndex={index}
          getSectionLabel={getSectionLabel}
          updateSection={updateSection}
          deleteSection={deleteSection}
          moveSection={moveSection}
          addMainQuestion={addMainQuestion}
          updateMainQuestion={updateMainQuestion}
          deleteMainQuestion={deleteMainQuestion}
          moveMainQuestion={moveMainQuestion}
          addSubQuestion={addSubQuestion}
          updateSubQuestion={updateSubQuestion}
          deleteSubQuestion={deleteSubQuestion}
          toggleAlternative={toggleAlternative}
          updateAlternative={updateAlternative}
          getQuestionNumber={getQuestionNumber}
          getSubQuestionLabel={getSubQuestionLabel}
          courseContext={courseContext}
        />
      ))}

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
        <button 
          onClick={addSection}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)' }}
        >
          <PlusCircle size={24} /> Add New Section
        </button>
      </div>
    </div>
  );
}
