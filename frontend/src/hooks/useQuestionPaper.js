import { useState, useCallback } from 'react';

// Generates a temporary ID for frontend list rendering
export const generateTempId = () => Math.random().toString(36).substr(2, 9);

const createEmptySubQuestion = () => ({
  frontendId: generateTempId(),
  sub_question_id: generateTempId(),
  marks: 0,
  difficulty: 'MEDIUM',
  co_ids: [],
  knowledge_level: 'K2',
  question_type: 'DESCRIPTIVE',
  topic_selection: {
    mode: 'MANUAL',
    unit_ids: [],
    topic_ids: [],
    subtopic_ids: [],
    manual_topics: []
  },
  custom_instruction: '',
  manual_question_text: '',
  manual_fields: {}
});

const createEmptyAlternative = () => ({
  frontendId: generateTempId(),
  alternative_id: generateTempId(),
  type: 'OR',
  total_marks: 0,
  sub_questions: [createEmptySubQuestion()]
});

const createEmptyMainQuestion = () => ({
  frontendId: generateTempId(),
  question_id: generateTempId(),
  total_marks: 0,
  sub_questions: [createEmptySubQuestion()],
  alternative_question: null,
  manual_question_text: '',
  manual_fields: {}
});

const createEmptySection = () => ({
  frontendId: generateTempId(),
  section_id: generateTempId(),
  section_name: '',
  instructions: '',
  section_total_marks: 0,
  main_questions: [createEmptyMainQuestion()],
  manual_fields: {}
});

export const defaultQuestionPaper = {
  course_id: '',
  assessment_alias: '',
  department_name: '',
  branch: '',
  year: '',
  semester: '',
  exam_date: '',
  faculty_name: '',
  exam_type: '',
  academic_year: '',
  title: '',
  total_marks: 100,
  duration_minutes: 180,
  created_by: 'faculty_user',
  context_config: {
    include_syllabus: true,
    include_course_outcomes: true,
    include_paper_questions: true
  },
  sections: [createEmptySection()],
  manual_fields: {}
};

