import { usePhoto } from '../lib/photos.js'

/** Photo d'un album : petite (vignettes, rayons) ou grande (fiche produit). */
export default function AlbumImage({ album, large = false, ...rest }) {
  const src = usePhoto(large ? album.image.src : album.image.srcSm)
  if (!src) return <span className={`img-wait ${rest.className || ''}`.trim()} aria-hidden="true" />
  return <img src={src} width={album.image.w} height={album.image.h} alt="" draggable="false" {...rest} />
}
