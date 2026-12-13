import { Link } from 'react-router-dom'
import { ALBUMS, getAlbum, formatPrice } from '../data/albums.js'
import { scrollToSection } from '../lib/scroll.js'

// Vitrine du hero : trois albums debout, comme sur un présentoir.
const SIDE_L = getAlbum('carrousel')
const CENTER = getAlbum('classique-dore')
const SIDE_R = getAlbum('ourson')
const FROM = Math.min(...ALBUMS.map((a) => a.price))

function Shot({ album, className, full }) {
  const im = album.image
  return (
    <img
      className={`showcase-album ${className}`}
      src={full ? im.src : im.srcSm}
      width={im.w}
      height={im.h}
      alt=""
      decoding="async"
      fetchPriority={full ? 'high' : undefined}
      draggable="false"
    />
  )
}

export default function Hero() {
  return (
    <section className="hero shop-hero" aria-labelledby="hero-title">
      <div className="shop-hero-bg" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="shop-hero-inner">
        <div className="shop-hero-copy">
          <p className="shop-hero-kicker">Albums photo · Livraison en Algérie</p>
          <h1 id="hero-title" className="shop-hero-title">
            Vos plus belles photos méritent un vrai album.
          </h1>
          <p className="shop-hero-lede">
            Mariage, naissance, enfance ou souvenirs de famille : choisissez l'album qui gardera vos photos. Livré
            chez vous, payé à la livraison.
          </p>
          <div className="shop-hero-actions">
            <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
              Voir les albums
            </button>
            <Link to="/contact" className="shop-hero-link">
              Une question ? Écrivez-nous
            </Link>
          </div>
          <ul className="shop-hero-facts">
            <li>
              <strong>{ALBUMS.length}</strong> modèles
            </li>
            <li>
              <strong>58</strong> wilayas livrées
            </li>
            <li>
              Dès <strong>{formatPrice(FROM)}</strong>
            </li>
          </ul>
        </div>

        <div className="showcase">
          <div className="showcase-stage" aria-hidden="true">
            <Shot album={SIDE_L} className="is-left" />
            <Shot album={SIDE_R} className="is-right" />
            <Shot album={CENTER} className="is-center" full />
            <span className="showcase-floor" />
          </div>
          <Link to={`/album/${CENTER.id}`} className="showcase-tag">
            <span className="showcase-tag-name">{CENTER.name}</span>
            <span className="showcase-tag-price">{formatPrice(CENTER.price)}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
