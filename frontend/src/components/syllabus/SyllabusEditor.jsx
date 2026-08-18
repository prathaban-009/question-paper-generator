import React, { useState, useEffect } from 'react';
import { localSyllabusService } from '../../api/localSyllabusService';
import { syllabusService } from '../../api/syllabusService';
import { generateTempId } from '../../hooks/useQuestionPaper';
import { PlusCircle, Trash2, Save, ArrowRight, DownloadCloud } from 'lucide-react';

const createEmptyTopic = () => ({ id: generateTempId(), name: '' });
const createEmptyOutcome = () => ({ id: generateTempId(), description: '' });

const createEmptyUnit = () => ({
  id: generateTempId(),
  unit_name: '',
  topics: [createEmptyTopic()],
  course_outcomes: []
});

const defaultSyllabus = {
  syllabus_title: '',
  course_code: '',
  course_name: '',
  regulation: '',
  number_of_units: 5,
  units: [],
  status: 'DRAFT'
};

export default function SyllabusEditor({ courseCode, onGoToQuestionPaper, onBack }) {
  const [syllabus, setSyllabus] = useState(defaultSyllabus);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);
  const [importQuery, setImportQuery] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    if (courseCode) {
      loadSyllabus(courseCode);
    } else {
      setSyllabus({
        ...defaultSyllabus,
        units: Array.from({ length: 5 }, createEmptyUnit)
      });
    }
  }, [courseCode]);

  const loadSyllabus = async (code) => {
    setLoading(true);
    try {
      const data = await localSyllabusService.getSyllabus(code);
      setSyllabus(data);
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!importQuery) return;
    setIsImporting(true);
    setNotification({ type: 'info', message: 'Fetching from external API...' });
    try {
      // Use the existing course context backend endpoint which nicely normalizes external API
      const contextData = await syllabusService.getCourseContext(importQuery);
      
      const newUnits = contextData.syllabus.units.map(u => ({
        id: generateTempId(),
        unit_name: u.name,
        topics: u.topics.map(t => ({ id: generateTempId(), name: t.name })),
        course_outcomes: [] // Local outcome mapping if needed
      }));

      setSyllabus(prev => ({
        ...prev,
        course_code: contextData.course_id,
        course_name: contextData.course_name || prev.course_name,
        number_of_units: newUnits.length,
        units: newUnits
      }));
      
      setNotification({ type: 'success', message: 'External syllabus imported successfully!' });
    } catch (err) {
      setNotification({ type: 'error', message: `Import failed: ${err.message}` });
    } finally {
      setIsImporting(false);
    }
  };

  const handleUpdate = (field, value) => {
    setSyllabus(prev => ({ ...prev, [field]: value }));
  };

  const handleUnitCountChange = (e) => {
    const count = parseInt(e.target.value) || 0;
    setSyllabus(prev => {
      const newUnits = [...prev.units];
      if (count > newUnits.length) {
        for (let i = newUnits.length; i < count; i++) {
          newUnits.push(createEmptyUnit());
        }
      } else if (count < newUnits.length) {
        newUnits.splice(count);
      }
      return { ...prev, number_of_units: count, units: newUnits };
    });
  };

  const handleSave = async (status = 'DRAFT') => {
    setSaving(true);
    setNotification(null);
    try {
      const payload = { ...syllabus, status };
      let saved;
      if (courseCode) {
        saved = await localSyllabusService.updateSyllabus(payload.course_code, payload);
      } else {
        saved = await localSyllabusService.createSyllabus(payload);
      }
      setSyllabus(saved);
      setNotification({ type: 'success', message: `Syllabus saved as ${status} successfully!` });
      if (status === 'CONFIRMED') {
        onGoToQuestionPaper(saved.course_code);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Sub-handlers for deeply nested state
  const handleUnitUpdate = (uIdx, field, value) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx][field] = value;
    handleUpdate('units', newUnits);
  };

  const handleAddTopic = (uIdx) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx].topics.push(createEmptyTopic());
    handleUpdate('units', newUnits);
  };

  const handleUpdateTopic = (uIdx, tIdx, val) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx].topics[tIdx].name = val;
    handleUpdate('units', newUnits);
  };

  const handleDeleteTopic = (uIdx, tIdx) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx].topics.splice(tIdx, 1);
    handleUpdate('units', newUnits);
  };

  const handleAddOutcome = (uIdx) => {
    const newUnits = [...syllabus.units];
    if (!newUnits[uIdx].course_outcomes) newUnits[uIdx].course_outcomes = [];
    newUnits[uIdx].course_outcomes.push(createEmptyOutcome());
    handleUpdate('units', newUnits);
  };

  const handleUpdateOutcome = (uIdx, oIdx, val) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx].course_outcomes[oIdx].description = val;
    handleUpdate('units', newUnits);
  };

  const handleDeleteOutcome = (uIdx, oIdx) => {
    const newUnits = [...syllabus.units];
    newUnits[uIdx].course_outcomes.splice(oIdx, 1);
    handleUpdate('units', newUnits);
  };

  if (loading) return <div>Loading syllabus...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <button onClick={onBack} style={{ marginBottom: '1rem', background: 'none', border: '1px solid #ccc', padding: '0.5rem 1rem', cursor: 'pointer' }}>&larr; Back to List</button>
      
      <div style={{ background: 'white', padding: '2rem', border: '1px solid #d1d5db', borderRadius: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: '#111827' }}>
            {courseCode ? 'Edit Syllabus' : 'Create New Syllabus'}
          </h2>
          
          {!courseCode && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={importQuery} 
                onChange={e => setImportQuery(e.target.value)} 
                placeholder="Course Code to Import" 
                style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
              <button 
                onClick={handleImport} 
                disabled={isImporting}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                <DownloadCloud size={16} /> {isImporting ? 'Importing...' : 'Import'}
              </button>
            </div>
          )}
        </div>

        {notification && (
          <div style={{ padding: '1rem', marginBottom: '1.5rem', background: notification.type === 'success' ? '#d1fae5' : '#fee2e2', color: notification.type === 'success' ? '#065f46' : '#991b1b', border: `1px solid ${notification.type === 'success' ? '#34d399' : '#f87171'}`, borderRadius: '4px' }}>
            {notification.message}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Syllabus Title (Alias)</label>
            <input type="text" value={syllabus.syllabus_title || ''} onChange={e => handleUpdate('syllabus_title', e.target.value)} placeholder="e.g. Spring 2024 Revised Syllabus" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Course Code</label>
            <input type="text" value={syllabus.course_code || ''} onChange={e => handleUpdate('course_code', e.target.value)} disabled={!!courseCode} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Course Name</label>
            <input type="text" value={syllabus.course_name || ''} onChange={e => handleUpdate('course_name', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Regulation</label>
            <input type="text" value={syllabus.regulation || ''} onChange={e => handleUpdate('regulation', e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Number of Units</label>
            <input type="number" value={syllabus.number_of_units || ''} onChange={handleUnitCountChange} min="1" max="10" style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Units</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {syllabus.units.map((unit, uIdx) => (
            <div key={uIdx} style={{ border: '1px solid #e5e7eb', padding: '1.5rem', background: '#f9fafb' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>Unit {uIdx + 1} Name</label>
                <input type="text" value={unit.unit_name} onChange={e => handleUnitUpdate(uIdx, 'unit_name', e.target.value)} placeholder={`e.g. Introduction to ${syllabus.course_name}`} style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Topics Column */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label style={{ fontWeight: '500', color: '#374151' }}>Topics</label>
                    <button onClick={() => handleAddTopic(uIdx)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '0.875rem' }}>+ Add Topic</button>
                  </div>
                  {unit.topics.map((topic, tIdx) => (
                    <div key={tIdx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input type="text" value={topic.name} onChange={e => handleUpdateTopic(uIdx, tIdx, e.target.value)} placeholder="Topic name" style={{ flex: 1, padding: '0.4rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
                      <button onClick={() => handleDeleteTopic(uIdx, tIdx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>

                {/* Outcomes Column */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label style={{ fontWeight: '500', color: '#374151' }}>Course Outcomes (Optional)</label>
                    <button onClick={() => handleAddOutcome(uIdx)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '0.875rem' }}>+ Add CO</button>
                  </div>
                  {(unit.course_outcomes || []).map((co, oIdx) => (
                    <div key={oIdx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input type="text" value={co.description} onChange={e => handleUpdateOutcome(uIdx, oIdx, e.target.value)} placeholder="e.g. CO1 - Understand basic concepts" style={{ flex: 1, padding: '0.4rem', border: '1px solid #d1d5db', borderRadius: '2px' }} />
                      <button onClick={() => handleDeleteOutcome(uIdx, oIdx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  ))}
                  {(unit.course_outcomes || []).length === 0 && <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>No specific outcomes mapped.</span>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
          <button onClick={() => handleSave('DRAFT')} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'white', color: '#374151', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Draft'}
          </button>
          
          <button onClick={() => handleSave('CONFIRMED')} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
             {saving ? 'Saving...' : 'Confirm & Go to Question Paper'} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
