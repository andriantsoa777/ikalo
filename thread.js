/* IKALO · le fil 3D : deux fils (rouge et crème) tressés, que la caméra suit pendant le chapitre « Le fil ». */
import * as THREE from "./assets/vendor/three.module.min.js";

const canvas = document.getElementById("threadCanvas");
const section = document.getElementById("fil");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) { canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .95;

const scene = new THREE.Scene();
const CREAM = 0xf3ece3;
scene.fog = new THREE.Fog(CREAM, 3, 15);
const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 60);

/* ---- texture de torsion du fil (bump) ---- */
function twistTexture() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 32;
  const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, 128, 32);
  for (let i = -4; i < 20; i++) {
    const grad = g.createLinearGradient(i * 8, 0, i * 8 + 10, 32);
    grad.addColorStop(0, "#202020"); grad.addColorStop(.5, "#ffffff"); grad.addColorStop(1, "#202020");
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8 + 6, 0); g.lineTo(i * 8 + 18, 32); g.lineTo(i * 8 + 12, 32); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const bump = twistTexture();

/* ---- chemin principal : une longue courbe qui serpente vers le fond ---- */
const LEN = 64, N = 90;
const spine = [];
for (let i = 0; i <= N; i++) {
  const k = i / N, z = 4 - k * LEN;
  spine.push(new THREE.Vector3(Math.sin(k * 11) * 1.6 + Math.sin(k * 3.1) * .8, Math.cos(k * 8.3) * .9 + Math.sin(k * 2.2) * .5, z));
}
const path = new THREE.CatmullRomCurve3(spine, false, "catmullrom", .5);

/* ---- deux fils qui s'enroulent autour du chemin ---- */
function braid(phase, radius) {
  const pts = [], M = 1400, up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= M; i++) {
    const u = i / M;
    const p = path.getPointAt(u), tan = path.getTangentAt(u);
    const nrm = new THREE.Vector3().crossVectors(tan, up).normalize();
    const bin = new THREE.Vector3().crossVectors(tan, nrm).normalize();
    const a = u * 150 + phase;
    pts.push(p.clone().addScaledVector(nrm, Math.cos(a) * radius).addScaledVector(bin, Math.sin(a) * radius));
  }
  return new THREE.CatmullRomCurve3(pts);
}
function yarn(curve, color, sheenColor, thick) {
  const geo = new THREE.TubeGeometry(curve, 2600, thick, 14, false);
  const tex = bump.clone(); tex.needsUpdate = true; tex.repeat.set(1400, 1);
  const mat = new THREE.MeshPhysicalMaterial({
    color, roughness: .55, metalness: 0, sheen: 1, sheenRoughness: .35, sheenColor: new THREE.Color(sheenColor),
    clearcoat: .15, bumpMap: tex, bumpScale: 2.2
  });
  return new THREE.Mesh(geo, mat);
}
const red = yarn(braid(0, .075), 0x8a1418, 0xc9443f, .06);
const cream = yarn(braid(Math.PI, .075), 0xefe2cf, 0xffffff, .05);
const lilac = yarn(braid(Math.PI / 2, .11), 0xb8a6d9, 0xffffff, .025);
scene.add(red, cream, lilac);

/* ---- fibres qui flottent ---- */
const FIB = 900, fpos = new Float32Array(FIB * 3);
for (let i = 0; i < FIB; i++) {
  fpos[i * 3] = (Math.random() - .5) * 9;
  fpos[i * 3 + 1] = (Math.random() - .5) * 6;
  fpos[i * 3 + 2] = 4 - Math.random() * LEN;
}
const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
const fibers = new THREE.Points(fgeo, new THREE.PointsMaterial({ color: 0x9e1b1f, size: .025, transparent: true, opacity: .55, depthWrite: false }));
scene.add(fibers);

/* ---- lumières ---- */
scene.add(new THREE.HemisphereLight(0xfff6ea, 0xc9b8a6, 1.4));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
const lamp = new THREE.PointLight(0xffd7b0, 6, 6, 1.6); scene.add(lamp);

/* ---- taille ---- */
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 700 ? 70 : 58;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

let mx = 0, my = 0, sx = 0, sy = 0, smooth = 0;
addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

const tmp = new THREE.Vector3(), look = new THREE.Vector3();
function frame(t) {
  requestAnimationFrame(frame);
  const r = section.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;           // hors écran : on ne dessine rien
  const span = r.height - innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / span));
  smooth += (p - smooth) * (reduce ? 1 : .08);
  sx += (mx - sx) * .05; sy += (my - sy) * .05;

  const u = .015 + smooth * .9;
  path.getPointAt(u, tmp);
  path.getPointAt(Math.min(1, u + .05), look);
  camera.position.set(tmp.x + 1.25 + sx * .9, tmp.y + .55 - sy * .7, tmp.z + 2.6);
  camera.lookAt(look.x, look.y, look.z);
  camera.rotateZ(Math.sin(t * .0003) * .05 + sx * .08);
  lamp.position.copy(camera.position);
  fibers.rotation.z = t * .00004;
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
