/* Scroll-driven depth: one coalesced frame per scroll, no idle animation loop. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const beat = (progress, index, count) => {
    const p = clamp(progress), selected = Math.min(count - 1, Math.floor(p * count));
    const enter = index === 0 ? 1 : clamp((p * count - index) / .16);
    return { opacity: index === selected ? .65 + enter * .35 : 0,
      z: (1 - enter) * 55, y: (1 - enter) * 10 };
  };
  // Product first, flashback to the fabric, then the complete transformation.
  const heroTime = (progress, range) => {
    const p = clamp(progress), span = range.end - range.start;
    const frame = p <= .32 ? .54 + (.045 - .54) * p / .32 : .045 + .955 * (p - .32) / .68;
    return range.start + span * frame;
  };
  // Pure functions are also used by the dependency-free regression tests.
  if (typeof module !== 'undefined' && module.exports) { module.exports = { clamp, smooth, beat, heroTime }; return; }
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('[data-depth-scene]')];
  const hero = document.querySelector('#hero');
  const portal = document.querySelector('.hero-portal');
  const heroVideo = document.querySelector('.cinema-video');
  const instructions = document.querySelector('#filmInstructions');
  const threadDetail = document.querySelector('.thread-detail');
  const threadCanvas = document.querySelector('#threadCanvas');
  const fallbackPath = document.querySelector('.thread-fallback path');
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
      const tilt = section.id === 'atelier' ? '' : ` rotateX(${state.y * -.6}deg)`;
      element.style.transform = `translate3d(0,${state.y}px,${state.z}px)${tilt}`;
      element.setAttribute('aria-hidden', String(state.opacity < .1));
      element.inert = state.opacity < .1;
    });
    const counter = section.querySelector('.beat-count');
    if (counter) counter.textContent = `0${Math.min(beats.length, Math.floor(progress * beats.length) + 1)} / 0${beats.length}`;
  }
  function renderFilm(progress) {
    showBeats(hero, progress, '.hero-beat');
    hero.querySelector('.scene-progress i').style.transform = `scaleX(${progress})`;
    const approach = Math.sin(progress * Math.PI);
    portal.style.transform = `translate3d(0,${-approach * 2}%,${approach * 125}px) rotateX(${(1 - progress) * 2}deg) rotateY(${-4 + progress * 8}deg)`;
  }
  const scrubber = window.IKALO_CREATE_SCRUBBER(heroVideo, progress => {
    if (!preference.matches) renderFilm(progress);
  }, { mapTime: heroTime });
  scrubber.setActive(false);
  heroVideo.controls = preference.matches;
  instructions.textContent = preference.matches ? 'Lecture manuelle : utilisez les commandes du film.' : 'Défilez pour remonter le fil.';
  if (!preference.matches) renderFilm(0);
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
      if (section === hero) {
        scrubber.update(p, active && !preference.matches && !document.hidden);
        return;
      }
      if (!active || preference.matches) return;
      section.querySelector('.scene-progress i').style.transform = `scaleX(${p})`;
      if (section.id === 'fil') {
        showBeats(section, p, '.story-beat');
        const detail = smooth(.76, .98, p);
        threadDetail.style.opacity = detail.toFixed(3);
        threadDetail.style.transform = `perspective(1100px) translate3d(${(1 - detail) * 18}%,${(1 - detail) * 12}%,${(1 - detail) * -460}px) rotateY(${-24 + detail * 38}deg) rotateZ(${-10 + detail * 6}deg)`;
        threadCanvas.style.opacity = (1 - detail).toFixed(3);
        fallbackPath.style.strokeDashoffset = (.9 * (1 - p)).toFixed(3);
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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { heroVideo.pause(); scrubber.setActive(false); }
    schedule();
  });
  preference.addEventListener('change', () => {
    heroVideo.pause();
    heroVideo.controls = preference.matches;
    instructions.textContent = preference.matches ? 'Lecture manuelle : utilisez les commandes du film.' : 'Défilez pour remonter le fil.';
    scrubber.setActive(!preference.matches && !document.hidden);
    scenes.forEach(section => section.querySelectorAll('[style]').forEach(element => element.removeAttribute('style')));
    scenes.forEach(section => section.querySelectorAll('[inert],[aria-hidden]').forEach(element => {
      if (element.matches('.hero-beat,.story-beat,.atelier-beat,.cinema-copy,.atelier-process')) {
        element.inert = false; element.removeAttribute('aria-hidden');
      }
    }));
    schedule();
  });
  schedule();
})();
