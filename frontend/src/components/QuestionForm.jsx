import React, { useState } from 'react';
import { Send, Cpu, Layers } from 'lucide-react';

export default function QuestionForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    subject: 'Computer Networks',
    topic: 'TCP/IP Protocol Suite & Routing',
    difficulty: 'Medium',
    total_marks: 50,
    num_part_a_questions: 5,
    num_part_b_questions: 4
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('num_') || name === 'total_marks' ? Number(value) : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="glass-card">
      <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Cpu size={20} color="#8b5cf6" /> Paper Parameters
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Subject Name</label>
          <input
            type="text"
            name="subject"
            className="form-input"
            value={formData.subject}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Topic / Unit Focus</label>
          <input
            type="text"
            name="topic"
            className="form-input"
            value={formData.topic}
            onChange={handleChange}
            placeholder="e.g. Unit 1: Introduction to Data Structures"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <select
              name="difficulty"
              className="form-select"
              value={formData.difficulty}
              onChange={handleChange}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Total Marks</label>
            <input
              type="number"
              name="total_marks"
              className="form-input"
              value={formData.total_marks}
              onChange={handleChange}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Part A (2 Marks Each)</label>
            <input
              type="number"
              name="num_part_a_questions"
              className="form-input"
              value={formData.num_part_a_questions}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Part B (10 Marks Each)</label>
            <input
              type="number"
              name="num_part_b_questions"
              className="form-input"
              value={formData.num_part_b_questions}
              onChange={handleChange}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
        >
          <Send size={18} />
          {loading ? 'Generating Paper...' : 'Generate Question Paper'}
        </button>
      </form>
    </div>
  );
}
