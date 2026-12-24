/* Scroll-driven depth: one coalesced frame per scroll, no idle animation loop. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const beat = (progress, index, count) => {
    const local = clamp(progress) * count - index;
    const enter = index === 0 ? 1 : clamp(local / .18);
    const leave = index === count - 1 ? 1 : clamp((1 - local) / .18);
    const opacity = local < 0 || local > 1 ? 0 : Math.min(enter, leave);
    return { opacity, z: (1 - enter) * 150 - (1 - leave) * 190, y: (1 - enter) * 22 - (1 - leave) * 14 };
  };
  // Pure functions are also used by the dependency-free regression tests.
  if (typeof module !== 'undefined' && module.exports) { module.exports = { clamp, smooth, beat }; return; }
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('[data-depth-scene]')];
  const hero = document.querySelector('#hero');
  const portal = document.querySelector('.hero-portal');
  const copy = document.querySelector('.cinema-copy');
  const process = document.querySelector('.atelier-process');
  const result = document.querySelector('.atelier-result');
  const processVideo = process.querySelector('video');
  let pending = false;
  let processShown = null;
  function showBeats(section, progress, selector) {
    const beats = [...section.querySelectorAll(selector)];
    beats.forEach((element, index) => {
      const state = beat(progress, index, beats.length);
      element.style.opacity = state.opacity.toFixed(3);
      element.style.visibility = state.opacity > .01 ? 'visible' : 'hidden';
      element.style.transform = `translate3d(0,${state.y}px,${state.z}px)`;
      element.setAttribute('aria-hidden', String(state.opacity < .1));
      element.inert = state.opacity < .1;
    });
    const counter = section.querySelector('.beat-count');
    if (counter) counter.textContent = `0${Math.min(beats.length, Math.floor(progress * beats.length) + 1)} / 0${beats.length}`;
  }
  function frame() {
    pending = false;
    const vh = innerHeight;
    // All layout reads precede writes.
    const states = scenes.map(section => {
      const rect = section.getBoundingClientRect();
      return { section, active: rect.top < vh && rect.bottom > 0,
        progress: clamp(-rect.top / Math.max(1, rect.height - vh)) };
    });
    states.forEach(({ section, active, progress: p }) => {
      section.classList.toggle('scene-active', active && !preference.matches);
      if (!active || preference.matches) return;
      section.querySelector('.scene-progress i').style.transform = `scaleX(${p})`;
      if (section === hero) {
        portal.style.transform = `translateZ(${-p * 440}px) rotateX(${p * 12}deg) rotateY(${-p * 8}deg)`;
        copy.style.opacity = clamp(1 - p * 2.2).toFixed(3);
        copy.style.transform = `translate3d(0,${-p * 65}px,${-p * 200}px)`;
        copy.inert = p > .45;
      } else if (section.id === 'fil') {
        showBeats(section, p, '.story-beat');
      } else {
        const t = smooth(.22, .82, p);
        process.style.transform = `translate3d(${-t * 76}%,${-t * 6}%,${t * 180}px) rotateY(${-t * 58}deg)`;
        process.style.opacity = (1 - smooth(.44, .78, p)).toFixed(3);
        process.inert = p > .68;
        result.style.transform = `translate3d(${(1 - t) * 20}%,0,${(1 - t) * -260}px) rotateY(${(1 - t) * -16}deg)`;
        result.style.opacity = smooth(.35, .78, p).toFixed(3);
        showBeats(section, p, '.atelier-beat');
      }
    });
    const fil = states.find(state => state.section.id === 'fil');
    window.dispatchEvent(new CustomEvent('ikalo:thread', { detail: { ...fil, reduced: preference.matches } }));
    const atelier = states.find(state => state.section.id === 'atelier');
    const shown = atelier.active && (preference.matches || atelier.progress < .7);
    if (shown !== processShown) {
      processShown = shown;
      processVideo.dispatchEvent(new Event(shown ? 'story-visible' : 'story-hidden'));
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(frame); }
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('load', schedule);
  document.addEventListener('visibilitychange', schedule);
  preference.addEventListener('change', () => {
    scenes.forEach(section => section.querySelectorAll('[style]').forEach(element => element.removeAttribute('style')));
    scenes.forEach(section => section.querySelectorAll('[inert],[aria-hidden]').forEach(element => {
      if (element.matches('.story-beat,.atelier-beat,.cinema-copy,.atelier-process')) {
        element.inert = false; element.removeAttribute('aria-hidden');
      }
    }));
    schedule();
  });
  schedule();
})();
