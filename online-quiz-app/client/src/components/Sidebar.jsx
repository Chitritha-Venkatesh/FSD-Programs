import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  History,
  BarChart3,
  Bookmark,
  Trophy,
  ShieldCheck,
  FilePlus2,
  ClipboardList,
  Users,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/quizzes', label: 'Available Quizzes', icon: BookOpen },
    { to: '/analytics', label: 'Performance Analytics', icon: BarChart3 },
    { to: '/bookmarks', label: 'My Bookmarks', icon: Bookmark },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/history', label: 'Result History', icon: History },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck, end: true },
    { to: '/admin/quizzes', label: 'Manage Quizzes', icon: ClipboardList, end: true },
    { to: '/admin/quizzes/new', label: 'Add New Quiz', icon: FilePlus2 },
    { to: '/admin/students', label: 'Manage Students', icon: Users },
    { to: '/admin/results', label: 'All Quiz Results', icon: BarChart3 },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    showInfo('Logged out successfully.');
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="brand-logo">
            <span className="brand-icon">
              <GraduationCap size={20} />
            </span>
            <span>
              Quiz<span className="gradient-text">Master</span>
            </span>
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {user?.role === 'admin' ? 'Administration' : 'Student Menu'}
          </div>

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%' }}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
