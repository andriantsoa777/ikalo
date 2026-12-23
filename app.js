(() => {
  "use strict";
  const C = window.IKALO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const eur = n => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0 });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vw = innerWidth, vh = innerHeight;

  $("#year").textContent = new Date().getFullYear();

  /* progression d'une section collante : 0 au début, 1 à la fin */
  const prog = el => {
    const r = el.getBoundingClientRect();
    const span = r.height - vh;
    return span <= 0 ? 0 : clamp(-r.top / span);
  };

  /* ---------- vidéos : lecture seulement à l'écran ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
  }), { rootMargin: "200px" });
  $$("video[data-lazy]").forEach(v => { v.preload = "none"; vio.observe(v); });

  /* ---------- héro : profondeur à la souris ---------- */
  const heroStage = $("#heroStage"), layers = $$(".layer", heroStage);
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { mx = e.clientX / vw - .5; my = e.clientY / vh - .5; }, { passive: true });

  /* ---------- 01 tunnel ---------- */
  const tunnel = $("#fil"), world = $("#tunnelWorld"), tItems = $$(".t-card,.t-text", world);
  const tDepth = tItems.map(el => parseFloat(el.style.getPropertyValue("--z")));
  const tLen = -Math.min(...tDepth) + 500;

  /* ---------- 02 atelier ---------- */
  const atelier = $("#atelier"), s1 = $(".screen.s1"), s2 = $(".screen.s2"), steps = $$(".step");

  /* ---------- 03 anneau ---------- */
  const rouge = $("#collections"), ring = $("#ring"), ringFigs = $$("figure", ring);
  let radius = 0;
  const layoutRing = () => {
    const w = ring.offsetWidth, n = ringFigs.length;
    radius = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.12);
    ringFigs.forEach((f, i) => f.style.transform = `rotateY(${i * 360 / n}deg) translateZ(${radius}px)`);
  };

  /* ---------- 04 mer ---------- */
  const mer = $("#mer"), track = $("#merTrack"), mCards = $$(".m-card", track);
  let trackW = 0;
  const layoutMer = () => {
    trackW = track.scrollWidth;
    mer.style.height = (trackW - vw + vh) + "px";
  };

  const bar = $("#progressBar"), nav = $("#nav");

  function frame() {
    // héro
    tx += (mx - tx) * .06; ty += (my - ty) * .06;
    const hp = clamp(scrollY / vh);
    if (!reduce) {
      heroStage.style.transform = `translateY(${hp * 120}px) rotateX(${ty * -8}deg) rotateY(${tx * 10}deg)`;
      layers.forEach(l => {
        const d = +l.dataset.depth;
        l.style.transform = `translate3d(${tx * d * -.4}px,${ty * d * -.4}px,${d}px)`;
      });
      heroStage.style.opacity = 1 - hp * 1.1;
    }

    // tunnel
    const tp = prog(tunnel);
    const camZ = tp * tLen;
    world.style.transform = `translateZ(${camZ}px) rotateZ(${tp * -4}deg)`;
    tItems.forEach((el, i) => {
      const d = tDepth[i] + camZ;               // >0 : derrière la caméra
      const isText = el.classList.contains("t-text");
      const o = isText
        ? (d > 0 ? clamp(1 - d / 280) : clamp(1 + (d + 520) / 360))
        : (d > 0 ? clamp(1 - d / 450) : clamp(1 + (d + 1500) / 900));
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < .01 ? "hidden" : "visible";
    });

    // atelier
    const ap = prog(atelier);
    s1.style.transform = `translateY(${(1 - ap) * 60}px) rotateY(${18 - ap * 34}deg) rotateX(${4 - ap * 6}deg) translateZ(${ap * 40}px)`;
    s2.style.transform = `translateY(${(.5 - ap) * 160}px) rotateY(${-26 + ap * 30}deg) translateZ(${80 - ap * 40}px)`;
    steps.forEach((s, i) => s.classList.toggle("on", ap >= i / 3 - .02));

    // anneau
    const rp = prog(rouge);
    ring.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${-rp * 315 - 10}deg)`;

    // mer
    const mp = prog(mer);
    track.style.transform = `translate3d(${-mp * (trackW - vw)}px,0,0)`;
    mCards.forEach(c => {
      const r = c.getBoundingClientRect();
      const off = clamp(((r.left + r.width / 2) - vw / 2) / vw, -1, 1);
      c.style.transform = `rotateY(${off * -28}deg) translateZ(${-Math.abs(off) * 160}px)`;
    });

    // barre + nav
    const total = document.documentElement.scrollHeight - vh;
    bar.style.width = (scrollY / total * 100) + "%";
    nav.classList.toggle("solid", scrollY > vh * .6);

    requestAnimationFrame(frame);
  }

  const relayout = () => { vw = innerWidth; vh = innerHeight; layoutRing(); layoutMer(); };
  addEventListener("resize", relayout);
  addEventListener("load", relayout);
  relayout();
  requestAnimationFrame(frame);

  /* ============================================================
     BOUTIQUE
     ============================================================ */
  const grid = $("#grid");
  const byId = Object.fromEntries(C.products.map(p => [p.id, p]));

  grid.innerHTML = C.products.map(p => `
    <article class="card" data-id="${p.id}" data-col="${p.collection}" tabindex="0" aria-label="${p.name}, ${eur(p.price)}">
      <div class="card-media">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <div class="card-glare"></div>
        ${p.stock <= 0 ? '<span class="badge sold">Vendu</span>' : p.stock === 1 ? '<span class="badge">Pièce unique</span>' : ""}
        <button class="quick" aria-label="Voir ${p.name}">+</button>
      </div>
      <div class="card-info">
        <div><h3>${p.name}</h3><p>${p.collectionLabel}</p></div>
        <span class="price">${eur(p.price)}</span>
      </div>
    </article>`).join("");

  const cards = $$(".card", grid);
  const cio = new IntersectionObserver(es => es.forEach((e, k) => {
    if (e.isIntersecting) { setTimeout(() => e.target.classList.add("in"), k * 70); cio.unobserve(e.target); }
  }), { threshold: .15 });
  cards.forEach(c => cio.observe(c));

  // inclinaison 3D
  cards.forEach(c => {
    const m = $(".card-media", c);
    c.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = m.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      m.style.transform = `rotateY(${(x - .5) * 16}deg) rotateX(${(.5 - y) * 16}deg) translateZ(10px)`;
      m.style.setProperty("--gx", x * 100 + "%"); m.style.setProperty("--gy", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => m.style.transform = "");
    c.addEventListener("click", () => openProduct(c.dataset.id));
    c.addEventListener("keydown", e => { if (e.key === "Enter") openProduct(c.dataset.id); });
  });

  // filtres
  $$(".chip").forEach(ch => ch.addEventListener("click", () => {
    $$(".chip").forEach(x => { x.classList.toggle("active", x === ch); x.setAttribute("aria-selected", x === ch); });
    const f = ch.dataset.filter;
    cards.forEach(c => c.classList.toggle("hide", f !== "all" && c.dataset.col !== f));
  }));

  /* ---------- modales ---------- */
  let lastFocus = null;
  const openModal = m => { lastFocus = document.activeElement; m.hidden = false; document.body.style.overflow = "hidden"; setTimeout(() => $(".close", m)?.focus(), 50); };
  const closeModal = m => { m.hidden = true; if (!$(".modal:not([hidden])") && $("#drawer").hidden) document.body.style.overflow = ""; lastFocus?.focus?.(); };
  $$(".modal").forEach(m => m.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(m); }));
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const m = $$(".modal:not([hidden])").pop();
    if (m) closeModal(m); else if (!$("#drawer").hidden) closeDrawer();
  });

  /* ---------- fiche produit ---------- */
  const pm = $("#productModal");
  let current = null, variant = null;
  function openProduct(id) {
    const p = current = byId[id]; variant = p.variants ? p.variants[0] : null;
    $("#pmImg").src = p.img; $("#pmImg").alt = p.name;
    $("#pmCollection").textContent = p.collectionLabel;
    $("#pmName").textContent = p.name;
    $("#pmPrice").textContent = eur(p.price);
    $("#pmDesc").textContent = p.desc;
    $("#pmSpecs").innerHTML = (p.specs || []).map(s => `<li>${s}</li>`).join("");
    $(".variants", pm)?.remove();
    if (p.variants) {
      const v = document.createElement("div"); v.className = "variants"; v.setAttribute("role", "radiogroup");
      v.innerHTML = p.variants.map((x, i) => `<button type="button" role="radio" aria-checked="${!i}" class="${i ? "" : "on"}">${x}</button>`).join("");
      v.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        $$("button", v).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
        variant = b.textContent;
      });
      $("#pmSpecs").after(v);
    }
    const add = $("#pmAdd");
    add.disabled = p.stock <= 0;
    add.textContent = p.stock <= 0 ? "Vendu" : "Ajouter au panier";
    openModal(pm);
  }
  const vis = $("#pmVisual"), pimg = $("#pmImg");
  vis.addEventListener("pointermove", e => {
    const r = vis.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    pimg.style.transform = `scale(1.12) translate(${x * -24}px,${y * -24}px)`;
  });
  vis.addEventListener("pointerleave", () => pimg.style.transform = "");
  $("#pmAdd").addEventListener("click", () => { addToCart(current, variant); closeModal(pm); });

  /* ---------- panier ---------- */
  const KEY = "ikalo-cart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter(i => byId[i.id]);
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const keyOf = (id, v) => id + "|" + (v || "");

  function addToCart(p, v) {
    const k = keyOf(p.id, v);
    const inCart = cart.filter(i => i.id === p.id).reduce((s, i) => s + i.qty, 0);
    if (inCart >= p.stock) { toast("Plus d'exemplaire disponible pour cette pièce"); return; }
    const it = cart.find(i => i.key === k);
    if (it) it.qty++; else cart.push({ key: k, id: p.id, variant: v, qty: 1 });
    save(); renderCart();
    const cc = $("#cartCount"); cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
    toast(`${p.name} ajouté au panier`);
  }
  const subtotal = () => cart.reduce((s, i) => s + byId[i.id].price * i.qty, 0);
  const shipCost = mode => subtotal() >= C.freeShippingFrom ? 0 : (C.shipping[mode] ?? 0);

  function renderCart() {
    $("#cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
    const box = $("#cartItems");
    if (!cart.length) {
      box.innerHTML = `<div class="empty"><p>Votre panier est vide.</p><p class="small">Chaque pièce est unique : ne tardez pas trop.</p></div>`;
    } else {
      box.innerHTML = cart.map(i => {
        const p = byId[i.id];
        return `<div class="ci" data-key="${i.key}">
          <img src="${p.img}" alt="">
          <div><h4>${p.name}</h4><p>${i.variant ? i.variant + " · " : ""}${eur(p.price)}</p>
            <div class="qty"><button data-q="-1" aria-label="Retirer un">−</button><span>${i.qty}</span><button data-q="1" aria-label="Ajouter un">+</button></div></div>
          <button class="rm">Retirer</button></div>`;
      }).join("");
    }
    const st = subtotal();
    $("#subtotal").textContent = eur(st);
    $("#shipping").textContent = !cart.length ? "—" : st >= C.freeShippingFrom ? "Offerte" : `dès ${eur(Math.min(...Object.values(C.shipping).filter(x => x > 0)))}`;
    $("#total").textContent = eur(st);
    $("#checkoutBtn").disabled = !cart.length;
  }
  $("#cartItems").addEventListener("click", e => {
    const row = e.target.closest(".ci"); if (!row) return;
    const it = cart.find(i => i.key === row.dataset.key); if (!it) return;
    if (e.target.closest(".rm")) cart = cart.filter(i => i !== it);
    const q = e.target.closest("[data-q]");
    if (q) {
      const d = +q.dataset.q, p = byId[it.id];
      const inCart = cart.filter(i => i.id === p.id).reduce((s, i) => s + i.qty, 0);
      if (d > 0 && inCart >= p.stock) { toast("Stock maximum atteint"); return; }
      it.qty += d; if (it.qty <= 0) cart = cart.filter(i => i !== it);
    }
    save(); renderCart();
  });

  const drawer = $("#drawer");
  const openDrawer = () => { drawer.hidden = false; document.body.style.overflow = "hidden"; };
  const closeDrawer = () => { drawer.hidden = true; document.body.style.overflow = ""; };
  $("#cartOpen").addEventListener("click", openDrawer);
  drawer.addEventListener("click", e => { if (e.target.closest("[data-close-drawer]")) closeDrawer(); });

  /* ---------- commande ---------- */
  const co = $("#checkoutModal"), form = $("#orderForm"), shipSel = $("#shipSelect");
  function renderSummary() {
    const mode = shipSel.value, st = subtotal(), sh = shipCost(mode);
    $("#coSummary").innerHTML = cart.map(i => `<div class="line"><span>${byId[i.id].name}${i.variant ? " (" + i.variant + ")" : ""} × ${i.qty}</span><span>${eur(byId[i.id].price * i.qty)}</span></div>`).join("")
      + `<div class="line"><span>Livraison</span><span>${sh ? eur(sh) : "Offerte"}</span></div>`
      + `<div class="line total"><span>Total</span><span>${eur(st + sh)}</span></div>`;
    $("#payNote").textContent = C.stripePaymentLink
      ? "Vous serez redirigé vers une page de paiement sécurisée (Stripe)."
      : "Aucun paiement maintenant : nous vous envoyons le lien de paiement sécurisé dès confirmation de disponibilité.";
  }
  $("#checkoutBtn").addEventListener("click", () => {
    closeDrawer(); $("#checkoutForm").hidden = false; $("#checkoutDone").hidden = true;
    $("#formError").textContent = ""; renderSummary(); openModal(co);
  });
  shipSel.addEventListener("change", renderSummary);

  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("input[required]", form).forEach(i => {
      const bad = i.type === "checkbox" ? !i.checked : i.type === "email" ? !/^\S+@\S+\.\S+$/.test(i.value) : !i.value.trim();
      i.classList.toggle("bad", bad); if (bad) ok = false;
    });
    if (!ok) { $("#formError").textContent = "Merci de compléter les champs en rouge et d'accepter les conditions."; return; }
    const d = Object.fromEntries(new FormData(form));
    const id = "IK-" + Date.now().toString(36).toUpperCase().slice(-6);
    const sh = shipCost(d.livraison), total = subtotal() + sh;
    const lines = cart.map(i => `• ${byId[i.id].name}${i.variant ? " (" + i.variant + ")" : ""} × ${i.qty} = ${eur(byId[i.id].price * i.qty)}`);
    const msg = [
      `Nouvelle commande IKALO ${id}`, "", ...lines,
      `Livraison (${shipSel.selectedOptions[0].text.split(" · ")[0]}) : ${sh ? eur(sh) : "offerte"}`,
      `TOTAL : ${eur(total)}`, "",
      `${d.prenom} ${d.nom}`, d.email, d.tel || "", `${d.adresse}, ${d.cp} ${d.ville}`,
      d.note ? `\nMot : ${d.note}` : ""
    ].join("\n");

    const orders = JSON.parse(localStorage.getItem("ikalo-orders") || "[]");
    orders.push({ id, date: new Date().toISOString(), total, items: cart, client: d });
    localStorage.setItem("ikalo-orders", JSON.stringify(orders));

    if (C.whatsapp) window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    else if (C.email) location.href = `mailto:${C.email}?subject=${encodeURIComponent("Commande " + id)}&body=${encodeURIComponent(msg)}`;
    else console.warn("[IKALO] Aucun e-mail ni WhatsApp dans config.js : commande non transmise.\n" + msg);

    if (C.stripePaymentLink) setTimeout(() => location.href = C.stripePaymentLink + (C.stripePaymentLink.includes("?") ? "&" : "?") + "prefilled_email=" + encodeURIComponent(d.email) + "&client_reference_id=" + id, 600);

    $("#orderId").textContent = id;
    $("#checkoutForm").hidden = true; $("#checkoutDone").hidden = false;
    cart = []; save(); renderCart(); form.reset();
  });

  /* ---------- contact + pages légales ---------- */
  const contact = $("#contactLink");
  contact.href = C.whatsapp ? `https://wa.me/${C.whatsapp}` : C.email ? `mailto:${C.email}` : "#boutique";
  const legal = {
    cgv: `<h3>Conditions de vente</h3><h4>Pièces uniques</h4><p>Chaque article est fait main ; de légères variations font partie de la pièce. Une commande est confirmée à réception du paiement.</p><h4>Prix</h4><p>Les prix sont indiqués en euros TTC, hors frais de livraison.</p><h4>Droit de rétractation</h4><p>Vous disposez de 14 jours après réception pour nous retourner un article non porté (hors pièces réalisées sur mesure).</p>`,
    livraison: `<h3>Livraison &amp; retours</h3><p>Expédition sous 3 à 5 jours ouvrés, en Colissimo suivi ou en point relais. Livraison offerte dès ${eur(C.freeShippingFrom)}. Les pièces sur mesure demandent 2 à 3 semaines de fabrication.</p><h4>Retours</h4><p>Contactez-nous dans les 14 jours suivant la réception ; le remboursement est effectué à réception de l'article.</p>`,
    mentions: `<h3>Mentions légales</h3><p>IKALO, [statut et numéro SIRET à compléter].<br>Contact : ${C.email || "[e-mail à compléter]"}.<br>Hébergement : [hébergeur à compléter].</p><p>Les données saisies lors d'une commande servent uniquement à son traitement et à la livraison.</p>`
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-legal]"); if (!a) return;
    e.preventDefault(); $("#legalBody").innerHTML = legal[a.dataset.legal]; openModal($("#legalModal"));
  });

  /* ---------- toast ---------- */
  let tt;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2400); }

  renderCart();
})();
