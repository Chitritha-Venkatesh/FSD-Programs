import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  TrendingUp,
  Trophy,
  ArrowRight,
  Eye,
  BarChart3,
  Bookmark,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import QuizCard from '../components/QuizCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { quizAPI, resultAPI } from '../services/api';
import { formatDate, formatTimeTaken } from '../utils/formatters';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showError } = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [quizRes, resultRes] = await Promise.all([
          quizAPI.getAll(),
          resultAPI.getUserHistory(),
        ]);
        setQuizzes(quizRes.data.quizzes || []);
        setResults(resultRes.data.results || []);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [showError]);

  const totalQuizzes = quizzes.length;
  const totalAttempts = results.length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          results.reduce((sum, item) => sum + (item.percentage || 0), 0) / totalAttempts
        )
      : 0;
  const bestScore =
    totalAttempts > 0
      ? Math.max(...results.map((item) => item.percentage || 0))
      : 0;

  return (
    <DashboardLayout pageTitle="Student Dashboard">
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <>
          <div className="welcome-banner">
            <div>
              <h1>Welcome back, {user?.name}!</h1>
              <p>
                Ready to sharpen your skills? Pick a quiz below or review your past attempts.
              </p>
            </div>
            <Link
              to="/quizzes"
              className="btn"
              style={{ background: '#ffffff', color: '#2563eb' }}
            >
              Browse All Quizzes
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <StatCard
              title="Available Quizzes"
              value={totalQuizzes}
              subtitle="Across 7 tech categories"
              icon={BookOpen}
              iconBg="#dbeafe"
              iconColor="#2563eb"
            />
            <StatCard
              title="Previous Attempts"
              value={totalAttempts}
              subtitle="Completed assessments"
              icon={CheckSquare}
              iconBg="#ede9fe"
              iconColor="#7c3aed"
            />
            <StatCard
              title="Average Score"
              value={`${averageScore}%`}
              subtitle="Overall accuracy"
              icon={TrendingUp}
              iconBg="#dcfce7"
              iconColor="#16a34a"
            />
            <StatCard
              title="Best Score"
              value={`${bestScore}%`}
              subtitle="Personal highest"
              icon={Trophy}
              iconBg="#fef3c7"
              iconColor="#d97706"
            />
          </div>

          {/* Quick Feature Shortcuts */}
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <Link to="/analytics" className="card card-hover" style={{ padding: '1.2rem 1.35rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="stat-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                  <BarChart3 size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>Performance Analytics</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Topic-wise charts &amp; study tips
                  </div>
                </div>
              </div>
              <ArrowRight size={17} color="#2563eb" />
            </Link>

            <Link to="/bookmarks" className="card card-hover" style={{ padding: '1.2rem 1.35rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="stat-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                  <Bookmark size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>Bookmarked Questions</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Revise &amp; practice saved questions
                  </div>
                </div>
              </div>
              <ArrowRight size={17} color="#7c3aed" />
            </Link>

            <Link to="/leaderboard" className="card card-hover" style={{ padding: '1.2rem 1.35rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                  <Trophy size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>Student Leaderboard</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    View top 10 &amp; your current rank
                  </div>
                </div>
              </div>
              <ArrowRight size={17} color="#d97706" />
            </Link>
          </div>

          <section style={{ marginBottom: '2.25rem' }}>
            <div className="page-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  Available Quizzes
                </h2>
                <p>Start an interactive timed quiz right away</p>
              </div>
              <Link to="/quizzes" className="btn btn-secondary btn-sm">
                View All ({totalQuizzes})
              </Link>
            </div>

            {quizzes.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No quizzes are available right now. Check back soon!
              </div>
            ) : (
              <div className="grid-3">
                {quizzes.slice(0, 6).map((quiz) => (
                  <QuizCard key={quiz._id} quiz={quiz} />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="page-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  Recent Quiz Results
                </h2>
                <p>Your latest completed quiz attempts</p>
              </div>
              <Link to="/history" className="btn btn-secondary btn-sm">
                Full History
              </Link>
            </div>

            <div className="card">
              {results.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  You haven&apos;t attempted any quizzes yet. Start one above to see your results!
                </div>
              ) : (
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Quiz Title</th>
                        <th>Category</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Time Taken</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.slice(0, 5).map((res) => (
                        <tr key={res._id}>
                          <td style={{ fontWeight: 600 }}>
                            {res.quizId?.title || 'Deleted Quiz'}
                          </td>
                          <td>
                            <span className="badge badge-purple">
                              {res.quizId?.category || 'General'}
                            </span>
                          </td>
                          <td style={{ fontWeight: 600 }}>
                            {res.score} / {res.totalMarks || res.totalQuestions}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                res.percentage >= 70
                                  ? 'badge-green'
                                  : res.percentage >= 50
                                  ? 'badge-amber'
                                  : 'badge-red'
                              }`}
                            >
                              {res.percentage}%
                            </span>
                          </td>
                          <td>{formatTimeTaken(res.timeTaken)}</td>
                          <td style={{ color: 'var(--text-muted)' }}>
                            {formatDate(res.date)}
                          </td>
                          <td>
                            <Link
                              to={`/results/${res._id}`}
                              className="btn btn-secondary btn-sm"
                            >
                              <Eye size={14} />
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
