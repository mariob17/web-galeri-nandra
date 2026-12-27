import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children, menuLabel = 'MAIN MENU', logoutLabel = 'Log out' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isManageActive = location.pathname.startsWith('/admin/artworks');

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" data-node-id="61:54">
        <div className="admin-brand">
          <div className="admin-brand-mark">A</div>
          <div className="admin-brand-text">
            <span className="admin-brand-title">
              {(user?.username || 'ADMIN').toUpperCase()}
            </span>
            <span className="admin-brand-sub">ARTIST</span>
          </div>
        </div>

        <p className="admin-menu-label">{menuLabel}</p>

        <nav className="admin-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="admin-nav-icon">▦</span>
            <span>Dashboard</span>
          </NavLink>

          <Link
            to="/admin/artworks"
            className={`admin-nav-item ${isManageActive ? 'active' : ''}`}
          >
            <span className="admin-nav-icon">▧</span>
            <span>Manage Artworks</span>
          </Link>

          <NavLink
            to="/admin/contact"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="admin-nav-icon">✉</span>
            <span>Contact Setting</span>
          </NavLink>

          <NavLink
            to="/admin/admins"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="admin-nav-icon">♙</span>
            <span>Admin Accounts</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-spacer" />
        <div className="admin-sidebar-divider" />

        <div className="admin-sidebar-footer">
          <span className="admin-panel-label">ADMIN PANEL</span>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-logout-link"
            style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
          >
            <span>{logoutLabel}</span>
            <span>↗</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
