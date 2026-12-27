import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';

export default function RegisterAdminPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mendaftarkan admin.');
      }

      navigate('/admin/admins', {
        replace: true,
        state: { notice: `Admin "${data.username}" berhasil didaftarkan.` },
      });
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan admin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <header className="admin-header">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <Link to="/admin/admins">ADMIN ACCOUNTS</Link>
          <span>/</span>
          <span className="current">REGISTER</span>
        </div>
        <div className="admin-title-row">
          <div>
            <h1 className="admin-page-title">Register Admin</h1>
            <p className="admin-page-subtitle">
              Buat akun baru untuk mengakses panel admin.
            </p>
          </div>
          <Link to="/admin/admins" className="admin-back-link">
            ← Kembali ke daftar admin
          </Link>
        </div>
      </header>

      {error && (
        <div className="admin-users-message error" role="alert">
          {error}
        </div>
      )}

      <form className="form-card narrow" onSubmit={handleSubmit}>
        <div className="form-card-heading">
          <h3>Informasi akun</h3>
          <p>Pendaftaran hanya dapat dilakukan oleh admin yang sudah login.</p>
        </div>

        <label className="form-field">
          <span className="form-label">Username</span>
          <input
            type="text"
            className="form-input"
            autoComplete="username"
            minLength={3}
            maxLength={100}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <span className="form-hint">Gunakan 3–100 karakter.</span>
        </label>

        <label className="form-field">
          <span className="form-label">Password</span>
          <input
            type="password"
            className="form-input"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <span className="form-hint">Gunakan 8–128 karakter.</span>
        </label>

        <label className="form-field">
          <span className="form-label">Konfirmasi password</span>
          <input
            type="password"
            className="form-input"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>

        <div className="form-actions-bar">
          <Link to="/admin/admins" className="btn-outline">
            Batal
          </Link>
          <button type="submit" className="btn-primary-dark" disabled={submitting}>
            {submitting ? 'Mendaftarkan...' : 'Daftarkan admin'}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
