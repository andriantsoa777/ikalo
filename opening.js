/* Sentences of the opening, and the scroll-led atelier. One coalesced frame per scroll. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const beat = (progress, index, count) => {
    const p = clamp(progress), selected = Math.min(count - 1, Math.floor(p * count));
    const enter = index === 0 ? 1 : clamp((p * count - index) / .16);
    return { opacity: index === selected ? .65 + enter * .35 : 0,
      z: (1 - enter) * 55, y: (1 - enter) * 10 };
  };
  const within = (p, from, to) => p >= from && p <= to;
  // Pure functions are also used by the dependency-free regression tests.
  if (typeof module !== 'undefined' && module.exports) { module.exports = { clamp, smooth, beat, within }; return; }
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('#hero'), fil = document.querySelector('#fil'), atelier = document.querySelector('#atelier');
  const cues = [hero, fil].map(section => [...section.querySelectorAll('[data-from]')].map(element => ({ element, from: +element.dataset.from, to: +element.dataset.to })));
  const process = atelier.querySelector('.atelier-process');
  const result = atelier.querySelector('.atelier-result');
  const processVideo = process.querySelector('video');
  const beats = [...atelier.querySelectorAll('.atelier-beat')];
  let pending = false, processShown = null;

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
    showCues(cues[1], f.top > vh * .5 ? -1 : clamp(-f.top / Math.max(1, f.height - vh)), still);

    const active = a.top < vh && a.bottom > 0, p = clamp(-a.top / Math.max(1, a.height - vh));
    atelier.classList.toggle('scene-active', active && !preference.matches);
    if (active && !preference.matches) {
      atelier.querySelector('.scene-progress i').style.transform = `scaleX(${p})`;
      const t = smooth(.22, .82, p);
      process.style.transform = `translate3d(${-t * 76}%,${-t * 6}%,${t * 180}px) rotateY(${-t * 58}deg)`;
      process.style.opacity = (1 - smooth(.44, .78, p)).toFixed(3);
      process.inert = p > .68;
      result.style.transform = `translate3d(${(1 - t) * 20}%,0,${(1 - t) * -260}px) rotateY(${(1 - t) * -16}deg)`;
      result.style.opacity = smooth(.35, .78, p).toFixed(3);
      beats.forEach((element, index) => {
        const state = beat(p, index, beats.length);
        element.style.opacity = state.opacity.toFixed(3);
        element.style.visibility = state.opacity > .01 ? 'visible' : 'hidden';
        element.style.transform = `translate3d(0,${state.y}px,${state.z}px)`;
        element.inert = state.opacity < .1;
      });
    }
    const shown = active && (preference.matches || p < .7);
    if (shown !== processShown) {
      processShown = shown;
      processVideo.dispatchEvent(new Event(shown ? 'story-visible' : 'story-hidden'));
    }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('load', schedule);
  document.addEventListener('visibilitychange', schedule);
  preference.addEventListener('change', () => {
    root.classList.toggle('no-stage', preference.matches);
    [process, result, ...beats].forEach(element => { element.removeAttribute('style'); element.inert = false; });
    schedule();
  });
  schedule();
})();
