import React, { useState } from 'react';
import { Lock, RefreshCw, Edit2, CheckCircle, Download, Unlock } from 'lucide-react';
import { questionPaperService } from '../../api/questionPaperService';
import { API_BASE } from '../../api/client';

export default function QuestionReviewPage({ qp, courseContext, onConfirmPaper }) {
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0);
  const [lockedQuestions, setLockedQuestions] = useState(new Set());
  const [regeneratingQId, setRegeneratingQId] = useState(null);
  
  // Regenerate Modal state
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenTarget, setRegenTarget] = useState(null);
  const [regenConfig, setRegenConfig] = useState({ difficulty: '', k_level: '', instruction: '' });

  const sections = qp.paper.sections || [];
  const currentSection = sections[selectedSectionIndex];

  const handleLockToggle = (questionId) => {
    const newLocked = new Set(lockedQuestions);
    if (newLocked.has(questionId)) {
      newLocked.delete(questionId);
    } else {
      newLocked.add(questionId);
    }
    setLockedQuestions(newLocked);
  };

  const openRegenerateModal = (question, sectionId) => {
    setRegenTarget({ question, sectionId });
    setRegenConfig({ difficulty: '', k_level: '', instruction: '' });
    setShowRegenModal(true);
  };

  const handleRegenerateSubmit = async () => {
    if (!regenTarget) return;
    setRegeneratingQId(regenTarget.question.question_id);
    setShowRegenModal(false);

    try {
      const payload = {
        target_question: regenTarget.question,
        section_id: regenTarget.sectionId,
        course_context: courseContext,
        difficulty_override: regenConfig.difficulty || null,
        k_level_override: regenConfig.k_level || null,
        custom_instruction: regenConfig.instruction || null,
        paper_context: sections // Pass current sections for uniqueness
      };

      const res = await fetch(`${API_BASE}/question-papers/regenerate-question`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to regenerate question');
      const newQuestion = await res.json();

      // Update the question paper state with the newly generated question
      const newSections = [...sections];
      const secIdx = newSections.findIndex(s => s.section_id === regenTarget.sectionId);
      if (secIdx > -1) {
        const qIdx = newSections[secIdx].main_questions.findIndex(q => q.question_id === regenTarget.question.question_id);
        if (qIdx > -1) {
          newSections[secIdx].main_questions[qIdx] = newQuestion;
          qp.setPaper(prev => ({ ...prev, sections: newSections }));
        }
      }
    } catch (err) {
      alert(`Error regenerating: ${err.message}`);
    } finally {
      setRegeneratingQId(null);
      setRegenTarget(null);
    }
  };

  const isAllLocked = () => {
    let totalQs = 0;
    sections.forEach(s => {
      totalQs += (s.main_questions || []).length;
    });
    return lockedQuestions.size === totalQs && totalQs > 0;
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      
      {showRegenModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '500px' }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', fontWeight: 'bold' }}>Specify Regeneration Needs</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Hardness Level (Optional)</label>
              <select value={regenConfig.difficulty} onChange={e => setRegenConfig({...regenConfig, difficulty: e.target.value})} style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}>
                <option value="">-- Keep Current --</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Knowledge Level (Optional)</label>
              <select value={regenConfig.k_level} onChange={e => setRegenConfig({...regenConfig, k_level: e.target.value})} style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}>
                <option value="">-- Keep Current --</option>
                <option value="K1">K1 - Remember</option>
                <option value="K2">K2 - Understand</option>
                <option value="K3">K3 - Apply</option>
                <option value="K4">K4 - Analyze</option>
                <option value="K5">K5 - Evaluate</option>
                <option value="K6">K6 - Create</option>
              </select>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Custom Instruction (Optional)</label>
              <textarea 
                value={regenConfig.instruction} 
                onChange={e => setRegenConfig({...regenConfig, instruction: e.target.value})}
                placeholder="e.g. Focus more on practical applications..."
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', minHeight: '80px' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => setShowRegenModal(false)} style={{ padding: '0.5rem 1rem', background: '#e5e7eb', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleRegenerateSubmit} style={{ padding: '0.5rem 1.5rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>Review Generated Questions</h1>
          <p style={{ color: '#6b7280', margin: '0.5rem 0 0 0' }}>Review, edit, and lock each question. Once all are locked, confirm the paper.</p>
        </div>
        <button 
          onClick={onConfirmPaper}
          disabled={!isAllLocked()}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', background: isAllLocked() ? '#10b981' : '#9ca3af', color: 'white', border: 'none', borderRadius: '4px', cursor: isAllLocked() ? 'pointer' : 'not-allowed', fontWeight: 'bold', fontSize: '1.1rem' }}
        >
          <CheckCircle size={20} /> Confirm Question Set
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* SIDEBAR */}
        <div style={{ background: 'white', border: '1px solid #d1d5db', borderRadius: '8px', padding: '1rem', position: 'sticky', top: '2rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', color: '#111827', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Sections</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {sections.map((section, idx) => {
              const lockedCount = (section.main_questions || []).filter(q => lockedQuestions.has(q.question_id)).length;
              const totalQs = (section.main_questions || []).length;
              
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
                  <div style={{ fontWeight: '600', color: '#111827', marginBottom: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                    {section.section_name}
                    {lockedCount === totalQs && totalQs > 0 && <Lock size={14} color="#10b981" />}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {lockedCount} / {totalQs} Locked
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* QUESTIONS LIST */}
        <div>
          {currentSection ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 1rem 0' }}>{currentSection.section_name}</h2>
              
              {currentSection.main_questions.map((mq, qIdx) => {
                const isLocked = lockedQuestions.has(mq.question_id);
                const isRegenerating = regeneratingQId === mq.question_id;

                // Aggregate metadata from sub-questions to show at main level
                const subqs = mq.sub_questions || [];
                const diffs = Array.from(new Set(subqs.map(sq => sq.difficulty).filter(Boolean)));
                const kLevels = Array.from(new Set(subqs.map(sq => sq.knowledge_level).filter(Boolean)));

                return (
                  <div key={mq.question_id} style={{ border: `2px solid ${isLocked ? '#10b981' : '#e5e7eb'}`, borderRadius: '8px', background: isLocked ? '#f0fdf4' : 'white', overflow: 'hidden', position: 'relative', opacity: isRegenerating ? 0.5 : 1 }}>
                    
                    {isRegenerating && (
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.7)', zIndex: 10 }}>
                        <RefreshCw size={32} color="#3b82f6" className="animate-spin" />
                      </div>
                    )}

                    <div style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>Q{mq.question_number}</span>
                          <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '600' }}>
                            {mq.total_marks} Marks
                          </span>
                          <span style={{ fontSize: '0.875rem', color: '#6b7280', display: 'flex', gap: '0.5rem' }}>
                            {kLevels.length > 0 && <span style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px' }}>{kLevels.join(', ')}</span>}
                            {diffs.length > 0 && <span style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px' }}>{diffs.join(', ')}</span>}
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            onClick={() => openRegenerateModal(mq, currentSection.section_id)}
                            disabled={isLocked}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.75rem', background: 'white', border: '1px solid #d1d5db', borderRadius: '4px', cursor: isLocked ? 'not-allowed' : 'pointer', opacity: isLocked ? 0.5 : 1 }}
                          >
                            <RefreshCw size={16} /> Regenerate
                          </button>
                          
                          <button 
                            onClick={() => handleLockToggle(mq.question_id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.75rem', background: isLocked ? '#fee2e2' : '#10b981', color: isLocked ? '#991b1b' : 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}
                          >
                            {isLocked ? <><Unlock size={16} /> Unlock</> : <><Lock size={16} /> Lock</>}
                          </button>
                        </div>
                      </div>

                      {/* Display Question Text */}
                      {mq.manual_question_text !== undefined && mq.sub_questions.length === 0 && (
                        <div style={{ marginBottom: '1rem' }}>
                          {isLocked ? (
                            <p style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#374151', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                              {mq.manual_question_text}
                            </p>
                          ) : (
                            <textarea
                              value={mq.manual_question_text}
                              onChange={(e) => qp.updateMainQuestion(selectedSectionIndex, qIdx, 'manual_question_text', e.target.value)}
                              style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '1rem', lineHeight: '1.5', minHeight: '80px' }}
                            />
                          )}
                        </div>
                      )}

                      {subqs.map((sq, sIdx) => (
                        <div key={sq.sub_question_id || sIdx} style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', paddingLeft: '1.5rem' }}>
                          <span style={{ fontWeight: 'bold' }}>{sq.label})</span>
                          <div style={{ flex: 1 }}>
                            {isLocked ? (
                              <p style={{ margin: 0, color: '#4b5563', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                                {sq.manual_question_text || `Auto-generated sub-question content mapped to unit...`}
                              </p>
                            ) : (
                              <textarea
                                value={sq.manual_question_text}
                                onChange={(e) => qp.updateSubQuestion(selectedSectionIndex, qIdx, sIdx, 'manual_question_text', e.target.value)}
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.95rem', lineHeight: '1.5', minHeight: '60px' }}
                              />
                            )}
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                              <span>Marks: {sq.marks}</span>
                              <span>Level: {sq.knowledge_level}</span>
                              <span>Difficulty: {sq.difficulty}</span>
                            </div>
                          </div>
                        </div>
                      ))}

                      {mq.alternative_question && (
                        <div style={{ padding: '1.5rem', background: '#fef9c3', borderTop: '2px dashed #facc15' }}>
                          <h4 style={{ margin: '0 0 1rem 0', color: '#a16207', fontWeight: 'bold' }}>OR Alternative</h4>
                          
                          {mq.alternative_question.manual_question_text !== undefined && mq.alternative_question.sub_questions.length === 0 && (
                            <div style={{ marginBottom: '1rem' }}>
                              {isLocked ? (
                                <p style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#374151', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                                  {mq.alternative_question.manual_question_text}
                                </p>
                              ) : (
                                <textarea
                                  value={mq.alternative_question.manual_question_text}
                                  onChange={(e) => qp.updateAlternative(selectedSectionIndex, qIdx, 'manual_question_text', e.target.value)}
                                  style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '1rem', lineHeight: '1.5', minHeight: '80px' }}
                                />
                              )}
                            </div>
                          )}

                          {mq.alternative_question.sub_questions.map((sq, sIdx) => (
                            <div key={sq.sub_question_id || sIdx} style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', paddingLeft: '1.5rem' }}>
                              <span style={{ fontWeight: 'bold' }}>{sq.label})</span>
                              <div style={{ flex: 1 }}>
                                {isLocked ? (
                                  <p style={{ margin: 0, color: '#4b5563', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                                    {sq.manual_question_text || `Auto-generated sub-question content mapped to unit...`}
                                  </p>
                                ) : (
                                  <textarea
                                    value={sq.manual_question_text}
                                    onChange={(e) => qp.updateAlternativeSubQuestion(selectedSectionIndex, qIdx, sIdx, 'manual_question_text', e.target.value)}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.95rem', lineHeight: '1.5', minHeight: '60px' }}
                                  />
                                )}
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                                  <span>Marks: {sq.marks}</span>
                                  <span>Level: {sq.knowledge_level}</span>
                                  <span>Difficulty: {sq.difficulty}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280', background: 'white', borderRadius: '8px', border: '1px dashed #d1d5db' }}>
              No sections available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
