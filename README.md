# IKALO

Site vitrine et boutique d'IKALO : crochet fait main à partir de tissus récupérés.

- Histoire en 3D au défilement (nom crocheté qui devient un sac, anneau, galerie)
- Boutique : fiches produit, panier, commande
- Site statique : HTML, CSS, JavaScript, Three.js et Lenis inclus dans `assets/vendor`

## Modifier les prix, les produits, le contact et le paiement

Tout se règle dans `config.js`.

## Ouverture, chapitre 01 et atelier : une seule scène 3D

Les mailles qui écrivent IKALO sont celles qui deviennent le sac : le nom se défait,
le visiteur traverse un tunnel de fil, puis le sac se crochète rang par rang et laisse
la place à la vraie photo. Dans l’atelier, le fil crochète deux portes autour des films :
on traverse la première pour trouver le fil rouge, qui mène à la collection Filet Rouge.

- `stitch-layout.js` : position de chaque maille (nom, fil, sac) et chronologie. Sans Three.js ni DOM.
- `stage3d.js` : rendu WebGL (900 mailles maximum), lumière, liens de tissu, crochet, caméra.
  Le rendu s’arrête hors de ces trois sections et onglet masqué ; la résolution baisse
  seule sur un appareil lent.
- `opening.js` : phrases (`data-from` / `data-to` dans `index.html`), et lecture du film de l’atelier affiché à l’écran.
- `opening.css` : styles de ces trois sections.
- Mouvement réduit ou WebGL absent : images fixes et tous les textes lisibles (classe `no-stage`).

Tests sans dépendances : `node --test tests/*.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.

### Visuel détouré

Fichier utilisé : `assets/img/sac-lavande-cutout.webp`.
Créé avec l’outil d’image intégré (pas de CLI de génération), puis conversion WebP
avec transparence conservée. Source : `assets/img/sac-lavande.webp` (inchangée).
Le PNG source de génération reste dans le dossier `generated_images` de Codex.
Consigne complète utilisée :

> Edit target: the attached/local original photograph of the lavender, ivory and black IKALO crocheted bag. Task: background-extraction only. Remove ONLY the peach blanket background, including the blanket visible through the handle opening, and replace it with true transparent alpha. Preserve the exact original bag silhouette, original camera angle and proportions, the real crochet pattern, colors, black-and-white fabric details, all loose lavender/black/ivory ties and delicate textile edges. Do not redesign, restyle, clean up, reconstruct, beautify or add stitches. No new objects, no text, no cast shadow, no glow, no background. The bag must remain a faithful photographic cutout, not a 3D rendering. Frame the complete bag including its trailing ties with modest clear padding. Output a transparent PNG intended as a floating object in a scroll-driven website.
