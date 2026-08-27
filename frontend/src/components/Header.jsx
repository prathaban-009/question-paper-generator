import React from 'react';
import { BookOpen, Sparkles, Server, LayoutDashboard } from 'lucide-react';
import { SYLLABUS_API_URL } from '../api/client';

export default function Header({ onSearchSyllabus, onGoToDashboard, currentView }) {
  return (
    <header className="glass-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ background: 'var(--accent-gradient)', padding: '0.6rem', borderRadius: '0.75rem', display: 'flex' }}>
          <Sparkles size={24} color="#fff" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>AI Question Generator</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>FastAPI & React Powered Assessment Creation</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {currentView !== 'DASHBOARD' && (
          <button 
            onClick={onGoToDashboard}
            className="btn-secondary" 
            style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #ccc', background: 'white', borderRadius: '0.5rem', cursor: 'pointer' }}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
        )}

        <button 
          onClick={onSearchSyllabus}
          className="btn-primary" 
          style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
        >
          <BookOpen size={16} /> Fetch Syllabus
        </button>

        <div style={{ fontSize: '0.75rem', background: 'rgba(15,23,42,0.8)', padding: '0.5rem 0.8rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
          <Server size={14} color="#10b981" />
          <span>Syllabus Endpoint configured</span>
        </div>
      </div>
    </header>
  );
}
