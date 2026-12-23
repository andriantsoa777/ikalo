/* IKALO · le film : scènes plein écran qui s'empilent en 3D */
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
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    new MutationObserver(() => {
      const open = $(".modal:not([hidden])") || !$("#drawer").hidden;
      open ? lenis.stop() : lenis.start();
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }
  const go = target => lenis ? lenis.scrollTo(target, { duration: 1.6 }) : target.scrollIntoView({ behavior: "smooth" });
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const t = document.querySelector(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    if (a.dataset.goto) $(`.chip[data-filter="${a.dataset.goto}"]`)?.click();
    go(t);
  });

  /* ---------- écran d'entrée ---------- */
  const pl = $("#preloader"), bar = $("#plBar"), heroV = $(".scene-hero video");
  const t0 = performance.now();
  const ready = Promise.all([
    document.fonts ? document.fonts.ready : 0,
    new Promise(r => { if (heroV.readyState >= 2) r(); else { heroV.addEventListener("loadeddata", r, { once: true }); setTimeout(r, 3000); } })
  ]);
  let loaded = false; ready.then(() => loaded = true);
  if (lenis) lenis.stop();
  const tickLoad = () => {
    const k = clamp((performance.now() - t0) / 1300);
    bar.style.transform = `scaleX(${loaded ? k : Math.min(k, .8)})`;
    if (loaded && k >= 1) {
      pl.classList.add("out");
      document.body.classList.remove("is-loading");
      lenis && lenis.start();
      setTimeout(() => document.body.classList.add("ready"), 350);
      setTimeout(() => pl.remove(), 1200);
      heroV.play().catch(() => {});
      return;
    }
    requestAnimationFrame(tickLoad);
  };
  if (reduce) { pl.remove(); document.body.classList.remove("is-loading"); document.body.classList.add("ready"); }
  else requestAnimationFrame(tickLoad);

  /* ---------- titres mot à mot ---------- */
  $$(".split").forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.append(" "); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
          w.append(s); f.append(w);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el);
  });
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("in", e.isIntersecting)), { threshold: .35 });
  $$(".caption, .shop-head").forEach(c => io.observe(c));

  /* ---------- vidéos : seulement celles à l'écran ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
  }), { threshold: .01 });
  $$("video[data-play]").forEach(v => vio.observe(v));

  /* ---------- curseur ---------- */
  const cur = $("#cursor"), lab = $("#cursorLabel");
  let cx = 0, cy = 0, px = 0, py = 0;
  if (fine) {
    document.body.classList.add("has-cursor");
    addEventListener("pointermove", e => { cx = e.clientX; cy = e.clientY; cur.style.opacity = 1; }, { passive: true });
    document.addEventListener("pointerover", e => {
      const card = e.target.closest(".card");
      cur.classList.toggle("big", !!card);
      lab.textContent = card ? "Voir" : "";
    });
  } else cur.remove();

  /* ---------- empilement des scènes ---------- */
  const scenes = $$("[data-scene]").map((s, i) => {
    s.style.zIndex = i + 1;
    return { el: s, inner: $(".scene-inner", s) };
  });
  const nav = $("#nav"), shop = $("#boutique");

  function frame(t) {
    lenis && lenis.raf(t);
    const vh = innerHeight;
    scenes.forEach((s, i) => {
      const r = s.el.getBoundingClientRect();
      const e = clamp(r.top / vh);                                   // 1 → 0 pendant l'arrivée
      const next = scenes[i + 1];
      const q = next ? clamp(1 - next.el.getBoundingClientRect().top / vh) : clamp(1 - shop.getBoundingClientRect().top / vh);
      if (reduce) return;
      s.inner.style.transform = `translate3d(0,${-e * 35}%,0) scale(${1 - q * .12}) rotateX(${q * 9}deg)`;
      s.inner.style.borderRadius = `${Math.max(e, q) * 36}px`;
      s.inner.style.setProperty("--dim", (q * .8).toFixed(3));
    });
    nav.classList.toggle("light", shop.getBoundingClientRect().top < 60);
    if (fine) { px += (cx - px) * .2; py += (cy - py) * .2; cur.style.transform = `translate3d(${px}px,${py}px,0)`; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
