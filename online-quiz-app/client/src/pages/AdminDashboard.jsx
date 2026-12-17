import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  HelpCircle,
  ClipboardCheck,
  PlusCircle,
  Eye,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { adminAPI } from '../services/api';
import { formatDate, formatTimeTaken } from '../utils/formatters';

const AdminDashboard = () => {
  const { showError } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAdminStats = async () => {
      try {
        const res = await adminAPI.getDashboard();
        setData(res.data);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load admin dashboard.');
      } finally {
        setLoading(false);
      }
    };
    loadAdminStats();
  }, [showError]);

  return (
    <DashboardLayout pageTitle="Admin Dashboard">
      {loading ? (
        <LoadingSpinner label="Loading admin statistics..." />
      ) : (
        <>
          <div className="welcome-banner">
            <div>
              <h1>Administrator Control Center</h1>
              <p>
                Create quizzes, manage question banks, and monitor student performance across the platform.
              </p>
            </div>
            <Link
              to="/admin/quizzes/new"
              className="btn"
              style={{ background: '#ffffff', color: '#7c3aed' }}
            >
              <PlusCircle size={17} />
              Create New Quiz
            </Link>
          </div>

          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <StatCard
              title="Total Students"
              value={data?.stats?.totalStudents ?? 0}
              subtitle="Registered learners"
              icon={Users}
              iconBg="#dbeafe"
              iconColor="#2563eb"
            />
            <StatCard
              title="Total Quizzes"
              value={data?.stats?.totalQuizzes ?? 0}
              subtitle="Published assessments"
              icon={BookOpen}
              iconBg="#ede9fe"
              iconColor="#7c3aed"
            />
            <StatCard
              title="Total Questions"
              value={data?.stats?.totalQuestions ?? 0}
              subtitle="Across all quizzes"
              icon={HelpCircle}
              iconBg="#dcfce7"
              iconColor="#16a34a"
            />
            <StatCard
              title="Total Attempts"
              value={data?.stats?.totalAttempts ?? 0}
              subtitle={`Avg. score: ${data?.stats?.averageScore ?? 0}%`}
              icon={ClipboardCheck}
              iconBg="#fef3c7"
              iconColor="#d97706"
            />
          </div>

          <div className="grid-2" style={{ marginBottom: '2rem' }}>
            {/* Category Breakdown */}
            <div className="card" style={{ padding: '1.4rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>
                  Category Overview
                </h2>
                <Link to="/admin/quizzes" className="btn btn-secondary btn-sm">
                  Manage Quizzes
                </Link>
              </div>

              {data?.categoryStats?.length ? (
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Quizzes</th>
                        <th>Attempts</th>
                        <th>Avg Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.categoryStats.map((cat) => (
                        <tr key={cat.category}>
                          <td style={{ fontWeight: 600 }}>{cat.category}</td>
                          <td>{cat.quizCount}</td>
                          <td>{cat.attempts}</td>
                          <td>
                            <span className="badge badge-blue">{cat.averageScore}%</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No categories available yet.</p>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card" style={{ padding: '1.4rem' }}>
              <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '1rem' }}>
                Quick Management Actions
              </h2>
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                <Link to="/admin/quizzes/new" className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                  <PlusCircle size={17} /> Add a New Quiz &amp; Questions
                </Link>
                <Link to="/admin/quizzes" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <BookOpen size={17} /> Edit or Delete Existing Quizzes
                </Link>
                <Link to="/admin/students" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <Users size={17} /> View Registered Students &amp; Performance
                </Link>
                <Link to="/admin/results" className="btn btn-outline-purple" style={{ justifyContent: 'flex-start' }}>
                  <ClipboardCheck size={17} /> Inspect All Student Quiz Attempts
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Quiz Attempts */}
          <div className="card">
            <div
              style={{
                padding: '1.25rem 1.4rem',
                borderBottom: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>
                Recent Quiz Attempts
              </h2>
              <Link to="/admin/results" className="btn btn-secondary btn-sm">
                View All Results
              </Link>
            </div>

            {!data?.recentAttempts?.length ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No quiz attempts recorded yet.
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Quiz Title</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Time Taken</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentAttempts.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{item.userId?.name || 'Student'}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.userId?.email}
                          </div>
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {item.quizId?.title || 'Deleted Quiz'}
                        </td>
                        <td>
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
                            <Eye size={14} /> Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
