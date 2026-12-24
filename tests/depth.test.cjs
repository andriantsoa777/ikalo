const { test } = require('node:test');
const assert = require('node:assert/strict');
const { beat, smooth, clamp } = require('../opening.js');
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

test('sentences only change with their own range, edges included', () => {
  const { within } = require('../opening.js');
  assert.ok(within(0, 0, .2)); assert.ok(within(1, .84, 1));
  assert.ok(!within(.3, 0, .2)); assert.ok(!within(-1, 0, .25));
});
