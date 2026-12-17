import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
} from 'recharts';
import {
  TrendingUp,
  Award,
  CheckSquare,
  Sparkles,
  AlertTriangle,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { analyticsAPI } from '../services/api';
import { formatDate } from '../utils/formatters';

const TOPIC_COLORS = [
  '#2563eb',
  '#7c3aed',
  '#0891b2',
  '#16a34a',
  '#d97706',
  '#ec4899',
  '#6366f1',
];

const PIE_COLORS = ['#16a34a', '#ef4444'];

const CustomLineTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        padding: '0.75rem 0.9rem',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
        fontSize: '0.84rem',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.2rem', color: '#0f172a' }}>
        {item.attempt}: {item.quizTitle}
      </div>
      <div style={{ color: '#7c3aed', fontWeight: 600 }}>Topic: {item.category}</div>
      <div style={{ color: '#2563eb', fontWeight: 700, marginTop: '0.2rem' }}>
        Score: {item.percentage}% ({item.score}/{item.totalMarks})
      </div>
      <div style={{ color: '#64748b', fontSize: '0.76rem', marginTop: '0.15rem' }}>
        {formatDate(item.date)}
      </div>
    </div>
  );
};

const AnalyticsPage = () => {
  const { showError } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await analyticsAPI.getStudentAnalytics();
        setAnalytics(data);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load performance analytics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [showError]);

  if (loading) {
    return (
      <DashboardLayout pageTitle="Performance Analytics">
        <LoadingSpinner label="Analyzing your quiz performance..." />
      </DashboardLayout>
    );
  }

  const summary = analytics?.summary || {};
  const topicPerformance = analytics?.topicPerformance || [];
  const progressTrend = analytics?.progressTrend || [];
  const suggestions = analytics?.suggestions || [];

  const pieData = [
    { name: 'Correct Answers', value: summary.totalCorrect || 0 },
    { name: 'Incorrect Answers', value: summary.totalWrong || 0 },
  ];
  const hasAnswerStats =
    (summary.totalCorrect || 0) + (summary.totalWrong || 0) > 0;

  return (
    <DashboardLayout pageTitle="Performance Analytics">
      <div className="page-header">
        <div>
          <h1>Topic-Wise Performance Analytics</h1>
          <p>
            Real-time insights across JavaScript, React, Node.js, MongoDB, HTML, and CSS
          </p>
        </div>
        <Link to="/quizzes" className="btn btn-primary">
          <BookOpen size={16} />
          Take Another Quiz
        </Link>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard
          title="Quizzes Attempted"
          value={summary.totalAttempts ?? 0}
          subtitle="Total completed attempts"
          icon={CheckSquare}
          iconBg="#dbeafe"
          iconColor="#2563eb"
        />
        <StatCard
          title="Average Score"
          value={`${summary.averageScore ?? 0}%`}
          subtitle="Overall accuracy rate"
          icon={TrendingUp}
          iconBg="#ede9fe"
          iconColor="#7c3aed"
        />
        <StatCard
          title="Highest Score"
          value={`${summary.highestScore ?? 0}%`}
          subtitle="Personal best score"
          icon={Award}
          iconBg="#dcfce7"
          iconColor="#16a34a"
        />
        <StatCard
          title="Strongest Topic"
          value={summary.strongestTopic ? summary.strongestTopic.topic : 'N/A'}
          subtitle={
            summary.strongestTopic
              ? `${summary.strongestTopic.averagePercentage}% avg (${summary.strongestTopic.attempts} quiz${
                  summary.strongestTopic.attempts > 1 ? 'zes' : ''
                })`
              : 'Attempt a quiz to discover'
          }
          icon={Sparkles}
          iconBg="#fef3c7"
          iconColor="#d97706"
        />
      </div>

      {/* Strongest vs Weakest Highlight Strip */}
      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        <div
          className="card"
          style={{
            padding: '1.35rem',
            borderLeft: '4px solid #16a34a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>
              Strongest Subject
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {summary.strongestTopic ? summary.strongestTopic.topic : 'No Attempts Yet'}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {summary.strongestTopic
                ? `Average: ${summary.strongestTopic.averagePercentage}% | Best: ${summary.strongestTopic.bestPercentage}%`
                : 'Complete a quiz to identify your top subject.'}
            </div>
          </div>
          <span className="badge badge-green" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
            {summary.strongestTopic ? `${summary.strongestTopic.averagePercentage}%` : '—'}
          </span>
        </div>

        <div
          className="card"
          style={{
            padding: '1.35rem',
            borderLeft: '4px solid #d97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>
              Topic Needing Focus
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {summary.weakestTopic
                ? summary.weakestTopic.topic
                : summary.strongestTopic
                ? 'Try More Topics'
                : 'No Attempts Yet'}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {summary.weakestTopic
                ? `Average: ${summary.weakestTopic.averagePercentage}% across ${summary.weakestTopic.attempts} attempt(s)`
                : summary.strongestTopic
                ? 'Attempt quizzes in additional topics to compare strengths.'
                : 'Take quizzes across subjects to spot weak areas.'}
            </div>
          </div>
          <span className="badge badge-amber" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
            {summary.weakestTopic ? `${summary.weakestTopic.averagePercentage}%` : '—'}
          </span>
        </div>
      </div>

      {/* Three Interactive Charts */}
      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        {/* 1. Bar Chart: Topic-Wise Score Comparison */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Subject-Wise Score Comparison
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
            Average percentage achieved per subject
          </p>

          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topicPerformance}
                margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="topic" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
                  }}
                />
                <Legend />
                <Bar
                  dataKey="averagePercentage"
                  name="Average Score %"
                  radius={[8, 8, 0, 0]}
                >
                  {topicPerformance.map((entry, index) => (
                    <Cell
                      key={entry.category}
                      fill={TOPIC_COLORS[index % TOPIC_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Pie Chart: Correct vs Incorrect Answers */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Overall Answer Accuracy
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
            Correct answers vs incorrect answers across all attempts
          </p>

          {!hasAnswerStats ? (
            <div
              style={{
                height: 300,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--text-muted)',
                textAlign: 'center',
              }}
            >
              Complete at least one quiz to visualize your correct vs incorrect ratio.
            </div>
          ) : (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} questions`, name]}
                    contentStyle={{
                      borderRadius: 10,
                      border: '1px solid #e2e8f0',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* 3. Line Graph: Performance Improvement Over Multiple Quizzes */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
          Performance Trend Over Quizzes
        </h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
          Track your score progression chronologically across every completed quiz
        </p>

        {progressTrend.length === 0 ? (
          <div
            style={{
              height: 260,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text-muted)',
            }}
          >
            No quiz attempts recorded yet. Your trend line will appear after your first submission.
          </div>
        ) : (
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={progressTrend}
                margin={{ top: 10, right: 20, left: -10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="attempt" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip content={<CustomLineTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  name="Quiz Score %"
                  stroke="#7c3aed"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#2563eb', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Topic-Wise Breakdown Table & Suggestions */}
      <div className="grid-2">
        <div className="card" style={{ padding: '1.4rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
            Subject-Wise Breakdown
          </h2>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Attempts</th>
                  <th>Marks</th>
                  <th>Average</th>
                  <th>Best</th>
                </tr>
              </thead>
              <tbody>
                {topicPerformance.map((item) => (
                  <tr key={item.category}>
                    <td style={{ fontWeight: 700 }}>{item.topic}</td>
                    <td>{item.attempts}</td>
                    <td>
                      {item.attempts > 0
                        ? `${item.totalScore} / ${item.totalMarks}`
                        : '—'}
                    </td>
                    <td>
                      {item.attempts > 0 ? (
                        <span
                          className={`badge ${
                            item.averagePercentage >= 70
                              ? 'badge-green'
                              : item.averagePercentage >= 50
                              ? 'badge-amber'
                              : 'badge-red'
                          }`}
                        >
                          {item.averagePercentage}%
                        </span>
                      ) : (
                        <span className="badge badge-slate">Not Attempted</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {item.attempts > 0 ? `${item.bestPercentage}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ padding: '1.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Lightbulb size={20} color="#7c3aed" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              Personalized Study Suggestions
            </h2>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {suggestions.map((sug, idx) => {
              const borderCol =
                sug.priority === 'high'
                  ? '#dc2626'
                  : sug.priority === 'medium'
                  ? '#d97706'
                  : sug.priority === 'success'
                  ? '#16a34a'
                  : '#2563eb';
              const bgCol =
                sug.priority === 'high'
                  ? '#fef2f2'
                  : sug.priority === 'medium'
                  ? '#fffbeb'
                  : sug.priority === 'success'
                  ? '#f0fdf4'
                  : '#eff6ff';

              return (
                <div
                  key={`${sug.topic}-${idx}`}
                  style={{
                    padding: '0.95rem 1.05rem',
                    borderRadius: 12,
                    background: bgCol,
                    borderLeft: `4px solid ${borderCol}`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    {sug.priority === 'high' && (
                      <AlertTriangle size={15} color="#dc2626" />
                    )}
                    <span>{sug.topic}</span>
                  </div>
                  <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                    {sug.message}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AnalyticsPage;
