/* Sentences of the 3D chapters, and which atelier film plays. One coalesced frame per scroll. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const within = (p, from, to) => p >= from && p <= to;
  // Pure functions are also used by the dependency-free regression tests.
  if (typeof module !== 'undefined' && module.exports) { module.exports = { clamp, within }; return; }
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('#hero'), fil = document.querySelector('#fil'), atelier = document.querySelector('#atelier');
  const cues = [hero, fil, atelier].map(section => [...section.querySelectorAll('[data-from]')].map(element => ({ element, from: +element.dataset.from, to: +element.dataset.to })));
  const films = [...atelier.querySelectorAll('.film')].map(element => ({ element, video: element.querySelector('video'), shown: null }));
  let pending = false;

  function showCues(list, progress, still) {
    list.forEach(({ element, from, to }) => {
      const on = still || within(progress, from, to);
      element.classList.toggle('is-on', on);
      element.classList.toggle('is-past', !still && progress > to);
      element.inert = !on;
    });
  }
  function frame() {
    pending = false;
    const vh = innerHeight, still = preference.matches || root.classList.contains('no-stage');
    root.classList.toggle('no-stage', still);
    // All layout reads precede writes.
    const [h, f, a] = [hero, fil, atelier].map(section => section.getBoundingClientRect());
    showCues(cues[0], clamp(-h.top / h.height), still);
    const inside = r => r.top > vh * .5 ? -1 : clamp(-r.top / Math.max(1, r.height - vh));
    showCues(cues[1], inside(f), still);
    showCues(cues[2], inside(a), still);
    // Only the film on stage plays; it starts just before its doorway is reached.
    const near = a.top < vh && a.bottom > 0;
    films.forEach(film => {
      const shown = near && (still || film.element.classList.contains('is-on') || (film === films[0] && a.top > 0));
      if (shown === film.shown) return;
      film.shown = shown;
      film.video.dispatchEvent(new Event(shown ? 'story-visible' : 'story-hidden'));
    });
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('load', schedule);
  document.addEventListener('visibilitychange', schedule);
  preference.addEventListener('change', () => {
    root.classList.toggle('no-stage', preference.matches);
    schedule();
  });
  schedule();
})();
