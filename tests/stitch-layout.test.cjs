const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const load = () => import('data:text/javascript;base64,' + readFileSync(require.resolve('../stitch-layout.js')).toString('base64'));
const length = v => Math.hypot(...v);

test('name and bag fit the instance budget with valid frames', async () => {
  const { nameLayout, bagLayout, COLORS } = await load();
  for (const list of [nameLayout(false).stitches, nameLayout(true).stitches, bagLayout()]) {
    assert.ok(list.length > 400 && list.length <= 900, `${list.length} stitches`);
    for (const s of list) {
      assert.ok([...s.p, ...s.up, ...s.n].every(Number.isFinite));
      assert.ok(Math.abs(length(s.up) - 1) < 1e-6 && Math.abs(length(s.n) - 1) < 1e-6);
      assert.ok(s.color in COLORS);
    }
  }
});
test('portrait name is stacked, so it stays large on phones', async () => {
  const { nameLayout } = await load();
  assert.ok(nameLayout(true).width < nameLayout(false).width * .7);
  assert.ok(nameLayout(true).height > nameLayout(false).height);
});
test('bag rounds are worked bottom to top, without gaps', async () => {
  const { bagLayout, BAG } = await load();
  const bag = bagLayout();
  for (let i = 1; i < bag.length; i++) assert.ok(bag[i].row >= bag[i - 1].row);
  for (let row = 0; row < BAG.rows; row++) {
    const round = bag.filter(s => s.row === row);
    assert.equal(round.length, BAG.columns);
    round.forEach((s, i) => { const n = round[(i + 1) % round.length]; assert.ok(length(s.p.map((v, k) => v - n.p[k])) < .33); });
  }
});
test('one continuous timeline from the name to the finished piece', async () => {
  const { timeline, strandPoint } = await load();
  const start = timeline(0, 0), end = timeline(1, 1);
  assert.deepEqual([start.unravel, start.dark, start.build, start.photo], [0, 0, 0, 0]);
  assert.deepEqual([end.unravel, end.dark, end.build, end.photo], [1, 0, 1, 1]);
  let previous = -1;
  for (let i = 0; i <= 200; i++) {
    const { build, photo } = timeline(1, i / 200);
    assert.ok(build >= previous); previous = build;
    if (photo > 0) assert.equal(build, 1, 'the photograph never replaces an unfinished bag');
    assert.ok(strandPoint(i / 200, i % 3, i / 200, 2).every(Number.isFinite));
  }
});
test('doorway, skirt, wheel and frame share the same yarn budget', async () => {
  const L = await load();
  for (const list of [[...L.doorLayout(), ...L.skirtLayout()], L.shopLayout()]) {
    assert.ok(list.length <= 900, `${list.length}`);
    for (const s of list) {
      assert.ok([...s.p, ...s.up, ...s.n].every(Number.isFinite) && s.color in L.COLORS);
      assert.ok(Math.abs(s.up[0] * s.n[0] + s.up[1] * s.n[1] + s.up[2] * s.n[2]) < .02, 'stitches lie flat on their surface');
    }
    const parts = list.map(s => s.part); assert.deepEqual(parts, [...parts].sort(), 'each part is contiguous');
  }
});
test('one unbroken thread is laced on the form, never through it', async () => {
  const { lacingPath, formPoint } = await load(), path = lacingPath();
  for (let i = 1; i < path.length; i++) assert.ok(length(path[i].map((v, k) => v - path[i - 1][k])) < .9, `jump at ${i}`);
  for (const p of path) { const a = Math.atan2(p[2] / .7, p[0]), s = formPoint(a, p[1], 0); assert.ok(Math.hypot(p[0], p[2]) > Math.hypot(s[0], s[2]) - .06); }
});
test('the atelier walks, laces, crochets, then knots the fringe', async () => {
  const { workshop } = await load();
  assert.equal(workshop(0, 0).show, 0);
  const near = workshop(1, .1); assert.deepEqual([near.first, near.laced, near.skirt], [1, 0, 0]);
  const end = workshop(1, 1); assert.deepEqual([end.pass, end.laced, end.skirt, end.fringe], [1, 1, 1, 1]);
});
