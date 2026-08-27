import React, { useState, useEffect } from 'react';
import { useQuestionPaper, defaultQuestionPaper, generateTempId } from '../../hooks/useQuestionPaper';
import { useCourseData } from '../../hooks/useCourseData';
import { questionPaperService } from '../../api/questionPaperService';
import PaperMetadata from './PaperMetadata';
import SectionCard from './SectionCard';
import QuestionPaperPreview from './QuestionPaperPreview';
import QuestionPaperSummary from './QuestionPaperSummary';
import AiDistributionSettingsModal from './AiDistributionSettingsModal';
import GenerationProgressPage from './GenerationProgressPage';
import QuestionReviewPage from './QuestionReviewPage';
import ConfirmedPaperView from './ConfirmedPaperView';
import { Save, Eye, ArrowLeft } from 'lucide-react';

// Serializer removes frontendId
const serializeQuestionPaper = (paper) => {
  const clone = JSON.parse(JSON.stringify(paper));
  
  // Docker Backend 422 Fix: Pad empty required fields with fallback strings
  if (!clone.exam_type || clone.exam_type.trim() === '') clone.exam_type = 'N/A';
  if (!clone.academic_year || clone.academic_year.trim() === '') clone.academic_year = 'N/A';
  if (!clone.assessment_alias || clone.assessment_alias.trim() === '') clone.assessment_alias = 'N/A';
  if (!clone.branch || clone.branch.trim() === '') clone.branch = 'N/A';
  if (!clone.year || clone.year.trim() === '') clone.year = 'N/A';
  if (!clone.semester || clone.semester.trim() === '') clone.semester = 'N/A';
  
  const getSubQuestionLabel = (idx) => {
    const labels = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
    return labels[idx] || `${idx + 1}`;
  };

  let globalQuestionCounter = 1;

  clone.sections.forEach(sec => {
    if (sec.main_questions) {
      sec.main_questions.forEach(mq => {
        mq.question_number = `${globalQuestionCounter++}`;
        if (mq.sub_questions) {
          mq.sub_questions.forEach((sq, idx) => {
            sq.label = getSubQuestionLabel(idx);
          });
        }
        if (mq.alternative_question && mq.alternative_question.sub_questions) {
          mq.alternative_question.sub_questions.forEach((sq, idx) => {
            sq.label = getSubQuestionLabel(idx);
          });
        }
      });
    }
  });

  const stripId = (obj) => {
    if (!obj) return;
    delete obj.frontendId;
    if (obj.sections) obj.sections.forEach(stripId);
    if (obj.main_questions) obj.main_questions.forEach(stripId);
    if (obj.sub_questions) obj.sub_questions.forEach(stripId);
    if (obj.alternative_question) stripId(obj.alternative_question);
  };
  
  stripId(clone);
  return clone;
};

