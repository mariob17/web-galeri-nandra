import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGallery } from '../context/GalleryContext';
import { ARTWORK_CATEGORIES } from '../data/initialData';
import backCircle from '../assets/figma/back-circle.svg';

const COLLECTION_LETTERS = [
  { char: 'C', transform: 'rotate(4.83deg) skewX(2.22deg) translateY(6px)' },
  { char: 'O', transform: 'rotate(-19.38deg) skewX(-4.49deg) translateY(-4px)' },
  { char: 'L', transform: 'rotate(8.05deg) skewX(4.33deg) translateY(5px)' },
  { char: 'L', transform: 'rotate(-15.06deg) skewX(-4.53deg) translateY(-4px)' },
  { char: 'E', transform: 'rotate(7.23deg) skewX(1.86deg) translateY(5px)' },
  { char: 'C', transform: 'rotate(-14.39deg) skewX(-4.7deg) translateY(-3px)' },
  { char: 'T', transform: 'rotate(8.71deg) skewX(2.81deg) translateY(5px)' },
  { char: 'I', transform: 'rotate(-11.47deg) skewX(-3.04deg) translateY(-2px)' },
  { char: 'O', transform: 'rotate(11.98deg) skewX(3.71deg) translateY(5px)' },
  { char: 'N', transform: 'rotate(-14.96deg) skewX(-4.13deg) translateY(-2px)' },
];

export default function CollectionPage() {
  const navigate = useNavigate();
  const { artworks } = useGallery();
  const [selectedCategory, setSelectedCategory] = useState('All work');

  const publishedArtworks = useMemo(
    () => artworks.filter((item) => item.status === 'Published'),
    [artworks]
  );

  const filteredArtworks = useMemo(() => {
    if (selectedCategory === 'All work') {
      return publishedArtworks;
    }
    return publishedArtworks.filter(
      (item) => item.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [publishedArtworks, selectedCategory]);

  return (
    <div className="collection-page" data-node-id="1:15">
      <div className="collection-container">
        <header className="collection-header">
          <div className="collection-wordmark" data-node-id="24:577" aria-label="COLLECTION">
            {COLLECTION_LETTERS.map((item, idx) => (
              <span
                key={idx}
                className="collection-letter"
                style={{ transform: item.transform }}
              >
                {item.char}
              </span>
            ))}
          </div>
        </header>

        <div className="collection-controls">
          <button
            type="button"
            className="collection-back-btn"
            data-node-id="29:587"
            onClick={() => navigate('/')}
            aria-label="Back to home"
          >
            <img src={backCircle} alt="" />
          </button>

          <div className="collection-pills">
            {['All work', ...ARTWORK_CATEGORIES].map((category) => (
              <button
                key={category}
                type="button"
                className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredArtworks.length === 0 ? (
          <div className="collection-empty">
            No published artworks found in this category yet.
          </div>
        ) : (
          <div className="collection-masonry">
            {filteredArtworks.map((artwork) => (
              <Link
                key={artwork.id}
                to={`/artwork/${artwork.id}`}
                className="collection-tile"
              >
                <span className="collection-image">
                  <img src={artwork.image} alt={artwork.title} />
                </span>
                <span className="collection-title">{artwork.title}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
