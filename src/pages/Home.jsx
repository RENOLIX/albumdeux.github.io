import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Hero from '../hero/Hero.jsx'
import { ALBUMS, getAlbum } from '../data/albums.js'
import ProductRail from '../components/ProductRail.jsx'
import { scrollToSection } from '../lib/scroll.js'

const CLOSING = ['carrousel', 'arabesque', 'ourson'].map((id) => ALBUMS.find((a) => a.id === id)).filter(Boolean)

const byId = (ids) => ids.map(getAlbum).filter(Boolean)
const TRENDS = byId(['classique-dore', 'carrousel', 'super-heros', 'fenetre-ivoire', 'ourson', 'arabesque', 'croco-rose', 'princesse', 'premier-garcon', 'mariee-tresse'])
const KIDS = byId(['super-heros', 'princesse', 'carrousel', 'ourson', 'premier-garcon', 'photos-mosaique'])
const WEDDING = byId(['mariee-tresse', 'fenetre-ivoire', 'classique-dore', 'arabesque', 'croco-blanc', 'croco-rose', 'croco-rouge', 'papier-photo'])

export default function Home() {
  const { state } = useLocation()

  useEffect(() => {
    if (state?.scrollTo) {
      const id = state.scrollTo
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(id, true)))
    }
  }, [state])

  return (
    <>
      <Hero />

      <main id="contenu">
        <ProductRail id="albums" title="Les tendances" albums={TRENDS} />
        <ProductRail id="enfants" title="Enfants & naissance" albums={KIDS} />
        <ProductRail id="mariage" title="Mariage & classiques" albums={WEDDING} />

        <section id="etapes" className="section steps" aria-labelledby="etapes-title">
          <h2 id="etapes-title" className="display">Comment ça marche</h2>
          <ol className="route">
            <li>
              <span className="route-n">1</span>
              <h3>Choisir</h3>
              <p>Parcourez la galerie et ouvrez l'album qui vous plaît pour voir ses caractéristiques.</p>
            </li>
            <li>
              <span className="route-n">2</span>
              <h3>Commander</h3>
              <p>Ajoutez-le au panier, choisissez la quantité, puis passez commande.</p>
            </li>
            <li>
              <span className="route-n">3</span>
              <h3>Remplir</h3>
              <p>Recevez votre album et glissez-y vos photos. Il ne reste plus qu'à le feuilleter.</p>
            </li>
          </ol>
        </section>

        <section className="closing" aria-labelledby="closing-title">
          <div className="closing-card">
            <div className="closing-blobs" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="closing-copy">
              <h2 id="closing-title" className="display">Vos souvenirs méritent mieux qu'un téléphone.</h2>
              <p>Choisissez votre album, commandez en quelques minutes et recevez-le chez vous.</p>
              <div className="closing-actions">
                <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
                  Voir les albums
                </button>
                <Link to="/contact" className="closing-link">
                  Nous contacter
                </Link>
              </div>
            </div>
            <div className="closing-stack" aria-hidden="true">
              {CLOSING.map((a) => (
                <img key={a.id} src={a.image.srcSm} width={a.image.w} height={a.image.h} alt="" loading="lazy" decoding="async" draggable="false" />
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
