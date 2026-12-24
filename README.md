# IKALO

Site vitrine et boutique d'IKALO : crochet fait main à partir de tissus récupérés.

- Histoire en 3D au défilement (fil tressé en WebGL, tunnel, anneau, galerie)
- Boutique : fiches produit, panier, commande
- Site statique : HTML, CSS, JavaScript, Three.js et Lenis inclus dans `assets/vendor`

## Modifier les prix, les produits, le contact et le paiement

Tout se règle dans `config.js`.

## Storytelling 3D (accueil, chapitres 01–02)

- `opening.css` : scène vidéo en perspective, textes et plans en profondeur.
- `opening.js` : progression au défilement, une seule phrase à la fois, sans boucle au repos.
- `thread.js` : vrai fil Three.js, importé à l’approche du chapitre 01 ; environ 6 300 sommets,
  sans ombres ni post-traitement, résolution plafonnée. Rendu uniquement au défilement.
- `video-controls.js` : lecture/pause, respect des choix du visiteur, pause hors champ et onglet masqué.
- Mode mouvement réduit : textes lisibles sans voyage 3D ; SVG de secours si WebGL est indisponible.
- Curseurs natifs, sans suivi personnalisé ni effet aimanté. Les vidéos existantes ne sont pas modifiées.

Les contenus et styles des collections 03–04 restent inchangés. Leurs calculs sont
regroupés au défilement plutôt que répétés en permanence.

Tests sans dépendances : `node --test tests/*.test.cjs`.
Aperçu : `python3 -m http.server 8765` puis `http://localhost:8765`.
