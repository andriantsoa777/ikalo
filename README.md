# IKALO

Site vitrine et boutique d'IKALO : crochet fait main à partir de tissus récupérés.

- Histoire en 3D au défilement (fil tressé en WebGL, tunnel, anneau, galerie)
- Boutique : fiches produit, panier, commande
- Site statique : HTML, CSS, JavaScript, Three.js et Lenis inclus dans `assets/vendor`

## Modifier les prix, les produits, le contact et le paiement

Tout se règle dans `config.js`.

## Storytelling au défilement (accueil, chapitres 01–02)

- L’introduction épingle le film pendant quatre étapes du récit. Descendre avance
  les images ; remonter les fait revenir. Aucune lecture automatique ni boucle.
- `video-scrub.js` ne garde qu’une recherche vidéo en cours et la dernière cible.
  Les textes de `opening.js` suivent l’image décodée (`seeked`), pas une horloge séparée.
- `assets/video/hero-scroll.mp4` reprend exclusivement les images du film d’origine :
  960 × 540, 24 i/s, image clé toutes les 4 images, sans audio et MP4 fast-start.
  L’original `hero.mp4` est conservé.
- Le chapitre 01 transforme une lanière en boucle puis en surface de mailles avec
  deux morph targets Three.js. Environ 2 500 sommets, aucune ombre ni post-traitement.
  Import à l’approche et rendu uniquement au défilement, jamais en boucle au repos.
- Le chapitre se termine sur une photographie réelle de la matière crochetée.
- `video-controls.js` ne gère que la lecture de l’atelier ; pas la vidéo pilotée.
- Mouvement réduit : tous les textes sont lisibles, vidéo en lecture manuelle avec
  contrôles natifs. SVG et photo de secours si WebGL est indisponible.
- Curseurs natifs. Les contenus et styles des collections 03–04 restent inchangés.

Tests sans dépendances : `node --test tests/*.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.
