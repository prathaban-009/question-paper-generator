import React, { useState, useEffect } from 'react';
import { questionPaperService } from '../api/questionPaperService';
import { FileText, Eye, Calendar, PlusCircle, LayoutDashboard, Clock, CheckCircle, Edit3, Trash2 } from 'lucide-react';
import ConfirmedPaperView from './question-paper/ConfirmedPaperView';

export default function Dashboard({ onCreateNew, initialViewingPaperId, onContinueEditing }) {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewingPaperId, setViewingPaperId] = useState(initialViewingPaperId || null);

  useEffect(() => {
    fetchPapers();
  }, []);

  useEffect(() => {
    if (initialViewingPaperId) {
      setViewingPaperId(initialViewingPaperId);
    }
  }, [initialViewingPaperId]);

  const fetchPapers = async () => {
    try {
      setLoading(true);
      const data = await questionPaperService.getPapers();
      setPapers(data || []);
    } catch (err) {
      setError(err.message || "Failed to load question papers");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (paperId) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) return;
    try {
      await questionPaperService.deletePaper(paperId);
      setPapers(prev => prev.filter(p => p.paper_id !== paperId));
    } catch (err) {
      alert(err.message || "Failed to delete paper");
    }
  };

  if (viewingPaperId) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
        <button 
          onClick={() => setViewingPaperId(null)} 
          style={{ background: 'none', border: '1px solid #ccc', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px', marginBottom: '1rem' }}
        >
          &larr; Back to Dashboard
        </button>
        <ConfirmedPaperView paperId={viewingPaperId} />
      </div>
    );
  }

  const draftedPapers = papers.filter(p => p.status === 'DRAFT' || !p.status);
  const createdPapers = papers.filter(p => p.status === 'CONFIRMED');

  const renderPaperCard = (paper, isDraft) => (
    <div key={paper.paper_id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1rem', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.25rem', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={paper.title || "Untitled Paper"}>
            {paper.title || "Untitled Paper"}
          </h3>
          <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.5rem', background: isDraft ? '#fef3c7' : '#d1fae5', color: isDraft ? '#92400e' : '#065f46', borderRadius: '9999px', fontWeight: '600' }}>
            {isDraft ? 'DRAFT' : 'CONFIRMED'}
          </span>
        </div>
        <div style={{ color: '#4b5563', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          {paper.course_id} • {paper.exam_type}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', fontSize: '0.75rem' }}>
          <Calendar size={14} />
          {paper.created_at ? new Date(paper.created_at).toLocaleDateString() : 'Unknown Date'}
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e5e7eb', paddingTop: '1rem' }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>{paper.total_marks} Marks</div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={() => handleDelete(paper.paper_id)}
            style={{ display: 'flex', alignItems: 'center', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
          
          {isDraft ? (
            <button 
              onClick={() => onContinueEditing(paper.paper_id)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#4f46e5', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.875rem' }}
            >
              <Edit3 size={16} /> Continue
            </button>
          ) : (
            <button 
              onClick={() => setViewingPaperId(paper.paper_id)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#10b981', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.875rem' }}
            >
              <Eye size={16} /> View
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LayoutDashboard size={24} color="#8b5cf6" /> Dashboard
        </h2>
        <button 
          onClick={onCreateNew}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
        >
          <PlusCircle size={18} /> Create New Paper
        </button>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '0.5rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>Loading saved papers...</div>
      ) : papers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'white', borderRadius: '0.5rem', border: '1px dashed #cbd5e1' }}>
          <FileText size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>No papers found</h3>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>You haven't generated any question papers yet.</p>
          <button onClick={onCreateNew} className="btn-primary" style={{ padding: '0.5rem 1.5rem' }}>
            Generate Your First Paper
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          
          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={20} color="#10b981" /> Created Question Papers</h2>
            {createdPapers.length === 0 ? (
              <div style={{ padding: '1.5rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#6b7280', fontSize: '0.875rem' }}>No confirmed question papers.</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {createdPapers.map(p => renderPaperCard(p, false))}
              </div>
            )}
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={20} color="#f59e0b" /> Drafted Question Papers</h2>
            {draftedPapers.length === 0 ? (
              <div style={{ padding: '1.5rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#6b7280', fontSize: '0.875rem' }}>No drafted question papers.</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {draftedPapers.map(p => renderPaperCard(p, true))}
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
}
