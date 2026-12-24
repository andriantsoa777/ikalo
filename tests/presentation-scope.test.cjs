const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
function selectors(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const result = [];
  let start = 0;
  while (true) {
    const open = css.indexOf('{', start);
    if (open < 0) break;
    let close = open + 1, depth = 1;
    while (depth) { if (css[close] === '{') depth++; if (css[close] === '}') depth--; close++; }
    const head = css.slice(start, open).trim();
    const body = css.slice(open + 1, close - 1);
    if (head.startsWith('@media')) result.push(...selectors(body));
    else result.push(...head.split(',').map(s => s.trim()));
    start = close;
  }
  return result;
}
for (const [file, scope] of [['hero-cinema.css','#hero'],['atelier-restored.css','#atelier']]) {
  test(`${file} cannot affect the other chapters`, () => {
    const rules = selectors(readFileSync(require.resolve('../' + file),'utf8'));
    assert.ok(rules.length > 10);
    rules.forEach(selector => assert.ok(selector.startsWith(scope), selector));
  });
}
