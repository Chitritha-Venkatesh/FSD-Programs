import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { adminAPI, quizAPI } from '../services/api';
import { formatDate, formatTimeTaken } from '../utils/formatters';

const AdminResultsPage = () => {
  const [searchParams] = useSearchParams();
  const { showError } = useToast();

  const [results, setResults] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('student') || '');
  const [selectedQuizId, setSelectedQuizId] = useState('All');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [resData, quizData] = await Promise.all([
          adminAPI.getResults(selectedQuizId !== 'All' ? { quizId: selectedQuizId } : {}),
          quizAPI.getAll(),
        ]);
        setResults(resData.data.results || []);
        setQuizzes(quizData.data.quizzes || []);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load student quiz results.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedQuizId, showError]);

  const filteredResults = results.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (item.userId?.name || '').toLowerCase().includes(q) ||
      (item.userId?.email || '').toLowerCase().includes(q) ||
      (item.quizId?.title || '').toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout pageTitle="All Quiz Results">
      <div className="page-header">
        <div>
          <h1>Student Quiz Attempts &amp; Results</h1>
          <p>Monitor quiz submissions, completion times, and scores across all students</p>
        </div>
        <span className="badge badge-purple" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>
          {filteredResults.length} {filteredResults.length === 1 ? 'Attempt' : 'Attempts'}
        </span>
      </div>

      <div className="card filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Filter by student name, email, or quiz..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          value={selectedQuizId}
          onChange={(e) => setSelectedQuizId(e.target.value)}
          style={{ width: 'auto', minWidth: 210 }}
        >
          <option value="All">All Quizzes</option>
          {quizzes.map((q) => (
            <option key={q._id} value={q._id}>
              {q.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading all quiz attempts..." />
      ) : filteredResults.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No quiz attempts match the current filter.
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Quiz Title</th>
                  <th>Category</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Time Taken</th>
                  <th>Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{item.userId?.name || 'Student'}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.userId?.email}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {item.quizId?.title || 'Deleted Quiz'}
                    </td>
                    <td>
                      <span className="badge badge-purple">
                        {item.quizId?.category || 'General'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {item.score} / {item.totalMarks || item.totalQuestions}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.percentage >= 70
                            ? 'badge-green'
                            : item.percentage >= 50
                            ? 'badge-amber'
                            : 'badge-red'
                        }`}
                      >
                        {item.percentage}%
                      </span>
                    </td>
                    <td>{formatTimeTaken(item.timeTaken)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(item.date)}</td>
                    <td>
                      <Link
                        to={`/results/${item._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Eye size={14} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminResultsPage;
