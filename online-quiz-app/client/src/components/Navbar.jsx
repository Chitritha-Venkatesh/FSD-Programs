import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Navbar = ({ onToggleSidebar, pageTitle }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showInfo('You have been logged out.');
    navigate('/login');
  };

  if (!isAuthenticated) {
    return (
      <header className="public-navbar">
        <div className="container public-navbar-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-icon">
              <GraduationCap size={21} />
            </span>
            <span>
              Quiz<span className="gradient-text">Master</span>
            </span>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-ghost">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary">
              Register
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="top-navbar">
      <div className="top-navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
          {pageTitle || (user?.role === 'admin' ? 'Admin Portal' : 'Student Portal')}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div className="user-pill">
          <div className="user-avatar">{initial}</div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{user?.name}</span>
            <span
              style={{
                fontSize: '0.7rem',
                color: user?.role === 'admin' ? '#7c3aed' : '#2563eb',
                fontWeight: 600,
                textTransform: 'capitalize',
              }}
            >
              {user?.role}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-secondary btn-sm"
          title="Logout"
        >
          <LogOut size={15} />
          <span className="hide-mobile">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
