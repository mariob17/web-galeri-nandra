import { useNavigate, useParams } from 'react-router-dom';
import { useGallery } from '../context/GalleryContext';
import backChevron from '../assets/figma/back-chevron.svg';
import line1 from '../assets/figma/line-1.svg';
import line2 from '../assets/figma/line-2.svg';
import line3 from '../assets/figma/line-3.svg';
import whatsappIcon from '../assets/figma/whatsapp-icon.png';
import ellipse5 from '../assets/figma/ellipse-5.svg';

const ORDER_EMAIL = 'baha.mario17@gmail.com';

function buildWhatsAppUrl(rawPhone, artworkTitle) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  const formatted = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const message = encodeURIComponent(`Hello, I am interested in ordering "${artworkTitle}".`);
  if (!formatted) {
    return `https://wa.me/?text=${message}`;
  }
  return `https://wa.me/${formatted}?text=${message}`;
}

function buildGmailOrderUrl(artwork) {
  const body = [
    'Hello, I would like to order the following artwork:',
    `Artwork title: ${artwork.title}`,
    `Artwork ID: ${artwork.id}`,
    `Category: ${artwork.category}`,
    `Price: $${artwork.price}`,
    '',
    'Customer name:',
    'Phone number:',
    'Shipping address:',
    'Additional notes:',
  ].join('\n');

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: ORDER_EMAIL,
    su: `Artwork order: ${artwork.title}`,
    body,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

export default function ArtworkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { artworks, contact } = useGallery();

  const artwork = artworks.find((item) => item.id === id) || artworks[0];

  if (!artwork) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <p>Artwork not found.</p>
        </div>
      </div>
    );
  }

  const isAvailable = artwork.availability !== 'Closed';

  return (
    <div className="detail-page" data-node-id="1:47">
      <div className="detail-container">
        <header className="detail-header">
          <button
            type="button"
            className="detail-back-btn"
            data-node-id="33:610"
            onClick={() => navigate('/collection')}
            aria-label="Back to collection"
          >
            <img src={backChevron} alt="" />
          </button>

          <div className="detail-title-group" data-node-id="33:605">
            <h1 className="detail-title" data-node-id="1:49">
              {artwork.title}
            </h1>
            <img className="detail-title-line" src={line1} alt="" aria-hidden="true" />
          </div>
        </header>

        <div className="detail-grid">
          <div className="detail-image-frame" data-node-id="12:162">
            <img src={artwork.image} alt={artwork.title} />
          </div>

          <div className="detail-info">
            <p className="detail-desc-label" data-node-id="29:591">
              description
            </p>
            <img className="detail-desc-line" src={line3} alt="" aria-hidden="true" />
            <p className="detail-desc-text" data-node-id="29:592">
              {artwork.description}
            </p>
            <p className="detail-category" data-node-id="40:617">
              category: {artwork.category.toLowerCase()}
            </p>

            <div className="detail-price-row">
              <span className="detail-price-label" data-node-id="29:596">
                price
              </span>
              <span className="detail-price-line" data-node-id="29:597">
                <img src={line2} alt="" aria-hidden="true" />
              </span>
              <span className="detail-price-value" data-node-id="29:598">
                ${artwork.price}
              </span>
            </div>

            <div className="detail-availability-row">
              <span
                className={`detail-availability ${isAvailable ? '' : 'closed'}`}
                data-node-id="56:37"
              >
                {isAvailable ? 'AVAILABLE' : 'CLOSED'}
              </span>
            </div>

            <div className="detail-order-actions">
              <a
                href={buildGmailOrderUrl(artwork)}
                target="_blank"
                rel="noreferrer"
                className="chat-order-btn email-order-btn"
                aria-label={`Order ${artwork.title} via Gmail`}
              >
                <span>order via email</span>
                <span className="email-order-icon" aria-hidden="true">✉</span>
              </a>

              <a
                href={buildWhatsAppUrl(contact.whatsappNumber, artwork.title)}
                target="_blank"
                rel="noreferrer"
                className="chat-order-btn"
                data-node-id="33:607"
              >
                <span>chat and order</span>
                <img src={whatsappIcon} alt="WhatsApp" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <img className="detail-orb" src={ellipse5} alt="" aria-hidden="true" />
    </div>
  );
}
