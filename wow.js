(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- défilement fluide ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    window.IKALO_LENIS = lenis;
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { duration: 1.8 });
    });
    // bloque le défilement de fond quand une fenêtre est ouverte
    new MutationObserver(() => {
      const open = $(".modal:not([hidden])") || !$("#drawer").hidden;
      open ? lenis.stop() : lenis.start();
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  /* ---------- curseur ---------- */
  const cur = $("#cursor"), label = $("#cursorLabel");
  let cx = innerWidth / 2, cy = innerHeight / 2, px = cx, py = cy;
  if (fine) {
    document.body.classList.add("has-cursor");
    cur.style.opacity = 0;
    addEventListener("pointermove", e => { cx = e.clientX; cy = e.clientY; cur.style.opacity = 1; }, { passive: true });
    document.addEventListener("pointerover", e => {
      const card = e.target.closest(".card,.ring figure,.m-card,.t-card");
      const link = e.target.closest("a,button,label,select,input,textarea");
      cur.classList.toggle("big", !!card && !link?.matches("input,select,textarea"));
      cur.classList.toggle("link", !card && !!link);
      label.textContent = card ? (card.classList.contains("card") ? "Voir" : "Ikalo") : "";
    });
  } else cur.remove();

  /* ---------- boutons aimantés ---------- */
  if (fine) $$(".magnetic").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px,${(e.clientY - r.top - r.height / 2) * .4}px)`;
    });
    b.addEventListener("pointerleave", () => b.style.transform = "");
  });

  /* ---------- titres mot à mot ---------- */
  function split(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(" "); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.append(inner); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
  }
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("revealed"); reveal.unobserve(e.target); }
  }), { threshold: .25 });
  $$(".big").forEach(h => { split(h); reveal.observe(h); });
  $$(".atelier-copy p,.rouge-title p,.mer-intro p,.quote,.contact p,.promises").forEach(p => { p.classList.add("fade-up"); reveal.observe(p); });

  /* ---------- bandeaux ---------- */
  const marquees = $$("[data-marquee]").map(el => ({ el, dir: +(el.dataset.dir || 1), x: 0 }));

  /* ---------- rouge : cercle ---------- */
  const rougeSec = $("#collections"), rougeSticky = $("#rougeSticky");

  let lastY = scrollY, vel = 0;
  function loop(t) {
    lenis && lenis.raf(t);

    // curseur
    if (fine) {
      px += (cx - px) * .18; py += (cy - py) * .18;
      cur.style.transform = `translate3d(${px}px,${py}px,0)`;
    }

    // vitesse de défilement
    const y = scrollY; vel += ((y - lastY) - vel) * .12; lastY = y;
    marquees.forEach(m => {
      m.x -= (0.6 + Math.abs(vel) * .25) * m.dir;
      const half = m.el.scrollWidth / 2;
      if (m.x < -half) m.x += half; if (m.x > 0) m.x -= half;
      m.el.style.transform = `translate3d(${m.x}px,0,0) skewX(${clamp(vel * -.15, -8, 8)}deg)`;
    });

    // ouverture du rouge
    const r = rougeSec.getBoundingClientRect();
    const op = clamp(1 - r.top / innerHeight);
    rougeSticky.style.setProperty("--clip", reduce ? "150%" : (12 + op * 88) + "%");

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
