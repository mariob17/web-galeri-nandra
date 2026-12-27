import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import loginArtwork from '../assets/figma/art-smithsonian.png';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerAdmin } = useAuth();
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
      const created = await registerAdmin(username.trim(), password);
      const notice = created.needsEmailConfirmation
        ? 'Akun dibuat, namun Supabase meminta konfirmasi email. Matikan "Confirm email" di Supabase Auth → Providers → Email atau konfirmasi manual di menu Users.'
        : 'Akun admin berhasil dibuat. Silakan login.';

      navigate('/login', {
        replace: true,
        state: { notice },
      });
    } catch (err) {
      setError(err.message || 'Pendaftaran gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-art-pane">
        <img src={loginArtwork} alt="Gallery artwork" />
      </div>

      <div className="login-form-pane">
        <form className="login-form-box register-form-box" onSubmit={handleSubmit}>
          <h1 className="login-title">Buat Akun Admin</h1>
          <p className="register-description">Isi data berikut untuk mendaftar.</p>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <div className="register-fields">
            <label className="register-field">
              <span>Username / Email</span>
              <input
                type="text"
                className="login-input"
                autoComplete="username"
                minLength={3}
                maxLength={100}
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label className="register-field">
              <span>Password</span>
              <input
                type="password"
                className="login-input"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <small>Minimal 8 karakter.</small>
            </label>
            <label className="register-field">
              <span>Konfirmasi password</span>
              <input
                type="password"
                className="login-input"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
          </div>

          <div className="login-submit-wrap">
            <button type="submit" className="login-submit-btn" disabled={submitting}>
              {submitting ? 'Mendaftarkan...' : 'Daftar'}
            </button>
          </div>

          <p className="login-register-prompt">
            Sudah punya akun? <Link to="/login">Masuk di sini</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
