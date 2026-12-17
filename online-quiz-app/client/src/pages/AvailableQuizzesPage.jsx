import { useEffect, useState } from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import QuizCard from '../components/QuizCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { quizAPI } from '../services/api';
import { QUIZ_CATEGORIES, QUIZ_DIFFICULTIES } from '../utils/formatters';

const AvailableQuizzesPage = () => {
  const { showError } = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');

  useEffect(() => {
    const fetchQuizzes = async () => {
      setLoading(true);
      try {
        const params = {};
        if (category !== 'All') params.category = category;
        if (difficulty !== 'All') params.difficulty = difficulty;
        if (search.trim()) params.search = search.trim();

        const { data } = await quizAPI.getAll(params);
        setQuizzes(data.quizzes || []);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load quizzes.');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchQuizzes, 200);
    return () => clearTimeout(timer);
  }, [category, difficulty, search, showError]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setDifficulty('All');
  };

  return (
    <DashboardLayout pageTitle="Available Quizzes">
      <div className="page-header">
        <div>
          <h1>Available Quizzes</h1>
          <p>
            Choose a quiz by topic category and difficulty level to begin your timed test
          </p>
        </div>
        <span className="badge badge-blue" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>
          {quizzes.length} {quizzes.length === 1 ? 'Quiz' : 'Quizzes'} Found
        </span>
      </div>

      <div className="card filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Search quizzes by title or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} color="#64748b" />
          <select
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            style={{ width: 'auto', minWidth: 175 }}
          >
            <option value="All">All Categories</option>
            {QUIZ_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <select
          className="form-control"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
          style={{ width: 'auto', minWidth: 145 }}
        >
          <option value="All">All Difficulties</option>
          {QUIZ_DIFFICULTIES.map((diff) => (
            <option key={diff} value={diff}>
              {diff}
            </option>
          ))}
        </select>

        {(search || category !== 'All' || difficulty !== 'All') && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleResetFilters}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching quizzes..." />
      ) : quizzes.length === 0 ? (
        <div className="card" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>No matching quizzes found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Try adjusting your category, difficulty, or search keywords.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
            Show All Quizzes
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AvailableQuizzesPage;
