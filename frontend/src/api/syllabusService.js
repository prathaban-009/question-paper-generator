import { API_BASE, SYLLABUS_API_URL } from './client';

export const syllabusService = {
  /**
   * Search courses from the raw Syllabus API
   */
  async searchCourses(query = '') {
    const res = await fetch(`${SYLLABUS_API_URL}/?search=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search courses');
    return res.json();
  },

  /**
   * Get normalized course context (syllabus + COs) from our backend
   * This uses the Sprint 2.1 Context Extraction service
   */
  async getCourseContext(courseId) {
    const res = await fetch(`${API_BASE}/course-context/${encodeURIComponent(courseId)}`);
    if (!res.ok) {
      if (res.status === 404) throw new Error('Course context not found');
      throw new Error('Failed to fetch course context');
    }
    return res.json();
  }
};
