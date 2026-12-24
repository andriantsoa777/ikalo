# IKALO

Site vitrine et boutique d'IKALO : crochet fait main à partir de tissus récupérés.

- Histoire en 3D au défilement (nom crocheté qui devient un sac, anneau, galerie)
- Boutique : fiches produit, panier, commande
- Site statique : HTML, CSS, JavaScript, Three.js et Lenis inclus dans `assets/vendor`

## Modifier les prix, les produits, le contact et le paiement

Tout se règle dans `config.js`.

## Une seule scène 3D, un seul fil

Les mêmes mailles (900 maximum) écrivent IKALO, deviennent le sac, puis la porte de
l’atelier et la jupe du mannequin, puis la roue de la boutique, et réécrivent le nom à la fin.

- `stitch-layout.js` : position de chaque maille et chronologie. Sans Three.js ni DOM.
- `stage3d.js` : rendu, lumière, caméra. Arrêt hors écran et onglet masqué ; la résolution
  baisse seule sur un appareil lent.
- `stage-form.js` : le mannequin, le fil rouge lacé et les franges.
- `stage-shop.js` : la roue des pièces (glisser, flèches, clavier, filtres). Les pièces
  viennent de `config.js` ; « Choisir » ouvre la fiche gérée par `app.js`.
- `opening.js` : phrases (`data-from` / `data-to` dans `index.html`) et film de l’atelier.
- `opening.css` : styles de ces sections.
- Mouvement réduit ou WebGL absent : images fixes, textes lisibles et grille de produits
  classique (classe `no-stage`).

Tests sans dépendances : `node --test tests/*.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.

### Visuel détouré

Fichier utilisé : `assets/img/sac-lavande-cutout.webp`.
Créé avec l’outil d’image intégré (pas de CLI de génération), puis conversion WebP
avec transparence conservée. Source : `assets/img/sac-lavande.webp` (inchangée).
Le PNG source de génération reste dans le dossier `generated_images` de Codex.
Consigne complète utilisée :

> Edit target: the attached/local original photograph of the lavender, ivory and black IKALO crocheted bag. Task: background-extraction only. Remove ONLY the peach blanket background, including the blanket visible through the handle opening, and replace it with true transparent alpha. Preserve the exact original bag silhouette, original camera angle and proportions, the real crochet pattern, colors, black-and-white fabric details, all loose lavender/black/ivory ties and delicate textile edges. Do not redesign, restyle, clean up, reconstruct, beautify or add stitches. No new objects, no text, no cast shadow, no glow, no background. The bag must remain a faithful photographic cutout, not a 3D rendering. Frame the complete bag including its trailing ties with modest clear padding. Output a transparent PNG intended as a floating object in a scroll-driven website.
