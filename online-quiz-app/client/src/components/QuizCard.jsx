import { useNavigate } from 'react-router-dom';
import { Clock, HelpCircle, Award, Play } from 'lucide-react';
import { getDifficultyBadgeClass } from '../utils/formatters';

const QuizCard = ({ quiz }) => {
  const navigate = useNavigate();

  const handleStartQuiz = () => {
    sessionStorage.removeItem(`submittedQuiz_${quiz._id}`);
    sessionStorage.setItem(`activeQuiz_${quiz._id}`, 'true');
    navigate(`/quiz/${quiz._id}`);
  };

  return (
    <div className="card card-hover quiz-card">
      <div>
        <div className="quiz-card-top">
          <span className="badge badge-purple">{quiz.category}</span>
          <span className={getDifficultyBadgeClass(quiz.difficulty)}>
            {quiz.difficulty}
          </span>
        </div>

        <h3 className="quiz-card-title">{quiz.title}</h3>
        <p className="quiz-card-desc">
          {quiz.description ||
            `Test your ${quiz.category} skills with ${quiz.questionCount} curated multiple-choice questions.`}
        </p>
      </div>

      <div>
        <div className="quiz-meta-row" style={{ marginBottom: '1rem' }}>
          <span className="quiz-meta-item">
            <HelpCircle size={15} color="#2563eb" />
            {quiz.questionCount} Questions
          </span>
          <span className="quiz-meta-item">
            <Clock size={15} color="#7c3aed" />
            {quiz.duration} mins
          </span>
          <span className="quiz-meta-item">
            <Award size={15} color="#16a34a" />
            {quiz.totalMarks || quiz.questionCount} Marks
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={handleStartQuiz}
        >
          <Play size={16} />
          Start Quiz
        </button>
      </div>
    </div>
  );
};

export default QuizCard;
