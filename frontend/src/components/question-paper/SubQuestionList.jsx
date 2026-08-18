import React from 'react';
import SubQuestionCard from './SubQuestionCard';

export default function SubQuestionList({
  subQuestions,
  getSubQuestionLabel,
  updateSubQuestion,
  deleteSubQuestion,
  courseContext
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {subQuestions.map((sq, index) => (
        <SubQuestionCard 
          key={sq.frontendId || index}
          subQuestion={sq}
          subIndex={index}
          label={getSubQuestionLabel(index)}
          updateSubQuestion={updateSubQuestion}
          deleteSubQuestion={deleteSubQuestion}
          courseContext={courseContext}
        />
      ))}
    </div>
  );
}
