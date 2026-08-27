import { API_BASE } from './client';

function flattenObject(obj, parentKey = "", result = {}) {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const newKey = parentKey ? `${parentKey}.${key}` : key;
      const value = obj[key];

      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      ) {
        flattenObject(value, newKey, result);
      } else {
        result[newKey] = value;
      }
    }
  }

  return result;
}
export const questionPaperService = {
  async getPapers(filters = {}) {
    const params = new URLSearchParams(filters);
    const res = await fetch(`${API_BASE}/question-papers/?${params}`);
    if (!res.ok) throw new Error('Failed to fetch question papers');
    return res.json();
  },

  async getPaper(id) {
    const res = await fetch(`${API_BASE}/question-papers/${id}`);
    if (!res.ok) throw new Error('Failed to fetch question paper');
    return res.json();
  },

  async createPaper(payload) {
    console.log(flattenObject(payload));
    const res = await fetch(`${API_BASE}/question-papers/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const detail = errorData.detail;
      const errorMessage = typeof detail === 'string' ? detail : JSON.stringify(detail);
      throw new Error(`Validation Error: ${errorMessage || 'Failed to create question paper'}`);
    }
    return res.json();
  },

  async autoDistributeAI(payload) {
    const res = await fetch(`${API_BASE}/question-papers/auto-distribute-ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to generate AI distribution');
    }
    return res.json();
  },

  async generatePaperContent(payload) {
    const res = await fetch(`${API_BASE}/question-papers/generate-paper-content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to generate paper content');
    }
    return res.json();
  },

  async updatePaper(id, payload) {
    const res = await fetch(`${API_BASE}/question-papers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to update question paper');
    }
    return res.json();
  },

  async deletePaper(id) {
    const res = await fetch(`${API_BASE}/question-papers/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete question paper');
    return res.json();
  }
};
