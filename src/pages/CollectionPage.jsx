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

const STAGGERED_ASPECTS = [
  '182 / 275',
  '272 / 196',
  '330 / 196',
  '226 / 308',
  '218 / 310',
  '181 / 231',
  '210 / 293',
  '190 / 221',
  '175 / 265',
  '255 / 183',
  '266 / 158',
  '200 / 273',
  '215 / 306',
  '191 / 243',
  '235 / 328',
  '198 / 231',
  '166 / 252',
  '284 / 205',
  '342 / 203',
  '178 / 244',
  '147 / 210',
  '221 / 282',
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

  // Expand to match the rich 22-tile staggered gallery layout when viewing All work
  const displayTiles = useMemo(() => {
    if (filteredArtworks.length === 0) return [];
    if (selectedCategory === 'All work' && filteredArtworks.length < 22) {
      return Array.from({ length: 22 }, (_, i) => ({
        artwork: filteredArtworks[i % filteredArtworks.length],
        aspectRatio: STAGGERED_ASPECTS[i % STAGGERED_ASPECTS.length],
        key: `${filteredArtworks[i % filteredArtworks.length].id}-${i}`,
      }));
    }
    return filteredArtworks.map((artwork, i) => ({
      artwork,
      aspectRatio: STAGGERED_ASPECTS[i % STAGGERED_ASPECTS.length],
      key: artwork.id,
    }));
  }, [filteredArtworks, selectedCategory]);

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

        {displayTiles.length === 0 ? (
          <div className="collection-empty">
            No published artworks found in this category yet.
          </div>
        ) : (
          <div className="collection-masonry">
            {displayTiles.map(({ artwork, aspectRatio, key }) => (
              <Link
                key={key}
                to={`/artwork/${artwork.id}`}
                className="collection-tile"
              >
                <span className="collection-image" style={{ aspectRatio }}>
                  <img src={artwork.image} alt="" />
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
