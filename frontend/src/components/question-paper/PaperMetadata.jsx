import React from 'react';
import CourseSelector from './CourseSelector';

export default function PaperMetadata({ paper, updatePaper }) {
  return (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Paper Metadata</h2>
      
      <CourseSelector 
        courseId={paper.course_id} 
        onChange={(id) => updatePaper('course_id', id)} 
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Title</label>
          <input 
            type="text" 
            value={paper.title} 
            onChange={e => updatePaper('title', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
            placeholder="e.g. End Semester Examination"
          />
        </div>
        
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Exam Type</label>
          <input 
            type="text" 
            value={paper.exam_type} 
            onChange={e => updatePaper('exam_type', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
            placeholder="e.g. Internal Assessment 1"
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Academic Year</label>
          <input 
            type="text" 
            value={paper.academic_year} 
            onChange={e => updatePaper('academic_year', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
            placeholder="e.g. 2026-2027"
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Duration (minutes)</label>
          <input 
            type="number" 
            value={paper.duration_minutes} 
            onChange={e => updatePaper('duration_minutes', parseInt(e.target.value) || 0)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Total Marks (Paper Level)</label>
          <input 
            type="number" 
            value={paper.total_marks} 
            onChange={e => updatePaper('total_marks', parseFloat(e.target.value) || 0)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          />
        </div>
      </div>
    </div>
  );
}
