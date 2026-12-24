(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* The collection reveal keeps its original curve, but only updates on scroll. */
  const rougeSec = $("#collections"), rougeSticky = $("#rougeSticky");
  let pending = false;
  function updateClip() {
    pending = false;
    const r = rougeSec.getBoundingClientRect();
    const op = clamp(1 - r.top / innerHeight);
    rougeSticky.style.setProperty("--clip", reduce ? "150%" : (12 + op * 88) + "%");
  }
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(updateClip); } };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  schedule();

  /* Only the on-screen marquee needs continuous frames. No layout reads per frame. */
  const marquees = $$("[data-marquee]").map(el => ({ el, dir: +(el.dataset.dir || 1), x: 0, half: 0, active: false }));
  let raf = 0, last = 0;
  function tick(t) {
    raf = 0;
    if (document.hidden || reduce) { last = 0; return; }
    const dt = last ? Math.min(40, t - last) : 16.67; last = t;
    marquees.filter(m => m.active).forEach(m => {
      m.x -= dt * .036 * m.dir;
      if (m.half) { if (m.x < -m.half) m.x += m.half; if (m.x > 0) m.x -= m.half; }
      m.el.style.transform = `translate3d(${m.x}px,0,0)`;
    });
    if (marquees.some(m => m.active)) raf = requestAnimationFrame(tick); else last = 0;
  }
  const start = () => { if (!raf && !reduce && !document.hidden && marquees.some(m => m.active)) raf = requestAnimationFrame(tick); };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const m = marquees.find(item => item.el === e.target);
      m.active = e.isIntersecting; m.half = m.el.scrollWidth / 2;
    });
    start();
  });
  marquees.forEach(m => observer.observe(m.el));
  document.addEventListener("visibilitychange", start);
  addEventListener("resize", () => { marquees.forEach(m => m.half = m.el.scrollWidth / 2); });
})();
