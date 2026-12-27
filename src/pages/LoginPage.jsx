import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import loginArtwork from '../assets/figma/art-smithsonian.png';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, authLoading, login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const destination = location.state?.from?.pathname || '/admin';

  if (!authLoading && isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(username.trim(), password, rememberMe);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Username atau password salah.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page" data-node-id="53:17">
      <div className="login-art-pane" data-node-id="61:333">
        <img src={loginArtwork} alt="Gallery artwork" />
      </div>

      <div className="login-form-pane">
        <form className="login-form-box" onSubmit={handleSubmit}>
          <h1 className="login-title" data-node-id="59:39">
            Login
          </h1>

          {location.state?.notice && <div className="login-notice">{location.state.notice}</div>}
          {error && <div className="login-error">{error}</div>}

          <div className="login-fields">
            <input
              type="text"
              className="login-input"
              placeholder="username / email"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              data-node-id="61:216"
            />

            <input
              type="password"
              className="login-input"
              placeholder="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              data-node-id="61:217"
            />
          </div>

          <div className="login-options-row">
            <label className="login-remember" data-node-id="61:218">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
          </div>

          <div className="login-submit-wrap">
            <button
              type="submit"
              className="login-submit-btn"
              disabled={submitting}
              data-node-id="61:219"
            >
              {submitting ? 'Loading...' : 'Login'}
            </button>
          </div>
          <p className="login-register-prompt">
            Belum punya akun admin? <Link to="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
