const { test } = require('node:test');
const assert = require('node:assert/strict');
const { beat, smooth, clamp, heroTime } = require('../opening.js');
test('first and last scenes are fully readable at either scroll boundary', () => {
  assert.equal(beat(0, 0, 3).opacity, 1);
  assert.equal(beat(1, 2, 3).opacity, 1);
  assert.equal(beat(0, 2, 3).opacity, 0);
});
test('exactly one readable message at every scroll position, with no invalid transforms', () => {
  for (let i = 0; i <= 1000; i++) {
    const states = [0, 1, 2].map(n => beat(i / 1000, n, 3));
    assert.equal(states.filter(s => s.opacity > .01).length, 1);
    states.forEach(s => { assert.ok(Number.isFinite(s.z)); assert.ok(s.opacity >= 0 && s.opacity <= 1); });
  }
});
test('out-of-range scroll is safely clamped', () => {
  assert.equal(clamp(-4), 0); assert.equal(clamp(7), 1);
  assert.equal(smooth(.2, .8, -1), 0); assert.equal(smooth(.2, .8, 2), 1);
});

test('timeline browser integration coalesces scroll frames and changes narrative', () => {
  const { runInNewContext } = require('node:vm');
  const { readFileSync } = require('node:fs');
  const handlers = {}, frames = [], events = [];
  const element = () => ({ style: {}, classList: { toggle() {} }, setAttribute() {}, querySelectorAll: () => [] });
  const makeScene = id => {
    const scene = element(); scene.id = id;
    scene.top = id === 'hero' ? 0 : id === 'fil' ? 200 : 400;
    scene.getBoundingClientRect = () => ({ top: scene.top, bottom: scene.top + 300, height: 300 });
    scene.progressBar = element(); scene.beats = [element(), element(), element()];
    scene.querySelector = s => s.includes('scene-progress') ? scene.progressBar : null;
    scene.querySelectorAll = () => scene.beats;
    return scene;
  };
  const scenes = ['hero','fil','atelier'].map(makeScene);
  const process = element(), result = element(), video = { dispatchEvent(e) { events.push(e.type); } };
  process.querySelector = () => video;
  const heroVideo = { pause() {} };
  const map = { '#hero': scenes[0], '.hero-portal': element(), '.cinema-video': heroVideo, '#filmInstructions': element(), '.thread-detail': element(), '#threadCanvas': element(), '.thread-fallback path': element(), '.atelier-process': process, '.atelier-result': result };
  const scrubUpdates = [];
  let filmFrame;
  const addEventListener = (name, fn) => { handlers[name] = fn; };
  const window = { dispatchEvent(e) { events.push(e.type); }, IKALO_CREATE_SCRUBBER: (video, callback) => { filmFrame = callback; return { setActive() {}, update(p, enabled) { scrubUpdates.push({ p, enabled }); } }; } };
  runInNewContext(readFileSync(require.resolve('../opening.js'),'utf8'), {
    document: { hidden: false, querySelectorAll: () => scenes, querySelector: s => map[s], addEventListener },
    window, innerHeight: 100, matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener, requestAnimationFrame: fn => frames.push(fn),
    Event: class { constructor(type) { this.type = type; } },
    CustomEvent: class { constructor(type, data) { this.type = type; this.detail = data.detail; } },
  });
  assert.equal(frames.length, 1); frames.shift()();
  assert.ok(events.includes('ikalo:thread'));
  assert.equal(frames.length, 0, 'no perpetual animation');
  assert.equal(scrubUpdates[0].enabled, true);
  filmFrame(.6);
  assert.equal(scenes[0].beats[1].inert, false);
  assert.match(map['.hero-portal'].style.transform, /rotateY/);
  scenes[1].top = -90;
  handlers.scroll(); handlers.scroll(); handlers.scroll();
  assert.equal(frames.length, 1); frames.shift()();
  assert.equal(scenes[1].beats[1].style.opacity, '1.000');
  assert.equal(scenes[1].beats[0].inert, true);
  assert.equal(frames.length, 0);
});

test('hero opens on the finished bags, traces back to fabric, then completes the transformation', () => {
  const r = { start: .25, end: 10 - 1/24 };
  assert.ok(heroTime(0,r) > 5.4 && heroTime(0,r) < 5.6);
  assert.ok(heroTime(.32,r) < .75);
  assert.ok(Math.abs(heroTime(.32 - 1e-8,r) - heroTime(.32 + 1e-8,r)) < 1e-5);
  assert.ok(Math.abs(heroTime(1,r) - r.end) < 1e-10);
  for (let i=1;i<=32;i++) assert.ok(heroTime(i/100,r) < heroTime((i-1)/100,r));
  for (let i=34;i<=100;i++) assert.ok(heroTime(i/100,r) > heroTime((i-1)/100,r));
});
