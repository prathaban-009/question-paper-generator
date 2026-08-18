import { useState, useEffect, useCallback } from 'react';
import { localSyllabusService } from '../api/localSyllabusService';

export function useCourseData(courseId) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [courseContext, setCourseContext] = useState(null);

  const fetchCourseContext = useCallback(async (id) => {
    if (!id) {
      setCourseContext(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await localSyllabusService.getSyllabus(id);
      // Map LocalSyllabus to CourseContextResponse format
      const mappedContext = {
        course_id: data.course_code,
        course_name: data.course_name,
        syllabus: { units: data.units },
        course_outcomes: data.units.flatMap(u => u.course_outcomes || []).map(co => ({
          co_id: co.id, // Or however you want to identify it
          description: co.description
        }))
      };
      setCourseContext(mappedContext);
    } catch (err) {
      setError(err.message || 'Failed to load course context');
      setCourseContext(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourseContext(courseId);
  }, [courseId, fetchCourseContext]);

  return {
    loading,
    error,
    courseContext,
    refetch: () => fetchCourseContext(courseId)
  };
}
