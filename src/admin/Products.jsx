import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORY_LIST, formatPrice } from '../data/albums.js'
import { deletePhoto, deleteProduct, reorderProducts, saveProduct, seedCatalog, uploadPhoto, useCollection } from './data.js'
import { Btn, ConfirmBtn, Empty, Field, PageHead, SearchBox, Select, Sheet, useToast } from './kit.jsx'
import { Icon } from './icons.jsx'
import { useSession } from './session.jsx'
import Thumb from './Thumb.jsx'

const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name).localeCompare(String(b.name))

export default function Products() {
  const { items, loading, error } = useCollection('products')
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [state, setState] = useState('')
  const [seeding, setSeeding] = useState(false)
  const toast = useToast()
  const editing = params.get('p')
  const open = (id) => setParams(id ? { p: id } : {})

  const products = useMemo(() => [...items].sort(byOrder), [items])
  const categories = useMemo(() => [...new Set([...CATEGORY_LIST, ...products.map((p) => p.category).filter(Boolean)])], [products])

  const list = products.filter((p) => {
    if (cat && p.category !== cat) return false
    if (state === 'online' && p.visible === false) return false
    if (state === 'offline' && p.visible !== false) return false
    if (state === 'out' && !p.soldOut) return false
    if (state === 'trend' && !p.trend) return false
    if (q) {
      const hay = `${p.name} ${p.tagline} ${p.description} ${p.category}`.toLowerCase()
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
    }
    return true
  })
  const filtered = q || cat || state

  const seed = async () => {
    setSeeding(true)
    try {
      await seedCatalog()
      toast('Les albums du site sont dans le catalogue : vous pouvez les modifier.')
    } catch {
      toast('Import impossible. Vérifiez la connexion et réessayez.', 'error')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="apage">
      <PageHead title="Albums" sub={loading ? 'Chargement…' : `${products.length} album${products.length > 1 ? 's' : ''} au catalogue · ${products.filter((p) => p.visible !== false).length} en ligne`}>
        <Btn icon="plus" onClick={() => open('nouveau')}>Ajouter un album</Btn>
      </PageHead>

      <div className="afilters">
        <SearchBox value={q} onChange={setQ} placeholder="Rechercher un album…" />
        <Select value={cat} onChange={setCat} label="Catégorie">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={state} onChange={setState} label="État">
          <option value="">Tous les états</option>
          <option value="online">En ligne</option>
          <option value="offline">Masqués</option>
          <option value="out">Épuisés</option>
          <option value="trend">Dans « Les tendances »</option>
        </Select>
      </div>

      {error ? (
        <Empty icon="alert" title="Impossible de lire le catalogue">Vérifiez la connexion internet, puis rechargez la page.</Empty>
      ) : loading ? (
        <div className="avitrine" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="apiece apiece--skel"><span className="askel askel--photo" /><span className="askel askel--line" /><span className="askel askel--short" /></div>)}
        </div>
      ) : list.length === 0 ? (
        filtered
          ? <Empty icon="search" title="Aucun album ne correspond" action={<Btn variant="line" onClick={() => { setQ(''); setCat(''); setState('') }}>Effacer les filtres</Btn>}>Essayez une autre recherche ou un autre filtre.</Empty>
          : (
            <Empty icon="package" title="Le catalogue est vide"
              action={(
                <div className="aempty__acts">
                  <Btn icon="check" busy={seeding} onClick={seed}>Importer les albums du site</Btn>
                  <Btn variant="line" icon="plus" onClick={() => open('nouveau')}>Ajouter un album</Btn>
                </div>
              )}>
              Importez les albums déjà affichés sur le site pour pouvoir changer leurs prix, photos et textes.
            </Empty>
          )
      ) : (
        <ul className="avitrine">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" className={`apiece${p.visible === false ? ' is-off' : ''}`} onClick={() => open(p.id)}>
                <span className="apiece__photo">
                  <Thumb path={p.imageSm || p.image} />
                  <span className="apiece__tags">
                    {p.visible === false && <span className="apill apill--paper">Masqué</span>}
                    {p.soldOut && <span className="apill apill--brick">Épuisé</span>}
                    {p.trend && <span className="apill apill--amber">Tendance</span>}
                  </span>
                </span>
                <span className="apiece__meta">
                  <small>{p.category || 'Sans catégorie'}</small>
                  <b>{p.name}</b>
                  <span className="apiece__line">
                    <span className="num">{formatPrice(p.price || 0)}</span>
                    <span className="apiece__stock">Modifier</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ProductEditor
          key={editing}
          productId={editing === 'nouveau' ? null : editing}
          product={editing === 'nouveau' ? null : products.find((p) => p.id === editing)}
          loading={loading}
          products={products}
          categories={categories}
          onClose={() => open(null)}
        />
      )}
    </div>
  )
}

