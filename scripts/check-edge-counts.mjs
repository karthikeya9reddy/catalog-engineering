import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequest } from '../functions/_middleware.js';

const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
assert.equal(routes.version, 1);
assert.equal(routes.include.length, 21);
assert.equal(new Set(routes.include).size, 21);
assert.deepEqual(routes.exclude, []);
assert(routes.include.every(path => /^\/(?:tools\/(?:[a-z0-9-]+\/)?)?$|^\/(?:help|security|legal)\/$/.test(path)));
assert(!routes.include.some(path => path.includes('*') || path.startsWith('/studio')));
const expected = Object.fromEntries(readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
  .split('\n').slice(1).filter((line, i, lines) => i < lines.findIndex(x => !x.startsWith('  ')))
  .map(line => { const at = line.indexOf(':'); return [line.slice(0, at).trim(), line.slice(at + 1).trim()]; }));
assert.equal(Object.keys(expected).length, 7);
assert(expected['Content-Security-Policy'].includes("connect-src 'self';"));

for (const [method, status, body] of [['GET', 200, '<html>synthetic fixture</html>'], ['HEAD', 200, null], ['GET', 304, null], ['GET', 404, 'not found'], ['GET', 308, null]]) {
  const request = new Request('https://example.test/tools/?synthetic=not-logged', {method});
  let calls = 0;
  let fallbacks = 0;
  const headers = new Headers({'X-Robots-Tag':'noindex, nofollow','Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','ETag':'"example"'});
  if (status === 308) headers.set('Location', '/tools/');
  const env = new Proxy({ASSETS:{fetch: async input => {
    assert.equal(input, request);
    calls++;
    return new Response(body, {status, headers});
  }}}, {get(target, name) { assert.equal(name, 'ASSETS'); return target[name]; }});
  const result = await onRequest({env, request, passThroughOnException: () => { fallbacks++; }});
  assert.equal(calls, 1);
  assert.equal(fallbacks, 1);
  assert.equal(result.status, status);
  assert.equal(await result.text(), body ?? '');
  for (const [key, value] of headers) assert.equal(result.headers.get(key), value);
  for (const [key, value] of Object.entries(expected)) assert.equal(result.headers.get(key), value);
}
console.log('Edge request-count regression passed: exact routes, static pass-through, status/body/cache/redirect/noindex preservation, all seven security headers; no other binding access.');
