const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

test('real Three.js geometry stays lightweight and only renders active scroll states', async () => {
  const library = readFileSync(require.resolve('../assets/vendor/three.module.min.js')).toString('base64');
  const THREE = await import('data:text/javascript;base64,' + library);
  let draws = 0, vertices = 0, imports = 0;
  const handlers = {}, classes = new Set();
  const canvas = { clientWidth: 390, clientHeight: 844, addEventListener() {} };
  const section = { classList: { add: c => classes.add(c), remove: c => classes.delete(c) } };
  const document = { hidden: false, getElementById: id => id === 'fil' ? section : canvas, addEventListener() {} };
  class Renderer {
    setPixelRatio(ratio) { assert.ok(ratio <= 1.35); }
    setSize() {}
    render(scene) {
      draws++;
      vertices = scene.children.filter(c => c.isMesh).reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count, 0);
    }
  }
  const source = readFileSync(require.resolve('../thread.js'), 'utf8')
    .replace("await import('./assets/vendor/three.module.min.js')", 'await loadThree()');
  runInNewContext(source, {
    document, innerWidth: 390, innerHeight: 844, devicePixelRatio: 3,
    window: { addEventListener: (name, fn) => handlers[name] = fn, dispatchEvent() {} },
    loadThree: async () => { imports++; return { ...THREE, WebGLRenderer: Renderer }; },
    matchMedia: () => ({ matches: false }),
    IntersectionObserver: class { observe() {} },
    Event: class { constructor(type) { this.type = type; } },
  });
  const send = detail => handlers['ikalo:thread']({ detail });
  send({ active: false, reduced: false, progress: 0 }); assert.equal(imports, 0);
  send({ active: true, reduced: true, progress: 0 }); assert.equal(imports, 0);
  send({ active: true, reduced: false, progress: .2 });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(draws, 1); assert.ok(classes.has('has-webgl'));
  assert.ok(vertices < 7000, `${vertices} vertices`);
  send({ active: true, reduced: false, progress: .5 }); assert.equal(draws, 2);
  send({ active: false, reduced: false, progress: 1 }); assert.equal(draws, 2);
  document.hidden = true;
  send({ active: true, reduced: false, progress: .6 }); assert.equal(draws, 2);
  assert.equal(imports, 1);
});
