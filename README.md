# IKALO

Site vitrine et boutique d'IKALO : crochet fait main à partir de tissus récupérés.

- Histoire en 3D au défilement (fil tressé en WebGL, tunnel, anneau, galerie)
- Boutique : fiches produit, panier, commande
- Site statique : HTML, CSS, JavaScript, Three.js et Lenis inclus dans `assets/vendor`

## Modifier les prix, les produits, le contact et le paiement

Tout se règle dans `config.js`.

## Ouverture éditoriale

L’accueil et les chapitres 01–02 sont dans `index.html`, avec une feuille de style
isolée (`opening.css`). Ils se lisent sans défilement bloqué ni WebGL.
Les collections 03–04 conservent leurs contenus, styles et animations.
`opening.js` gère uniquement la vidéo de l’atelier (pause, visibilité, mouvement réduit).

Test sans dépendances : `node --test tests/opening.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.
