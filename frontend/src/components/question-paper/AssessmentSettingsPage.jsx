import React, { useState, useEffect } from 'react';
import { generateTempId } from '../../hooks/useQuestionPaper';
import { ArrowRight, Settings } from 'lucide-react';

const createEmptySection = (index) => ({
  section_id: generateTempId(),
  section_name: `Section ${String.fromCharCode(65 + index)}`, // A, B, C...
  section_total_marks: 0,
  number_of_questions: 0,
  equally_split_marks: false
});

export default function AssessmentSettingsPage({ courseId, initialConfig, onNext, onBack }) {
  const [config, setConfig] = useState(initialConfig || {
    course_id: courseId,
    assessment_alias: '',
    department_name: '',
    academic_year: '',
    title: '',
    total_marks: 100,
    duration_minutes: 180,
    branch: '',
    year: '',
    semester: '',
    faculty_name: '',
    exam_date: '',
    exam_type: '',
    sections: []
  });

  const [numSections, setNumSections] = useState(config.sections.length || 0);

  const handleUpdate = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleNumSectionsChange = (e) => {
    const count = parseInt(e.target.value) || 0;
    setNumSections(count);
    
    setConfig(prev => {
      const newSections = [...prev.sections];
      if (count > newSections.length) {
        for (let i = newSections.length; i < count; i++) {
          newSections.push(createEmptySection(i));
        }
      } else if (count < newSections.length) {
        newSections.splice(count);
      }
      return { ...prev, sections: newSections };
    });
  };

  const handleSectionUpdate = (sIdx, field, value) => {
    const newSections = [...config.sections];
    newSections[sIdx][field] = value;
    setConfig(prev => ({ ...prev, sections: newSections }));
  };

  const handleNext = () => {
    // Compulsory field validation
    if (!config.assessment_alias.trim() || !config.title.trim() || !config.total_marks) {
      alert("Please fill in all compulsory fields: Assessment Title Alias, Assessment Title, and Total Marks.");
      return;
    }

    // Basic validation
    const sumSectionMarks = config.sections.reduce((acc, s) => acc + (parseFloat(s.section_total_marks) || 0), 0);
    if (sumSectionMarks !== parseFloat(config.total_marks) && config.sections.length > 0) {
      alert(`Warning: Total marks (${config.total_marks}) does not match the sum of section marks (${sumSectionMarks}). Please adjust.`);
      return;
    }
    
    onNext(config);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1rem' }}>
      <button onClick={onBack} style={{ marginBottom: '1rem', background: 'none', border: '1px solid #ccc', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px' }}>
        &larr; Back
      </button>

      <div style={{ background: 'white', padding: '2rem', border: '1px solid #d1d5db', borderRadius: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>
          <Settings size={24} color="#111827" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: '#111827' }}>Assessment Settings</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Assessment Title Alias (Internal Use)</label>
              <input type="text" value={config.assessment_alias || ''} onChange={e => handleUpdate('assessment_alias', e.target.value)} placeholder="e.g. IA1 Spring 2026" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Exam Type</label>
              <input type="text" value={config.exam_type || ''} onChange={e => handleUpdate('exam_type', e.target.value)} placeholder="e.g. Internal Assessment 1" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Department Name</label>
            <input type="text" value={config.department_name} onChange={e => handleUpdate('department_name', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Academic Year</label>
            <input type="text" value={config.academic_year} onChange={e => handleUpdate('academic_year', e.target.value)} placeholder="e.g. 2026-2027" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Assessment Title (Shows on Question Paper)</label>
            <input type="text" value={config.title || ''} onChange={e => handleUpdate('title', e.target.value)} placeholder="e.g. Internal Assessment I" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Total Marks</label>
            <input type="number" value={config.total_marks !== undefined ? config.total_marks : ''} onChange={e => handleUpdate('total_marks', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Date of Exam</label>
            <input type="date" value={config.exam_date || ''} onChange={e => handleUpdate('exam_date', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Branch</label>
            <input type="text" value={config.branch || ''} onChange={e => handleUpdate('branch', e.target.value)} placeholder="e.g. CSE" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Year & Semester</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" value={config.year || ''} onChange={e => handleUpdate('year', e.target.value)} placeholder="Year (e.g. 3)" style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
              <input type="text" value={config.semester || ''} onChange={e => handleUpdate('semester', e.target.value)} placeholder="Sem (e.g. 5)" style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Faculty Name (Optional)</label>
            <input type="text" value={config.faculty_name || ''} onChange={e => handleUpdate('faculty_name', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          
          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#111827', fontSize: '1.125rem' }}>Total Number of Sections</label>
            <input type="number" min="0" max="10" value={numSections !== undefined ? numSections : ''} onChange={handleNumSectionsChange} style={{ width: '150px', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
        </div>

        {config.sections.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: 0 }}>Section Constraints</h3>
            {config.sections.map((section, sIdx) => (
              <div key={section.section_id} style={{ border: '1px solid #e5e7eb', padding: '1.5rem', background: '#f9fafb', borderRadius: '4px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Section {sIdx + 1} Title</label>
                    <input type="text" value={section.section_name} onChange={e => handleSectionUpdate(sIdx, 'section_name', e.target.value)} placeholder="e.g. Section A" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Total Marks</label>
                    <input type="number" value={section.section_total_marks} onChange={e => handleSectionUpdate(sIdx, 'section_total_marks', parseFloat(e.target.value))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Number of Questions</label>
                    <input type="number" min="1" value={section.number_of_questions} onChange={e => handleSectionUpdate(sIdx, 'number_of_questions', parseInt(e.target.value))} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '0.25rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '500', color: '#374151' }}>
                      <input 
                        type="checkbox" 
                        checked={section.equally_split_marks} 
                        onChange={e => handleSectionUpdate(sIdx, 'equally_split_marks', e.target.checked)} 
                        style={{ width: '18px', height: '18px' }}
                      />
                      Equally split marks among questions
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={handleNext} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', fontSize: '1.125rem' }}>
            Confirm & Next <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
