import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, BookOpen } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { resultAPI } from '../services/api';
import { formatDate, formatTimeTaken, getDifficultyBadgeClass } from '../utils/formatters';

const ResultHistoryPage = () => {
  const { showError } = useToast();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await resultAPI.getUserHistory();
        setResults(data.results || []);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load result history.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [showError]);

  return (
    <DashboardLayout pageTitle="Result History">
      <div className="page-header">
        <div>
          <h1>My Result History</h1>
          <p>Review scores, accuracy, and detailed answers from all past quiz attempts</p>
        </div>
        <Link to="/quizzes" className="btn btn-primary">
          <BookOpen size={16} />
          Attempt New Quiz
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your quiz history..." />
      ) : results.length === 0 ? (
        <div className="card" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>No Quiz Attempts Yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Complete a quiz to see your score history and performance analytics here.
          </p>
          <Link to="/quizzes" className="btn btn-primary">
            Explore Quizzes
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quiz Name</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Time Taken</th>
                  <th>Attempt Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 600 }}>
                      {item.quizId?.title || 'Deleted Quiz'}
                    </td>
                    <td>
                      <span className="badge badge-purple">
                        {item.quizId?.category || 'General'}
                      </span>
                    </td>
                    <td>
                      <span className={getDifficultyBadgeClass(item.quizId?.difficulty)}>
                        {item.quizId?.difficulty || 'N/A'}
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
                        <Eye size={14} />
                        Open Result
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

export default ResultHistoryPage;
