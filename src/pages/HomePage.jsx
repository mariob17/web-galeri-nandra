import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGallery } from '../context/GalleryContext';
import heroCircles from '../assets/figma/hero-circles.svg';
import heroCharacter from '../assets/figma/hero-character.png';
import waveSection from '../assets/figma/wave-section.svg';
import arrowLeft from '../assets/figma/arrow-left.svg';
import arrowRight from '../assets/figma/arrow-right.svg';
import instagramIcon from '../assets/figma/instagram-icon.png';
import genmushinraLogo from '../assets/figma/genmushinra-logo.png';

export default function HomePage() {
  const navigate = useNavigate();
  const { artworks, contact } = useGallery();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  const published = artworks.filter((a) => a.status === 'Published');
  const featuredList = published.filter((a) => a.featured);
  const carouselSource = featuredList.length > 0 ? featuredList : published;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (carouselSource.length < 2 || isCarouselPaused) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % carouselSource.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [carouselSource.length, isCarouselPaused]);

  const visibleSlots = Array.from({ length: Math.min(7, carouselSource.length) }, (_, offset) => {
    const idx = (activeIndex + offset) % carouselSource.length;
    return { artwork: carouselSource[idx], slot: offset };
  });

  const handlePrev = () => {
    if (carouselSource.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + carouselSource.length) % carouselSource.length);
  };

  const handleNext = () => {
    if (carouselSource.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % carouselSource.length);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-page" data-node-id="1:2">
      <header className={`home-navbar${isScrolled ? ' is-scrolled' : ''}`} data-node-id="96:269">
        <div className="home-navbar-inner">
          <Link to="/" className="home-brand" data-node-id="2:74">
            <img className="home-brand-logo" src={genmushinraLogo} alt="" />
            Genmushinra
          </Link>
          <nav className="home-nav-links" data-node-id="33:615">
            <button
              type="button"
              className="home-nav-link"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              home
            </button>
            <button type="button" className="home-nav-link" onClick={() => scrollToSection('about')}>
              about
            </button>
            <Link to="/collection" className="home-nav-link">
              order
            </Link>
            <button type="button" className="home-nav-link" onClick={() => scrollToSection('contact')}>
              contact
            </button>
          </nav>
        </div>
      </header>

      <section className="home-hero-wrapper">
        <div className="home-hero-copy">
          <h1 className="home-hero-title" data-node-id="1:5">
            Special artwork for you and your idol
          </h1>
          <p className="home-hero-subtitle" data-node-id="1:6">
            Cartoon &amp; anime illustration by Genmu
          </p>
          <button
            type="button"
            className="explore-btn"
            data-node-id="21:252"
            onClick={() => navigate('/collection')}
          >
            explore collection
          </button>
        </div>

        <div className="home-hero-visual" aria-hidden="true">
          <img className="home-hero-circles" src={heroCircles} alt="" />
          <div className="home-hero-character-box" data-node-id="1:65">
            <img className="home-hero-character-img" src={heroCharacter} alt="" />
          </div>
        </div>
      </section>

      <section className="home-dark-band">
        <div className="home-wave-wrap">
          <img className="home-wave-svg" src={waveSection} alt="" aria-hidden="true" />
        </div>

        <div className="home-dark-content">
          <h2 className="best-work-heading" data-node-id="1:14">
            best work
          </h2>

          <div
            className="carousel-stage"
            data-node-id="83:225"
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
            onFocusCapture={() => setIsCarouselPaused(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsCarouselPaused(false);
              }
            }}
          >
            <button
              type="button"
              className="carousel-arrow prev"
              onClick={handlePrev}
              aria-label="Previous artwork"
            >
              <img src={arrowLeft} alt="" />
            </button>

            {visibleSlots.map(({ artwork, slot }) => (
              <button
                key={artwork.id}
                type="button"
                className={`carousel-card slot-${slot}`}
                onClick={() => {
                  if (slot === 0) {
                    navigate(`/artwork/${artwork.id}`);
                  } else {
                    setActiveIndex((prev) => (prev + slot) % carouselSource.length);
                  }
                }}
                aria-label={artwork.title}
              >
                <img src={artwork.image} alt={artwork.title} />
                <span className="carousel-card-overlay" aria-hidden="true" />
              </button>
            ))}

            <button
              type="button"
              className="carousel-arrow next"
              onClick={handleNext}
              aria-label="Next artwork"
            >
              <img src={arrowRight} alt="" />
            </button>
          </div>

          <div id="about" className="about-section">
            <h2 className="about-heading" data-node-id="24:532">
              about me
            </h2>
            <p className="about-body" data-node-id="24:546">
              {contact.aboutUs}
            </p>
          </div>

          <footer id="contact" className="home-footer">
            <a
              href={contact.xUrl || 'https://x.com/genmushinra'}
              target="_blank"
              rel="noreferrer"
              className="social-link"
              aria-label="Genmushinra on X"
            >
              <span className="social-link-label">X</span>
              <span>@genmushinra</span>
            </a>
            <a
              href={contact.instagramUrl || 'https://instagram.com/genmushinra'}
              target="_blank"
              rel="noreferrer"
              className="social-link"
              data-node-id="56:29"
            >
              <img className="instagram-icon" src={instagramIcon} alt="Instagram" />
              <span>{contact.instagramHandle || '@/genmushinra'}</span>
            </a>
            <a className="social-link" href="mailto:genmushinra@gmail.com">
              <span>Email</span>
              <span>genmushinra@gmail.com</span>
            </a>
          </footer>
        </div>
      </section>
    </div>
  );
}
