import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';

function formatCreatedAt(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminsPage() {
  const { token, user } = useAuth();
  const location = useLocation();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdmins = useCallback(async () => {
    const response = await fetch('/api/admins', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Gagal memuat daftar admin.');
    }
    setAdmins(data);
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadAdmins()
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Gagal memuat daftar admin.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAdmins]);

  return (
    <AdminLayout>
      <header className="admin-header">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <span className="current">ADMIN ACCOUNTS</span>
        </div>
        <div className="admin-title-row">
          <div>
            <h1 className="admin-page-title">Admin Accounts</h1>
            <p className="admin-page-subtitle">
              Kelola akun yang dapat mengakses panel admin.
            </p>
          </div>
          <Link to="/admin/admins/register" className="btn-primary-dark">
            + Daftarkan admin
          </Link>
        </div>
      </header>

      {location.state?.notice && (
        <div className="admin-users-message success" role="status">
          {location.state.notice}
        </div>
      )}
      {error && (
        <div className="admin-users-message error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-section-title">Daftar admin</h2>
            <p className="admin-section-sub">Terdaftar sebagai {user?.username}</p>
          </div>
          <span className="count-chip">{admins.length} akun</span>
        </div>

        <div className="admin-table-card admin-users-table-wrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>USERNAME</th>
                <th>TERDAFTAR</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="2">Memuat daftar admin...</td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan="2">Belum ada akun admin.</td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin.id}>
                    <td>{admin.username}</td>
                    <td>{formatCreatedAt(admin.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
