/* Actual 3D geometry, loaded on approach and rendered only when scroll changes. */
const canvas = document.getElementById('threadCanvas');
const section = document.getElementById('fil');
let draw = null;
let loading = false;
let latest = null;
let failed = false;

async function initialize() {
  loading = true;
  try {
    const THREE = await import('./assets/vendor/three.module.min.js');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.35));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf3ece3, 5, 16);
    const camera = new THREE.PerspectiveCamera(54, 1, .1, 50);
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      points.push(new THREE.Vector3(Math.sin(u * 13) * 2.5, Math.cos(u * 10) * .8 - .9, 3 - u * 36));
    }
    const path = new THREE.CatmullRomCurve3(points);
    const up = new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const binormal = new THREE.Vector3();
    const colors = [0x815365, 0xd5c4aa, 0xaaa0c4];
    colors.forEach((color, strand) => {
      const pts = [];
      for (let i = 0; i <= 220; i++) {
        const u = i / 220;
        const point = path.getPointAt(u);
        path.getTangentAt(u, tangent);
        normal.crossVectors(tangent, up).normalize();
        binormal.crossVectors(tangent, normal).normalize();
        const angle = u * 120 + strand * Math.PI * 2 / 3;
        pts.push(point.addScaledVector(normal, Math.cos(angle) * .14).addScaledVector(binormal, Math.sin(angle) * .14));
      }
      const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, .09, 6, false);
      scene.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0 })));
    });
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x655247, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(3, 5, 4); scene.add(light);
    const at = new THREE.Vector3(), ahead = new THREE.Vector3();
    let width = 0, height = 0;
    draw = state => {
      if (!state?.active || state.reduced || document.hidden) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (width !== w || height !== h) {
        width = w; height = h;
        renderer.setSize(w, h, false); camera.aspect = w / h;
        camera.fov = w < 700 ? 64 : 54; camera.updateProjectionMatrix();
      }
      const u = .02 + state.progress * .88;
      path.getPointAt(u, at); path.getPointAt(Math.min(1, u + .07), ahead);
      camera.position.set(at.x + 1.6, at.y + 2.2, at.z + 3.9);
      camera.lookAt(ahead.x, ahead.y + 1.9, ahead.z);
      camera.rotateZ(Math.sin(state.progress * Math.PI) * .14);
      renderer.render(scene, camera);
      section.classList.add('has-webgl');
    };
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault(); failed = true; draw = null;
      section.classList.remove('has-webgl');
    });
    draw(latest);
  } catch {
    // Keep the decorative SVG and all narrative text if WebGL is unavailable.
    failed = true; canvas.hidden = true;
  }
}
window.addEventListener('ikalo:thread', event => {
  latest = event.detail;
  if (!latest.active || latest.reduced || document.hidden || failed) return;
  if (draw) draw(latest);
  else if (!loading) initialize();
});
// Module execution may follow the first layout frame; request its current state.
window.dispatchEvent(new Event('resize'));

const preference = matchMedia('(prefers-reduced-motion: reduce)');
new IntersectionObserver(entries => {
  const entry = entries[0];
  if (!entry.isIntersecting || preference.matches || loading || failed) return;
  if (!latest) {
    const r = section.getBoundingClientRect();
    latest = { active: true, reduced: false, progress: Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))) };
  }
  initialize();
}, { rootMargin: '150px' }).observe(section);
document.addEventListener('visibilitychange', () => { if (!document.hidden && draw) draw(latest); });
