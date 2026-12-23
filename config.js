/* ============================================================
   IKALO · RÉGLAGES DE LA BOUTIQUE
   C'est le seul fichier à modifier pour changer les prix,
   les produits, le contact et le paiement.
   ============================================================ */
window.IKALO = {
  // Où arrivent les commandes. Remplissez au moins l'un des deux.
  email: "",                 // ex. "contact@ikalo.fr"
  whatsapp: "",              // numéro international sans + ni espaces, ex. "33612345678"

  // Paiement par carte (facultatif) : collez ici un lien de paiement Stripe
  // (Stripe > Liens de paiement). Pas d'abonnement, Stripe prend une commission par vente.
  // Laissé vide : la commande est envoyée, et vous envoyez le lien de paiement au client.
  stripePaymentLink: "",

  shipping: { colissimo: 6.9, relais: 4.9, main: 0 },
  freeShippingFrom: 150,     // livraison offerte à partir de ce montant

  products: [
    { id: "ruban-trio", name: "Mini sac Ruban", collection: "sacs", collectionLabel: "Sacs", price: 79,
      img: "assets/img/sacs-ruban.webp", stock: 3,
      desc: "Mini sac à main en maille popcorn, fermé d'un grand nœud en satin. Noir, crème ou rose poudré.",
      specs: ["Maille popcorn en fil de tissu", "Nœud en satin", "env. 24 × 18 cm"],
      variants: ["Noir", "Crème", "Rose poudré"] },
    { id: "sac-terracotta", name: "Sac Terracotta", collection: "sacs", collectionLabel: "Sacs", price: 95,
      img: "assets/img/sac-terracotta.webp", stock: 1,
      desc: "Rayures terracotta, moutarde et gris, anse en fil chiné. Les franges de tissu sont laissées libres.",
      specs: ["Tissus récupérés", "Anse portée épaule", "env. 30 × 28 cm"] },
    { id: "sac-lavande", name: "Sac Lavande", collection: "sacs", collectionLabel: "Sacs", price: 89,
      img: "assets/img/sac-lavande.webp", stock: 1,
      desc: "Noir, blanc et lavande, avec des rubans de chemise rayée noués à la main.",
      specs: ["Tissus récupérés", "Rubans noués", "env. 26 × 32 cm"] },
    { id: "sac-nuit", name: "Sac Nuit", collection: "sacs", collectionLabel: "Sacs", price: 89,
      img: "assets/img/sac-nuit.webp", stock: 1,
      desc: "Bandes noires, crème et gris perle, anse froncée. Le sac de tous les jours.",
      specs: ["Tissus récupérés", "Anse froncée", "env. 26 × 30 cm"] },
    { id: "sac-camo", name: "Sac Camo", collection: "sacs", collectionLabel: "Sacs", price: 95,
      img: "assets/img/sac-camo.webp", stock: 1,
      desc: "Un ancien treillis et une chemise à rayures, réunis dans une maille serrée et des rubans libres.",
      specs: ["Treillis recyclé", "Maille serrée", "env. 30 × 24 cm"] },
    { id: "sac-brume", name: "Sac Brume", collection: "sacs", collectionLabel: "Sacs", price: 89,
      img: "assets/img/sac-gris.webp", stock: 1,
      desc: "Gris chiné, noir et blanc, rubans à rayures. Sobre, solide, unique.",
      specs: ["Tissus récupérés", "Anse chinée", "env. 26 × 30 cm"] },
    { id: "sac-menthe", name: "Sac Menthe", collection: "sacs", collectionLabel: "Sacs", price: 85,
      img: "assets/img/sac-menthe.webp", stock: 1,
      desc: "Kaki, menthe et blanc, petite pochette à rubans pour l'été.",
      specs: ["Tissus récupérés", "Format pochette", "env. 28 × 18 cm"] },
    { id: "filet-ensemble", name: "Ensemble Filet Rouge", collection: "rouge", collectionLabel: "Filet Rouge", price: 220,
      img: "assets/img/rouge-pose.webp", stock: 1,
      desc: "Top et jupe en filet rouge, franges longues. Réalisé sur mesure sur le mannequin de l'atelier.",
      specs: ["Fil rouge noué main", "Top + jupe", "Ajusté à vos mesures"],
      variants: ["XS", "S", "M", "L", "Sur mesure"] },
    { id: "filet-cagoule", name: "Cagoule Filet", collection: "rouge", collectionLabel: "Filet Rouge", price: 75,
      img: "assets/img/rouge-capuche.webp", stock: 2,
      desc: "La cagoule en filet de la collection, à porter sur les cheveux ou en écharpe.",
      specs: ["Fil rouge noué main", "Taille unique"] },
    { id: "filet-top", name: "Top Filet", collection: "rouge", collectionLabel: "Filet Rouge", price: 130,
      img: "assets/img/rouge-bras.webp", stock: 1,
      desc: "Le top seul, géométrique, pensé pour se porter sur un body ou une brassière.",
      specs: ["Fil rouge noué main", "Ajustable par liens"],
      variants: ["XS", "S", "M", "L"] },
    { id: "mer-cuivre", name: "Ensemble Cuivre", collection: "mer", collectionLabel: "Méditerranée", price: 240,
      img: "assets/img/mer-detail.webp", stock: 1,
      desc: "Top cuivre et jupe à volants rose coquillage. La pièce phare de la collection Méditerranée.",
      specs: ["Fil scintillant cuivre", "Jupe à volants", "Ajusté à vos mesures"],
      variants: ["XS", "S", "M", "L", "Sur mesure"] },
    { id: "mer-jupe", name: "Jupe Coquillage", collection: "mer", collectionLabel: "Méditerranée", price: 140,
      img: "assets/img/plage-jupe.webp", stock: 1,
      desc: "Jupe en maille ajourée, dégradé crème et vieux rose, légère comme un paréo.",
      specs: ["Maille ajourée", "Taille élastique"],
      variants: ["S", "M", "L"] },
    { id: "mer-filet-long", name: "Jupe Filet Longue", collection: "mer", collectionLabel: "Méditerranée", price: 160,
      img: "assets/img/plage-duo.webp", stock: 1,
      desc: "Longue jupe filet écrue, à porter sur un maillot ou un short.",
      specs: ["Coton récupéré", "Longueur cheville"],
      variants: ["S", "M", "L"] }
  ]
};
