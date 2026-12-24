/* One seek in flight. New scroll positions replace the target, never queue up. */
(() => {
  const clamp = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  function createScrubber(video, onProgress = () => {}) {
    let progress = 0, active = true, busy = false, disposed = false;
    const frame = 1 / 24;
    video.pause();
    video.muted = true;
    video.playsInline = true;
    const range = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= frame) return null;
      const end = Math.max(0, duration - frame);
      return { start: Math.min(.25, duration / 10, end / 2), end };
    };
    const notify = () => {
      const r = range();
      if (r) onProgress(clamp((video.currentTime - r.start) / (r.end - r.start)));
    };
    function pump() {
      const r = range();
      if (disposed || !active || busy || video.seeking || video.readyState < 1 || !r) return;
      const target = Math.min(r.end, Math.max(r.start, Math.round((r.start + progress * (r.end - r.start)) / frame) * frame));
      if (Math.abs(video.currentTime - target) < frame / 2) { notify(); return; }
      busy = true;
      try { video.currentTime = target; } catch { busy = false; }
    }
    const seeked = () => { busy = false; if (active && !disposed) { notify(); pump(); } };
    const mediaError = () => { busy = false; };
    video.addEventListener('loadedmetadata', pump);
    video.addEventListener('loadeddata', pump);
    video.addEventListener('seeked', seeked);
    video.addEventListener('error', mediaError);
    return {
      update(value, enabled) { progress = clamp(value); active = enabled; if (active) { video.pause(); pump(); } },
      setProgress(value) { progress = clamp(value); pump(); },
      setActive(value) { active = value; if (active) { video.pause(); pump(); } },
      dispose() {
        disposed = true;
        video.removeEventListener('loadedmetadata', pump);
        video.removeEventListener('loadeddata', pump);
        video.removeEventListener('seeked', seeked);
        video.removeEventListener('error', mediaError);
      },
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { createScrubber };
  else window.IKALO_CREATE_SCRUBBER = createScrubber;
})();
