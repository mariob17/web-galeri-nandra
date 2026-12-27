import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useGallery } from '../../context/GalleryContext';

export default function ContactSettingPage() {
  const { contact, updateContact } = useGallery();

  const [whatsappNumber, setWhatsappNumber] = useState(contact.whatsappNumber || '');
  const [instagramUrl, setInstagramUrl] = useState(contact.instagramUrl || '');
  const [xUrl, setXUrl] = useState(contact.xUrl || '');
  const [aboutUs, setAboutUs] = useState(contact.aboutUs || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setWhatsappNumber(contact.whatsappNumber || '');
    setInstagramUrl(contact.instagramUrl || '');
    setXUrl(contact.xUrl || '');
    setAboutUs(contact.aboutUs || '');
  }, [contact]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      let handle = contact.instagramHandle || '@instagram';
      const igMatch = /instagram\.com\/([^/?#]+)/i.exec(instagramUrl);
      if (igMatch?.[1]) {
        handle = `@${igMatch[1]}`;
      }

      await updateContact({
        whatsappNumber: whatsappNumber.trim(),
        instagramUrl: instagramUrl.trim(),
        instagramHandle: handle,
        xUrl: xUrl.trim(),
        aboutUs: aboutUs.trim(),
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save contact settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <header className="admin-header" data-node-id="61:250">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <span className="current">CONTACT SETTING</span>
        </div>

        <div className="admin-title-row">
          <h1 className="admin-page-title">Contact Setting</h1>
          <Link to="/admin/artworks" className="admin-back-link">
            ← Back to artworks
          </Link>
        </div>
      </header>

      {error && (
        <div
          style={{
            background: '#fbeee9',
            color: '#a45a37',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '13px',
            maxWidth: '700px',
          }}
        >
          {error}
        </div>
      )}

      <form className="form-card narrow" onSubmit={handleSubmit} data-node-id="61:263">
        <label className="form-field">
          <span className="form-label">WhatsApp Number</span>
          <input
            type="text"
            className="form-input"
            placeholder="08******"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
          />
          <span style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
            This number will be used for the chat button
          </span>
        </label>

        <div className="form-row-2">
          <label className="form-field">
            <span className="form-label">Instagram</span>
            <input
              type="url"
              className="form-input"
              placeholder="https://Instagram.com/urname"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span className="form-label">X</span>
            <input
              type="url"
              className="form-input"
              placeholder="https://x.com/urname"
              value={xUrl}
              onChange={(e) => setXUrl(e.target.value)}
            />
          </label>
        </div>

        <label className="form-field">
          <span className="form-label">About Us</span>
          <textarea
            className="form-textarea"
            placeholder="Write a short description of your artwork..."
            value={aboutUs}
            onChange={(e) => setAboutUs(e.target.value)}
          />
          <span className="form-hint">Share the story, medium, or inspiration.</span>
        </label>

        <div style={{ height: '1px', background: 'var(--color-border)' }} />

        <div className="form-actions-bar">
          <div>{saved && <span className="save-banner">Contact settings saved.</span>}</div>
          <button type="submit" className="btn-primary-dark" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
