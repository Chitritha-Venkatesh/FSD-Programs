import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal, Award, Crown, BookOpen } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { leaderboardAPI } from '../services/api';

const PODIUM_STYLES = {
  1: {
    label: '1st Place',
    bg: 'linear-gradient(135deg, #fef9c3 0%, #fde68a 100%)',
    border: '#f59e0b',
    iconColor: '#b45309',
    badgeClass: 'badge badge-amber',
    Icon: Crown,
  },
  2: {
    label: '2nd Place',
    bg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    border: '#94a3b8',
    iconColor: '#475569',
    badgeClass: 'badge badge-slate',
    Icon: Medal,
  },
  3: {
    label: '3rd Place',
    bg: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)',
    border: '#ea580c',
    iconColor: '#c2410c',
    badgeClass: 'badge badge-amber',
    Icon: Award,
  },
};

const LeaderboardPage = () => {
  const { user } = useAuth();
  const { showError } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await leaderboardAPI.getTopStudents();
        setData(res.data);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load leaderboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [showError]);

  if (loading) {
    return (
      <DashboardLayout pageTitle="Leaderboard">
        <LoadingSpinner label="Loading student rankings..." />
      </DashboardLayout>
    );
  }

  const leaderboard = data?.leaderboard || [];
  const currentUser = data?.currentUser;
  const totalRanked = data?.totalRankedStudents || 0;
  const topThree = leaderboard.slice(0, 3);

  return (
    <DashboardLayout pageTitle="Leaderboard">
      <div className="page-header">
        <div>
          <h1>Student Leaderboard</h1>
          <p>
            Top 10 performers ranked by Average Score % (tie-broken by Total Marks &amp; Quizzes Attempted)
          </p>
        </div>
        {user?.role === 'student' && (
          <Link to="/quizzes" className="btn btn-primary">
            <BookOpen size={16} /> Boost Your Rank
          </Link>
        )}
      </div>

      {/* Logged-in Student's Current Rank Banner */}
      {user?.role === 'student' && currentUser && (
        <div
          className="welcome-banner"
          style={{ marginBottom: '1.75rem', padding: '1.45rem 1.75rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Trophy size={28} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '0.82rem', opacity: 0.9, fontWeight: 600 }}>
                YOUR CURRENT RANKING
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                {currentUser.rank
                  ? `Rank #${currentUser.rank} of ${totalRanked} Students`
                  : 'Unranked Yet'}
              </h2>
              <p style={{ fontSize: '0.9rem', opacity: 0.92 }}>
                {currentUser.rank
                  ? `Average Score: ${currentUser.averagePercentage}% | Total Marks: ${currentUser.totalScore} | Quizzes Attempted: ${currentUser.quizzesAttempted}`
                  : 'Complete your first quiz to appear on the official leaderboard!'}
              </p>
            </div>
          </div>

          {currentUser.rank && (
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                padding: '0.75rem 1.25rem',
                borderRadius: 14,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.9 }}>
                Best Score
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {currentUser.bestPercentage}%
              </div>
            </div>
          )}
        </div>
      )}

      {/* Top 3 Podium Cards */}
      {topThree.length > 0 && (
        <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
          {topThree.map((student) => {
            const style = PODIUM_STYLES[student.rank];
            const Icon = style.Icon;
            return (
              <div
                key={`podium-${student.rank}`}
                className="card card-hover"
                style={{
                  padding: '1.5rem',
                  background: style.bg,
                  border: `2px solid ${style.border}`,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.85rem',
                  }}
                >
                  <span className={style.badgeClass}>{style.label}</span>
                  <Icon size={26} color={style.iconColor} />
                </div>

                <h3 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                  {student.name} {student.isCurrentUser ? '(You)' : ''}
                </h3>
                <div style={{ fontSize: '0.86rem', color: '#475569', marginBottom: '1rem' }}>
                  {student.quizzesAttempted} quiz{student.quizzesAttempted > 1 ? 'zes' : ''} completed
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid rgba(15, 23, 42, 0.1)',
                    fontSize: '0.9rem',
                  }}
                >
                  <span>
                    Avg: <strong>{student.averagePercentage}%</strong>
                  </span>
                  <span>
                    Score: <strong>{student.totalScore}</strong> pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Top 10 Table */}
      <div className="card">
        <div
          style={{
            padding: '1.2rem 1.4rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
            Top 10 Leaderboard Rankings
          </h2>
          <span className="badge badge-blue">
            Showing Top {leaderboard.length}
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No quiz attempts have been recorded yet. Be the first to claim #1!
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student Name</th>
                  <th>Quizzes Attempted</th>
                  <th>Total Score</th>
                  <th>Average Score</th>
                  <th>Best Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((row) => (
                  <tr
                    key={`rank-${row.rank}`}
                    style={
                      row.isCurrentUser
                        ? { background: '#eff6ff', fontWeight: 600 }
                        : undefined
                    }
                  >
                    <td>
                      <span
                        className={`badge ${
                          row.rank === 1
                            ? 'badge-amber'
                            : row.rank === 2
                            ? 'badge-slate'
                            : row.rank === 3
                            ? 'badge-purple'
                            : 'badge-blue'
                        }`}
                      >
                        #{row.rank}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 700 }}>{row.name}</span>
                        {row.isCurrentUser && (
                          <span className="badge badge-blue">You</span>
                        )}
                      </div>
                    </td>
                    <td>{row.quizzesAttempted}</td>
                    <td style={{ fontWeight: 700 }}>
                      {row.totalScore} / {row.totalPossibleMarks}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          row.averagePercentage >= 70
                            ? 'badge-green'
                            : row.averagePercentage >= 50
                            ? 'badge-amber'
                            : 'badge-red'
                        }`}
                      >
                        {row.averagePercentage}%
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.bestPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LeaderboardPage;
