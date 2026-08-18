import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export default function QuestionPaperSummary({ paper }) {
  const summary = useMemo(() => {
    let sectionsCount = paper.sections.length;
    let mainQuestionsCount = 0;
    let subQuestionsCount = 0;
    let alternativesCount = 0;
    let calculatedTotalMarks = 0;
    const errors = [];

    paper.sections.forEach((section, sIdx) => {
      mainQuestionsCount += section.main_questions.length;
      let sectionCalculatedMarks = 0;

      section.main_questions.forEach((mq, qIdx) => {
        subQuestionsCount += mq.sub_questions.length;
        if (mq.alternative_question) alternativesCount += 1;

        // Validation Rules from Backend Sprint 1
        const mqMarks = parseFloat(mq.total_marks) || 0;
        sectionCalculatedMarks += mqMarks;

        const subMarksSum = mq.sub_questions.reduce((sum, sq) => sum + (parseFloat(sq.marks) || 0), 0);
        if (subMarksSum !== mqMarks && mq.sub_questions.length > 0) {
          errors.push(`Section ${String.fromCharCode(65 + sIdx)}, Q${qIdx + 1}: Subquestion marks sum (${subMarksSum}) != Main Question marks (${mqMarks})`);
        }

        if (mq.alternative_question) {
          const altMarks = parseFloat(mq.alternative_question.total_marks) || 0;
          if (altMarks !== mqMarks) {
            errors.push(`Section ${String.fromCharCode(65 + sIdx)}, Q${qIdx + 1}: OR Alternative marks (${altMarks}) != Main Question marks (${mqMarks})`);
          }
        }
      });

      const sMarks = parseFloat(section.section_total_marks) || 0;
      if (sectionCalculatedMarks !== sMarks) {
        errors.push(`Section ${String.fromCharCode(65 + sIdx)}: Sum of Main Question marks (${sectionCalculatedMarks}) != Section Total Marks (${sMarks})`);
      }
      calculatedTotalMarks += sMarks;
    });

    const pMarks = parseFloat(paper.total_marks) || 0;
    if (calculatedTotalMarks !== pMarks) {
      errors.push(`Paper: Sum of Section marks (${calculatedTotalMarks}) != Paper Total Marks (${pMarks})`);
    }

    if (!paper.course_id) errors.push('Paper Metadata: Course is required.');

    return {
      sectionsCount,
      mainQuestionsCount,
      subQuestionsCount,
      alternativesCount,
      calculatedTotalMarks,
      errors
    };
  }, [paper]);

  return (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Validation & Summary</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>{summary.sectionsCount}</div>
          <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>Sections</div>
        </div>
        <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>{summary.mainQuestionsCount}</div>
          <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>Main Questions</div>
        </div>
        <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>{summary.subQuestionsCount}</div>
          <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>Subquestions</div>
        </div>
        <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '6px', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>{summary.calculatedTotalMarks}</div>
          <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>Calculated Total Marks</div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {summary.errors.length === 0 ? <CheckCircle color="#10b981" /> : <AlertCircle color="#ef4444" />}
          Validation Status
        </h3>
        
        {summary.errors.length === 0 ? (
          <div style={{ color: '#10b981', background: '#d1fae5', padding: '0.75rem', borderRadius: '4px' }}>
            All mark sums and constraints are valid! Ready for submission.
          </div>
        ) : (
          <ul style={{ color: '#ef4444', background: '#fee2e2', padding: '1rem 1rem 1rem 2rem', borderRadius: '4px', margin: 0 }}>
            {summary.errors.map((err, idx) => <li key={idx} style={{ marginBottom: '0.25rem' }}>{err}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
