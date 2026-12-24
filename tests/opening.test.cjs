const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const source = readFileSync(new URL('../video-controls.js', 'file://' + __filename), 'utf8');

function setup(reduced = false) {
  const listeners = new Map();
  const eventTarget = name => ({
    addEventListener(event, callback) { listeners.set(name + ':' + event, callback); },
    setAttribute(key, value) { this[key] = value; },
  });
  const video = Object.assign(eventTarget('video'), {
    paused: true,
    play() { this.paused = false; listeners.get('video:play')?.(); return Promise.resolve(); },
    pause() { this.paused = true; listeners.get('video:pause')?.(); },
  });
  const button = eventTarget('button');
  const preference = Object.assign(eventTarget('preference'), { matches: reduced });
  const document = Object.assign(eventTarget('document'), {
    hidden: false,
    querySelectorAll() { return [video]; },
  });
  video.parentElement = { querySelector: () => button };
  let observe;
  runInNewContext(source, {
    document, matchMedia: () => preference,
    IntersectionObserver: class { constructor(cb) { observe = cb; } observe() {} },
  });
  return { video, button, document, preference,
    visible(value) { observe([{ isIntersecting: value }]); },
    click() { listeners.get('button:click')(); },
    emit(name) { listeners.get(name)(); },
  };
}

test('video plays only in view and pause stays respected after re-entry', () => {
  const s = setup();
  s.visible(true); assert.equal(s.video.paused, false);
  assert.equal(s.button['aria-pressed'], 'false');
  s.click(); assert.equal(s.video.paused, true);
  s.visible(false); s.visible(true); assert.equal(s.video.paused, true);
  s.click(); assert.equal(s.video.paused, false);
  s.visible(false); assert.equal(s.video.paused, true);
});
test('reduced motion is static until explicitly played', () => {
  const s = setup(true);
  s.visible(true); assert.equal(s.video.paused, true);
  s.click(); assert.equal(s.video.paused, false);
  s.emit('preference:change'); assert.equal(s.video.paused, true);
});
test('background tab never keeps playing', () => {
  const s = setup(); s.visible(true);
  s.document.hidden = true; s.emit('document:visibilitychange');
  assert.equal(s.video.paused, true);
  s.document.hidden = false; s.emit('document:visibilitychange');
  assert.equal(s.video.paused, false);
});

test('timeline pause cannot be overridden by visibility callbacks', () => {
  const s = setup(); s.visible(true);
  s.emit('video:story-hidden'); assert.equal(s.video.paused, true);
  s.visible(true); assert.equal(s.video.paused, true);
  s.emit('video:story-visible'); assert.equal(s.video.paused, false);
});
