import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GalleryProvider } from './context/GalleryContext';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ArtworkDetailPage from './pages/ArtworkDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageArtworksPage from './pages/admin/ManageArtworksPage';
import ArtworkFormPage from './pages/admin/ArtworkFormPage';
import ContactSettingPage from './pages/admin/ContactSettingPage';
import AdminsPage from './pages/admin/AdminsPage';
import RegisterAdminPage from './pages/admin/RegisterAdminPage';

function RequireAdmin({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          color: '#fff',
          fontFamily: 'var(--font-serif)',
          fontSize: '20px',
        }}
      >
        Checking session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <GalleryProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/collection" element={<CollectionPage />} />
            <Route path="/artwork/:id" element={<ArtworkDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminDashboardPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/artworks"
              element={
                <RequireAdmin>
                  <ManageArtworksPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/artworks/new"
              element={
                <RequireAdmin>
                  <ArtworkFormPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/artworks/:id/edit"
              element={
                <RequireAdmin>
                  <ArtworkFormPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/contact"
              element={
                <RequireAdmin>
                  <ContactSettingPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/admins"
              element={
                <RequireAdmin>
                  <AdminsPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/admins/register"
              element={
                <RequireAdmin>
                  <RegisterAdminPage />
                </RequireAdmin>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </GalleryProvider>
    </AuthProvider>
  );
}