const blank = (n) => ({
  name: '', tagline: '', description: '', specs: '', price: '', category: CATEGORY_LIST[0],
  visible: true, soldOut: false, trend: false, image: '', imageSm: '', w: 0, h: 0, position: n + 1,
})
const toForm = (p, i) => ({
  name: p.name || '', tagline: p.tagline || '', description: p.description || '',
  specs: (p.specs || []).join('\n'), price: String(p.price ?? ''), category: p.category || CATEGORY_LIST[0],
  visible: p.visible !== false, soldOut: Boolean(p.soldOut), trend: Boolean(p.trend),
  image: p.image || '', imageSm: p.imageSm || p.image || '', w: p.w || 0, h: p.h || 0, position: i + 1,
})

function ProductEditor({ productId, product, loading, products, categories, onClose }) {
  const { me } = useSession()
  const toast = useToast()
  const index = productId ? products.findIndex((p) => p.id === productId) : -1
  const [f, setF] = useState(() => (product ? toForm(product, index) : blank(products.length)))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState('')
  const [dirty, setDirty] = useState(false)
  const uploaded = useRef([]) // photos envoyées pendant cette édition (supprimées si on annule)
  const fileRef = useRef(null)

  useEffect(() => {
    if (product && !dirty) setF(toForm(product, index))
  }, [product]) // eslint-disable-line react-hooks/exhaustive-deps

  if (productId && !product) {
    return (
      <Sheet open title="Album" onClose={onClose}>
        {loading ? <p className="afield__hint">Chargement…</p> : <Empty icon="package" title="Album introuvable">Il a peut-être été supprimé.</Empty>}
      </Sheet>
    )
  }

  const set = (k, v) => {
    setF((x) => ({ ...x, [k]: v }))
    setDirty(true)
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const pick = async (file) => {
    if (!file) return
    setBusy('photo')
    try {
      const { id, w, h } = await uploadPhoto(file, me?.uid)
      uploaded.current.push(id)
      setF((x) => ({ ...x, image: id, imageSm: id, w, h }))
      setDirty(true)
      setErrors((e) => ({ ...e, image: undefined }))
    } catch (err) {
      toast(err?.message === 'too-big' ? 'Photo trop lourde, même compressée. Essayez une autre photo.'
        : err?.message === 'not-image' ? 'Ce fichier n’est pas une photo.' : 'Photo non envoyée. Vérifiez la connexion et réessayez.', 'error')
    } finally {
      setBusy('')
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const close = () => {
    // Photos envoyées mais pas gardées : on les efface pour ne pas encombrer la base.
    uploaded.current.filter((id) => id !== product?.image).forEach((id) => deletePhoto(id))
    onClose()
  }

  const save = async (e) => {
    e?.preventDefault()
    const er = {}
    if (f.name.trim().length < 2) er.name = 'Indiquez le nom de l’album.'
    const price = Math.round(Number(String(f.price).replace(/\s/g, '')))
    if (!Number.isFinite(price) || price <= 0) er.price = 'Indiquez un prix en dinars (ex. 2500).'
    if (!f.image) er.image = 'Ajoutez une photo de l’album.'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy('save')
    const data = {
      name: f.name.trim(),
      tagline: f.tagline.trim(),
      description: f.description.trim(),
      specs: f.specs.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 12),
      price,
      category: f.category,
      visible: f.visible,
      soldOut: f.soldOut,
      trend: f.trend,
      image: f.image,
      imageSm: f.imageSm || f.image,
      w: f.w || 1000,
      h: f.h || 1200,
      order: product?.order ?? products.length,
    }
    try {
      const id = await saveProduct(productId, data, me, products.map((p) => p.id))
      // Nouvelle position : on renumérote la liste entière (1 = premier affiché).
      const others = products.filter((p) => p.id !== id)
      const pos = Math.min(Math.max(1, Number(f.position) || 1), others.length + 1) - 1
      const next = [...others.slice(0, pos), { id }, ...others.slice(pos)]
      if (next.some((p, i) => (p.id === id ? data.order : products.find((x) => x.id === p.id)?.order) !== i)) {
        await reorderProducts(next).catch(() => {})
      }
      if (product?.image && product.image !== f.image) await deletePhoto(product.image)
      uploaded.current.filter((x) => x !== f.image).forEach((x) => deletePhoto(x))
      uploaded.current = []
      toast(productId ? 'Album enregistré : le site est à jour.' : 'Album ajouté au site.')
      onClose()
    } catch {
      toast('Enregistrement impossible. Vérifiez la connexion et réessayez.', 'error')
      setBusy('')
    }
  }

  const remove = async () => {
    setBusy('delete')
    try {
      await deleteProduct(product)
      toast('Album supprimé du site.')
      onClose()
    } catch {
      toast('Suppression impossible.', 'error')
      setBusy('')
    }
  }

  const count = productId ? products.length : products.length + 1

  return (
    <Sheet open wide onClose={close} locked={busy === 'save' || busy === 'delete'}
      title={productId ? product.name : 'Nouvel album'}
      sub={productId ? `Page du site : /album/${productId}` : 'Il apparaît sur le site dès l’enregistrement.'}
      footer={(
        <>
          {productId && <ConfirmBtn onConfirm={remove} busy={busy === 'delete'} confirmLabel="Oui, supprimer l’album">Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          <Btn variant="line" onClick={close} disabled={busy === 'save'}>Annuler</Btn>
          <Btn icon="check" busy={busy === 'save'} disabled={busy === 'photo'} onClick={save}>{productId ? 'Enregistrer' : 'Ajouter l’album'}</Btn>
        </>
      )}>
      <form className="aform" onSubmit={save} noValidate>
        <section className="aform__block">
          <span className="afield__label">Photo</span>
          <div className="aprod-photo">
            <figure className={`aphoto${f.image ? '' : ' aphoto--up'}`}>
              {busy === 'photo' ? <span className="aphoto__spin abtn__spin" aria-label="Envoi de la photo…" />
                : f.image ? <Thumb path={f.imageSm || f.image} alt="Photo de l’album" /> : <Icon name="image" size={28} stroke={1.3} />}
            </figure>
            <div className="aprod-photo__side">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
              <Btn variant="line" icon="imagePlus" busy={busy === 'photo'} onClick={() => fileRef.current?.click()}>
                {f.image ? 'Changer la photo' : 'Ajouter une photo'}
              </Btn>
              <p className="afield__hint">Album seul, sur fond blanc de préférence. La photo est compressée automatiquement.</p>
              {errors.image && <p className="afield__error" role="alert">{errors.image}</p>}
            </div>
          </div>
        </section>

        <section className="aform__block">
          <Field label="Nom de l’album" error={errors.name}>
            {(id) => <input id={id} className="ainput" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex. Album Ourson" maxLength={80} />}
          </Field>
          <div className="agrid2">
            <Field label="Prix" error={errors.price}>
              {(id) => (
                <label className="ainput-unit">
                  <input id={id} className="ainput num" inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value.replace(/[^\d]/g, ''))} placeholder="2500" />
                  <span>DA</span>
                </label>
              )}
            </Field>
            <Field label="Catégorie" hint="« Enfants » et « Naissance » vont dans le rayon Enfants ; les autres dans Mariage & classiques.">
              {(id) => (
                <span className="aselect aselect--field">
                  <select id={id} value={f.category} onChange={(e) => set('category', e.target.value)}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Icon name="chevronDown" size={15} />
                </span>
              )}
            </Field>
          </div>
          <Field label="Accroche" optional hint="Une ligne sous le nom, sur la page de l’album.">
            {(id) => <input id={id} className="ainput" value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Ex. Ourson, cœur rose et ruban." maxLength={120} />}
          </Field>
          <Field label="Description" optional>
            {(id) => <textarea id={id} className="ainput" rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={1200} />}
          </Field>
          <Field label="Caractéristiques" optional hint="Une par ligne. Ex. 300 photos, Couverture rigide…">
            {(id) => <textarea id={id} className="ainput" rows={3} value={f.specs} onChange={(e) => set('specs', e.target.value)} />}
          </Field>
        </section>

        <section className="aform__block">
          <div className="aswitches">
            <label className="aswitch">
              <input type="checkbox" checked={f.visible} onChange={(e) => set('visible', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> En ligne sur le site
            </label>
            <label className="aswitch">
              <input type="checkbox" checked={f.soldOut} onChange={(e) => set('soldOut', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> Épuisé (visible, mais pas commandable)
            </label>
            <label className="aswitch">
              <input type="checkbox" checked={f.trend} onChange={(e) => set('trend', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> Dans le rayon « Les tendances »
            </label>
          </div>
          <Field label="Position d’affichage" hint={`1 = affiché en premier dans les rayons (sur ${count}).`}>
            {(id) => (
              <span className="aselect aselect--field aprod-pos">
                <select id={id} value={f.position} onChange={(e) => set('position', Number(e.target.value))}>
                  {Array.from({ length: count }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                </select>
                <Icon name="chevronDown" size={15} />
              </span>
            )}
          </Field>
        </section>
      </form>
    </Sheet>
  )
}
