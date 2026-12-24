/* A fabric strip becomes a loop, then a linked surface. GPU morphs, no idle loop. */
const canvas = document.getElementById('threadCanvas');
const section = document.getElementById('fil');
let draw = null, loading = false, latest = null, failed = false;
const smooth = (a, b, p) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

async function initialize() {
  loading = true;
  try {
    const THREE = await import('./assets/vendor/three.module.min.js');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.35));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 30);
    camera.position.set(0, .1, 9.4);
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const strip = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => V(-4.3 + i * .78, Math.sin(i * .6) * .24, Math.cos(i * .55) * .15)));
    const loop = new THREE.CatmullRomCurve3([
      V(-4.3,-.25), V(-2.6,-.15), V(-1,-.2,.1), V(-.2,-1.2,.3),
      V(1.35,-.65,.18), V(1.3,1.05,-.2), V(-.25,1.25,-.28),
      V(-1,0,.1), V(.4,-.8,.25), V(2.6,-.9), V(4.3,-.65),
    ]);
    const knitPoints = [V(-3.9,1.8), V(-3,1.8)];
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i <= 150; i++) {
        const q = i / 30, angle = q * Math.PI * 2;
        const x = (row % 2 ? 2.5 - q : -2.5 + q) + Math.sin(angle) * .27;
        knitPoints.push(V(x, 1.4 - row * .86 + Math.cos(angle) * .4, Math.sin(angle) * .19));
      }
    }
    knitPoints.push(V(-3.3,-1.3), V(-3.9,-1.1));
    const knit = new THREE.CatmullRomCurve3(knitPoints);
    const segments = 420, sides = 6;
    // Flattened cross-section: recovered cloth, not three floating electrical cables.
    const cross = [[-.13,-.018],[-.13,.018],[-.10,.034],[.13,.018],[.13,-.018],[.10,-.034]];
    function ribbonGeometry(curve) {
      const frames = curve.computeFrenetFrames(segments, false);
      const positions = [], indices = [];
      for (let i = 0; i <= segments; i++) {
        const u = i / segments, point = curve.getPointAt(u);
        const twist = Math.sin(u * 15) * .22;
        for (const [a, b] of cross) {
          const x = a * Math.cos(twist) - b * Math.sin(twist);
          const y = a * Math.sin(twist) + b * Math.cos(twist);
          const p = point.clone().addScaledVector(frames.normals[i], x).addScaledVector(frames.binormals[i], y);
          positions.push(p.x, p.y, p.z);
        }
      }
      for (let i = 0; i < segments; i++) for (let j = 0; j < sides; j++) {
        const a = i * sides + j, b = i * sides + (j + 1) % sides;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices); geometry.computeVertexNormals();
      return geometry;
    }
    const geometry = ribbonGeometry(knit), straight = ribbonGeometry(strip), curled = ribbonGeometry(loop);
    geometry.morphAttributes.position = [straight.attributes.position, curled.attributes.position];
    geometry.morphAttributes.normal = [straight.attributes.normal, curled.attributes.normal];
    // Include all morph targets so no intermediate strip is incorrectly culled.
    geometry.computeBoundingSphere();
    const material = new THREE.MeshStandardMaterial({ color: 0xb69bb1, roughness: .68, metalness: 0, side: THREE.DoubleSide });
    const ribbon = new THREE.Mesh(geometry, material);
    ribbon.frustumCulled = false;
    scene.add(ribbon);
    scene.add(new THREE.HemisphereLight(0xfffcf4, 0x74625d, 2));
    const key = new THREE.DirectionalLight(0xfff8ec, 3); key.position.set(-3,4,5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xdac6ed, 1.7); rim.position.set(4,-2,3); scene.add(rim);
    let width = 0, height = 0;
    draw = state => {
      if (!state?.active || state.reduced || document.hidden) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (width !== w || height !== h) {
        width = w; height = h;
        renderer.setSize(w,h,false); camera.aspect = w / h;
        camera.fov = w < 600 ? 46 : 38; camera.updateProjectionMatrix();
      }
      const p = state.progress, first = smooth(.08,.44,p), second = smooth(.44,.87,p);
      ribbon.morphTargetInfluences[0] = 1 - first;
      ribbon.morphTargetInfluences[1] = first * (1 - second);
      ribbon.rotation.set(-.15 + p * .25, -.20 + p * .42, Math.sin(p * Math.PI) * -.05);
      renderer.render(scene,camera);
      section.classList.add('has-webgl');
    };
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault(); failed = true; draw = null; section.classList.remove('has-webgl');
    });
    draw(latest);
  } catch { failed = true; canvas.hidden = true; }
}
window.addEventListener('ikalo:thread', event => {
  latest = event.detail;
  if (!latest.active || latest.reduced || document.hidden || failed) return;
  if (draw) draw(latest); else if (!loading) initialize();
});
window.dispatchEvent(new Event('resize'));
const preference = matchMedia('(prefers-reduced-motion: reduce)');
new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting || preference.matches || loading || failed) return;
  if (!latest) {
    const r = section.getBoundingClientRect();
    latest = { active: true, reduced: false, progress: Math.max(0,Math.min(1,-r.top / Math.max(1,r.height-innerHeight))) };
  }
  initialize();
}, { rootMargin: '150px' }).observe(section);
document.addEventListener('visibilitychange', () => { if (!document.hidden && draw) draw(latest); });
