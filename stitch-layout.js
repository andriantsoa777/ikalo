/* Pure geometry: where every stitch lives in the name, in the air, and in the bag.
   No Three.js and no DOM here, so the layout can be tested on its own. */
export const clamp = v => Math.max(0, Math.min(1, v));
export const smooth = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const COLORS = {
  ink: 0x2b262d, lavender: 0xb7a9e0, ivory: 0xfaf0dc, rose: 0xdb8499, wine: 0x9a2a45,
};

/* Even samples along a polyline: point and direction. */
function walk(points, pitch) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(...sub(points[i], points[i - 1])));
  const total = lengths.at(-1), count = Math.max(2, Math.round(total / pitch));
  const at = d => {
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < d) i++;
    const t = clamp((d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1));
    return points[i].map((v, k) => points[i - 1][k] + (v - points[i - 1][k]) * t);
  };
  return Array.from({ length: count }, (_, i) => {
    const d = (i + .5) / count * total;
    return { p: at(d), t: norm(sub(at(Math.min(total, d + pitch * .8)), at(Math.max(0, d - pitch * .8)))), end: Math.min(i, count - 1 - i) };
  });
}

/* A crocheted cord: rings of stitches around a path, closed at both ends. */
function cord(points, { radius, columns, pitch, size, color, closed = false }) {
  const out = [];
  walk(points, pitch).forEach(({ p, t, end }, row) => {
    const side = norm(cross(t, Math.abs(t[2]) > .9 ? [0, 1, 0] : [0, 0, 1])), front = norm(cross(side, t));
    const r = closed ? radius : radius * [.62, .92][end] || radius;
    for (let c = 0; c < columns; c++) {
      const a = (c + (row % 2) * .5) / columns * TAU;
      const n = front.map((v, k) => v * Math.cos(a) + side[k] * Math.sin(a));
      out.push({ p: p.map((v, k) => v + n[k] * r), up: t, n, size, color: typeof color === 'function' ? color(p) : color });
    }
  });
  return out;
}

const arc = (cx, cy, rx, ry, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = from + (to - from) * i / steps;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 0];
});
const LETTERS = {
  I: { w: .8, paths: [[[.4, 0, 0], [.4, 3, 0]]] },
  K: { w: 2.15, paths: [[[.35, 0, 0], [.35, 3, 0]], [[.85, 1.45, 0], [2, 3, 0]], [[1.12, 1.6, 0], [2.1, 0, 0]]] },
  A: { w: 2.6, paths: [[[.2, 0, 0], [1.2, 2.86, 0], [1.3, 3, 0], [1.4, 2.86, 0], [2.4, 0, 0]], [[.85, .95, 0], [1.75, .95, 0]]] },
  L: { w: 1.9, paths: [[[.35, 3, 0], [.35, .3, 0], [.5, .06, 0], [.75, 0, 0], [1.8, 0, 0]]] },
  O: { w: 2.7, paths: [arc(1.35, 1.5, 1.15, 1.5, Math.PI / 2, Math.PI / 2 + TAU, 60)] },
};
const LETTER_COLORS = { I: 'ink', K: 'lavender', A: 'ivory', L: 'rose', O: 'wine' };

export function nameLayout(portrait = false) {
  const lines = portrait ? ['IKA', 'LO'] : ['IKALO'], gap = .42, stitches = [];
  const widths = lines.map(line => [...line].reduce((s, l) => s + LETTERS[l].w + gap, -gap));
  const lineStep = 4;
  lines.forEach((line, row) => {
    let x = -widths[row] / 2;
    const y = ((lines.length - 1) / 2 - row) * lineStep - 1.5;
    for (const letter of line) {
      LETTERS[letter].paths.forEach(path => stitches.push(...cord(path.map(p => [p[0] + x, p[1] + y, p[2]]), {
        radius: .3, columns: 6, pitch: .25, size: .4, color: LETTER_COLORS[letter], closed: letter === 'O',
      })));
      x += LETTERS[letter].w + gap;
    }
  });
  return { stitches, width: Math.max(...widths) + .7, height: (lines.length - 1) * lineStep + 3.7 };
}