export default function QuestionPaperPage({ initialConfig, resumePaperId, onFinish }) {
  const initData = initialConfig ? { 
    ...defaultQuestionPaper, 
    ...initialConfig,
    sections: (initialConfig.sections || []).map((sec, i) => {
      // Pre-fill main_questions based on number_of_questions if it's currently empty
      let mqs = sec.main_questions || [];
      if (mqs.length === 0 && sec.number_of_questions > 0) {
        for (let q = 0; q < sec.number_of_questions; q++) {
          const autoMarks = sec.equally_split_marks ? (sec.section_total_marks / sec.number_of_questions) : 0;
          mqs.push({
            frontendId: generateTempId(),
            total_marks: autoMarks,
            sub_questions: [],
            alternative_question: null
          });
        }
      }
      return { ...sec, main_questions: mqs };
    })
  } : null;

  const qp = useQuestionPaper(initData);
  const { courseContext, loading: courseLoading, error: courseError } = useCourseData(qp.paper.course_id);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [notification, setNotification] = useState(null);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [generatedPaperId, setGeneratedPaperId] = useState(null);

  useEffect(() => {
    if (resumePaperId) {
      const loadPaper = async () => {
        try {
          const fetchedPaper = await questionPaperService.getPaper(resumePaperId);
          
          // Recursively add frontendId so React keys work
          const addFrontendIds = (obj) => {
            if (!obj) return;
            if (!obj.frontendId) obj.frontendId = generateTempId();
            if (obj.sections) obj.sections.forEach(addFrontendIds);
            if (obj.main_questions) obj.main_questions.forEach(addFrontendIds);
            if (obj.sub_questions) obj.sub_questions.forEach(addFrontendIds);
            if (obj.alternative_question) addFrontendIds(obj.alternative_question);
          };
          addFrontendIds(fetchedPaper);

          // Check if any question has manual_question_text to decide if we should jump to Review Mode
          const hasGeneratedText = fetchedPaper.sections?.some(s => 
            s.main_questions?.some(mq => mq.manual_question_text || mq.sub_questions?.some(sq => sq.manual_question_text))
          );
          
          qp.setPaper(fetchedPaper);
          if (hasGeneratedText) setIsReviewMode(true);
        } catch(e) {
          console.error("Failed to load draft:", e);
          setNotification({ type: 'error', message: 'Failed to load draft paper.' });
        }
      };
      loadPaper();
    }
  }, [resumePaperId]);

  const handleOpenAiModal = () => {
    setShowAiModal(true);
  };

  const handleAutoDistributeAI = async (distributionSettings) => {
    setShowAiModal(false);
    setIsGeneratingAI(true);
    setNotification(null);
    try {
      const payload = {
        course_context: courseContext,
        sections: qp.paper.sections.map(s => ({ ...s, section_id: s.section_id || s.frontendId })),
        total_marks: parseFloat(qp.paper.total_marks) || 0,
        ...distributionSettings
      };
      const newSections = await questionPaperService.autoDistributeAI(payload);
      qp.setPaper(prev => ({ ...prev, sections: newSections }));
      setNotification({ type: 'success', message: 'AI successfully distributed marks and mapped syllabus!' });
      setIsReviewMode(true);
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'AI Auto-Distribution failed.' });
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setNotification(null);
    try {
      const payload = serializeQuestionPaper(qp.paper);
      payload.status = 'DRAFT';
      let response;
      if (qp.paper.paper_id) {
         response = await questionPaperService.updatePaper(qp.paper.paper_id, payload);
      } else {
         response = await questionPaperService.createPaper(payload);
         qp.setPaper(prev => ({ ...prev, paper_id: response.paper_id || response.id }));
      }
      setNotification({ type: 'success', message: `Draft Saved Successfully!` });
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to save paper.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = () => {
    // Check if everything is verified
    let unverifiedQuestions = 0;
    let totalSectionMarks = 0;

    for (const sec of qp.paper.sections) {
      totalSectionMarks += (parseFloat(sec.section_total_marks) || 0);
      let secQMarks = 0;
      
      for (const mq of sec.main_questions) {
        if (!mq.is_verified) unverifiedQuestions++;
        secQMarks += (parseFloat(mq.total_marks) || 0);
      }
      
      if (secQMarks !== (parseFloat(sec.section_total_marks) || 0)) {
        alert(`Validation Failed: Section '${sec.section_name || 'Unnamed'}' questions sum to ${secQMarks} marks, but the section total is set to ${sec.section_total_marks}.`);
        return;
      }
    }

    if (totalSectionMarks !== (parseFloat(qp.paper.total_marks) || 0)) {
      alert(`Validation Failed: Sum of all section marks (${totalSectionMarks}) does not equal the Global Total Marks (${qp.paper.total_marks}).`);
      return;
    }

    if (unverifiedQuestions > 0) {
      alert(`Validation Failed: You have ${unverifiedQuestions} unverified question(s). Please verify all questions before proceeding.`);
      return;
    }

    setShowPreview(true);
  };

  const handleGenerate = async () => {
    setIsSaving(true);
    setNotification(null);
    try {
      const serializedPaper = serializeQuestionPaper(qp.paper);
      const payload = {
        course_context: courseContext,
        sections: serializedPaper.sections,
        total_marks: parseFloat(serializedPaper.total_marks) || 0
      };
      const updatedSections = await questionPaperService.generatePaperContent(payload);
      qp.setPaper(prev => ({ ...prev, sections: updatedSections }));
      setShowPreview(false);
      setIsReviewMode(true);
      setNotification({ type: 'success', message: `Content Generated Successfully! Please review.` });
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to generate paper content.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmFinal = async () => {
    setIsSaving(true);
    setNotification(null);
    try {
      const payload = serializeQuestionPaper(qp.paper);
      payload.status = 'CONFIRMED';
      let response;
      if (qp.paper.paper_id) {
         response = await questionPaperService.updatePaper(qp.paper.paper_id, payload);
      } else {
         response = await questionPaperService.createPaper(payload);
      }
      setIsReviewMode(false);
      setGeneratedPaperId(response.id || response.paper_id || qp.paper.paper_id);
      setNotification({ type: 'success', message: `Paper Saved Successfully!` });
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to save finalized paper.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isGeneratingAI) {
    return <GenerationProgressPage />;
  }

  if (generatedPaperId) {
    return (
      <ConfirmedPaperView 
        paperId={generatedPaperId}
        onGoHome={() => window.location.reload()}
      />
    );
  }

  if (isReviewMode) {
    return (
      <div>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem', display: 'flex', justifyContent: 'space-between' }}>
          <button onClick={() => setIsReviewMode(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: '1px solid #ccc', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px' }}>
            <ArrowLeft size={16} /> Back to Builder
          </button>
          
          <button 
            onClick={handleSaveDraft}
            disabled={isSaving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', background: 'white', color: '#374151', border: '1px solid #d1d5db', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
          >
            <Save size={18} /> {isSaving ? 'Saving...' : 'Save Draft'}
          </button>
        </div>
        
        {notification && (
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem', marginBottom: '1rem', borderRadius: '6px', background: notification.type === 'success' ? '#d1fae5' : '#fee2e2', color: notification.type === 'success' ? '#065f46' : '#991b1b' }}>
            {notification.message}
          </div>
        )}

        <QuestionReviewPage 
          qp={qp} 
          courseContext={courseContext} 
          onConfirmPaper={handleConfirmFinal} 
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      
      {showAiModal && (
        <AiDistributionSettingsModal 
          sections={qp.paper.sections}
          onClose={() => setShowAiModal(false)}
          onGenerate={handleAutoDistributeAI}
        />
      )}
      
      {showPreview && (
        <QuestionPaperPreview 
          paper={qp.paper}
          onClose={() => setShowPreview(false)}
          onGenerate={handleGenerate}
          isSaving={isSaving}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>Question Paper Builder</h1>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={handleOpenAiModal}
            disabled={isGeneratingAI || qp.paper.sections.length === 0}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', background: (isGeneratingAI || qp.paper.sections.length === 0) ? '#9ca3af' : '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: (isGeneratingAI || qp.paper.sections.length === 0) ? 'not-allowed' : 'pointer', fontWeight: 'bold', boxShadow: (isGeneratingAI || qp.paper.sections.length === 0) ? 'none' : '0 4px 6px -1px rgba(16, 185, 129, 0.4)' }}
            title="Intelligently distribute marks and syllabus units using AI"
          >
            {isGeneratingAI ? '🤖 AI Thinking...' : '⚡ Auto-Distribute (AI)'}
          </button>
          <button 
            onClick={handlePreview}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', background: 'white', color: '#374151', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            <Eye size={18} /> Preview
          </button>
          
          <button 
            onClick={handleSaveDraft}
            disabled={isSaving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer', fontWeight: 'bold', opacity: isSaving ? 0.7 : 1 }}
          >
            <Save size={18} /> {isSaving ? 'Saving...' : 'Save Draft'}
          </button>
        </div>
      </div>

      {notification && (
        <div style={{ padding: '1rem', marginBottom: '2rem', borderRadius: '6px', background: notification.type === 'success' ? '#d1fae5' : '#fee2e2', color: notification.type === 'success' ? '#065f46' : '#991b1b' }}>
          {notification.message}
        </div>
      )}

      {courseError && (
        <div style={{ padding: '1rem', marginBottom: '2rem', borderRadius: '6px', background: '#fee2e2', color: '#991b1b' }}>
          Failed to load course context: {courseError}
        </div>
      )}

      {courseLoading && (
        <div style={{ padding: '1rem', marginBottom: '2rem', borderRadius: '6px', background: '#eff6ff', color: '#1e40af' }}>
          Loading course context (Syllabus, COs)...
        </div>
      )}

      {/* TOP BANNER */}
      <div style={{ background: '#1e3a8a', color: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.75rem', fontWeight: 'bold' }}>{qp.paper.title || 'Untitled Assessment'}</h2>
            <div style={{ display: 'inline-block', background: '#3b82f6', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '500' }}>
              Alias: {qp.paper.assessment_alias || 'N/A'}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#60a5fa' }}>{qp.paper.total_marks} Marks</div>
            <div style={{ fontSize: '0.875rem', color: '#93c5fd' }}>{qp.paper.exam_date || 'No Date Set'}</div>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', borderTop: '1px solid #3b82f6', paddingTop: '1rem', fontSize: '0.875rem' }}>
          <div><strong style={{ color: '#93c5fd' }}>Department:</strong> {qp.paper.department_name || 'N/A'}</div>
          <div><strong style={{ color: '#93c5fd' }}>Branch:</strong> {qp.paper.branch || 'N/A'}</div>
          <div><strong style={{ color: '#93c5fd' }}>Year/Sem:</strong> {qp.paper.year || '-'}/{qp.paper.semester || '-'}</div>
          <div><strong style={{ color: '#93c5fd' }}>Academic Year:</strong> {qp.paper.academic_year || 'N/A'}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button
          onClick={handleSaveDraft}
          disabled={isSaving}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'white', color: '#374151', border: '1px solid #d1d5db', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer', fontWeight: '500' }}
        >
          <Save size={18} /> {isSaving ? 'Saving...' : 'Save Draft'}
        </button>

        <button
          onClick={handlePreview}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', background: '#059669', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}
        >
          <Eye size={18} /> Review & Generate
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* SIDEBAR */}
        <div style={{ background: 'white', border: '1px solid #d1d5db', borderRadius: '8px', padding: '1rem', position: 'sticky', top: '2rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', color: '#111827', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Sections</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {qp.paper.sections.map((section, idx) => {
              const currentScore = section.main_questions.reduce((acc, q) => acc + (parseFloat(q.total_marks) || 0), 0);
              const isMatch = currentScore === parseFloat(section.section_total_marks);
              
              return (
                <div 
                  key={section.section_id}
                  onClick={() => setSelectedSectionIndex(idx)}
                  style={{ 
                    padding: '0.75rem', 
                    borderRadius: '4px', 
                    cursor: 'pointer',
                    border: `1px solid ${selectedSectionIndex === idx ? '#3b82f6' : '#e5e7eb'}`,
                    background: selectedSectionIndex === idx ? '#eff6ff' : 'transparent'
                  }}
                >
                  <div style={{ fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>{section.section_name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    {section.main_questions.length} Questions
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 'bold', color: isMatch ? '#059669' : '#dc2626' }}>
                    Score: {currentScore} / {section.section_total_marks}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION CONTENT */}
        <div style={{ position: 'relative' }}>
          <div>
            {qp.paper.sections[selectedSectionIndex] ? (
              <SectionCard 
                key={qp.paper.sections[selectedSectionIndex].section_id || selectedSectionIndex}
                section={qp.paper.sections[selectedSectionIndex]}
                sectionIndex={selectedSectionIndex}
                getSectionLabel={qp.getSectionLabel}
                updateSection={qp.updateSection}
                deleteSection={qp.deleteSection}
                moveSection={qp.moveSection}
                addMainQuestion={qp.addMainQuestion}
                updateMainQuestion={qp.updateMainQuestion}
                deleteMainQuestion={qp.deleteMainQuestion}
                moveMainQuestion={qp.moveMainQuestion}
                addSubQuestion={qp.addSubQuestion}
                updateSubQuestion={qp.updateSubQuestion}
                deleteSubQuestion={qp.deleteSubQuestion}
                toggleAlternative={qp.toggleAlternative}
                updateAlternative={qp.updateAlternative}
                addAlternativeSubQuestion={qp.addAlternativeSubQuestion}
                updateAlternativeSubQuestion={qp.updateAlternativeSubQuestion}
                deleteAlternativeSubQuestion={qp.deleteAlternativeSubQuestion}
                getQuestionNumber={qp.getQuestionNumber}
                getSubQuestionLabel={qp.getSubQuestionLabel}
                courseContext={courseContext}
              />
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', background: 'white', border: '1px solid #d1d5db', borderRadius: '8px', color: '#6b7280' }}>
                Please select or create a section.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