export function useQuestionPaper(initialState = null) {
  const [paper, setPaper] = useState(initialState || defaultQuestionPaper);

  const updatePaper = useCallback((field, value) => {
    setPaper(prev => ({ ...prev, [field]: value }));
  }, []);

  // Sections
  const addSection = useCallback(() => {
    setPaper(prev => ({
      ...prev,
      sections: [...prev.sections, createEmptySection()]
    }));
  }, []);

  const updateSection = useCallback((sectionIndex, field, value) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      newSections[sectionIndex] = { ...newSections[sectionIndex], [field]: value };
      return { ...prev, sections: newSections };
    });
  }, []);

  const deleteSection = useCallback((sectionIndex) => {
    setPaper(prev => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== sectionIndex)
    }));
  }, []);

  const moveSection = useCallback((index, direction) => {
    setPaper(prev => {
      if (index + direction < 0 || index + direction >= prev.sections.length) return prev;
      const newSections = [...prev.sections];
      const temp = newSections[index];
      newSections[index] = newSections[index + direction];
      newSections[index + direction] = temp;
      return { ...prev, sections: newSections };
    });
  }, []);

  // Main Questions
  const addMainQuestion = useCallback((sectionIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      newSections[sectionIndex].main_questions.push(createEmptyMainQuestion());
      return { ...prev, sections: newSections };
    });
  }, []);

  const updateMainQuestion = useCallback((sectionIndex, questionIndex, field, value) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex], [field]: value };
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const deleteMainQuestion = useCallback((sectionIndex, questionIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      newSections[sectionIndex].main_questions = newSections[sectionIndex].main_questions.filter((_, i) => i !== questionIndex);
      return { ...prev, sections: newSections };
    });
  }, []);

  const moveMainQuestion = useCallback((sectionIndex, questionIndex, direction) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const questions = newSections[sectionIndex].main_questions;
      if (questionIndex + direction < 0 || questionIndex + direction >= questions.length) return prev;
      const temp = questions[questionIndex];
      questions[questionIndex] = questions[questionIndex + direction];
      questions[questionIndex + direction] = temp;
      return { ...prev, sections: newSections };
    });
  }, []);

  // Sub Questions
  const addSubQuestion = useCallback((sectionIndex, questionIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex].sub_questions.push(createEmptySubQuestion());
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const updateSubQuestion = useCallback((sectionIndex, questionIndex, subIndex, field, value) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      const newSubQuestions = [...newQuestions[questionIndex].sub_questions];
      newSubQuestions[subIndex] = { ...newSubQuestions[subIndex], [field]: value };
      newQuestions[questionIndex] = { ...newQuestions[questionIndex], sub_questions: newSubQuestions };
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const deleteSubQuestion = useCallback((sectionIndex, questionIndex, subIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex].sub_questions = newQuestions[questionIndex].sub_questions.filter((_, i) => i !== subIndex);
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  // Alternative Questions (OR)
  const toggleAlternative = useCallback((sectionIndex, questionIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex] };
      
      if (newQuestions[questionIndex].alternative_question) {
        newQuestions[questionIndex].alternative_question = null;
      } else {
        newQuestions[questionIndex].alternative_question = createEmptyAlternative();
      }
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const updateAlternative = useCallback((sectionIndex, questionIndex, field, value) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex] };
      
      if (newQuestions[questionIndex].alternative_question) {
        newQuestions[questionIndex].alternative_question = {
          ...newQuestions[questionIndex].alternative_question,
          [field]: value
        };
      }
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const addAlternativeSubQuestion = useCallback((sectionIndex, questionIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex] };
      
      if (newQuestions[questionIndex].alternative_question) {
        newQuestions[questionIndex].alternative_question = {
          ...newQuestions[questionIndex].alternative_question,
          sub_questions: [
            ...newQuestions[questionIndex].alternative_question.sub_questions,
            createEmptySubQuestion()
          ]
        };
      }
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const updateAlternativeSubQuestion = useCallback((sectionIndex, questionIndex, subIndex, field, value) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex] };
      
      if (newQuestions[questionIndex].alternative_question) {
        const newSubQuestions = [...newQuestions[questionIndex].alternative_question.sub_questions];
        newSubQuestions[subIndex] = { ...newSubQuestions[subIndex], [field]: value };
        
        newQuestions[questionIndex].alternative_question = {
          ...newQuestions[questionIndex].alternative_question,
          sub_questions: newSubQuestions
        };
      }
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);

  const deleteAlternativeSubQuestion = useCallback((sectionIndex, questionIndex, subIndex) => {
    setPaper(prev => {
      const newSections = [...prev.sections];
      const newQuestions = [...newSections[sectionIndex].main_questions];
      newQuestions[questionIndex] = { ...newQuestions[questionIndex] };
      
      if (newQuestions[questionIndex].alternative_question) {
        newQuestions[questionIndex].alternative_question = {
          ...newQuestions[questionIndex].alternative_question,
          sub_questions: newQuestions[questionIndex].alternative_question.sub_questions.filter((_, i) => i !== subIndex)
        };
      }
      newSections[sectionIndex] = { ...newSections[sectionIndex], main_questions: newQuestions };
      return { ...prev, sections: newSections };
    });
  }, []);


  // Helpers for numbering
  const getQuestionNumber = useCallback((sectionIndex, questionIndex) => {
    let count = 1;
    for (let i = 0; i < sectionIndex; i++) {
      count += paper.sections[i].main_questions.length;
    }
    return count + questionIndex;
  }, [paper]);

  const getSubQuestionLabel = useCallback((subIndex) => {
    const labels = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
    return labels[subIndex] || `${subIndex + 1}`;
  }, []);

  const getSectionLabel = useCallback((sectionIndex) => {
    return String.fromCharCode(65 + sectionIndex); // A, B, C...
  }, []);

  const autoDistributeAll = useCallback((courseContext) => {
    setPaper(prev => {
      const newSections = prev.sections.map(sec => {
        let mqs = [...(sec.main_questions || [])];
        const numQ = mqs.length > 0 ? mqs.length : (sec.number_of_questions || 1);
        
        // Ensure we have the right number of questions
        while (mqs.length < numQ) {
          mqs.push({
            frontendId: generateTempId(),
            total_marks: 0,
            sub_questions: [],
            alternative_question: null
          });
        }
        
        const marksPerQ = sec.section_total_marks > 0 ? parseFloat((sec.section_total_marks / numQ).toFixed(2)) : 0;
        
        // Get units if available
        const units = courseContext?.syllabus?.units || [];
        let unitIdx = 0;
        
        const newMqs = mqs.map(mq => {
          let unitIds = [];
          if (units.length > 0) {
            unitIds = [units[unitIdx % units.length].id];
            unitIdx++;
          }
          
          return {
            ...mq,
            total_marks: marksPerQ,
            is_verified: true,
            alternative_question: null, // Clear alternatives on auto-distribute
            sub_questions: [{
              ...createEmptySubQuestion(),
              marks: marksPerQ,
              topic_selection: {
                ...createEmptySubQuestion().topic_selection,
                unit_ids: unitIds
              }
            }]
          };
        });
        
        return {
          ...sec,
          main_questions: newMqs
        };
      });
      
      return { ...prev, sections: newSections };
    });
  }, []);

  return {
    paper,
    setPaper,
    updatePaper,
    addSection,
    updateSection,
    deleteSection,
    moveSection,
    addMainQuestion,
    updateMainQuestion,
    deleteMainQuestion,
    moveMainQuestion,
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
    getSectionLabel,
    autoDistributeAll
  };
}
