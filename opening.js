/* This observer belongs only to chapter 02; collection playback is unchanged. */
(() => {
  const video = document.querySelector('.atelier-film video');
  const button = document.querySelector('.film-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByUser = false;
  let manualPlay = false;
  let visible = false;
  const sync = () => {
    const paused = video.paused;
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Lire la vidéo de l’atelier' : 'Mettre la vidéo en pause');
    button.innerHTML = paused ? 'Lire <span aria-hidden="true">▷</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
  };
  const update = () => {
    if (visible && !document.hidden && !pausedByUser && (!preference.matches || manualPlay)) {
      video.play().catch(sync);
    } else video.pause();
  };
  button.addEventListener('click', () => {
    if (video.paused) {
      pausedByUser = false;
      manualPlay = true;
      video.play().catch(sync);
    } else {
      pausedByUser = true;
      video.pause();
    }
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    update();
  }, { threshold: .2 }).observe(video);
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  document.addEventListener('visibilitychange', update);
  preference.addEventListener('change', () => { manualPlay = false; update(); });
  sync();
})();
