import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Search } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import { quizAPI } from '../services/api';
import {
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTIES,
  formatDate,
  getDifficultyBadgeClass,
} from '../utils/formatters';

const ManageQuizzesPage = () => {
  const { showSuccess, showError } = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
      showError(err.response?.data?.message || 'Failed to fetch quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchQuizzes, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, difficulty, search]);

  const handleDeleteQuiz = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await quizAPI.remove(deleteTarget._id);
      showSuccess(`Quiz "${deleteTarget.title}" deleted successfully.`);
      setQuizzes((prev) => prev.filter((q) => q._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete quiz.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Manage Quizzes">
      <div className="page-header">
        <div>
          <h1>Manage Quizzes</h1>
          <p>Add, edit, or delete quizzes and update question sets</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn btn-primary">
          <PlusCircle size={17} />
          Add New Quiz
        </Link>
      </div>

      <div className="card filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Search quizzes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ width: 'auto', minWidth: 170 }}
        >
          <option value="All">All Categories</option>
          {QUIZ_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          style={{ width: 'auto', minWidth: 145 }}
        >
          <option value="All">All Difficulties</option>
          {QUIZ_DIFFICULTIES.map((diff) => (
            <option key={diff} value={diff}>
              {diff}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading quizzes..." />
      ) : quizzes.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>No quizzes found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Create a new quiz to get started.
          </p>
          <Link to="/admin/quizzes/new" className="btn btn-primary">
            <PlusCircle size={16} /> Create Quiz
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quiz Title</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Questions</th>
                  <th>Duration</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{quiz.title}</div>
                      {quiz.description && (
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                            maxWidth: 300,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {quiz.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-purple">{quiz.category}</span>
                    </td>
                    <td>
                      <span className={getDifficultyBadgeClass(quiz.difficulty)}>
                        {quiz.difficulty}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{quiz.questionCount}</td>
                    <td>{quiz.duration} mins</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {formatDate(quiz.createdAt)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link
                          to={`/admin/quizzes/edit/${quiz._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <Edit3 size={14} /> Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTarget(quiz)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Quiz?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete Quiz"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDeleteQuiz}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default ManageQuizzesPage;
