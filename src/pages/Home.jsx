import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../hero/Hero.jsx'
import { getAlbum, KIDS_CATEGORIES } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import ProductRail from '../components/ProductRail.jsx'
import { scrollToSection } from '../lib/scroll.js'

const OCCASIONS = [
  { title: 'Pour les enfants', text: 'Couvertures illustrées et colorées pour ranger les photos d\'enfance.', album: getAlbum('super-heros'), tone: '#dcebf7', target: 'enfants' },
  { title: 'Pour la naissance', text: 'Des albums tout doux pour suivre bébé, mois après mois.', album: getAlbum('ourson'), tone: '#f9e0e7', target: 'enfants' },
  { title: 'Pour le mariage', text: 'Fenêtre photo, ivoire et dorures pour le plus beau jour.', album: getAlbum('fenetre-ivoire'), tone: '#f3ecdf', target: 'mariage' },
]


export default function Home() {
  const { state } = useLocation()
  const { albums } = useCatalog()
  const trends = albums.filter((a) => a.trend)
  const kids = albums.filter((a) => KIDS_CATEGORIES.includes(a.category))
  const others = albums.filter((a) => !KIDS_CATEGORIES.includes(a.category))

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
        <ProductRail id="albums" title="Les tendances" albums={trends} />
        <ProductRail id="enfants" title="Enfants & naissance" albums={kids} />
        <ProductRail id="mariage" title="Mariage & classiques" albums={others} />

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

        <section className="occasions" aria-labelledby="occasions-title">
          <h2 id="occasions-title" className="rail-title">
            Un album pour chaque occasion
          </h2>
          <div className="occasions-grid">
            {OCCASIONS.map((o) => (
              <article key={o.title} className="occasion" style={{ '--tone': o.tone }}>
                <div className="occasion-visual" aria-hidden="true">
                  <img src={o.album.image.srcSm} width={o.album.image.w} height={o.album.image.h} alt="" loading="lazy" decoding="async" draggable="false" />
                </div>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <button type="button" className="occasion-btn" onClick={() => scrollToSection(o.target)}>
                  Découvrir
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
