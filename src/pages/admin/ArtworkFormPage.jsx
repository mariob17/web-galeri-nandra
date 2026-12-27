import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useGallery } from '../../context/GalleryContext';
import { ARTWORK_CATEGORIES } from '../../data/initialData';

export default function ArtworkFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { artworks, addArtwork, updateArtwork } = useGallery();

  const existing = isEditing ? artworks.find((a) => a.id === id) : null;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [availability, setAvailability] = useState('Available');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Draft');
  const [featured, setFeatured] = useState(false);
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existing) {
      setTitle(existing.title || '');
      setCategory(existing.category || '');
      setPrice(existing.price !== undefined ? String(existing.price) : '');
      setAvailability(existing.availability || 'Available');
      setDescription(existing.description || '');
      setStatus(existing.status || 'Draft');
      setFeatured(Boolean(existing.featured));
      setImage(existing.image || '');
      setImageFile(null);
    }
  }, [existing]);

  const handleFileChange = (file) => {
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (targetStatus) => {
    if (!title.trim() || !category) {
      setError('Artwork title and category are required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: title.trim(),
        category,
        price: Number(price) || 0,
        availability,
        description:
          description.trim() ||
          'Original artwork created in the studio collection.',
        status: targetStatus,
        featured,
        image: image || '/artworks/art-bpl-birds.png',
        imageFile,
      };

      if (isEditing && existing) {
        await updateArtwork(existing.id, payload);
      } else {
        await addArtwork(payload);
      }

      navigate('/admin/artworks');
    } catch (err) {
      setError(err.message || 'Failed to save artwork to database.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <header className="admin-header" data-node-id="68:46">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <span>MANAGE ARTWORKS</span>
          <span>/</span>
          <span className="current">{isEditing ? 'EDIT' : 'ADD NEW'}</span>
        </div>

        <div className="admin-title-row">
          <div>
            <h1 className="admin-page-title">
              {isEditing ? 'Edit artwork' : 'Add new artwork'}
            </h1>
            <p className="admin-page-subtitle">
              {isEditing
                ? 'Update details for this piece in your collection.'
                : 'Add a new piece to your art collection.'}
            </p>
          </div>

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
          }}
        >
          {error}
        </div>
      )}

      <div className="form-two-col">
        <div className="form-card" data-node-id="68:48">
          <div className="form-card-heading">
            <h3>Artwork details</h3>
            <p>Tell us about the piece you are adding.</p>
          </div>

          <label className="form-field">
            <span className="form-label">Artwork title *</span>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. The Quiet Garden"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span className="form-label">Category *</span>
              <select
                className="form-input"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setError('');
                }}
              >
                <option value="">Select a category</option>
                {ARTWORK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Price (USD)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
          </div>

          <div className="form-field">
            <span className="form-label">Availability</span>
            <div className="availability-group">
              <button
                type="button"
                className={`availability-option ${availability === 'Available' ? 'selected' : ''}`}
                onClick={() => setAvailability('Available')}
              >
                <span className="availability-dot">
                  {availability === 'Available' ? '●' : '○'}
                </span>
                <span>Available</span>
              </button>

              <button
                type="button"
                className={`availability-option ${availability === 'Closed' ? 'selected' : ''}`}
                onClick={() => setAvailability('Closed')}
              >
                <span className="availability-dot">
                  {availability === 'Closed' ? '●' : '○'}
                </span>
                <span>Closed</span>
              </button>
            </div>
          </div>

          <label className="form-field">
            <span className="form-label">Description</span>
            <textarea
              className="form-textarea"
              placeholder="Write a short description of your artwork..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <span className="form-hint">
              Share the story, medium, or inspiration behind this piece.
            </span>
          </label>

          <div style={{ height: '1px', background: 'var(--color-border)' }} />

          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            <span style={{ color: 'var(--color-accent)', fontWeight: 600 }}>*</span> Required fields
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-card" data-node-id="68:88">
            <div className="form-card-heading">
              <h3>Artwork image</h3>
              <p>Add an image to showcase your work.</p>
            </div>

            <div
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              {image ? (
                <img className="upload-preview" src={image} alt="Preview" />
              ) : (
                <>
                  <span style={{ fontSize: '25px', color: 'var(--color-accent-dark)' }}>⇧</span>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>
                    Click to upload or drag and drop
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                    PNG or JPG · up to 10 MB
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="form-card" data-node-id="68:96">
            <div className="form-card-heading">
              <h3>Publishing</h3>
              <p>Choose how this artwork appears.</p>
            </div>

            <label className="form-field">
              <span className="form-label">Current status</span>
              <select
                className="form-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Draft">Not published</option>
                <option value="Published">Published</option>
              </select>
              <span className="form-hint">Save as a draft or publish when ready.</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Feature as best art
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  Highlight this piece in your collection.
                </div>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div className="form-actions-bar">
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
          Your artwork will be saved with the details above.
        </span>

        <div className="form-actions-buttons">
          <button
            type="button"
            className="btn-outline"
            disabled={saving}
            onClick={() => navigate('/admin/artworks')}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-outline"
            disabled={saving}
            onClick={() => handleSave('Draft')}
          >
            {saving ? 'Saving...' : 'Save draft'}
          </button>
          <button
            type="button"
            className="btn-primary-dark"
            disabled={saving}
            onClick={() => handleSave('Published')}
          >
            {saving ? 'Saving...' : 'Publish artwork'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