/* The bag: worked in rounds from the base up, then the handle. */
export const BAG = { rows: 14, columns: 36, width: 1.72, depth: .62, height: 3.05, base: -2.1 };
export function bagOutline(angle, level) {
  const power = .62, c = Math.cos(angle), s = Math.sin(angle);
  const belly = (.8 + .24 * Math.sin(Math.min(1, level * 1.5 + .12) * Math.PI / 2)) * (1 - .1 * smooth(.6, 1, level));
  return [Math.sign(c) * Math.abs(c) ** power * BAG.width * belly, Math.sign(s) * Math.abs(s) ** power * BAG.depth * (belly + .25 * (1 - level))];
}
/* Angles that share the outline into equal lengths, so no gap opens on the flat front. */
function evenAngles(level, count, shift) {
  const steps = 720, lengths = [0];
  for (let i = 1; i <= steps; i++) {
    const a = bagOutline((i - 1) / steps * TAU, level), b = bagOutline(i / steps * TAU, level);
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  let k = 1;
  return Array.from({ length: count }, (_, c) => {
    const d = (c + shift) / count * lengths[steps];
    while (k < steps && lengths[k] < d) k++;
    return (k - 1 + (d - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1)) / steps * TAU;
  });
}
export function bagLayout() {
  const stitches = [];
  for (let row = 0; row < BAG.rows; row++) for (const a of evenAngles(row / (BAG.rows - 1), BAG.columns, (row % 2) * .5)) {
    const level = row / (BAG.rows - 1);
    const [x, z] = bagOutline(a, level), [x1, z1] = bagOutline(a - .06, level), [x2, z2] = bagOutline(a + .06, level);
    const n = norm([z2 - z1, 0, x1 - x2]);
    if (n[0] * x + n[2] * z < 0) { n[0] *= -1; n[2] *= -1; }
    const band = x / BAG.width;
    stitches.push({ p: [x, BAG.base + level * BAG.height, z], up: [0, 1, 0], n, size: .33, row,
      color: band < -.42 ? 'ink' : band < -.12 ? 'ivory' : band < .4 ? 'ink' : band < .72 ? 'lavender' : 'ivory' });
  }
  const top = BAG.base + BAG.height;
  const handle = [[-1.2, top - .05, 0], [-1.2, top + .3, 0], ...arc(0, top + .55, 1.2, 1.45, Math.PI, 0, 40), [1.2, top + .3, 0], [1.2, top - .05, 0]];
  stitches.push(...cord(handle, { radius: .17, columns: 5, pitch: .215, size: .29, color: p => p[0] < 0 ? 'ivory' : 'lavender' }).map(s => ({ ...s, row: BAG.rows })));
  return stitches;
}

/* The atelier: two crocheted doorways, one behind the other, around the 9:16 films. */
export const DOOR = { half: 1.62, bottom: -2.72, spring: 1.1, depth: -15 };
export function doorLayout() {
  const { half, bottom, spring } = DOOR, corner = .4;
  const path = [[0, bottom, 0], ...arc(-half + corner, bottom + corner, corner, corner, -Math.PI / 2, -Math.PI, 8),
    ...arc(0, spring, half, half, Math.PI, 0, 40), ...arc(half - corner, bottom + corner, corner, corner, 0, -Math.PI / 2, 8), [0, bottom, 0]];
  const bands = ['ink', 'lavender', 'ivory', 'rose', 'wine'];
  const make = color => cord(path, { radius: .25, columns: 6, pitch: .26, size: .37, color, closed: true });
  const first = make(p => bands[Math.min(4, Math.floor((p[1] - bottom + .01) / 1.1))]).map(s => ({ ...s, door: 0 }));
  const second = make('wine').map(s => ({ ...s, p: [s.p[0], s.p[1], s.p[2] + DOOR.depth], door: 1 }));
  return [...first, ...second];
}
/* e: the atelier slides in. g: progress inside it. */
export function workshop(e, g) {
  return {
    show: smooth(.25, .6, e),
    first: clamp(e * .85 + g * 2),
    pass: smooth(.3, .64, g),
    dark: smooth(.4, .5, g),
    second: clamp((g - .36) / .28),
    web: clamp((g - .52) / .4),
  };
}

/* Between the two: three strands. `morph` 0 = tunnel around the visitor, 1 = ring around the bag. */
export function strandPoint(u, strand, morph, flow, out = [0, 0, 0]) {
  const a1 = u * TAU * 4 + strand * TAU / 3 + flow, r1 = 3.1 + Math.sin(u * 23 + strand) * .28;
  const a2 = u * TAU * 1.5 + strand * .5 + flow * 1.4, r2 = 2.35 + u * .75 + strand * .2;
  const tx = Math.cos(a1) * r1, ty = Math.sin(a1) * r1, tz = 9 - u * 40;
  const rx = Math.cos(a2) * r2, ry = -1.1 + Math.sin(a2 * 2 + strand) * .3 + (strand - 1) * .35, rz = Math.sin(a2) * r2;
  out[0] = tx + (rx - tx) * morph; out[1] = ty + (ry - ty) * morph; out[2] = tz + (rz - tz) * morph;
  return out;
}

/* The single timeline. h: from the top of the page to the start of chapter 01. f: chapter 01. */
export function timeline(h, f) {
  return {
    unravel: smooth(.08, .56, h),
    dark: smooth(.24, .46, h) * (1 - smooth(.2, .34, f)),
    ring: smooth(0, .24, f),
    build: clamp((f - .2) / .54),
    turn: smooth(.2, .9, f),
    photo: smooth(.86, .95, f),
  };
}
