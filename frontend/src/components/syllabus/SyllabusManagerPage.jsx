import React, { useState, useEffect } from 'react';
import { localSyllabusService } from '../../api/localSyllabusService';
import { questionPaperService } from '../../api/questionPaperService';
import SyllabusEditor from './SyllabusEditor';
import { PlusCircle, FileText, Edit2, CheckCircle, Clock, Eye, Trash2, Edit3 } from 'lucide-react';

export default function SyllabusManagerPage({ onGoToQuestionPaper, onViewPaper, onContinueEditing }) {
  const [syllabuses, setSyllabuses] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCourseCode, setSelectedCourseCode] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      loadDashboardData();
    }
  }, [isEditing]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [syllabusesData, papersData] = await Promise.all([
        localSyllabusService.getSyllabuses().catch(() => []),
        questionPaperService.getPapers().catch(() => [])
      ]);
      setSyllabuses(syllabusesData);
      setQuestionPapers(papersData);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePaper = async (paperId) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) return;
    try {
      await questionPaperService.deletePaper(paperId);
      setQuestionPapers(prev => prev.filter(p => p.paper_id !== paperId));
    } catch (err) {
      alert(err.message || "Failed to delete paper");
    }
  };

  const handleCreateNew = () => {
    setSelectedCourseCode(null);
    setIsEditing(true);
  };

  const handleEdit = (courseCode) => {
    setSelectedCourseCode(courseCode);
    setIsEditing(true);
  };

  const handleBack = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return <SyllabusEditor courseCode={selectedCourseCode} onGoToQuestionPaper={onGoToQuestionPaper} onBack={handleBack} />;
  }

  const draftedPapers = questionPapers.filter(p => p.status === 'DRAFT' || !p.status);
  const createdPapers = questionPapers.filter(p => p.status === 'CONFIRMED');

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>Dashboard</h1>
      </div>

      {error && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div>Loading dashboard...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          
          {/* SYLLABUS SECTION */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#111827', margin: 0 }}>Syllabus Configurations</h2>
              <button 
                onClick={handleCreateNew}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}
              >
                <PlusCircle size={16} /> Create New Syllabus
              </button>
            </div>
            
            {syllabuses.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#f9fafb', border: '1px dashed #d1d5db', borderRadius: '8px', color: '#6b7280' }}>
                <FileText size={48} style={{ margin: '0 auto 1rem', color: '#9ca3af' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#374151' }}>No Syllabuses Found</h3>
                <p style={{ marginBottom: '1.5rem' }}>Get started by creating your first syllabus configuration.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {syllabuses.map(syllabus => (
                  <div key={syllabus.course_code} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                    <div style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>{syllabus.syllabus_title || syllabus.course_code}</h3>
                        <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.5rem', background: syllabus.status === 'CONFIRMED' ? '#d1fae5' : '#fef3c7', color: syllabus.status === 'CONFIRMED' ? '#065f46' : '#92400e', borderRadius: '9999px', fontWeight: '600' }}>
                          {syllabus.status}
                        </span>
                      </div>
                      <p style={{ margin: '0 0 1rem 0', color: '#4b5563', fontSize: '0.875rem' }}>
                        {syllabus.syllabus_title ? `${syllabus.course_code} - ${syllabus.course_name}` : syllabus.course_name}
                      </p>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.5rem' }}>
                        <div><strong>Units:</strong> {syllabus.number_of_units}</div>
                        <div><strong>Reg:</strong> {syllabus.regulation}</div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleEdit(syllabus.course_code)} style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
                          <Edit2 size={14} /> Edit
                        </button>
                        {syllabus.status === 'CONFIRMED' && (
                          <button onClick={() => onGoToQuestionPaper(syllabus.course_code)} style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500' }}>
                            Use &#8594;
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* DRAFTED QUESTION PAPERS SECTION */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={20} color="#f59e0b" /> Drafted Question Papers</h2>
            </div>
            {draftedPapers.length === 0 ? (
              <div style={{ padding: '1.5rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#6b7280', fontSize: '0.875rem' }}>
                No drafted question papers.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {draftedPapers.map(paper => (
                  <div key={paper.paper_id} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '1.25rem', borderLeft: '4px solid #f59e0b', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={paper.title || paper.course_id}>{paper.title || paper.course_id || 'Untitled Paper'}</h3>
                      <p style={{ margin: '0 0 1rem 0', color: '#4b5563', fontSize: '0.875rem' }}>
                        Course: {paper.course_id || 'N/A'} <br/>
                        Exam: {paper.exam_type && paper.exam_type !== 'N/A' ? paper.exam_type : (paper.assessment_alias || 'N/A')}
                      </p>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>ID: {paper.paper_id}</div>
                    </div>
                    <div style={{ marginTop: '1rem', borderTop: '1px solid #e5e7eb', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button 
                        onClick={() => handleDeletePaper(paper.paper_id)}
                        style={{ display: 'flex', alignItems: 'center', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button 
                        onClick={() => onContinueEditing(paper.paper_id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#4f46e5', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.875rem' }}
                      >
                        <Edit3 size={16} /> Continue
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* CREATED QUESTION PAPERS SECTION */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={20} color="#10b981" /> Created Question Papers</h2>
            </div>
            {createdPapers.length === 0 ? (
              <div style={{ padding: '1.5rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#6b7280', fontSize: '0.875rem' }}>
                No completed question papers.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {createdPapers.map(paper => (
                  <div key={paper.paper_id} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '1.25rem', borderLeft: '4px solid #10b981', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={paper.title || paper.course_id}>{paper.title || paper.course_id || 'Untitled Paper'}</h3>
                      <p style={{ margin: '0 0 1rem 0', color: '#4b5563', fontSize: '0.875rem' }}>
                        Course: {paper.course_id || 'N/A'} <br/>
                        Exam: {paper.exam_type && paper.exam_type !== 'N/A' ? paper.exam_type : (paper.assessment_alias || 'N/A')}
                      </p>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>ID: {paper.paper_id}</div>
                    </div>
                    <div style={{ marginTop: '1rem', borderTop: '1px solid #e5e7eb', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button 
                        onClick={() => handleDeletePaper(paper.paper_id)}
                        style={{ display: 'flex', alignItems: 'center', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button 
                        onClick={() => onViewPaper(paper.paper_id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#10b981', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.875rem' }}
                      >
                        <Eye size={16} /> View Paper
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
}
