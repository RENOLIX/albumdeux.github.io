import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cartonInfo } from '../data/albums.js'
import { useCart } from '../store/cart.jsx'
import AlbumImage from './AlbumImage.jsx'

/* Favoris : gardés sur l'appareil (localStorage). */
const FAV_KEY = 'sublimax.favoris.v1'
const readFavs = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'))
  } catch {
    return new Set()
  }
}
const listeners = new Set()
function useFavorite(id) {
  const [on, setOn] = useState(() => readFavs().has(id))
  useEffect(() => {
    const sync = () => setOn(readFavs().has(id))
    listeners.add(sync)
    return () => listeners.delete(sync)
  }, [id])
  const toggle = () => {
    const favs = readFavs()
    favs.has(id) ? favs.delete(id) : favs.add(id)
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favs]))
    } catch {
      /* stockage indisponible : on ignore */
    }
    listeners.forEach((fn) => fn())
  }
  return [on, toggle]
}

function Heart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  )
}

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}

function ProductCard({ album }) {
  const { add, setOpen } = useCart()
  const [fav, toggleFav] = useFavorite(album.id)
  const href = `/album/${album.id}`
  return (
    <article className="product">
      <Link to={href} className="product-img" tabIndex={-1} aria-hidden="true">
        <AlbumImage album={album} loading="lazy" decoding="async" />
      </Link>
      <div className="product-price-row">
        <span className="product-carton">{cartonInfo(album)}</span>
        <button
          type="button"
          className={`product-fav${fav ? ' is-on' : ''}`}
          aria-pressed={fav}
          aria-label={`${fav ? 'Retirer' : 'Ajouter'} l'${album.name} ${fav ? 'des' : 'aux'} favoris`}
          onClick={toggleFav}
        >
          <Heart filled={fav} />
        </button>
      </div>
      <span className="product-cat">{album.category}</span>
      <Link to={href} className="product-name">
        {album.name}
      </Link>
      <button
        type="button"
        className="product-buy"
        disabled={album.soldOut}
        onClick={() => {
          add({ albumId: album.id, qty: 1 })
          setOpen(true)
        }}
      >
        {album.soldOut ? 'Épuisé' : 'Ajouter au panier'}
      </button>
    </article>
  )
}

export default function ProductRail({ id, title, albums }) {
  if (!albums.length) return null
  return <Rail id={id} title={title} albums={albums} />
}

function Rail({ id, title, albums }) {
  const rail = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = rail.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const go = (dir) => {
    const el = rail.current
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <section id={id} className="rail-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="rail-title">
        {title}
      </h2>
      <div className="rail-wrap">
        <button type="button" className="rail-arrow is-prev" onClick={() => go(-1)} disabled={edges.start} aria-label="Produits précédents">
          <Chevron dir={-1} />
        </button>
        <div className="rail" ref={rail} onScroll={update}>
          {albums.map((a) => (
            <ProductCard key={a.id} album={a} />
          ))}
        </div>
        <button type="button" className="rail-arrow is-next" onClick={() => go(1)} disabled={edges.end} aria-label="Produits suivants">
          <Chevron dir={1} />
        </button>
      </div>
    </section>
  )
}
