import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGallery } from '../context/GalleryContext';
import heroCircles from '../assets/figma/hero-circles.svg';
import heroCharacter from '../assets/figma/hero-character.png';
import waveSection from '../assets/figma/wave-section.svg';
import arrowLeft from '../assets/figma/arrow-left.svg';
import arrowRight from '../assets/figma/arrow-right.svg';
import instagramIcon from '../assets/figma/instagram-icon.png';

export default function HomePage() {
  const navigate = useNavigate();
  const { artworks, contact } = useGallery();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  const published = artworks.filter((a) => a.status === 'Published');
  const featuredList = published.filter((a) => a.featured);
  const carouselSource = featuredList.length > 0 ? featuredList : published;

  useEffect(() => {
    const handleResize = () => setIsMobileViewport(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (activeIndex >= carouselSource.length && carouselSource.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, carouselSource.length]);

  useEffect(() => {
    if (carouselSource.length < 2 || isCarouselPaused) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % carouselSource.length);
    }, 3800);

    return () => window.clearInterval(timer);
  }, [carouselSource.length, isCarouselPaused]);

  const totalCards = carouselSource.length;
  const activeCenterX = isMobileViewport
    ? 720
    : totalCards <= 1
      ? 720
      : 230 + (activeIndex / (totalCards - 1)) * (1210 - 230);

  const getCardStyle = (index) => {
    const offset = index - activeIndex;
    const distance = Math.abs(offset);

    let centerX = activeCenterX;
    if (isMobileViewport) {
      centerX = 720 + offset * 340;
    } else if (offset < 0) {
      const leftStep = Math.min(185, (activeCenterX - 95) / Math.max(1, activeIndex));
      centerX = activeCenterX + offset * leftStep;
    } else if (offset > 0) {
      const rightCount = totalCards - 1 - activeIndex;
      const rightStep = Math.min(185, (1345 - activeCenterX) / Math.max(1, rightCount));
      centerX = activeCenterX + offset * rightStep;
    }

    const scales = [1, 0.78, 0.7, 0.63, 0.57];
    const scale = scales[Math.min(distance, scales.length - 1)];
    const zIndex = Math.max(1, 20 - distance);

    return {
      left: `${(centerX / 1440) * 100}%`,
      zIndex,
      transform: `translate(-50%, -50%) scale(${scale})`,
    };
  };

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
            GENMUSHINRA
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

            {carouselSource.map((artwork, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={artwork.id}
                  type="button"
                  className={`carousel-card${isActive ? ' is-active' : ''}`}
                  style={getCardStyle(index)}
                  onClick={() => {
                    if (isActive) {
                      navigate(`/artwork/${artwork.id}`);
                    } else {
                      setActiveIndex(index);
                    }
                  }}
                  aria-label={artwork.title}
                >
                  <img src={artwork.image} alt={artwork.title} />
                  <span className="carousel-card-overlay" aria-hidden="true" />
                </button>
              );
            })}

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
              <span className="contact-email-icon" aria-hidden="true">✉</span>
              <span>genmushinra@gmail.com</span>
            </a>
          </footer>
        </div>
      </section>
    </div>
  );
}
