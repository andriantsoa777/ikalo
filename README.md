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
  1280 × 720, 24 i/s, image clé toutes les 4 images, sans audio et MP4 fast-start.
  L’original `hero.mp4` est conservé.
- Le chapitre 01 transforme une lanière en boucle puis en volume de mailles arrondi avec
  deux morph targets Three.js. Environ 2 500 sommets, aucune ombre ni post-traitement.
  Import à l’approche et rendu uniquement au défilement, jamais en boucle au repos.
- Le chapitre se termine sur une silhouette détourée du sac, sans encadrement.
  Les photos originales de la boutique restent inchangées.
- `video-controls.js` ne gère que la lecture de l’atelier ; pas la vidéo pilotée.
- Mouvement réduit : tous les textes sont lisibles, vidéo en lecture manuelle avec
  contrôles natifs. SVG et photo de secours si WebGL est indisponible.
- Curseurs natifs. Les contenus et styles des collections 03–04 restent inchangés.

Tests sans dépendances : `node --test tests/*.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.

## Mise en scène immersive

Le film et l’atelier sont fondus dans le décor par des masques doux (avec préfixe
Safari), sans panneaux à bord dur. Les lettres IKALO s’écartent dans la profondeur,
le plan du film avance, et la caméra Three.js orbite autour du volume. Tous ces
mouvements suivent le défilement ; aucune nouvelle boucle de rendu au repos.
Le maillage reste sous 3 000 sommets, avec anticrénelage et pixel ratio plafonné
à 1,25 sur mobile / 1,5 sur ordinateur. Le détourage WebP avec alpha pèse environ 286 Ko.

### Visuel détouré

Fichier utilisé : `assets/img/sac-lavande-cutout.webp`.
Créé avec l’outil d’image intégré (pas de CLI de génération), puis conversion WebP
avec transparence conservée. Source : `assets/img/sac-lavande.webp` (inchangée).
Le PNG source de génération reste dans le dossier `generated_images` de Codex.
Consigne complète utilisée :

> Edit target: the attached/local original photograph of the lavender, ivory and black IKALO crocheted bag. Task: background-extraction only. Remove ONLY the peach blanket background, including the blanket visible through the handle opening, and replace it with true transparent alpha. Preserve the exact original bag silhouette, original camera angle and proportions, the real crochet pattern, colors, black-and-white fabric details, all loose lavender/black/ivory ties and delicate textile edges. Do not redesign, restyle, clean up, reconstruct, beautify or add stitches. No new objects, no text, no cast shadow, no glow, no background. The bag must remain a faithful photographic cutout, not a 3D rendering. Frame the complete bag including its trailing ties with modest clear padding. Output a transparent PNG intended as a floating object in a scroll-driven website.
