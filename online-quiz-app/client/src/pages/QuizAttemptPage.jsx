import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Send,
  AlertCircle,
  Lock,
  Bookmark,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import { bookmarkAPI, quizAPI, resultAPI } from '../services/api';
import { formatCountdown } from '../utils/formatters';

const QuizAttemptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo } = useToast();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [lockedResultId, setLockedResultId] = useState(null);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [bookmarkingId, setBookmarkingId] = useState(null);

  const answersRef = useRef({});
  const hasSubmittedRef = useRef(false);
  const totalSecondsRef = useRef(0);
  const timeLeftRef = useRef(0);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    const submittedResult = sessionStorage.getItem(`submittedQuiz_${id}`);
    if (submittedResult) {
      setLockedResultId(submittedResult);
      setLoading(false);
      return;
    }

    const loadQuiz = async () => {
      try {
        const [quizRes, bookmarkRes] = await Promise.all([
          quizAPI.getById(id),
          bookmarkAPI.getAll().catch(() => ({ data: { questionIds: [] } })),
        ]);
        const loadedQuiz = quizRes.data.quiz;
        setQuiz(loadedQuiz);
        setBookmarkedIds(new Set(bookmarkRes.data?.questionIds || []));
        const totalSecs = (loadedQuiz.duration || 10) * 60;
        totalSecondsRef.current = totalSecs;
        timeLeftRef.current = totalSecs;
        setTimeLeft(totalSecs);
      } catch (err) {
        showError(err.response?.data?.message || 'Unable to load this quiz.');
        navigate('/quizzes', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [id, navigate, showError]);

  const submitQuiz = useCallback(
    async (isAutoSubmit = false) => {
      if (hasSubmittedRef.current || !quiz) return;
      hasSubmittedRef.current = true;
      setSubmitting(true);
      setShowConfirmModal(false);

      const elapsedSeconds = Math.max(
        1,
        totalSecondsRef.current - (timeLeftRef.current ?? 0)
      );

      try {
        const { data } = await resultAPI.submit({
          quizId: quiz._id,
          answers: answersRef.current,
          timeTaken: elapsedSeconds,
        });

        const resultId = data.result._id;
        sessionStorage.removeItem(`activeQuiz_${quiz._id}`);
        sessionStorage.setItem(`submittedQuiz_${quiz._id}`, resultId);

        if (isAutoSubmit) {
          showInfo('Time expired! Your quiz has been automatically submitted.');
        } else {
          showSuccess('Quiz submitted successfully!');
        }

        navigate(`/results/${resultId}`, { replace: true });
      } catch (err) {
        hasSubmittedRef.current = false;
        setSubmitting(false);
        showError(err.response?.data?.message || 'Failed to submit quiz. Please retry.');
      }
    },
    [navigate, quiz, showError, showInfo, showSuccess]
  );

  // Countdown timer
  useEffect(() => {
    if (loading || !quiz || lockedResultId || hasSubmittedRef.current) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          timeLeftRef.current = 0;
          submitQuiz(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, quiz, lockedResultId, submitQuiz]);

  if (loading) {
    return (
      <DashboardLayout pageTitle="Quiz Assessment">
        <LoadingSpinner label="Preparing your quiz..." />
      </DashboardLayout>
    );
  }

  if (lockedResultId) {
    return (
      <DashboardLayout pageTitle="Quiz Submitted">
        <div
          className="card"
          style={{
            maxWidth: 540,
            margin: '3rem auto',
            padding: '2.25rem',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: '#ede9fe',
              color: '#7c3aed',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 1rem',
            }}
          >
            <Lock size={28} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Quiz Already Submitted
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            You cannot re-enter this quiz attempt after submission. View your graded
            score report or return to available quizzes.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <Link to={`/results/${lockedResultId}`} className="btn btn-primary">
              View Quiz Result
            </Link>
            <Link to="/quizzes" className="btn btn-secondary">
              Back to Quizzes
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!quiz || !quiz.questions?.length) {
    return (
      <DashboardLayout pageTitle="Quiz Unavailable">
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3>This quiz has no questions yet.</h3>
          <Link to="/quizzes" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Other Quizzes
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const questions = quiz.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).filter((k) => answers[k]).length;
  const unansweredCount = questions.length - answeredCount;
  const selectedOption = answers[currentQuestion._id] || '';

  const handleSelectOption = (option) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion._id]: option,
    }));
  };

  const handleClearSelection = () => {
    setAnswers((prev) => {
      const updated = { ...prev };
      delete updated[currentQuestion._id];
      return updated;
    });
  };

  const handleToggleBookmark = async () => {
    if (!quiz || !currentQuestion || bookmarkingId) return;
    const qId = String(currentQuestion._id);
    setBookmarkingId(qId);
    try {
      const { data } = await bookmarkAPI.toggle(quiz._id, qId);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (data.bookmarked) {
          next.add(qId);
        } else {
          next.delete(qId);
        }
        return next;
      });
      showSuccess(data.message);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update bookmark.');
    } finally {
      setBookmarkingId(null);
    }
  };

  const isCurrentBookmarked = bookmarkedIds.has(String(currentQuestion._id));

  const timerClass =
    timeLeft !== null && timeLeft <= 30
      ? 'timer-pill danger'
      : timeLeft !== null && timeLeft <= 120
      ? 'timer-pill warning'
      : 'timer-pill';

  return (
    <DashboardLayout pageTitle={quiz.title}>
      {/* Top Assessment Header */}
      <div
        className="card"
        style={{
          padding: '1.15rem 1.4rem',
          marginBottom: '1.4rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-purple">{quiz.category}</span>
            <span className="badge badge-slate">{quiz.difficulty}</span>
          </div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{quiz.title}</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <span className="badge badge-green" style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}>
            <CheckCircle2 size={14} />
            Answered: {answeredCount}
          </span>
          <span className="badge badge-amber" style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}>
            <AlertCircle size={14} />
            Unanswered: {unansweredCount}
          </span>
          <div className={timerClass}>
            <Clock size={18} />
            <span>{formatCountdown(timeLeft)}</span>
          </div>
        </div>
      </div>

      <div className="quiz-attempt-layout">
        {/* Question Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
              paddingBottom: '0.85rem',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.95rem' }}>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${isCurrentBookmarked ? 'btn-outline-purple' : 'btn-secondary'}`}
                onClick={handleToggleBookmark}
                disabled={bookmarkingId === String(currentQuestion._id)}
                title={isCurrentBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
              >
                <Bookmark
                  size={15}
                  fill={isCurrentBookmarked ? 'currentColor' : 'none'}
                />
                {isCurrentBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <span className="badge badge-blue">
                {currentQuestion.marks || 1} {currentQuestion.marks > 1 ? 'Marks' : 'Mark'}
              </span>
            </div>
          </div>

          <h2
            style={{
              fontSize: '1.18rem',
              fontWeight: 700,
              marginBottom: '1.4rem',
              lineHeight: 1.5,
            }}
          >
            {currentQuestion.questionText}
          </h2>

          <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.75rem' }}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={`${currentQuestion._id}-${idx}`}
                  type="button"
                  onClick={() => handleSelectOption(option)}
                  className={`option-card ${isSelected ? 'selected' : ''}`}
                  style={{ textAlign: 'left', width: '100%' }}
                >
                  <span className="option-letter">{letter}</span>
                  <span style={{ fontSize: '0.96rem', fontWeight: isSelected ? 600 : 500 }}>
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => prev - 1)}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {selectedOption && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleClearSelection}
                >
                  Clear
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={submitting}
                  onClick={() => setShowConfirmModal(true)}
                >
                  <Send size={16} />
                  {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator Palette */}
        <div className="card" style={{ padding: '1.35rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            Question Navigator
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Jump directly to any question
          </p>

          <div className="palette-grid" style={{ marginBottom: '1.25rem' }}>
            {questions.map((q, idx) => {
              const isAnswered = Boolean(answers[q._id]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q._id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`palette-btn ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'grid',
              gap: '0.45rem',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: 'var(--brand-gradient)',
                  display: 'inline-block',
                }}
              />
              Current Question
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: '#dbeafe',
                  border: '1px solid #60a5fa',
                  display: 'inline-block',
                }}
              />
              Answered ({answeredCount})
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  display: 'inline-block',
                }}
              />
              Unanswered ({unansweredCount})
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
            onClick={() => setShowConfirmModal(true)}
          >
            <Send size={16} />
            Submit Quiz
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        title="Submit Quiz?"
        message={
          unansweredCount > 0
            ? `You still have ${unansweredCount} unanswered ${
                unansweredCount === 1 ? 'question' : 'questions'
              }. Once submitted, you cannot change your answers.`
            : 'You have answered all questions. Ready to submit and view your score?'
        }
        confirmLabel="Yes, Submit Quiz"
        confirmVariant="primary"
        loading={submitting}
        onConfirm={() => submitQuiz(false)}
        onCancel={() => setShowConfirmModal(false)}
      />
    </DashboardLayout>
  );
};

export default QuizAttemptPage;
