/* The shop: photographs hang from a crocheted wheel. Drag it, or use the arrows; the piece in front is the chosen one. */
import { PANEL } from './stitch-layout.js?v=20261224b3';

const clamp = v => Math.max(0, Math.min(1, v));
export const wrapIndex = (i, n) => ((i % n) + n) % n;

export function createShop(THREE, { section, camera, colors }) {
  const products = window.IKALO.products, surface = section.querySelector('.wheel');
  const field = name => section.querySelector(`[data-piece="${name}"]`);
  const group = new THREE.Group(); group.visible = false;
  const shape = new THREE.Shape(), w = PANEL.width / 2, bottom = -PANEL.height / 2, spring = PANEL.height / 2 - w;
  shape.moveTo(-w, bottom); shape.lineTo(w, bottom); shape.lineTo(w, spring); shape.absarc(0, spring, w, 0, Math.PI, false); shape.lineTo(-w, bottom);
  const geometry = new THREE.ShapeGeometry(shape, 32), points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) geometry.attributes.uv.setXY(i, points.getX(i) / PANEL.width + .5, points.getY(i) / PANEL.height + .5);
  const threadGeometry = new THREE.CylinderGeometry(.022, .022, 1, 6).translate(0, .5, 0), threadMaterial = new THREE.MeshStandardMaterial({ color: colors.wine, roughness: .9 });

  const panels = products.map((product, i) => {
    const haze = { value: 0 }, material = new THREE.MeshBasicMaterial({ color: 0xe7ddd0, toneMapped: false, side: THREE.DoubleSide });
    // Photographs keep their own colours and fade into the room with distance.
    material.onBeforeCompile = shader => {
      shader.uniforms.haze = haze;
      shader.fragmentShader = 'uniform float haze;\n' + shader.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.945, .91, .86), haze);');
    };
    const holder = new THREE.Group(), photo = new THREE.Mesh(geometry, material), thread = new THREE.Mesh(threadGeometry, threadMaterial);
    photo.position.y = -PANEL.drop - PANEL.height / 2; photo.castShadow = true; photo.userData.i = i;
    thread.scale.y = PANEL.drop + .05; thread.position.y = -PANEL.drop - .03; holder.add(photo, thread); group.add(holder);
    return { product, holder, photo, material, haze, slot: i, shown: 1, tilt: 0 };
  });
  let loaded = false;
  async function load() {
    if (loaded) return; loaded = true;
    for (const panel of panels) { // one after the other, never a burst during scrolling
      try {
        const image = new Image(); image.src = panel.product.img; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = Math.round(600 * PANEL.height / PANEL.width);
        const k = Math.max(canvas.width / image.width, canvas.height / image.height), iw = image.width * k, ih = image.height * k;
        canvas.getContext('2d').drawImage(image, (canvas.width - iw) / 2, (canvas.height - ih) / 2, iw, ih);
        const texture = new THREE.CanvasTexture(canvas); texture.anisotropy = 4;
        panel.material.map = texture; panel.material.color.set(0xffffff); panel.material.needsUpdate = true;
      } catch { /* the plain panel and the grid remain usable */ }
    }
  }

  let list = panels, current = 0, turn = 0, velocity = 0, wrap = 0, radius = 5, dragging = null, zoom = 0, opening = 0;
  const step = () => Math.PI * 2 / list.length;
  const chosen = () => list[wrapIndex(current, list.length)];
  const euro = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0 });
  function announce() {
    const { product } = chosen();
    field('name').textContent = product.name; field('price').textContent = euro(product.price);
    field('note').textContent = product.stock <= 0 ? 'Vendu' : product.stock === 1 ? 'Pièce unique' : product.collectionLabel;
    field('count').textContent = `${wrapIndex(current, list.length) + 1} / ${list.length}`;
  }
  const go = i => { current = i; announce(); };
  function open() { if (!opening) opening = .001; }
  section.querySelector('[data-wheel="previous"]').addEventListener('click', () => go(current - 1));
  section.querySelector('[data-wheel="next"]').addEventListener('click', () => go(current + 1));
  section.querySelector('[data-wheel="open"]').addEventListener('click', open);
  surface.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') go(current - 1); else if (e.key === 'ArrowRight') go(current + 1); else if (e.key === 'Enter') open(); else return;
    e.preventDefault();
  });
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  surface.addEventListener('pointerdown', e => { if (e.button) return; dragging = { x: e.clientX, start: e.clientX, turn, id: e.pointerId }; surface.setPointerCapture(e.pointerId); });
  surface.addEventListener('pointermove', e => {
    if (!dragging || dragging.id !== e.pointerId) return;
    dragging.x = e.clientX;
    // One piece per third of the screen, never a frantic spin.
    turn = dragging.turn + (e.clientX - dragging.start) / Math.min(420, innerWidth * .55) * step();
    const nearest = Math.round(-turn / step()); if (nearest !== current) go(nearest);
  });
  const release = e => {
    if (!dragging) return;
    const moved = Math.abs(e.clientX - dragging.start); dragging = null;
    if (e.type !== 'pointerup' || moved > 7) return;
    mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(list.map(p => p.photo))[0]; if (!hit) return;
    const slot = panels[hit.object.userData.i].slot, n = list.length; let d = slot - wrapIndex(current, n);
    if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    if (d) go(current + d); else open();
  };
  surface.addEventListener('pointerup', release); surface.addEventListener('pointercancel', release);
  addEventListener('ikalo:filter', e => {
    list = panels.filter(p => e.detail === 'all' || p.product.collection === e.detail);
    list.forEach((p, i) => { p.slot = i; }); turn = 0; wrap = 0; go(0);
  });
  announce();

  return {
    group, load,
    get radius() { return radius; }, get wrap() { return wrap; }, get turn() { return turn; }, get zoom() { return zoom; },
    get tone() { return { sacs: 'lavender', rouge: 'wine', mer: 'rose' }[chosen().product.collection] || 'lavender'; },
    update(dt, gather, time) {
      const target = -current * step(), before = turn;
      if (!dragging) turn += (target - turn) * (1 - Math.exp(-dt * 6));
      velocity += ((turn - before) / Math.max(dt, .001) - velocity) * (1 - Math.exp(-dt * 8));
      radius += (Math.max(2.7, list.length * 2.75 / (Math.PI * 2)) - radius) * (1 - Math.exp(-dt * 5));
      wrap = clamp(wrap + dt * (gather > .85 && !dragging && Math.abs(target - turn) < step() * .12 ? 1.25 : -3.2));
      if (opening) {
        opening += dt / .42; zoom = Math.sin(clamp(opening) * Math.PI / 2);
        if (opening >= 1) { opening = 0; dispatchEvent(new CustomEvent('ikalo:open', { detail: chosen().product.id })); }
      } else zoom += -zoom * (1 - Math.exp(-dt * 5));
      panels.forEach(panel => {
        panel.shown += ((list.includes(panel) ? 1 : 0) - panel.shown) * (1 - Math.exp(-dt * 8));
        const angle = panel.slot * step() + turn, depth = (1 - Math.cos(angle)) / 2, appear = clamp(gather * 2.2 - .8 - depth * .4) * panel.shown;
        panel.holder.visible = appear > .01;
        if (!panel.holder.visible) return;
        panel.tilt += (Math.max(-.32, Math.min(.32, velocity * .22)) - panel.tilt) * (1 - Math.exp(-dt * 4));
        panel.holder.position.set(Math.sin(angle) * radius, PANEL.wheel, Math.cos(angle) * radius + zoom * (depth < .02 ? 1.6 : 0));
        panel.holder.rotation.set(0, Math.sin(angle) * .75, -panel.tilt + Math.sin(time * .9 + panel.slot) * .012);
        panel.holder.scale.setScalar(appear); panel.haze.value = Math.min(.72, depth * .95);
      });
    },
  };
}
