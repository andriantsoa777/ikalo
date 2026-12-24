const { test } = require('node:test');
const assert = require('node:assert/strict');
const { clamp, within } = require('../opening.js');
test('out-of-range scroll is safely clamped', () => { assert.equal(clamp(-4), 0); assert.equal(clamp(7), 1); });
test('sentences only change with their own range, edges included', () => {
  assert.ok(within(0, 0, .2)); assert.ok(within(1, .84, 1));
  assert.ok(!within(.3, 0, .2)); assert.ok(!within(-1, 0, .25));
});
