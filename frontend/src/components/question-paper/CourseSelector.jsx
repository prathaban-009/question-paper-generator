import React, { useState } from 'react';
import { localSyllabusService } from '../../api/localSyllabusService';
import { Search } from 'lucide-react';

export default function CourseSelector({ courseId, onChange }) {
  const [searchQuery, setSearchQuery] = useState(courseId || '');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      // Fetch from our local syllabus database instead of external API
      const syllabuses = await localSyllabusService.getSyllabuses();
      
      // Filter by searchQuery and status = CONFIRMED
      const foundCourses = syllabuses.filter(s => 
        s.status === 'CONFIRMED' && 
        (s.course_code.toLowerCase().includes(searchQuery.toLowerCase()) || 
         s.course_name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      
      setResults(foundCourses);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Course Selection</label>
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by Course Code or Name"
          style={{ flex: 1, padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button type="submit" disabled={isSearching} style={{ padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Search size={16} /> Search
        </button>
      </form>

      {results.length > 0 && (
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '4px', maxHeight: '200px', overflowY: 'auto' }}>
          {results.map(course => (
            <div 
              key={course.course_id || course.code || course.courseCode}
              onClick={() => {
                onChange(course.course_id || course.code || course.courseCode);
                setResults([]);
              }}
              style={{
                padding: '0.75rem',
                borderBottom: '1px solid #e5e7eb',
                cursor: 'pointer',
                background: courseId === (course.course_id || course.code || course.courseCode) ? '#eff6ff' : 'white'
              }}
            >
              <strong>{course.course_id || course.code || course.courseCode}</strong> - {course.course_name || course.name || course.title || course.courseName}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
