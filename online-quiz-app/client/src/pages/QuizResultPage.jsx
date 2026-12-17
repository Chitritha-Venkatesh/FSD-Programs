import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Eye,
  EyeOff,
  ArrowLeft,
  BookOpen,
  Bookmark,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { bookmarkAPI, resultAPI } from '../services/api';
import {
  formatDate,
  formatTimeTaken,
  getPerformanceSummary,
} from '../utils/formatters';

const QuizResultPage = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [bookmarkingId, setBookmarkingId] = useState(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const [resData, bmData] = await Promise.all([
          resultAPI.getById(id),
          !isAdmin
            ? bookmarkAPI.getAll().catch(() => ({ data: { questionIds: [] } }))
            : Promise.resolve({ data: { questionIds: [] } }),
        ]);
        setResult(resData.data.result);
        setBookmarkedIds(new Set(bmData.data?.questionIds || []));
      } catch (err) {
        showError(err.response?.data?.message || 'Unable to load quiz result.');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, isAdmin, showError]);

  const handleToggleBookmark = async (questionId) => {
    const quizId = result?.quizId?._id || result?.quizId;
    if (!quizId || !questionId || bookmarkingId) return;
    const qId = String(questionId);
    setBookmarkingId(qId);
    try {
      const { data } = await bookmarkAPI.toggle(quizId, qId);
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

  if (loading) {
    return (
      <DashboardLayout pageTitle="Quiz Result">
        <LoadingSpinner label="Loading result summary..." />
      </DashboardLayout>
    );
  }

  if (!result) {
    return (
      <DashboardLayout pageTitle="Result Not Found">
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '0.6rem' }}>Result Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            The requested quiz result could not be retrieved.
          </p>
          <Link to={isAdmin ? '/admin/results' : '/dashboard'} className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const performance = getPerformanceSummary(result.percentage);
  const studentName = result.userId?.name || 'Student';
  const quizTitle = result.quizId?.title || 'Quiz Assessment';

  return (
    <DashboardLayout pageTitle="Quiz Result">
      <div className="page-header">
        <div>
          <h1>Quiz Result Summary</h1>
          <p>
            Evaluated on {formatDate(result.date)} &middot; Student:{' '}
            <strong>{studentName}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link
            to={isAdmin ? '/admin/results' : '/history'}
            className="btn btn-secondary"
          >
            <ArrowLeft size={16} />
            {isAdmin ? 'All Results' : 'Result History'}
          </Link>
          {!isAdmin && (
            <Link to="/quizzes" className="btn btn-primary">
              <BookOpen size={16} />
              Browse Quizzes
            </Link>
          )}
        </div>
      </div>

      {/* Main Result Card */}
      <div className="card" style={{ padding: '2rem', marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '2rem',
            alignItems: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              className="score-ring"
              style={{
                background: `conic-gradient(${performance.color} ${
                  result.percentage * 3.6
                }deg, #e2e8f0 0deg)`,
              }}
            >
              <div className="score-ring-inner">
                <span
                  style={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: performance.color,
                    lineHeight: 1,
                  }}
                >
                  {result.percentage}%
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Score
                </span>
              </div>
            </div>
          </div>

          <div>
            <span className={performance.badgeClass} style={{ marginBottom: '0.65rem' }}>
              {performance.title}
            </span>
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              {quizTitle}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {performance.message}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '0.85rem',
              }}
            >
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 12,
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                }}
              >
                <div style={{ fontSize: '0.76rem', color: '#1d4ed8', fontWeight: 600 }}>
                  Final Score
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e3a8a' }}>
                  {result.score} / {result.totalMarks || result.totalQuestions}
                </div>
              </div>

              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 12,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                }}
              >
                <div style={{ fontSize: '0.76rem', color: '#15803d', fontWeight: 600 }}>
                  Correct Answers
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#166534' }}>
                  {result.correctAnswers} / {result.totalQuestions}
                </div>
              </div>

              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 12,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                }}
              >
                <div style={{ fontSize: '0.76rem', color: '#b91c1c', fontWeight: 600 }}>
                  Wrong Answers
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991b1b' }}>
                  {result.wrongAnswers}
                </div>
              </div>

              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 12,
                  background: '#f5f3ff',
                  border: '1px solid #ddd6fe',
                }}
              >
                <div style={{ fontSize: '0.76rem', color: '#6d28d9', fontWeight: 600 }}>
                  Time Taken
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#5b21b6' }}>
                  {formatTimeTaken(result.timeTaken)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Award size={16} color="#2563eb" /> Total Questions: {result.totalQuestions}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={16} color="#7c3aed" /> Category: {result.quizId?.category || 'General'}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAnswers((prev) => !prev)}
          >
            {showAnswers ? <EyeOff size={16} /> : <Eye size={16} />}
            {showAnswers ? 'Hide Answers' : 'View Answers'}
          </button>
        </div>
      </div>

      {/* Detailed Answer Review */}
      {showAnswers && (
        <section>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
            Question-by-Question Answer Review
          </h2>

          {result.answers?.length ? (
            result.answers.map((item, idx) => (
              <div key={item.questionId || idx} className="answer-review-item">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '0.75rem',
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    Question {idx + 1} ({item.marks || 1} {item.marks > 1 ? 'marks' : 'mark'})
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {!isAdmin && result.quizId && (
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          bookmarkedIds.has(String(item.questionId))
                            ? 'btn-outline-purple'
                            : 'btn-secondary'
                        }`}
                        onClick={() => handleToggleBookmark(item.questionId)}
                        disabled={bookmarkingId === String(item.questionId)}
                      >
                        <Bookmark
                          size={14}
                          fill={
                            bookmarkedIds.has(String(item.questionId))
                              ? 'currentColor'
                              : 'none'
                          }
                        />
                        {bookmarkedIds.has(String(item.questionId))
                          ? 'Bookmarked'
                          : 'Bookmark'}
                      </button>
                    )}
                    {item.isCorrect ? (
                      <span className="badge badge-green">
                        <CheckCircle2 size={13} /> Correct
                      </span>
                    ) : (
                      <span className="badge badge-red">
                        <XCircle size={13} /> {item.selectedAnswer ? 'Incorrect' : 'Unanswered'}
                      </span>
                    )}
                  </div>
                </div>

                <h3 style={{ fontSize: '1.04rem', fontWeight: 700, marginBottom: '0.9rem' }}>
                  {item.questionText}
                </h3>

                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOpt = opt === item.correctAnswer;
                    const isSelectedOpt = opt === item.selectedAnswer;

                    let border = '1px solid #e2e8f0';
                    let bg = '#ffffff';
                    let color = 'var(--text-primary)';

                    if (isCorrectOpt) {
                      border = '1.5px solid #16a34a';
                      bg = '#f0fdf4';
                      color = '#166534';
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      border = '1.5px solid #dc2626';
                      bg = '#fef2f2';
                      color = '#991b1b';
                    }

                    return (
                      <div
                        key={optIdx}
                        style={{
                          padding: '0.7rem 0.95rem',
                          borderRadius: 10,
                          border,
                          background: bg,
                          color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          fontSize: '0.92rem',
                          fontWeight: isCorrectOpt || isSelectedOpt ? 600 : 500,
                        }}
                      >
                        <span>
                          <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
                        </span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                          {isCorrectOpt
                            ? 'Correct Answer'
                            : isSelectedOpt
                            ? 'Your Answer'
                            : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="card" style={{ padding: '1.5rem', color: 'var(--text-muted)' }}>
              Detailed answer breakdown is unavailable for this attempt.
            </div>
          )}
        </section>
      )}
    </DashboardLayout>
  );
};

export default QuizResultPage;
