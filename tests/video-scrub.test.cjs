const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createScrubber } = require('../video-scrub.js');
function fixture(duration = 10, readyState = 1, options = {}) {
  const handlers = {}, seeks = [], shown = [];
  let time = 0;
  const video = {
    duration, readyState, seeking: false, playCalls: 0,
    pause() {}, play() { this.playCalls++; },
    addEventListener(name, fn) { handlers[name] = fn; },
    removeEventListener(name) { delete handlers[name]; },
    get currentTime() { return time; },
    set currentTime(value) { time = value; this.seeking = true; seeks.push(value); },
  };
  const scrub = createScrubber(video, p => shown.push(p), options);
  return { video, seeks, shown, scrub,
    emit(name) { handlers[name]?.(); },
    finish() { video.seeking = false; handlers.seeked?.(); },
  };
}
test('scroll scrubs forward and backward without ever playing the video', () => {
  const s = fixture();
  s.scrub.update(0, true); s.finish(); assert.equal(s.video.currentTime, .25);
  s.scrub.update(.8, true); s.finish(); const later = s.video.currentTime;
  assert.ok(later > 7.9);
  s.scrub.update(.2, true); s.finish(); assert.ok(s.video.currentTime < later);
  assert.equal(s.video.playCalls, 0);
  assert.ok(Math.abs(s.shown.at(-1) - .2) < .005);
});
test('rapid scrolling replaces one pending target instead of accumulating seeks', () => {
  const s = fixture();
  s.scrub.update(.1, true);
  for (let i = 0; i <= 100; i++) s.scrub.update(i / 100, true);
  assert.equal(s.seeks.length, 1);
  assert.equal(s.shown.length, 0, 'no caption change before the image is decoded');
  s.finish(); assert.equal(s.seeks.length, 2);
  s.finish(); assert.equal(s.seeks.length, 2);
  assert.ok(Math.abs(s.shown.at(-1) - 1) < 1e-8);
});
test('metadata arrival seeks directly to the restored scroll position', () => {
  const s = fixture(NaN, 0);
  s.scrub.update(.6, true); assert.equal(s.seeks.length, 0);
  s.video.duration = 10; s.video.readyState = 1; s.emit('loadedmetadata');
  s.finish(); assert.ok(Math.abs(s.shown.at(-1) - .6) < .005);
});
test('off-screen updates never seek, and resume at the latest position', () => {
  const s = fixture();
  s.scrub.update(.8, false); assert.equal(s.seeks.length, 0);
  s.scrub.update(.3, true); assert.equal(s.seeks.length, 1);
  s.scrub.update(.7, false); s.finish(); assert.equal(s.seeks.length, 1);
  s.scrub.setActive(true); s.finish(); assert.ok(Math.abs(s.shown.at(-1) - .7) < .005);
});
test('boundary, invalid input and short-video handling stay finite and within duration', () => {
  for (const duration of [.06, 1, 10]) {
    const s = fixture(duration);
    for (const p of [-2, NaN, 3]) {
      s.scrub.update(p, true); s.finish();
      assert.ok(Number.isFinite(s.video.currentTime));
      assert.ok(s.video.currentTime >= 0 && s.video.currentTime < duration);
    }
  }
});
test('disposal removes listeners and stops further work', () => {
  const s = fixture(); s.scrub.dispose();
  s.scrub.update(.5, true); s.emit('loadedmetadata'); assert.equal(s.seeks.length, 0);
});

test('nonlinear film keeps captions tied to the decoded narrative position, not source time', () => {
  const { heroTime } = require('../opening.js');
  const s = fixture(10,1,{mapTime:heroTime});
  s.scrub.update(0,true); s.finish();
  assert.equal(s.video.currentTime,5.5);
  assert.equal(s.shown.at(-1),0);
  s.scrub.update(.3,true); s.finish();
  assert.ok(s.video.currentTime < 1.1);
  assert.equal(s.shown.at(-1),.3);
  s.scrub.update(.65,true);
  s.scrub.update(.9,true);
  s.finish(); assert.equal(s.shown.at(-1),.65);
  s.finish(); assert.equal(s.shown.at(-1),.9);
  assert.equal(s.video.playCalls,0);
});
