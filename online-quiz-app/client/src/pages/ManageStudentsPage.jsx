import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Eye } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { adminAPI } from '../services/api';
import { formatDate } from '../utils/formatters';

const ManageStudentsPage = () => {
  const { showError } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await adminAPI.getStudents();
        setStudents(data.students || []);
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to load students.');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [showError]);

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout pageTitle="Manage Students">
      <div className="page-header">
        <div>
          <h1>Registered Students</h1>
          <p>View student accounts, total quiz attempts, and overall performance</p>
        </div>
        <span className="badge badge-blue" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>
          <Users size={15} /> {students.length} Total Students
        </span>
      </div>

      <div className="card filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Search students by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading registered students..." />
      ) : filteredStudents.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No students match your search criteria.
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email Address</th>
                  <th>Joined Date</th>
                  <th>Attempts</th>
                  <th>Average Score</th>
                  <th>Best Score</th>
                  <th>Last Attempt</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student._id}>
                    <td style={{ fontWeight: 700 }}>{student.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {formatDate(student.createdAt)}
                    </td>
                    <td style={{ fontWeight: 600 }}>{student.attemptsCount}</td>
                    <td>
                      <span
                        className={`badge ${
                          student.attemptsCount === 0
                            ? 'badge-slate'
                            : student.averageScore >= 70
                            ? 'badge-green'
                            : student.averageScore >= 50
                            ? 'badge-amber'
                            : 'badge-red'
                        }`}
                      >
                        {student.attemptsCount > 0 ? `${student.averageScore}%` : 'No attempts'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {student.attemptsCount > 0 ? `${student.bestScore}%` : '—'}
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {student.lastAttemptDate ? formatDate(student.lastAttemptDate) : '—'}
                    </td>
                    <td>
                      <Link
                        to={`/admin/results?student=${encodeURIComponent(student.email)}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Eye size={14} /> Attempts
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

export default ManageStudentsPage;
