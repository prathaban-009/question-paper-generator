import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function GenerationProgressPage() {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Initializing AI...');

  useEffect(() => {
    const phases = [
      { p: 10, m: 'Analyzing course syllabus and units...' },
      { p: 30, m: 'Applying difficulty constraints...' },
      { p: 50, m: 'Mapping Knowledge Levels to questions...' },
      { p: 70, m: 'Generating descriptive questions...' },
      { p: 90, m: 'Verifying uniqueness and constraints...' },
      { p: 99, m: 'Finalizing draft...' }
    ];

    let currentPhase = 0;
    const interval = setInterval(() => {
      if (currentPhase < phases.length) {
        setProgress(phases[currentPhase].p);
        setMessage(phases[currentPhase].m);
        currentPhase++;
      }
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '2rem' }}>
      <div style={{ textAlign: 'center', maxWidth: '500px', width: '100%' }}>
        <Loader2 size={64} color="#3b82f6" className="animate-spin" style={{ margin: '0 auto 2rem auto', display: 'block' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1rem' }}>AI Generating Question Paper</h2>
        <p style={{ color: '#4b5563', marginBottom: '2rem', height: '24px' }}>{message}</p>
        
        <div style={{ width: '100%', background: '#e5e7eb', borderRadius: '9999px', height: '12px', overflow: 'hidden' }}>
          <div 
            style={{ 
              width: `${progress}%`, 
              background: '#3b82f6', 
              height: '100%', 
              transition: 'width 0.5s ease-out' 
            }} 
          />
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
          {progress}%
        </div>
      </div>
    </div>
  );
}
