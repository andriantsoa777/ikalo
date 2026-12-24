/* The dress form of the atelier: one red thread is laced around it, then a fringe is knotted on. */
import { formPoint, lacingPath, SKIRT } from './stitch-layout.js?v=20261224b3';

export function createForm(THREE, { fabric, colors, small }) {
  const group = new THREE.Group(); group.visible = false;
  const around = small ? 56 : 88, up = small ? 44 : 68, position = [], uv = [], index = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
    position.push(...formPoint(i / around * Math.PI * 2, -1.8 + j / up * 3.75, 0)); uv.push(i / around * 9, j / up * 7);
    if (j < up && i < around) { const a = j * (around + 1) + i, b = a + around + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  body.setIndex(index); body.computeVertexNormals();
  const linen = new THREE.Mesh(body, fabric({ color: 0xb9a48c, bumpScale: .9, sheen: 0, side: THREE.DoubleSide }));
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1618, roughness: .35, metalness: .3 });
  const part = (points, y) => { const m = new THREE.Mesh(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 28), dark); m.position.y = y; return m; };
  group.add(linen, part([[0, 0], [.34, 0], [.34, .07], [.12, .12], [.07, .2], [.11, .34], [.13, .5], [.07, .64], [0, .66]], 1.93),
    part([[0, 0], [.07, 0], [.07, 2.9], [0, 2.9]], -4.6), part([[0, 0], [.9, 0], [.86, .07], [.1, .16], [0, .16]], -4.65));

  const curve = new THREE.CatmullRomCurve3(lacingPath().map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const SEGMENTS = small ? 900 : 1300, lacing = new THREE.Mesh(new THREE.TubeGeometry(curve, SEGMENTS, .03, 6), fabric({ color: colors.wine, bumpScale: .6 }));
  const total = lacing.geometry.index.count;
  const pull = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, 1, 6), lacing.material);
  const COUNT = 54, fringe = new THREE.InstancedMesh(new THREE.CylinderGeometry(.028, .02, 1, 6).translate(0, -.5, 0), fabric({ bumpScale: .6 }), COUNT);
  const shades = [colors.wine, colors.rose, colors.wine].map(c => new THREE.Color(c));
  for (let i = 0; i < COUNT; i++) fringe.setColorAt(i, shades[i % 3]);
  group.add(lacing, pull, fringe);
  group.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });

  const tip = new THREE.Vector3(), hand = new THREE.Vector3(), axis = new THREE.Vector3(), upward = new THREE.Vector3(0, 1, 0);
  const matrix = new THREE.Matrix4(), turnQ = new THREE.Quaternion(), swing = new THREE.Euler(), size = new THREE.Vector3(), at = new THREE.Vector3();
  let previous = null;
  return {
    group,
    update({ laced, fringed, turn, time, dt }) {
      const spin = previous === null ? 0 : Math.max(-3, Math.min(3, (turn - previous) / Math.max(.001, dt))); previous = turn;
      group.rotation.y = turn;
      lacing.visible = laced > .001; lacing.geometry.setDrawRange(0, Math.floor(total * laced / 36) * 36);
      // The free end stays taut, held by a hand out of frame.
      pull.visible = laced > .001 && laced < .995;
      if (pull.visible) {
        curve.getPoint(Math.floor(SEGMENTS * laced) / SEGMENTS, tip);
        hand.set(5, 3.4, 4).applyAxisAngle(upward, -turn); axis.subVectors(hand, tip);
        pull.scale.y = axis.length(); pull.position.lerpVectors(tip, hand, .5); pull.quaternion.setFromUnitVectors(upward, axis.normalize());
      }
      fringe.visible = fringed > .001;
      if (fringe.visible) {
        for (let i = 0; i < COUNT; i++) {
          const a = i / COUNT * Math.PI * 2, drop = Math.max(0, Math.min(1, fringed * 1.8 - (i % 9) / 11));
          at.set(Math.cos(a) * SKIRT.hem, SKIRT.bottom, Math.sin(a) * SKIRT.hem * .76);
          swing.set(Math.sin(time * 1.3 + i) * .03 - Math.sin(a) * Math.abs(spin) * .16 + Math.cos(a) * spin * .1, 0, Math.cos(a) * Math.abs(spin) * .16 + Math.sin(a) * spin * .1 + Math.cos(time * 1.1 + i * 1.7) * .03);
          fringe.setMatrixAt(i, matrix.compose(at, turnQ.setFromEuler(swing), size.set(1, Math.max(.001, drop * (1.35 + (i * 7 % 5) * .09)), 1)));
        }
        fringe.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
