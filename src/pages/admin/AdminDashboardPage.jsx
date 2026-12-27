import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useGallery } from '../../context/GalleryContext';

export default function AdminDashboardPage() {
  const { artworks } = useGallery();

  const categoriesCount = new Set(artworks.map((a) => a.category)).size;
  const featuredArtworks = artworks.filter((a) => a.featured);
  const topFeatured = featuredArtworks.slice(0, 3);
  const recentUpdates = artworks.slice(0, 3);

  return (
    <AdminLayout menuLabel="MENU UTAMA" logoutLabel="Keluar">
      <header className="admin-header" data-node-id="61:82">
        <div className="admin-breadcrumb">
          <span>ADMIN</span>
          <span>/</span>
          <span className="current">DASHBOARD</span>
        </div>

        <div className="admin-title-row">
          <div>
            <h1 className="admin-page-title">Welcome, Admin!</h1>
            <p className="admin-page-subtitle">Manage your art collection and updates here.</p>
          </div>
        </div>
      </header>

      <section className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-title">Collection</h2>
        </div>

        <div className="summary-grid">
          <div className="summary-card">
            <span className="summary-label">Total artworks</span>
            <div className="summary-value-row">
              <span className="summary-value">{artworks.length}</span>
              <span className="summary-unit">Art</span>
            </div>
            <span className="summary-foot">All works in the collection</span>
          </div>

          <div className="summary-card">
            <span className="summary-label">Categories</span>
            <div className="summary-value-row">
              <span className="summary-value">{categoriesCount}</span>
              <span className="summary-unit">Category</span>
            </div>
            <span className="summary-foot">Category of works</span>
          </div>

          <div className="summary-card">
            <span className="summary-label">Best art</span>
            <div className="summary-value-row">
              <span className="summary-value">{featuredArtworks.length}</span>
              <span className="summary-unit">Art</span>
            </div>
            <span className="summary-foot">Selected works for display</span>
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-title">Best art</h2>
          <Link to="/admin/artworks" className="admin-link-action">
            Lihat semua ↗
          </Link>
        </div>

        <div className="featured-grid">
          {topFeatured.map((art) => (
            <Link key={art.id} to={`/admin/artworks/${art.id}/edit`} className="featured-card">
              <img className="featured-card-img" src={art.image} alt={art.title} />
              <div className="featured-card-body">
                <div className="featured-card-top">
                  <span className="featured-card-title">{art.title}</span>
                  <span className="badge-pilihan">PILIHAN</span>
                </div>
                <span className="featured-card-meta">{art.category}</span>
                <span className="featured-card-time">Last Update {art.updatedDisplay}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-section-title">Pembaruan terbaru</h2>
            <p className="admin-section-sub">Aktivitas terakhir pada koleksi karya</p>
          </div>
          <Link to="/admin/artworks" className="admin-link-action">
            See All ↗
          </Link>
        </div>

        <div className="admin-table-card">
          <div className="admin-table-head">
            <div className="col-flex">ART TITLE</div>
            <div className="col-cat">CATEGORY</div>
            <div className="col-update">UPDATE</div>
            <div className="col-addby">ADD BY</div>
          </div>

          {recentUpdates.map((art) => (
            <div key={art.id} className="admin-table-row">
              <div className="col-flex" style={{ fontWeight: 600 }}>
                {art.title}
              </div>
              <div className="col-cat" style={{ color: 'var(--color-text-muted)' }}>
                {art.category}
              </div>
              <div className="col-update">{art.updatedDisplay}</div>
              <div className="col-addby" style={{ color: 'var(--color-text-muted)' }}>
                {art.updatedBy}
              </div>
            </div>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}
