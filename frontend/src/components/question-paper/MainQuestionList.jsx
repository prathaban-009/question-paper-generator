import React from 'react';
import MainQuestionCard from './MainQuestionCard';

export default function MainQuestionList({
  mainQuestions,
  sectionIndex,
  moveMainQuestion,
  deleteMainQuestion,
  updateMainQuestion,
  addSubQuestion,
  updateSubQuestion,
  deleteSubQuestion,
  toggleAlternative,
  updateAlternative,
  addAlternativeSubQuestion,
  updateAlternativeSubQuestion,
  deleteAlternativeSubQuestion,
  getQuestionNumber,
  getSubQuestionLabel,
  courseContext
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {mainQuestions.map((mq, questionIndex) => (
        <MainQuestionCard 
          key={mq.frontendId || questionIndex}
          mainQuestion={mq}
          sectionIndex={sectionIndex}
          questionIndex={questionIndex}
          questionNumber={getQuestionNumber(sectionIndex, questionIndex)}
          moveMainQuestion={moveMainQuestion}
          deleteMainQuestion={deleteMainQuestion}
          updateMainQuestion={updateMainQuestion}
          addSubQuestion={addSubQuestion}
          updateSubQuestion={updateSubQuestion}
          deleteSubQuestion={deleteSubQuestion}
          toggleAlternative={toggleAlternative}
          updateAlternative={updateAlternative}
          addAlternativeSubQuestion={addAlternativeSubQuestion}
          updateAlternativeSubQuestion={updateAlternativeSubQuestion}
          deleteAlternativeSubQuestion={deleteAlternativeSubQuestion}
          getSubQuestionLabel={getSubQuestionLabel}
          courseContext={courseContext}
        />
      ))}
    </div>
  );
}
