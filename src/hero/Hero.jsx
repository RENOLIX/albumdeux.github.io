import { Link } from 'react-router-dom'
import { getAlbum } from '../data/albums.js'
import IMAGES from '../data/albums-images.json'
import { scrollToSection } from '../lib/scroll.js'

// Vitrine du hero : trois albums debout, comme sur un présentoir.
const SIDE_L = getAlbum('carrousel')
// Au centre : l'album de mariage (photo du mur du fond du site 1, pas vendu au catalogue).
const WEDDING = IMAGES['11']
const SIDE_R = getAlbum('ourson')

function Shot({ album, className }) {
  const im = album.image
  return <img className={`showcase-album ${className}`} src={im.srcSm} width={im.w} height={im.h} alt="" decoding="async" draggable="false" />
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
        </div>

        <div className="showcase">
          <div className="showcase-stage" aria-hidden="true">
            <Shot album={SIDE_L} className="is-left" />
            <Shot album={SIDE_R} className="is-right" />
            <img
              className="showcase-album is-center"
              src={import.meta.env.BASE_URL + WEDDING.src}
              width={WEDDING.w}
              height={WEDDING.h}
              alt=""
              decoding="async"
              fetchPriority="high"
              draggable="false"
            />
            <span className="showcase-floor" />
          </div>
        </div>
      </div>
    </section>
  )
}
