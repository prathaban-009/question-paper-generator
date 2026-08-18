import React from 'react';
import { FileText, CheckCircle2, Award } from 'lucide-react';

export default function QuestionPreview({ paper }) {
  if (!paper) {
    return (
      <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', color: 'var(--text-muted)' }}>
        <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <p style={{ fontWeight: 500 }}>No Question Paper Generated Yet</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Fill in parameters and click generate to build paper.</p>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ height: '100%' }}>
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '0.75rem', background: 'rgba(99,102,241,0.2)', color: '#818cf8', padding: '0.25rem 0.6rem', borderRadius: '0.375rem', fontWeight: 600 }}>
            {paper.subject}
          </span>
          <h2 style={{ fontSize: '1.3rem', marginTop: '0.5rem', fontWeight: 700 }}>{paper.title}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16,185,129,0.15)', color: '#10b981', padding: '0.4rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>
          <Award size={16} /> Max Marks: {paper.total_marks}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
        {paper.questions?.map((q) => (
          <div 
            key={q.id} 
            style={{ 
              background: 'rgba(15, 23, 42, 0.5)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '0.75rem', 
              padding: '1rem' 
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>Q{q.id}. {q.part}</span>
              <span>{q.marks} Marks • {q.bloom_taxonomy_level || 'Understand'}</span>
            </div>
            <p style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{q.question_text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
