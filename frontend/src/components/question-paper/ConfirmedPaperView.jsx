import React, { useState, useEffect } from 'react';
import { questionPaperService } from '../../api/questionPaperService';
import { API_BASE } from '../../api/client';
import QuestionPaperSummary from './QuestionPaperSummary';
import { FileText, Download, ArrowLeft } from 'lucide-react';

export default function ConfirmedPaperView({ paperId, onGoHome }) {
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPaper = async () => {
      try {
        const data = await questionPaperService.getPaper(paperId);
        setPaper(data);
      } catch (err) {
        setError(err.message || "Failed to load finalized paper.");
      } finally {
        setLoading(false);
      }
    };
    fetchPaper();
  }, [paperId]);

  const handleDownloadDocx = () => {
    window.open(`${API_BASE}/question-papers/${paperId}/export/docx`, '_blank');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading Final Paper...</div>;
  }

  if (error || !paper) {
    return <div style={{ padding: '4rem', textAlign: 'center', color: '#dc2626' }}>{error || "Paper not found."}</div>;
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' }}>
      {/* Non-printable Actions Bar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <button 
          onClick={onGoHome}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '1px solid #d1d5db', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px', fontWeight: '500' }}
        >
          <ArrowLeft size={16} /> Home
        </button>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={handleDownloadDocx}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#2563eb', color: 'white', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px', fontWeight: '600' }}
          >
            <FileText size={18} /> Download Word (.docx)
          </button>
          
          <button 
            onClick={handlePrintPdf}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#059669', color: 'white', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px', fontWeight: '600' }}
          >
            <Download size={18} /> Download PDF
          </button>
        </div>
      </div>
      
      {/* Printable Paper Area */}
      <div className="print-area" style={{ background: 'white', color: 'black', padding: '3rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', borderRadius: '8px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '2px solid #111827', paddingBottom: '1rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>{paper.title || 'Question Paper'}</h1>
          <div style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Course: {paper.course_name} ({paper.course_code})</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: '500', marginTop: '1rem' }}>
            <span>Time: 3 Hours</span>
            <span>Max Marks: {paper.total_marks}</span>
          </div>
        </div>

        <div>
          {paper.sections.map((section, idx) => (
            <div key={section.section_id || idx} style={{ marginBottom: '2rem' }}>
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '1rem', marginTop: '1.5rem' }}>
                {section.section_name}
              </div>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem', fontStyle: 'italic' }}>
                Answer all questions. ({section.number_of_questions} x {section.section_total_marks / Math.max(1, section.number_of_questions)} = {section.section_total_marks} Marks)
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {section.main_questions.map((mq, qIdx) => (
                  <div key={mq.frontendId || qIdx}>
                    {/* Main Question Header */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <div style={{ fontWeight: 'bold', minWidth: '30px' }}>Q{mq.question_number}.</div>
                      <div style={{ flex: 1 }}>
                        {mq.sub_questions && mq.sub_questions.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {mq.sub_questions.map((sq, sIdx) => (
                              <div key={sIdx} style={{ display: 'flex', gap: '0.5rem' }}>
                                <span>({sq.label || sIdx+1})</span>
                                <div style={{ flex: 1 }}>{sq.manual_question_text}</div>
                                <div style={{ fontWeight: 'bold' }}>[{sq.marks}]</div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <div style={{ flex: 1 }}>{mq.manual_question_text}</div>
                            <div style={{ fontWeight: 'bold' }}>[{mq.total_marks}]</div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Alternative Question */}
                    {mq.alternative_question && (
                      <div style={{ marginTop: '1rem' }}>
                        <div style={{ textAlign: 'center', fontWeight: 'bold', margin: '0.5rem 0' }}>OR</div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                          <div style={{ fontWeight: 'bold', minWidth: '30px' }}>Q{mq.question_number}.</div>
                          <div style={{ flex: 1 }}>
                            {mq.alternative_question.sub_questions && mq.alternative_question.sub_questions.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {mq.alternative_question.sub_questions.map((sq, sIdx) => (
                                  <div key={sIdx} style={{ display: 'flex', gap: '0.5rem' }}>
                                    <span>({sq.label || sIdx+1})</span>
                                    <div style={{ flex: 1 }}>{sq.manual_question_text}</div>
                                    <div style={{ fontWeight: 'bold' }}>[{sq.marks}]</div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <div style={{ flex: 1 }}>{mq.alternative_question.manual_question_text}</div>
                                <div style={{ fontWeight: 'bold' }}>[{mq.alternative_question.total_marks}]</div>
                              </div>
                            )}
                          </div>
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
      
      {/* Styles for Printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
