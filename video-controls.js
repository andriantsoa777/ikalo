/* Independent native-video controls for the opening; collection playback is unchanged. */
document.querySelectorAll('[data-story-video]').forEach(video => {
  const button = video.parentElement.querySelector('.film-toggle') || video.closest('section').querySelector('.film-toggle');
  video.muted = true;
  video.playsInline = true;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) { video.autoplay = false; video.pause(); }
  let pausedByUser = false;
  let manualPlay = false;
  let visible = false;
  let sceneAllowed = true;
  const sync = () => {
    const paused = video.paused;
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    button.innerHTML = paused ? 'Lire <span aria-hidden="true">▷</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
  };
  const update = () => {
    if (visible && sceneAllowed && !document.hidden && !pausedByUser && (!preference.matches || manualPlay)) {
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
  video.addEventListener('story-hidden', () => { sceneAllowed = false; update(); });
  video.addEventListener('story-visible', () => { sceneAllowed = true; update(); });
  sync();
});
