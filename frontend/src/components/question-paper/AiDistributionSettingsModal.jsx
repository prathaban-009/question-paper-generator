import React, { useState } from 'react';
import { Settings, X, ShieldAlert } from 'lucide-react';

const K_LEVELS = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'];

export default function AiDistributionSettingsModal({ sections, onClose, onGenerate }) {
  const [difficulty, setDifficulty] = useState({ easy: 30, medium: 50, hard: 20 });
  const [sectionKLevels, setSectionKLevels] = useState(
    sections.map(s => ({
      section_id: s.section_id || s.frontendId,
      section_name: s.section_name,
      allowed_k_levels: ['K1', 'K2', 'K3'],
      k_level_distribution: { K1: 30, K2: 50, K3: 20 }
    }))
  );
  
  const [error, setError] = useState('');

  const handleDifficultyChange = (field, value) => {
    setDifficulty(prev => ({ ...prev, [field]: parseInt(value) || 0 }));
  };

  const handleKLevelToggle = (sIdx, kLevel) => {
    const newConfig = [...sectionKLevels];
    const sec = newConfig[sIdx];
    if (sec.allowed_k_levels.includes(kLevel)) {
      sec.allowed_k_levels = sec.allowed_k_levels.filter(k => k !== kLevel);
      delete sec.k_level_distribution[kLevel];
    } else {
      sec.allowed_k_levels.push(kLevel);
      sec.k_level_distribution[kLevel] = 0; // default 0, user must adjust
    }
    setSectionKLevels(newConfig);
  };

  const handleKLevelDistChange = (sIdx, kLevel, value) => {
    const newConfig = [...sectionKLevels];
    newConfig[sIdx].k_level_distribution[kLevel] = parseInt(value) || 0;
    setSectionKLevels(newConfig);
  };

  const validateAndSubmit = () => {
    const diffSum = difficulty.easy + difficulty.medium + difficulty.hard;
    if (diffSum !== 100) {
      return setError(`Global Difficulty must sum to 100%. Current sum: ${diffSum}%`);
    }

    for (let i = 0; i < sectionKLevels.length; i++) {
      const sec = sectionKLevels[i];
      if (sec.allowed_k_levels.length === 0) {
        return setError(`Section ${sec.section_name} must have at least one allowed Knowledge Level.`);
      }
      const kSum = Object.values(sec.k_level_distribution).reduce((a, b) => a + b, 0);
      if (kSum !== 100) {
        return setError(`Knowledge Level distribution in ${sec.section_name} must sum to 100%. Current sum: ${kSum}%`);
      }
    }

    setError('');
    const payload = {
      difficulty_distribution: {
        easy_percent: difficulty.easy,
        medium_percent: difficulty.medium,
        hard_percent: difficulty.hard
      },
      section_k_levels: sectionKLevels.map(s => ({
        section_id: s.section_id,
        allowed_k_levels: s.allowed_k_levels,
        k_level_distribution: s.k_level_distribution
      }))
    };
    onGenerate(payload);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: '8px', width: '90%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}>
          <X size={24} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <Settings size={28} color="#10b981" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0, color: '#111827' }}>AI Distribution Settings</h2>
        </div>

        {error && (
          <div style={{ padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <ShieldAlert size={20} />
            {error}
          </div>
        )}

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Global Difficulty Distribution (%)</h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#374151', marginBottom: '0.25rem' }}>Easy</label>
              <input type="number" min="0" max="100" value={difficulty.easy} onChange={(e) => handleDifficultyChange('easy', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#374151', marginBottom: '0.25rem' }}>Medium</label>
              <input type="number" min="0" max="100" value={difficulty.medium} onChange={(e) => handleDifficultyChange('medium', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#374151', marginBottom: '0.25rem' }}>Hard</label>
              <input type="number" min="0" max="100" value={difficulty.hard} onChange={(e) => handleDifficultyChange('hard', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
            Total: {difficulty.easy + difficulty.medium + difficulty.hard}%
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>Knowledge Level Distribution by Section</h3>
          {sectionKLevels.map((sec, sIdx) => (
            <div key={sec.section_id} style={{ background: '#f9fafb', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '6px', marginBottom: '1rem' }}>
              <h4 style={{ margin: '0 0 0.75rem 0', color: '#1f2937' }}>{sec.section_name}</h4>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#4b5563', marginBottom: '0.5rem' }}>Allowed Knowledge Levels:</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {K_LEVELS.map(k => (
                    <button 
                      key={k} 
                      onClick={() => handleKLevelToggle(sIdx, k)}
                      style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '9999px', 
                        fontSize: '0.875rem', 
                        border: '1px solid',
                        cursor: 'pointer',
                        background: sec.allowed_k_levels.includes(k) ? '#dbeafe' : 'white',
                        borderColor: sec.allowed_k_levels.includes(k) ? '#3b82f6' : '#d1d5db',
                        color: sec.allowed_k_levels.includes(k) ? '#1d4ed8' : '#374151'
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              {sec.allowed_k_levels.length > 0 && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#4b5563', marginBottom: '0.5rem' }}>Distribution (%):</label>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {sec.allowed_k_levels.map(k => (
                      <div key={k} style={{ width: '80px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>{k}</label>
                        <input 
                          type="number" 
                          min="0" 
                          max="100" 
                          value={sec.k_level_distribution[k] || 0} 
                          onChange={(e) => handleKLevelDistChange(sIdx, k, e.target.value)} 
                          style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', borderRadius: '4px' }} 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
          <button onClick={onClose} style={{ padding: '0.75rem 1.5rem', background: 'white', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
            Cancel
          </button>
          <button onClick={validateAndSubmit} style={{ padding: '0.75rem 2rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            Generate &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
