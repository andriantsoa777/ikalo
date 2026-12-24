/* One WebGL scene behind the opening and chapter 01.
   The stitches that spell IKALO are the same ones that become the bag. */
import { COLORS, BAG, DOOR, PANEL, clamp, smooth, nameLayout, bagLayout, doorLayout, skirtLayout, shopLayout, strandPoint, timeline, workshop } from './stitch-layout.js?v=20261224b3';
import { createForm } from './stage-form.js?v=20261224b3';
import { createShop } from './stage-shop.js?v=20261224b3';

const stage = document.getElementById('stage3d');
const canvas = document.getElementById('stageCanvas');
const hero = document.getElementById('hero'), fil = document.getElementById('fil'), atelier = document.getElementById('atelier');
const market = document.getElementById('boutique'), finale = document.getElementById('contact'), night = stage.querySelector('.stage-night');
const FORM_Y = .75;
const photo = document.querySelector('.thread-detail');
const rowCount = document.getElementById('rowCount');
const root = document.documentElement;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (a, b, t) => a + (b - a) * t;

async function start() {
  const THREE = await import('./assets/vendor/three.module.min.js');
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, small ? 1.6 : 1.75);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .1, 80);

  /* light: a soft studio, with one window-like key */
  const studio = new THREE.Scene();
  const panel = (color, power, position, scale) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...position); m.scale.set(...scale); m.lookAt(0, 0, 0); studio.add(m);
  };
  studio.background = new THREE.Color(0x6d625c);
  panel(0xfff4e2, 5, [-5, 5, 4], [6, 6, 1]); panel(0xd9ccff, 2.4, [6, 1, 3], [3, 7, 1]); panel(0xffd9cf, 2, [0, -5, 2], [8, 3, 1]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, .035).texture;
  scene.environmentIntensity = .8;
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfff0da, 3.1);
  key.position.set(-5, 7, 9); key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.radius = 9; key.shadow.normalBias = .03;
  const rim = new THREE.DirectionalLight(0xc9b4ff, 1.5); rim.position.set(6, 2, -5);
  scene.add(key, key.target, rim);

  const shadowPlane = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x5a3328, opacity: .2 })); m.receiveShadow = true; scene.add(m); return m; };
  const wall = shadowPlane(); wall.position.z = -.75;
  const floor = shadowPlane(); floor.rotation.x = -Math.PI / 2; floor.position.y = BAG.base - .24;

  /* jersey: fine twisted ribs, used as relief */
  const cloth = document.createElement('canvas'); cloth.width = cloth.height = 128;
  const ctx = cloth.getContext('2d'), pixels = ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const rib = Math.abs(Math.sin((x + y * .5) / 128 * Math.PI * 12)), stitch = Math.sin((y - Math.abs((x % 10.67) - 5.3) * 1.4) / 128 * Math.PI * 40);
    const v = 110 + rib * 80 + stitch * 26 + (Math.random() - .5) * 46, i = (y * 128 + x) * 4;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v; pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const relief = new THREE.CanvasTexture(cloth);
  relief.wrapS = relief.wrapT = THREE.RepeatWrapping; relief.anisotropy = 4;

  /* one stitch: two plump loops leaning into a V, darker where they tuck in */
  function stitchGeometry() {
    const rings = small ? 10 : 14, sides = small ? 8 : 10, position = [], uv = [], color = [], index = [];
    for (const dir of [-1, 1]) {
      const offset = position.length / 3;
      for (let i = 0; i <= rings; i++) {
        const t = i / rings, body = Math.sin(Math.PI * Math.min(1, t * .94 + .03)) ** .62;
        const cx = dir * (.03 + .36 * t ** .85), cy = -.68 + t * 1.3, cz = Math.sin(t * Math.PI) * .2 - .1;
        for (let j = 0; j <= sides; j++) {
          const a = j / sides * Math.PI * 2, r = .25 * body;
          const x = Math.cos(a) * r, z = Math.sin(a) * r * 1.05;
          position.push(cx + x, cy - x * dir * .35, cz + z);
          uv.push(j / sides, t * 1.5);
          const tuck = clamp(.36 + .64 * smooth(-.24, .16, cz + z)) * mix(.62, 1, smooth(0, .3, t) * smooth(1, .82, t));
          color.push(tuck, tuck, tuck);
        }
      }
      for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
        const a = offset + i * (sides + 1) + j, b = a + sides + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    g.setIndex(index); g.computeVertexNormals();
    return g;
  }
  const fabric = extra => new THREE.MeshPhysicalMaterial({ roughness: .86, bumpMap: relief, bumpScale: 1.6, sheen: small ? 0 : .5, sheenRoughness: .55, sheenColor: new THREE.Color(0xfff1e4), ...extra });

  const bag = bagLayout(), doors = [...doorLayout(), ...skirtLayout()], gate = doorLayout().length, stand = shopLayout(), MAX = 900;
  const yarn = new THREE.InstancedMesh(stitchGeometry(), fabric({ vertexColors: true, side: THREE.DoubleSide }), MAX);
  yarn.castShadow = yarn.receiveShadow = true; yarn.frustumCulled = false;
  yarn.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(yarn);

  const basis = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  const ember = new THREE.Color(0xe88a5c), gateWheel = stand.filter(s => s.part === 0).length;
  const swatch = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, new THREE.Color(v)]));
  const prepare = (list, count) => Array.from({ length: count }, (_, i) => {
    const s = list[i] || list[(i * 7) % list.length];
    Y.fromArray(s.up); Z.fromArray(s.n); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
    return { x: s.p[0], y: s.p[1], z: s.p[2], q: new THREE.Quaternion().setFromRotationMatrix(basis.makeBasis(X, Y, Z)),
      size: list[i] ? s.size : 0, color: swatch[s.color], row: s.row ?? 0, part: s.part ?? 0 };
  });
  let name, A, B, D, S, N, portrait = null;
  const seeds = Array.from({ length: MAX }, (_, i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); });
  function compose(nextPortrait) {
    if (portrait === nextPortrait) return;
    portrait = nextPortrait; name = nameLayout(portrait);
    N = Math.min(MAX, Math.max(name.stitches.length, bag.length, doors.length, stand.length));
    A = prepare(name.stitches, N); B = prepare(bag, N); D = prepare(doors, N); S = prepare(stand, N); yarn.count = N;
  }

  /* loose fabric ties, the signature of every IKALO bag */
  const TIES = 8, SEG = 36;
  const ties = Array.from({ length: TIES }, (_, i) => {
    const g = new THREE.BufferGeometry(), index = [], uv = [];
    for (let s = 0; s <= SEG; s++) uv.push(0, s / 5, 1, s / 5);
    for (let s = 0; s < SEG; s++) { const a = s * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
    const mesh = new THREE.Mesh(g, fabric({ color: [COLORS.ink, COLORS.lavender, COLORS.ivory, COLORS.rose][i < 4 ? 0 : i % 3], bumpScale: .5, side: THREE.DoubleSide }));
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    return mesh;
  });
  const front = BAG.depth + .3, knot = [.05, -.35, front];
  function tieOnBag(i, u, time, out) {
    const sway = Math.sin(time * 1.1 + i * 2 + u * 3) * .07 * u;
    if (i < 2) { // bow loops
      const d = i ? 1 : -1, a = u * Math.PI * 2;
      return out.set(knot[0] + d * (1 - Math.cos(a)) * .44, knot[1] + Math.sin(a) * .3 * (1 - Math.cos(a)) * .6 + (1 - Math.cos(a)) * .09, knot[2] + (1 - Math.cos(a)) * .1 + Math.sin(a) * .05);
    }
    if (i < 4) { const d = i === 2 ? -1 : 1; return out.set(knot[0] + d * (u * .55 + Math.sin(u * 5) * .06) + sway, knot[1] - u * (1.25 + (i - 2) * .22), knot[2] + .03 + Math.sin(u * 4) * .08); }
    const d = i % 2 ? 1 : -1, y = i < 6 ? .85 : -.45; // side ties
    return out.set(d * (1.62 + Math.sin(u * 2.4) * .5) + sway, y + Math.sin(u * 3) * .16 - u * u * 1.35, .2 + u * .25);
  }
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), R = new THREE.Vector3();
  const temp = [0, 0, 0], line = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
  function drawTies(state, time, flow) {
    ties.forEach((mesh, i) => {
      const land = smooth(.62 + i * .025, .82 + i * .025, state.build), fly = state.unravel;
      mesh.visible = fly > .02;
      if (!mesh.visible) return;
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG;
        strandPoint(clamp(.05 + i * .105 + u * .07), i % 3, state.ring, flow * 1.5 + i, temp);
        P.fromArray(temp); const squeeze = mix(.74, 1.12, state.ring); P.x *= squeeze; P.y = P.y * mix(squeeze, 1, state.ring) + state.ring * Math.sin(u * 5 + i + time) * .3;
        tieOnBag(i, u, time, Q);
        line[s].lerpVectors(P, Q, land);
      }
      const array = mesh.geometry.attributes.position.array, width = mix(.12, i < 2 ? .17 : .1, land) * smooth(.02, .5, fly);
      for (let s = 0; s <= SEG; s++) {
        T.subVectors(line[Math.min(SEG, s + 1)], line[Math.max(0, s - 1)]).normalize();
        const twist = (s / SEG * 3 + i) * (1 - land);
        R.set(Math.sin(twist) * .8, .25 * (1 - land) + (i < 2 ? .8 * land : 0), Math.cos(twist) + .1);
        W.crossVectors(T, R).normalize().multiplyScalar(width * (i < 2 ? 1 - .55 * land * (1 - Math.sin(s / SEG * Math.PI)) : 1));
        line[s].clone().add(W).toArray(array, s * 6); line[s].clone().sub(W).toArray(array, s * 6 + 3);
      }
      mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.computeVertexNormals();
    });
  }

  /* the hook that works the current stitch */
  const hook = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xd8a45f, metalness: .9, roughness: .24 });
  const profile = [[0, 0], [.05, .02], [.085, .1], [.085, .2], [.05, .28], [.06, .5], [.085, .7], [.085, 3.2], [.06, 3.3], [0, 3.32]].map(p => new THREE.Vector2(...p));
  hook.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 20), metal));
  hook.children[0].castShadow = true; scene.add(hook);

  /* the films, seen through the doorways */
  const arch = new THREE.Shape();
  arch.moveTo(-DOOR.half, DOOR.bottom); arch.lineTo(DOOR.half, DOOR.bottom); arch.lineTo(DOOR.half, DOOR.spring);
  arch.absarc(0, DOOR.spring, DOOR.half, 0, Math.PI, false); arch.lineTo(-DOOR.half, DOOR.bottom);
  const opening = new THREE.ShapeGeometry(arch, 40), spots = opening.attributes.position, tall = DOOR.spring + DOOR.half - DOOR.bottom;
  for (let i = 0; i < spots.count; i++) opening.attributes.uv.setXY(i, .5 + spots.getX(i) / (tall * 9 / 16), (spots.getY(i) - DOOR.bottom) / tall);
  const films = [...atelier.querySelectorAll('video')].map((video, i) => {
    const material = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true });
    // Film colours go straight to the screen: same shader for poster and film, no recompile on swap.
    material.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <colorspace_fragment>', ''); };
    material.map = new THREE.TextureLoader().load(video.poster);
    let live = null; // the poster stays until a real frame has been decoded
    video.addEventListener('playing', () => { live ??= new THREE.VideoTexture(video); });
    const mesh = new THREE.Mesh(opening, material); mesh.position.z = i * DOOR.depth; mesh.visible = false; scene.add(mesh);
    mesh.onBeforeRender = () => { if (live?.version > 0 && material.map !== live) material.map = live; };
    return mesh;
  });

  const colors = COLORS, form = createForm(THREE, { fabric, colors, small });
  form.group.position.set(0, FORM_Y, DOOR.depth); scene.add(form.group);
  const shop = createShop(THREE, { section: market, camera, colors }); scene.add(shop.group);
  new IntersectionObserver((entries, observer) => { if (entries.some(entry => entry.isIntersecting)) { shop.load(); observer.disconnect(); } }, { rootMargin: '250% 0px' }).observe(market);

  /* pointer: the cloth gives way under it */
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, force: 0, target: 0 };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = 1 - e.clientY / innerHeight * 2; pointer.target = 1;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.target = 0; pointer.x = pointer.y = 0; });

  let width = 0, height = 0;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w; height = h; renderer.setSize(w, h, false); camera.aspect = w / h; compose(w / h < .8);
  }

  const matrix = new THREE.Matrix4(), position = new THREE.Vector3(), rotation = new THREE.Quaternion(), airQ = new THREE.Quaternion();
  const scale = new THREE.Vector3(), tint = new THREE.Color(), next = [0, 0, 0], here = [0, 0, 0], look = new THREE.Vector3(), eye = new THREE.Vector3();
  const ray = new THREE.Vector3();
  let gather = 0, home = 0, h = 0, f = 0, e = 0, g = 0, intro = 0, first = true, before = 0, raf = 0, slow = 0, lost = false;

  function read() {
    const vh = innerHeight, heroBox = hero.getBoundingClientRect(), filBox = fil.getBoundingClientRect(), box = atelier.getBoundingClientRect();
    return { h: clamp(-heroBox.top / heroBox.height), f: clamp(-filBox.top / Math.max(1, filBox.height - vh)), 
      e: clamp(1 - box.top / vh), g: clamp(-box.top / Math.max(1, box.height - vh)), visible: box.bottom > 0,
      market: market.getBoundingClientRect(), finale: finale.getBoundingClientRect() };
  }
  function render(now) {
    raf = 0;
    const goal = read();
    const closing = !goal.visible && goal.market.top < innerHeight && goal.finale.bottom > 0;
    stage.style.visibility = goal.visible || closing ? 'visible' : 'hidden';
    if (!closing) gather = home = 0;
    if (!(goal.visible || closing) || document.hidden || preference.matches || lost) { before = 0; root.classList.remove('on-dark'); return; }
    const elapsed = before ? now - before : 16, dt = Math.min(.1, elapsed / 1000); before = now;
    // Slow devices get fewer pixels, never a different story.
    slow = mix(slow, elapsed > 26 ? 1 : 0, .03);
    if (slow > .75 && ratio > 1) { ratio = Math.max(1, ratio - .3); renderer.setPixelRatio(ratio); width = 0; slow = 0; }
    resize();
    if (first) { h = goal.h; f = goal.f; e = goal.e; g = goal.g; intro = h > .1 ? 1 : 0; first = false; stage.classList.add('ready'); }
    const ease = 1 - Math.exp(-dt * 7); h = mix(h, goal.h, ease); f = mix(f, goal.f, ease); e = mix(e, goal.e, ease); g = mix(g, goal.g, ease);
    intro = Math.min(1, intro + dt / 3.4);
    const time = now / 1000, state = timeline(h, f), scrolled = state.unravel;
    const loose = Math.max(scrolled, 1 - intro), flow = time * .12 + h * 2.2 + f * 5;
    pointer.sx = mix(pointer.sx, pointer.x, ease * .6); pointer.sy = mix(pointer.sy, pointer.y, ease * .6);
    pointer.force = mix(pointer.force, pointer.target, ease * .5);

    const inside = e > .02;
    films.forEach(mesh => { mesh.visible = false; }); form.group.visible = shop.group.visible = false;
    if (closing) { renderClosing(goal, time, flow, dt, ease); wake(); return; }
    night.style.clipPath = '';
    if (inside) { renderWorkshop(time, flow, dt); wake(); return; }
    key.position.z = 9; key.target.position.z = 0; key.target.updateMatrixWorld();
    wall.position.z = -.75;

    /* camera: facing the name → through the tunnel → around the bag */
    const halfV = Math.tan(camera.fov * Math.PI / 360);
    const fitName = Math.max(name.width / 2 / (halfV * camera.aspect) * 1.09, name.height / 2 / halfV * 1.62);
    const fitBag = portrait ? Math.max(12.4 / 2 / halfV, 5  / 2 / (halfV * camera.aspect)) : 7.7 / 2 / halfV;
    const dive = smooth(.1, .9, h), orbit = state.ring;
    eye.set(pointer.sx * .9 * (1 - dive), .15 + pointer.sy * .5 * (1 - dive), mix(fitName, 5.4, dive));
    look.set(0, 0, -4 * dive);
    const climb = Math.sin(clamp(f) * Math.PI) * 1.7 + .35;
    eye.lerp(position.set(pointer.sx * .7, climb, fitBag), orbit); look.lerp(position.set(0, -.05, 0), orbit);
    camera.position.copy(eye); camera.lookAt(look); camera.rotation.z += Math.sin(dive * Math.PI) * .28 * (1 - orbit);
    const shiftX = portrait ? 0 : -.215 * orbit, shiftY = portrait ? mix(.07 * (1 - dive), .135, orbit) : mix(.1 * (1 - dive), -.035, orbit);
    camera.setViewOffset(width, height, shiftX * width, shiftY * height, width, height);
    camera.updateMatrixWorld();

    /* where the pointer meets the name */
    ray.set(pointer.sx, pointer.sy, .5).unproject(camera).sub(camera.position);
    const reach = -camera.position.z / (ray.z || -1), px = camera.position.x + ray.x * reach, py = camera.position.y + ray.y * reach;

    const turn = -1.15 + state.turn * (Math.PI * 2 + 1.15) + Math.sin(time * .5) * .05 + pointer.sx * .12;
    const spinQ = rotation.clone().setFromAxisAngle(Y.set(0, 1, 0), turn), cos = Math.cos(turn), sin = Math.sin(turn);
    const active = state.build * bag.length * 1.04;
    for (let i = 0; i < N; i++) {
      const a = A[i], b = B[i], seed = seeds[i], order = i / N;
      const away = smooth(0, 1, clamp(loose * 1.75 - (intro < 1 && scrolled < .01 ? order : seed * .45 + (1 - order) * .3)));
      const placed = state.build > 0 ? smooth(0, 1, clamp((active - i) / 26)) : 0;
      const strand = i % 3, u = ((i - strand) / N + seed * .002) % 1;
      strandPoint(u, strand, state.ring, flow, here); strandPoint(u + .004, strand, state.ring, flow, next);
      Y.set(next[0] - here[0], next[1] - here[1], next[2] - here[2]).normalize();
      Z.set(-here[0], -here[1] * (1 - state.ring), .001).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
      airQ.setFromRotationMatrix(basis.makeBasis(X, Y, Z));

      // name, breathing and yielding
      const dx = a.x - px, dy = a.y - py, press = Math.exp(-(dx * dx + dy * dy) / .9) * pointer.force * (1 - away);
      const wave = Math.sin(time * 1.1 + a.x * .7) * .045;
      const lift = Math.sin(away * Math.PI) * (seed - .3) * 2.4;
      let x = mix(a.x + dx * press * .55, here[0], away), y = mix(a.y + wave + dy * press * .55, here[1], away) + lift * .6, z = mix(a.z + press * (1.1 + seed * .8), here[2], away) + lift;
      rotation.copy(a.q).slerp(airQ, away);
      if (press > .01) rotation.multiply(airQ.setFromAxisAngle(X.set(seed - .5, .5 - seed, 1).normalize(), press * (seed - .5) * 3));
      let size = mix(a.size, .4, away);
      if (placed > 0) {
        const bx = b.x * cos + b.z * sin, bz = b.z * cos - b.x * sin;
        const bow = Math.sin(placed * Math.PI);
        x = mix(x, bx, placed) * (1 + bow * .12); y = mix(y, b.y, placed) + bow * .5; z = mix(z, bz, placed);
        airQ.multiplyQuaternions(spinQ, b.q); rotation.slerp(airQ, placed);
        size = mix(size, b.size, placed) * (1 + bow * .25);
      } else if (state.ring > 0) size = mix(size, .27, state.ring);
      if (i >= bag.length) size *= 1 - smooth(.55, .9, state.build); // spare yarn is used up
      matrix.compose(position.set(x, y, z), rotation, scale.setScalar(size));
      yarn.setMatrixAt(i, matrix);
      tint.copy(a.color).lerp(b.color, Math.max(smooth(.3, .9, h), placed)).multiplyScalar(.92 + seed * .16);
      yarn.setColorAt(i, tint);
    }
    yarn.instanceMatrix.needsUpdate = true; yarn.instanceColor.needsUpdate = true;

    drawTies(state, time, flow);
    ties.forEach((mesh, i) => { mesh.rotation.y = turn * smooth(.62 + i * .025, .82 + i * .025, state.build); });

    const work = B[Math.min(bag.length - 1, Math.max(0, Math.floor(active)))], shown = smooth(0, .05, state.build) * (1 - smooth(.94, 1, state.build));
    hook.visible = shown > .01;
    if (hook.visible) {
      // Follows the round being worked, always on the visible side.
      const sweep = Math.sin(active * .17);
      hook.position.set(sweep * 1.45, mix(hook.position.y, work.y + .05, ease), 1 + Math.cos(active * .5) * .1);
      hook.rotation.set(.75, 0, -.75 + sweep * .22); hook.scale.setScalar(shown * .8);
    }

    wall.material.opacity = .2 * (1 - smooth(.05, .5, scrolled)) * smooth(.2, 1, intro); wall.visible = wall.material.opacity > .005;
    floor.material.opacity = .22 * smooth(.3, .5, f); floor.visible = floor.material.opacity > .005;
    renderer.render(scene, camera);

    stage.style.setProperty('--dark', state.dark.toFixed(3));
    root.classList.toggle('on-dark', state.dark > .5);
    canvas.style.opacity = (1 - state.photo).toFixed(3);
    photo.style.opacity = state.photo.toFixed(3);
    const settle = 1 - state.photo;
    photo.style.transform = `perspective(1200px) rotateY(${settle * -50 + pointer.sx * 9}deg) rotateX(${pointer.sy * -6}deg) scale(${1 - settle * .08})`;
    const rows = Math.min(BAG.rows, Math.ceil(state.build * bag.length / BAG.columns));
    const label = state.build <= 0 ? 'Le premier nœud' : state.build >= 1 ? 'Pièce terminée' : rows < BAG.rows ? `Rang ${String(rows).padStart(2, '0')} / ${BAG.rows}` : 'L’anse';
    if (rowCount.textContent !== label) rowCount.textContent = label;
    wake();
  }
  const put = (i, target, made, airScale, size, color, seed, bow) => {
    // `here` and `next` hold the loose strand; the stitch settles from it into its place.
    Y.set(next[0] - here[0], next[1] - here[1], next[2] - here[2]).normalize();
    Z.set(-here[0], .4, .001).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
    airQ.setFromRotationMatrix(basis.makeBasis(X, Y, Z));
    position.set(mix(here[0], target.x, made), mix(here[1], target.y, made) + bow * .4, mix(here[2], target.z, made) + bow * (seed + .3) * 1.4);
    rotation.copy(airQ).slerp(target.q, made);
    yarn.setMatrixAt(i, matrix.compose(position, rotation, scale.setScalar(size && mix(airScale, size, made) * (1 + bow * .2))));
    yarn.setColorAt(i, tint.copy(color).multiplyScalar(.92 + seed * .16));
  };
  const goalAt = { x: 0, y: 0, z: 0, q: new THREE.Quaternion() }, turnQ = new THREE.Quaternion(), upward = new THREE.Vector3(0, 1, 0);
  const sent = () => { yarn.instanceMatrix.needsUpdate = true; yarn.instanceColor.needsUpdate = true; };
  function focus(z) { key.position.z = 9 + z; key.target.position.z = z; key.target.updateMatrixWorld(); }
  function rest() { ties.forEach(mesh => { mesh.visible = false; }); hook.visible = wall.visible = floor.visible = false; }

  /* the same yarn: a doorway to walk through, then a dress form to clothe */
  function renderWorkshop(time, flow, dt) {
    const s = workshop(e, g), halfV = Math.tan(camera.fov * Math.PI / 360);
    const far = portrait ? Math.max(10.4 / 2 / halfV, 4.7 / 2 / (halfV * camera.aspect)) : 7.6 / 2 / halfV;
    const walk = s.pass, through = Math.sin(walk * Math.PI), swing = (1 - smooth(0, .24, g)) * 4.6;
    // Close on the weaving hands first, then back to see the whole silhouette.
    const near = smooth(.42, .54, g) * (1 - smooth(.68, .86, g));
    const z = mix(far, DOOR.depth + far, walk) - near * far * .36;
    eye.set(swing * (1 - walk) + pointer.sx * .8, .25 + pointer.sy * .5 + near * 1.1, z);
    look.set(0, near * .95, walk < .5 ? mix(0, z - 6, smooth(.1, .5, walk)) : mix(z - 6, DOOR.depth, smooth(.5, .9, walk)));
    camera.position.copy(eye); camera.lookAt(look); camera.rotation.z += through * -.1;
    camera.setViewOffset(width, height, portrait ? 0 : -.2 * (1 - through) * width, (portrait ? .1 : -.035) * (1 - through) * height, width, height);
    camera.updateMatrixWorld();

    const turn = Math.PI * .1 - smooth(.42, 1, g) * Math.PI * 4 + Math.sin(time * .5) * .06, cos = Math.cos(turn), sin = Math.sin(turn);
    turnQ.setFromAxisAngle(upward, turn);
    for (let i = 0; i < N; i++) {
      const d = D[i], seed = seeds[i], dressed = d.part === 1, strand = i % 3;
      const order = dressed ? (i - gate) / (doors.length - gate) : i / gate, t = order + seed * .002, step = .004;
      const made = smooth(0, 1, clamp((dressed ? s.skirt : s.first) * 1.9 - order * .75 - seed * .15));
      if (dressed) { // a loose spiral lining the way through, drawn in around the form
        const reel = smooth(.44, .6, g), spiral = (v, out) => {
          const a = v * Math.PI * 6 + strand * Math.PI * 2 / 3 + flow, r = mix(3.5, 2.5 + v * .5, reel);
          out[0] = Math.cos(a) * r; out[1] = mix(Math.sin(a) * r, -1.3 + strand * .3 + Math.sin(a * 2) * .2, reel); out[2] = mix(-1.5 - v * 13, DOOR.depth + Math.sin(a) * r, reel);
        };
        spiral(t, here); spiral(t + step, next);
        goalAt.x = d.x * cos + d.z * sin; goalAt.y = d.y + FORM_Y; goalAt.z = d.z * cos - d.x * sin + DOOR.depth; goalAt.q.multiplyQuaternions(turnQ, d.q);
      } else {
        strandPoint(t, strand, 1, flow, here); strandPoint(t + step, strand, 1, flow, next);
        [here, next].forEach(point => { point[0] *= 1.5; point[1] = point[1] * 1.5 + 1.4; });
        const sway = Math.sin(time * 1.1 + d.y * .8) * .03; goalAt.x = d.x; goalAt.y = d.y + sway; goalAt.z = d.z + sway; goalAt.q.copy(d.q);
      }
      put(i, goalAt, made, dressed ? mix(.5 * smooth(.2, .34, g), .2, smooth(.44, .6, g)) : .34, d.size, d.color, seed, Math.sin(made * Math.PI));
    }
    sent();

    films[0].material.opacity = smooth(.55, 1, s.first) * smooth(.8, 3.6, z); films[0].visible = films[0].material.opacity > .01;
    form.group.visible = walk > .3;
    if (form.group.visible) form.update({ laced: s.laced, fringed: s.fringe, turn, time, dt });
    rest(); focus(DOOR.depth * walk);
    wall.position.z = -.75; wall.material.opacity = .2 * s.first * (1 - smooth(.1, .22, g)); wall.visible = wall.material.opacity > .005;
    renderer.render(scene, camera);
    stage.style.setProperty('--dark', s.dark.toFixed(3));
    root.classList.toggle('on-dark', s.dark > .5);
    canvas.style.opacity = s.show.toFixed(3);
    photo.style.opacity = (1 - smooth(.2, .7, e)).toFixed(3);
  }

  /* the end of the page: the wheel of pieces, then the thread comes home and writes the name again */
  function renderClosing(goal, time, flow, dt, ease) {
    const halfV = Math.tan(camera.fov * Math.PI / 360), last = goal.market.bottom < height * .3;
    const box = last ? goal.finale : goal.market;
    if (!last && box.top < height * .6) gather = Math.min(1, gather + dt / 1.9);
    if (last && box.top < height * .7) home = Math.min(1, home + dt / 2.6);
    if (!last) home = 0;
    if (last) {
      const distance = Math.max(name.width / 2 / (halfV * camera.aspect) * 1.12, name.height / 2 / halfV * (portrait ? 1.9 : 2.1));
      camera.position.set(pointer.sx * .9, pointer.sy * .5, distance); camera.lookAt(0, 0, 0);
    } else {
      const distance = portrait ? 13.8 : 12.7;
      camera.position.set(pointer.sx * .7, .9 + pointer.sy * .3, shop.radius + distance - shop.zoom * 2.6); camera.lookAt(0, portrait ? .42 : .3, shop.radius);
    }
    // The canvas is fixed; shifting the view keeps the scene attached to its section.
    camera.setViewOffset(width, height, 0, (last ? .17 * height : 0) - box.top, width, height); camera.updateMatrixWorld();
    ray.set(pointer.sx, pointer.sy, .5).unproject(camera).sub(camera.position);
    const reach = -camera.position.z / (ray.z || -1), px = camera.position.x + ray.x * reach, py = camera.position.y + ray.y * reach;

    if (!last) { shop.group.visible = true; shop.update(dt, gather, time); }
    const tone = swatch[shop.tone], R = shop.radius, turn = shop.turn, cos = Math.cos(turn), sin = Math.sin(turn);
    turnQ.setFromAxisAngle(upward, turn);
    const list = last ? A : S, count = last ? name.stitches.length : stand.length;
    for (let i = 0; i < N; i++) {
      const d = list[i], seed = seeds[i], order = i / count, strand = i % 3;
      let made, air = .3, color = d.color, bow;
      strandPoint(order % 1, strand, 1, flow * 1.6, here); strandPoint((order % 1) + .004, strand, 1, flow * 1.6, next);
      if (last) {
        [here, next].forEach(p => { p[0] *= 1.9; p[1] = p[1] * 2 + 2; p[2] *= .8; });
        made = smooth(0, 1, clamp(home * 1.9 - order * .75 - seed * .15));
        const dx = d.x - px, dy = d.y - py, press = Math.exp(-(dx * dx + dy * dy) / .9) * pointer.force * made;
        goalAt.x = d.x + dx * press * .55; goalAt.y = d.y + Math.sin(time * 1.1 + d.x * .7) * .045 + dy * press * .55; goalAt.z = d.z + press * (1.1 + seed * .8); goalAt.q.copy(d.q);
        if (color === swatch.ink) color = ember;
      } else if (d.part === 0) {
        [here, next].forEach(p => { p[1] = p[1] + PANEL.wheel + 1; p[2] += R; });
        made = smooth(0, 1, clamp(gather * 1.9 - order * 1.1 - seed * .15));
        const x = d.x / 5 * R, z = d.z / 5 * R;
        goalAt.x = x * cos + z * sin; goalAt.y = d.y + PANEL.wheel; goalAt.z = z * cos - x * sin; goalAt.q.multiplyQuaternions(turnQ, d.q);
      } else { // the frame works itself around whichever piece comes to the front
        const k = (i - gateWheel) / (count - gateWheel), a = k * Math.PI * 4 + strand * 2.1 + time * 1.6, y = PANEL.wheel - PANEL.drop - PANEL.height / 2;
        const loop = (v, out) => { out[0] = Math.cos(v) * 2; out[1] = y + Math.sin(v) * 2.2; out[2] = R + .5 + Math.sin(v * 2) * .3; };
        loop(a, here); loop(a + .05, next); air = .13 * smooth(.8, 1, gather);
        made = smooth(0, 1, clamp(shop.wrap * 1.8 - k * .7 - seed * .1)); color = tone;
        goalAt.x = d.x; goalAt.y = d.y + y; goalAt.z = d.z + R + .03 + shop.zoom * 1.6; goalAt.q.copy(d.q);
      }
      bow = Math.sin(made * Math.PI) * (d.part ? .4 : 1);
      put(i, goalAt, made, air, d.size, color, seed, bow);
    }
    sent(); rest(); focus(last ? 0 : R);
    if (!last) { floor.position.y = -2.1; floor.material.opacity = .2 * gather; floor.visible = true; }
    renderer.render(scene, camera);
    floor.position.y = BAG.base - .24;
    canvas.style.opacity = '1'; photo.style.opacity = '0';
    // Night only falls on the last section, following its edge.
    stage.style.setProperty('--dark', last ? '1' : '0');
    night.style.clipPath = last ? `inset(${Math.max(0, box.top)}px 0 0 0)` : '';
    root.classList.toggle('on-dark', last && box.top < 40);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(render); }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  preference.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; root.classList.add('no-stage'); root.classList.remove('on-dark'); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; root.classList.remove('no-stage'); wake(); });
  resize(); renderer.compile(scene, camera); wake();
}

const launch = () => start().catch(error => { console.warn('[IKALO] 3D indisponible', error); root.classList.add('no-stage'); });
if (preference.matches) preference.addEventListener('change', launch, { once: true }); else launch();
