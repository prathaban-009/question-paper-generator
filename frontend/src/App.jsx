import React, { useState } from 'react';
import Header from './components/Header';
import QuestionPaperPage from './components/question-paper/QuestionPaperPage';
import SyllabusManagerPage from './components/syllabus/SyllabusManagerPage';
import AssessmentSettingsPage from './components/question-paper/AssessmentSettingsPage';
import Dashboard from './components/Dashboard';
import { SYLLABUS_API_URL, apiClient } from './api/client';

export default function App() {
  const [notification, setNotification] = useState(null);
  const [currentView, setCurrentView] = useState('DASHBOARD'); // 'DASHBOARD' | 'SYLLABUS_MANAGER' | 'ASSESSMENT_SETTINGS' | 'QUESTION_PAPER'
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [assessmentConfig, setAssessmentConfig] = useState(null);
  const [dashboardViewPaperId, setDashboardViewPaperId] = useState(null);

  const [resumePaperId, setResumePaperId] = useState(null);

  const handleSearchSyllabus = async () => {
    try {
      setNotification({ type: 'info', message: `Querying Syllabus API: ${SYLLABUS_API_URL}` });
      const data = await apiClient.searchSyllabus('');
      console.log('Syllabus Data:', data);
      setNotification({ type: 'success', message: 'Syllabus API Endpoint connected and fetched successfully!' });
    } catch (err) {
      setNotification({ type: 'error', message: `Syllabus API Error: ${err.message}` });
    }
  };

  const handleGoToSettings = (courseCode) => {
    setSelectedCourse(courseCode);
    setCurrentView('ASSESSMENT_SETTINGS');
  };

  const handleGoToQuestionPaper = (config) => {
    setAssessmentConfig(config);
    setResumePaperId(null);
    setCurrentView('QUESTION_PAPER');
  };

  const handleContinueEditing = (paperId) => {
    setResumePaperId(paperId);
    setCurrentView('QUESTION_PAPER');
  };

  const handleBackToSyllabus = () => {
    setCurrentView('SYLLABUS_MANAGER');
  };

  const handleBackToSettings = () => {
    setCurrentView('ASSESSMENT_SETTINGS');
  };

  const handleGoToDashboard = () => {
    setDashboardViewPaperId(null);
    setCurrentView('DASHBOARD');
  };

  const handleCreateNewPaper = () => {
    setCurrentView('SYLLABUS_MANAGER');
  };

  const handleViewPaper = (paperId) => {
    setDashboardViewPaperId(paperId);
    setCurrentView('DASHBOARD');
  };

  return (
    <div className="container" style={{ maxWidth: '100%', minHeight: '100vh', background: '#f3f4f6' }}>
      <Header onSearchSyllabus={handleSearchSyllabus} onGoToDashboard={handleGoToDashboard} currentView={currentView} />

      {notification && (
        <div style={{
          padding: '0.85rem 1.25rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          margin: '0 2rem',
          fontSize: '0.9rem',
          background: notification.type === 'success' ? '#d1fae5' : notification.type === 'info' ? '#e0e7ff' : '#fee2e2',
          color: notification.type === 'success' ? '#065f46' : notification.type === 'info' ? '#3730a3' : '#991b1b',
          border: `1px solid ${notification.type === 'success' ? '#34d399' : notification.type === 'info' ? '#818cf8' : '#f87171'}`
        }}>
          {notification.message}
        </div>
      )}

      <main>
        {currentView === 'DASHBOARD' && (
          <Dashboard 
            onCreateNew={handleCreateNewPaper} 
            initialViewingPaperId={dashboardViewPaperId} 
            onContinueEditing={handleContinueEditing}
          />
        )}

        {currentView === 'SYLLABUS_MANAGER' && (
          <SyllabusManagerPage 
            onGoToQuestionPaper={handleGoToSettings} 
            onViewPaper={handleViewPaper}
            onContinueEditing={handleContinueEditing}
          />
        )}
        
        {currentView === 'ASSESSMENT_SETTINGS' && (
          <AssessmentSettingsPage 
            courseId={selectedCourse} 
            initialConfig={assessmentConfig} 
            onNext={handleGoToQuestionPaper} 
            onBack={handleBackToSyllabus} 
          />
        )}

        {currentView === 'QUESTION_PAPER' && (
          <div>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
              <button onClick={handleBackToSettings} style={{ background: 'none', border: '1px solid #ccc', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '4px' }}>
                &larr; Back to Assessment Settings
              </button>
            </div>
            <QuestionPaperPage 
              initialConfig={assessmentConfig} 
              resumePaperId={resumePaperId}
              onFinish={() => handleGoToDashboard()} 
            />
          </div>
        )}
      </main>
    </div>
  );
}
