import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogIn, Shield, GraduationCap } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login, isAuthenticated, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login(formData);
      showSuccess(`Welcome back, ${loggedInUser.name}!`);
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/dashboard', {
        replace: true,
      });
    } catch (err) {
      const message =
        err.response?.data?.message || 'Invalid credentials. Please try again.';
      showError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (role) => {
    setErrors({});
    if (role === 'admin') {
      setFormData({ email: 'admin@quizapp.com', password: 'Password@123' });
    } else {
      setFormData({ email: 'student@quizapp.com', password: 'Password@123' });
    }
  };

  return (
    <div className="auth-page">
      <Navbar />
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome Back</h1>
            <p>Sign in to access your quizzes, results, and dashboard</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.4rem' }}
              disabled={submitting}
            >
              <LogIn size={18} />
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div className="demo-box">
            <div className="demo-box-title">Quick Demo Credentials</div>
            <div className="demo-btn-row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemoCredentials('student')}
              >
                <GraduationCap size={15} />
                Demo Student
              </button>
              <button
                type="button"
                className="btn btn-outline-purple btn-sm"
                onClick={() => fillDemoCredentials('admin')}
              >
                <Shield size={15} />
                Demo Admin
              </button>
            </div>
          </div>

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.4rem',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
            }}
          >
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              style={{ color: 'var(--primary-blue)', fontWeight: 600 }}
            >
              Register now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
