import { API_BASE } from './client';

export const localSyllabusService = {
  async getSyllabuses() {
    const res = await fetch(`${API_BASE}/local-syllabus/`);
    if (!res.ok) throw new Error('Failed to fetch local syllabuses');
    return res.json();
  },

  async getSyllabus(courseCode) {
    const res = await fetch(`${API_BASE}/local-syllabus/${encodeURIComponent(courseCode)}`);
    if (!res.ok) throw new Error('Failed to fetch syllabus details');
    return res.json();
  },

  async createSyllabus(payload) {
    const res = await fetch(`${API_BASE}/local-syllabus/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to create syllabus');
    }
    return res.json();
  },

  async updateSyllabus(courseCode, payload) {
    const res = await fetch(`${API_BASE}/local-syllabus/${encodeURIComponent(courseCode)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to update syllabus');
    }
    return res.json();
  }
};
