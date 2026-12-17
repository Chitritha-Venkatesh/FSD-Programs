import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Trash2,
  Play,
  Eye,
  EyeOff,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { bookmarkAPI } from '../services/api';
import {
  QUIZ_CATEGORIES,
  formatDate,
  getDifficultyBadgeClass,
} from '../utils/formatters';

const BookmarksPage = () => {
  const { showSuccess, showError } = useToast();

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [revealedIds, setRevealedIds] = useState(new Set());
  const [removingId, setRemovingId] = useState(null);

  // Practice mode state
  const [practiceQuestions, setPracticeQuestions] = useState(null);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceResult, setPracticeResult] = useState(null);
  const [evaluating, setEvaluating] = useState(false);

  const loadBookmarks = async () => {
    setLoading(true);
    try {
      const { data } = await bookmarkAPI.getAll();
      setBookmarks(data.bookmarks || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load bookmarked questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookmarks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredBookmarks = bookmarks.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.questionText.toLowerCase().includes(q) ||
      item.quizTitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleRemoveBookmark = async (questionId) => {
    setRemovingId(questionId);
    try {
      await bookmarkAPI.remove(questionId);
      setBookmarks((prev) =>
        prev.filter((b) => String(b.questionId) !== String(questionId))
      );
      showSuccess('Bookmark removed.');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to remove bookmark.');
    } finally {
      setRemovingId(null);
    }
  };

  const toggleRevealAnswer = (questionId) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const startPracticeMode = (listToPractice) => {
    if (!listToPractice.length) return;
    setPracticeQuestions(listToPractice);
    setPracticeIndex(0);
    setPracticeAnswers({});
    setPracticeResult(null);
  };

  const exitPracticeMode = () => {
    setPracticeQuestions(null);
    setPracticeIndex(0);
    setPracticeAnswers({});
    setPracticeResult(null);
  };

  const submitPractice = async () => {
    if (!practiceQuestions?.length) return;
    setEvaluating(true);
    try {
      const { data } = await bookmarkAPI.evaluatePractice({
        questionIds: practiceQuestions.map((q) => q.questionId),
        answers: practiceAnswers,
      });
      setPracticeResult(data);
      showSuccess('Practice session evaluated!');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to evaluate practice session.');
    } finally {
      setEvaluating(false);
    }
  };

  // Interactive Practice Mode View
  if (practiceQuestions) {
    if (practiceResult) {
      const { summary, review } = practiceResult;
      return (
        <DashboardLayout pageTitle="Practice Results">
          <div className="page-header">
            <div>
              <h1>Bookmarked Questions Practice Result</h1>
              <p>Revision check (practice sessions do not alter your official leaderboard rank)</p>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={exitPracticeMode}
              >
                <ArrowLeft size={16} /> Back to Bookmarks
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => startPracticeMode(practiceQuestions)}
              >
                <RotateCcw size={16} /> Practice Again
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>
                  Revision Summary
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                  Score: {summary.correctCount} / {summary.total} ({summary.percentage}%)
                </h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Correct: {summary.correctCount} &middot; Wrong: {summary.wrongCount}
                </p>
              </div>
              <span
                className={`badge ${
                  summary.percentage >= 70 ? 'badge-green' : 'badge-amber'
                }`}
                style={{ fontSize: '1.15rem', padding: '0.6rem 1.15rem' }}
              >
                {summary.percentage}% Accuracy
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            {review.map((item, idx) => (
              <div key={item.questionId} className="answer-review-item">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-purple">{item.category}</span>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Question {idx + 1} &middot; {item.quizTitle}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {item.isCorrect ? (
                      <span className="badge badge-green">
                        <CheckCircle2 size={13} /> Correct
                      </span>
                    ) : (
                      <span className="badge badge-red">
                        <XCircle size={13} /> {item.selectedAnswer ? 'Incorrect' : 'Unanswered'}
                      </span>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleRemoveBookmark(item.questionId)}
                      title="Remove from bookmarks"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.03rem', fontWeight: 700, marginBottom: '0.85rem' }}>
                  {item.questionText}
                </h3>

                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {item.options.map((opt, oIdx) => {
                    const isCorrectOpt = opt === item.correctAnswer;
                    const isSelectedOpt = opt === item.selectedAnswer;
                    let border = '1px solid #e2e8f0';
                    let bg = '#ffffff';
                    let color = 'var(--text-primary)';
                    if (isCorrectOpt) {
                      border = '1.5px solid #16a34a';
                      bg = '#f0fdf4';
                      color = '#166534';
                    } else if (isSelectedOpt) {
                      border = '1.5px solid #dc2626';
                      bg = '#fef2f2';
                      color = '#991b1b';
                    }
                    return (
                      <div
                        key={oIdx}
                        style={{
                          padding: '0.65rem 0.9rem',
                          borderRadius: 10,
                          border,
                          background: bg,
                          color,
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.9rem',
                          fontWeight: isCorrectOpt || isSelectedOpt ? 600 : 500,
                        }}
                      >
                        <span>
                          <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                        </span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                          {isCorrectOpt ? 'Correct Answer' : isSelectedOpt ? 'Your Answer' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </DashboardLayout>
      );
    }

    const activeQ = practiceQuestions[practiceIndex];
    const selectedOpt = practiceAnswers[activeQ.questionId] || '';

    return (
      <DashboardLayout pageTitle="Practice Bookmarked Questions">
        <div className="page-header">
          <div>
            <h1>Practice Mode: Bookmarked Questions</h1>
            <p>
              Question {practiceIndex + 1} of {practiceQuestions.length} &middot;{' '}
              {activeQ.quizTitle}
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={exitPracticeMode}>
            <ArrowLeft size={16} /> Exit Practice
          </button>
        </div>

        <div className="card" style={{ padding: '1.75rem', maxWidth: 820, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
              paddingBottom: '0.8rem',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className="badge badge-purple">{activeQ.category}</span>
              <span className={getDifficultyBadgeClass(activeQ.difficulty)}>
                {activeQ.difficulty}
              </span>
            </div>
            <span style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.92rem' }}>
              {practiceIndex + 1} / {practiceQuestions.length}
            </span>
          </div>

          <h2 style={{ fontSize: '1.16rem', fontWeight: 700, marginBottom: '1.3rem' }}>
            {activeQ.questionText}
          </h2>

          <div style={{ display: 'grid', gap: '0.8rem', marginBottom: '1.6rem' }}>
            {activeQ.options.map((opt, idx) => {
              const isSelected = selectedOpt === opt;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setPracticeAnswers((prev) => ({
                      ...prev,
                      [activeQ.questionId]: opt,
                    }))
                  }
                  className={`option-card ${isSelected ? 'selected' : ''}`}
                  style={{ width: '100%', textAlign: 'left' }}
                >
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span style={{ fontWeight: isSelected ? 600 : 500 }}>{opt}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              disabled={practiceIndex === 0}
              onClick={() => setPracticeIndex((prev) => prev - 1)}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {practiceIndex < practiceQuestions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPracticeIndex((prev) => prev + 1)}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={evaluating}
                onClick={submitPractice}
              >
                <CheckCircle2 size={16} />
                {evaluating ? 'Checking...' : 'Finish & Check Answers'}
              </button>
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="My Bookmarked Questions">
      <div className="page-header">
        <div>
          <h1>My Bookmarked Questions</h1>
          <p>
            Review saved questions across quizzes or launch a quick revision practice session
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
          {filteredBookmarks.length > 0 && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => startPracticeMode(filteredBookmarks)}
            >
              <Play size={16} />
              Practice Bookmarked Questions ({filteredBookmarks.length})
            </button>
          )}
        </div>
      </div>

      <div className="card filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Search bookmarked questions or quiz titles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ width: 'auto', minWidth: 185 }}
        >
          <option value="All">All Categories</option>
          {QUIZ_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your bookmarked questions..." />
      ) : bookmarks.length === 0 ? (
        <div className="card" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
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
            <Bookmark size={28} />
          </div>
          <h3 style={{ marginBottom: '0.4rem' }}>No Bookmarked Questions Yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Click the bookmark icon on any question during a quiz or answer review to save it here.
          </p>
          <Link to="/quizzes" className="btn btn-primary">
            Browse Quizzes
          </Link>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No bookmarked questions match your current filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.15rem' }}>
          {filteredBookmarks.map((item) => {
            const isRevealed = revealedIds.has(String(item.questionId));
            return (
              <div key={item._id} className="card" style={{ padding: '1.4rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-purple">{item.category}</span>
                    <span className={getDifficultyBadgeClass(item.difficulty)}>
                      {item.difficulty}
                    </span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {item.quizTitle}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      &middot; Saved {formatDate(item.createdAt)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {item.canRevealAnswer && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleRevealAnswer(String(item.questionId))}
                      >
                        {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                        {isRevealed ? 'Hide Answer' : 'Show Answer'}
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={removingId === String(item.questionId)}
                      onClick={() => handleRemoveBookmark(item.questionId)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.9rem' }}>
                  {item.questionText}
                </h3>

                <div className="grid-2" style={{ gap: '0.6rem' }}>
                  {item.options.map((opt, idx) => {
                    const showCorrect =
                      isRevealed && item.correctAnswer && opt === item.correctAnswer;
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '0.65rem 0.9rem',
                          borderRadius: 10,
                          border: showCorrect
                            ? '1.5px solid #16a34a'
                            : '1px solid var(--border-color)',
                          background: showCorrect ? '#f0fdf4' : '#f8fafc',
                          color: showCorrect ? '#166534' : 'var(--text-primary)',
                          fontSize: '0.9rem',
                          fontWeight: showCorrect ? 700 : 500,
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>
                          <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                        </span>
                        {showCorrect && <CheckCircle2 size={16} color="#16a34a" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export default BookmarksPage;
