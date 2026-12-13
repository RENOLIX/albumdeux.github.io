# Sublimax — version 2 (albumdeux)

Copie de la boutique Sublimax avec un autre accueil : un hero « vitrine » (trois albums sur un présentoir, sans 3D) et des rayons de produits défilants (titre centré, fiches carrées, prix, favori, catégorie, bouton « Ajouter au panier »).

En ligne : https://renolix.github.io/albumdeux.github.io/

- Rayons de l'accueil : listes TRENDS, KIDS et WEDDING dans src/pages/Home.jsx.
- Catégories des fiches : CATEGORIES dans src/data/albums.js.
- Favoris : enregistrés sur l'appareil (localStorage, clé sublimax.favoris.v1).

---

# Sublimax — albums photo

Boutique d'albums photo en React (Vite) avec une galerie 3D (React Three Fiber) qu'on parcourt au défilement.

## Lancer en local

```bash
npm install
npm run dev
```

## Mettre en ligne

Chaque push sur `main` déploie le site sur GitHub Pages (`.github/workflows/deploy.yml`).

## Modifier le catalogue

- Albums, descriptions et **prix (exemples à remplacer)** : `src/data/albums.js`
- Nouvelles photos : déposer l'image dans `raw-albums/`, puis `node scripts/detourer.mjs <fichier>` pour la détourer et `node scripts/variantes.mjs` pour créer la version légère (sortie dans `public/albums/`).

Paiement à la livraison. Les commandes et les messages de contact sont pour l'instant gardés dans le navigateur (`src/store/records.js`), prêts à être envoyés vers l'admin.

Réglages : frais de livraison et wilayas dans `src/data/shop.js`.

## Logo et image d'attente du couloir

- `node scripts/logo.mjs` : retire le fond blanc de `brand/logo-source.webp` et écrit `public/logo.webp`.
- `public/poster-portrait.webp` et `public/poster-landscape.webp` : captures du premier plan du couloir 3D
  (téléphone 430×932 et ordinateur 1600×900), affichées instantanément derrière le canvas. À refaire si
  les albums du couloir (`GALLERY` dans `src/data/albums.js`) ou le décor changent.
