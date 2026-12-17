import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Award,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  const features = [
    {
      icon: Clock,
      title: 'Real-Time Countdown Timer',
      description:
        'Timed assessments start automatically and auto-submit when time expires to ensure fair evaluation.',
      bg: '#dbeafe',
      color: '#2563eb',
    },
    {
      icon: Sparkles,
      title: 'Instant Score & Answer Review',
      description:
        'Automatic backend grading calculates your score, percentage, and lets you inspect every correct answer.',
      bg: '#ede9fe',
      color: '#7c3aed',
    },
    {
      icon: ShieldCheck,
      title: 'Role-Based Student & Admin Portals',
      description:
        'Students track progress and history, while admins create quizzes, manage questions, and monitor performance.',
      bg: '#dcfce7',
      color: '#16a34a',
    },
  ];

  const topics = [
    { name: 'JavaScript', level: 'Easy - Hard', count: 'Core & ES6+' },
    { name: 'React.js', level: 'Medium', count: 'Hooks & Router' },
    { name: 'Node.js', level: 'Medium', count: 'Express & REST' },
    { name: 'MongoDB', level: 'Easy', count: 'Mongoose & CRUD' },
    { name: 'HTML & CSS', level: 'Easy - Medium', count: 'Flexbox & Semantic' },
    { name: 'General Programming', level: 'Hard', count: 'DSA & Architecture' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-purple" style={{ marginBottom: '1rem' }}>
              MERN Stack Online Assessment Platform
            </span>
            <h1 className="hero-title">
              Master Tech Skills with{' '}
              <span className="gradient-text">Interactive Online Quizzes</span>
            </h1>
            <p className="hero-subtitle">
              Practice JavaScript, React.js, Node.js, MongoDB, HTML, and CSS with
              timed tests, automatic evaluation, detailed answer reviews, and
              personal progress tracking.
            </p>

            <div className="hero-actions">
              {isAuthenticated ? (
                <Link to={dashboardPath} className="btn btn-primary btn-lg">
                  Go to {user?.role === 'admin' ? 'Admin' : 'Student'} Dashboard
                  <ArrowRight size={18} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Get Started Free
                    <ArrowRight size={18} />
                  </Link>
                  <Link to="/login" className="btn btn-secondary btn-lg">
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.25rem',
                marginTop: '2rem',
                color: 'var(--text-secondary)',
                fontSize: '0.88rem',
                fontWeight: 500,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#16a34a" /> JWT Protected Sessions
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#16a34a" /> Instant Backend Grading
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#16a34a" /> Complete Result History
              </span>
            </div>
          </div>

          <div className="hero-preview-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
              }}
            >
              <span className="badge badge-blue">Sample Quiz Preview</span>
              <span className="badge badge-amber">10 Mins</span>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              React Fundamentals
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              Question 3 of 8 &middot; Hooks, State &amp; Component Lifecycle
            </p>
            <div
              style={{
                padding: '1rem',
                borderRadius: 12,
                background: 'var(--bg-muted)',
                border: '1px solid var(--border-color)',
                marginBottom: '1rem',
                fontWeight: 600,
                fontSize: '0.94rem',
              }}
            >
              Which hook manages local state inside a functional component?
            </div>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {['useEffect', 'useState', 'useRef', 'useMemo'].map((opt, idx) => (
                <div
                  key={opt}
                  style={{
                    padding: '0.7rem 0.95rem',
                    borderRadius: 10,
                    border: idx === 1 ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                    background: idx === 1 ? '#eff6ff' : '#ffffff',
                    fontSize: '0.88rem',
                    fontWeight: idx === 1 ? 600 : 500,
                    color: idx === 1 ? '#1d4ed8' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: idx === 1 ? 'var(--brand-gradient)' : '#f1f5f9',
                      color: idx === 1 ? '#fff' : '#475569',
                    }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {opt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Everything Needed for Smart Online Testing</h2>
            <p>
              Built with MongoDB, Express.js, React.js, and Node.js for fast,
              secure, and responsive quiz evaluations.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: '4rem' }}>
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card card-hover" style={{ padding: '1.75rem' }}>
                  <div
                    className="stat-icon"
                    style={{ background: feat.bg, color: feat.color, marginBottom: '1.15rem' }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    {feat.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="section-header">
            <h2>Explore Curated Topic Categories</h2>
            <p>
              Filter assessments by category and difficulty level from Easy to Hard.
            </p>
          </div>

          <div className="grid-3">
            {topics.map((topic) => (
              <div
                key={topic.name}
                className="card"
                style={{
                  padding: '1.25rem 1.4rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: 'var(--brand-gradient-soft)',
                      color: 'var(--primary-blue)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{topic.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {topic.count}
                    </div>
                  </div>
                </div>
                <span className="badge badge-blue">{topic.level}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--border-color)',
          background: '#ffffff',
          padding: '1.5rem 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
            <Award size={16} color="#2563eb" /> QuizMaster &mdash; MERN Stack Mini Project
          </span>
          <span>MongoDB &middot; Express.js &middot; React.js &middot; Node.js</span>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
