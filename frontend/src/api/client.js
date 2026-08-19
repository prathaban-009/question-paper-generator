/**
 * API Service Client for Question Paper Generator Frontend
 */

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
export const SYLLABUS_API_URL = import.meta.env.VITE_SYLLABUS_API_URL || 'http://localhost:8000/api/local-syllabus';

export const apiClient = {
  /**
   * Search or fetch syllabus from global endpoint
   * @param {string} query Search term for syllabus
   */
  async searchSyllabus(query = '') {
    const url = `${SYLLABUS_API_URL}/?search=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch syllabus: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * Generate Question Paper via FastAPI Backend
   * @param {Object} payload Configuration payload
   */
  async generatePaper(payload) {
    const res = await fetch(`${API_BASE}/questions/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to generate question paper');
    }
    return res.json();
  },

  /**
   * Health Check backend API
   */
  async checkHealth() {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Backend server unresponsive');
    return res.json();
  }
};
