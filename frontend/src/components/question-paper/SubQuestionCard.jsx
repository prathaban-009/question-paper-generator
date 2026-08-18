import React from 'react';
import { Trash2 } from 'lucide-react';

const KNOWLEDGE_LEVELS = ["K1", "K2", "K3", "K4", "K5", "K6"];
const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];
const QUESTION_TYPES = ["MCQ", "SHORT_ANSWER", "DESCRIPTIVE", "NUMERICAL"];

export default function SubQuestionCard({ 
  subQuestion, 
  subIndex, 
  label, 
  updateSubQuestion, 
  deleteSubQuestion,
  courseContext 
}) {
  const units = courseContext?.syllabus?.units || [];
  const cos = courseContext?.course_outcomes || [];
  
  // To keep it simple, we use a single unit/topic/subtopic selection for now.
  // The backend supports arrays (`unit_ids`), but UI usually selects one main topic.
  const selectedUnitId = subQuestion.topic_selection?.unit_ids?.[0] || '';
  const selectedTopicId = subQuestion.topic_selection?.topic_ids?.[0] || '';
  
  const selectedUnit = units.find(u => u.id === selectedUnitId);
  const topics = selectedUnit?.topics || [];
  const selectedTopic = topics.find(t => t.id === selectedTopicId);
  const subtopics = selectedTopic?.subtopics || [];

  const handleUpdate = (field, value) => {
    updateSubQuestion(subIndex, field, value);
  };

  const handleTopicSelection = (field, value) => {
    const currentSelection = { ...subQuestion.topic_selection };
    if (field === 'unit_ids') {
      currentSelection.unit_ids = [value];
      currentSelection.topic_ids = []; // reset topic
      currentSelection.subtopic_ids = []; // reset subtopic
    } else if (field === 'topic_ids') {
      currentSelection.topic_ids = [value];
      currentSelection.subtopic_ids = [];
    } else if (field === 'subtopic_ids') {
      currentSelection.subtopic_ids = [value];
    }
    handleUpdate('topic_selection', currentSelection);
  };

  return (
    <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={{ margin: 0, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '0.1rem 0.5rem', borderRadius: '4px', fontSize: '0.875rem' }}>
            {label}
          </span>
          Subquestion configuration
        </h4>
        <button onClick={() => deleteSubQuestion(subIndex)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
          <Trash2 size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Marks</label>
          <input 
            type="number" 
            placeholder="Marks"
            value={subQuestion.marks} 
            onChange={e => handleUpdate('marks', parseFloat(e.target.value) || 0)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Course Outcome</label>
          <select 
            value={subQuestion.co_ids?.[0] || ''} 
            onChange={e => handleUpdate('co_ids', [e.target.value])}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          >
            <option value="">Select CO...</option>
            {cos.map(co => <option key={co.co_id} value={co.co_id}>{co.co_id}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Knowledge Level</label>
          <select 
            value={subQuestion.knowledge_level} 
            onChange={e => handleUpdate('knowledge_level', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          >
            {KNOWLEDGE_LEVELS.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Difficulty</label>
          <select 
            value={subQuestion.difficulty} 
            onChange={e => handleUpdate('difficulty', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          >
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', borderTop: '1px solid #e5e7eb', paddingTop: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Unit</label>
          <select 
            value={selectedUnitId} 
            onChange={e => handleTopicSelection('unit_ids', e.target.value)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
          >
            <option value="">Select Unit...</option>
            {units.map(u => <option key={u.id} value={u.id}>{u.unit_name || u.name}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Topic</label>
          <select 
            value={selectedTopicId} 
            onChange={e => handleTopicSelection('topic_ids', e.target.value)}
            disabled={!selectedUnitId}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px', background: !selectedUnitId ? '#f3f4f6' : 'white' }}
          >
            <option value="">Select Topic...</option>
            {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.4rem', color: '#374151' }}>Subtopic</label>
          <select 
            value={subQuestion.topic_selection?.subtopic_ids?.[0] || ''} 
            onChange={e => handleTopicSelection('subtopic_ids', e.target.value)}
            disabled={!selectedTopicId}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px', background: !selectedTopicId ? '#f3f4f6' : 'white' }}
          >
            <option value="">Select Subtopic...</option>
            {subtopics.map(st => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
