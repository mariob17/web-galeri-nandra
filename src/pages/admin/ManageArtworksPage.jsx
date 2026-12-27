import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useGallery } from '../../context/GalleryContext';
import { ARTWORK_CATEGORIES } from '../../data/initialData';

const PAGE_SIZE = 6;

export default function ManageArtworksPage() {
  const navigate = useNavigate();
  const { artworks, deleteArtwork } = useGallery();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return artworks.filter((item) => {
      const catOk = categoryFilter === 'All' || item.category === categoryFilter;
      const statusOk = statusFilter === 'All' || item.status === statusFilter;
      return catOk && statusOk;
    });
  }, [artworks, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleDelete = async (id) => {
    try {
      await deleteArtwork(id);
    } catch (err) {
      window.alert(err.message || 'Failed to delete artwork');
    }
  };

  return (
    <AdminLayout>
      <header className="admin-header" data-node-id="67:46">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <span className="current">MANAGE ARTWORKS</span>
        </div>

        <div className="admin-title-row">
          <div>
            <h1 className="admin-page-title">Manage artworks</h1>
            <p className="admin-page-subtitle">View, organize, and update your art collection.</p>
          </div>

          <button
            type="button"
            className="btn-primary-dark"
            onClick={() => navigate('/admin/artworks/new')}
          >
            <span>+</span>
            <span>ADD NEW</span>
          </button>
        </div>
      </header>

      <section className="admin-section">
        <div className="manage-title-wrap">
          <h2 className="admin-section-title">All artworks</h2>
          <span className="count-chip">{filtered.length}</span>
        </div>

        <div className="filter-bar">
          <select
            className="admin-select"
            value={categoryFilter}
            onChange={(e) => handleCategoryChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {ARTWORK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </section>

      <div className="admin-table-card" data-node-id="67:48">
        <div className="admin-table-head">
          <div className="col-flex">ARTWORK</div>
          <div className="col-cat">CATEGORY</div>
          <div className="col-status">STATUS</div>
          <div className="col-update">LAST UPDATED</div>
          <div className="col-actions">ACTIONS</div>
        </div>

        {pageItems.length === 0 ? (
          <div className="admin-table-row" style={{ justifyContent: 'center', padding: '32px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>No artworks match the current filters.</span>
          </div>
        ) : (
          pageItems.map((art) => (
            <div key={art.id} className="admin-table-row">
              <div className="col-flex artwork-cell">
                <img className="artwork-thumb" src={art.image} alt={art.title} />
                <div>
                  <div className="artwork-name-title">{art.title}</div>
                  <div className="artwork-name-id">{art.id}</div>
                </div>
              </div>

              <div className="col-cat" style={{ color: 'var(--color-text-muted)' }}>
                {art.category}
              </div>

              <div className="col-status">
                <span className={`status-badge ${art.status === 'Published' ? 'published' : 'draft'}`}>
                  {art.status}
                </span>
              </div>

              <div className="col-update">
                <div style={{ fontWeight: 500, marginBottom: '4px' }}>{art.updatedDate}</div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  {art.updatedTime} · {art.updatedBy}
                </div>
              </div>

              <div className="col-actions">
                <Link to={`/admin/artworks/${art.id}/edit`} className="action-text-btn">
                  Edit
                </Link>
                <button
                  type="button"
                  className="action-text-btn delete"
                  onClick={() => handleDelete(art.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}

        <div className="table-footer">
          <span>
            Showing {filtered.length === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, filtered.length)} of {filtered.length} artworks
          </span>

          <div className="pagination">
            <button
              type="button"
              className="page-btn"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ‹ Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`page-btn ${safePage === pageNum ? 'active' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              className="page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next ›
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
