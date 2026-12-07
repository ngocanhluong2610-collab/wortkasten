/* Wortkasten offline cache. VERSION changes with every new upload; FILES lists every file with the start of its SHA-256.
   A file is taken from the previous offline copy when its hash is unchanged, otherwise downloaded past every cache and
   checked; if any file does not match yet (upload still running), installing fails and is tried again on the next start. */
const VERSION = 'wk-0b2b17cc2d61';
const FILES = [
  ['./', 'dc9c79ac1db2bab6'],
  ['manifest.webmanifest', '4dbf47555a0e7403'],
  ['icons/icon-180.png', 'c1c1aa03b1a52ef6'],
  ['icons/icon-192.png', 'efd4a47509d59f6f'],
  ['icons/icon-512.png', '609ef5a0940407c8'],
  ['fonts/bvp-400-latin.woff2', '03d1b589cff172e1'],
  ['fonts/bvp-400-latin-ext.woff2', 'f7a2811e471c2973'],
  ['fonts/bvp-400-vietnamese.woff2', 'dc085e2fba3414e5'],
  ['fonts/bvp-500-latin.woff2', 'b621f77d35f77702'],
  ['fonts/bvp-500-latin-ext.woff2', '947d592eb7676914'],
  ['fonts/bvp-500-vietnamese.woff2', '86341610cbe907ee'],
  ['fonts/bvp-600-latin.woff2', '9503dec2a7c532c8'],
  ['fonts/bvp-600-latin-ext.woff2', '20cc75daeaaaa0fa'],
  ['fonts/bvp-600-vietnamese.woff2', '97658c6f9a384f29'],
  ['fonts/bvp-700-latin.woff2', 'a193dd87699bd2e1'],
  ['fonts/bvp-700-latin-ext.woff2', '33d57e5bd840b039'],
  ['fonts/bvp-700-vietnamese.woff2', '4f58af2d1c3e28a9'],
  ['vendor/pdfjs/pdf.min.js', '5b5799e6f8c68066'],
  ['vendor/pdfjs/pdf.worker.min.js', 'feabdf309770ed24'],
  ['pdf/tu-vung-a1-1.pdf', 'dd0f5d4e28269cc3'],
  ['pdf/tu-vung-a1-2.pdf', 'da48bfa92ecc4777'],
  ['audio/kurs.json?v=4', '0e42b57f98bc4467'],
  ['audio/l1.json?v=4', '8a40ea4d1febb697'],
  ['audio/l10.json?v=4', 'e6a69ef00a826646'],
  ['audio/l11.json?v=4', '5b5445a7b0246389'],
  ['audio/l12.json?v=4', '3668ba7f0b84bf3c'],
  ['audio/l13.json?v=4', '990cd959f8e6a70f'],
  ['audio/l14.json?v=4', '2763f7213243d30e'],
  ['audio/l2.json?v=4', '935aaf47c74e9963'],
  ['audio/l3.json?v=4', '285f0e678329d49a'],
  ['audio/l4.json?v=4', 'd26a5a885f03036a'],
  ['audio/l5.json?v=4', '887322ff256fc7d8'],
  ['audio/l6.json?v=4', '86dd41e1b63237e4'],
  ['audio/l7.json?v=4', '2efc564f73f914bb'],
  ['audio/l8.json?v=4', '9e109aea8ada39e6'],
  ['audio/l9.json?v=4', '66de24bf1547c421']
];
const hex = buf => crypto.subtle.digest('SHA-256', buf).then(d => Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16));
async function fromOld(path, hash){
  for (const k of await caches.keys()){
    if (!k.startsWith('wk-') || k === VERSION) continue;
    const c = await caches.open(k), meta = await c.match('wk-hashes');
    if (!meta) continue;
    const known = await meta.json();
    if (known[path] !== hash) continue;
    const r = await c.match(path);
    if (r) return r;
  }
  return null;
}
async function getFile(path, hash){
  const old = await fromOld(path, hash);
  if (old) return old;
  const r = await fetch(path + (path.indexOf('?') < 0 ? '?' : '&') + 'wk=' + VERSION, {cache: 'no-store'});
  if (!r.ok) throw new Error(path + ': ' + r.status);
  const buf = await r.arrayBuffer();
  if (await hex(buf) !== hash) throw new Error(path + ': not the new file yet');
  return new Response(buf, {status: 200, headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}});
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const got = await Promise.all(FILES.map(([path, hash]) => getFile(path, hash).then(r => [path, r])));
    const c = await caches.open(VERSION);
    for (const [path, r] of got) await c.put(path, r);
    await c.put('wk-hashes', new Response(JSON.stringify(Object.fromEntries(FILES)), {headers: {'Content-Type': 'application/json'}}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('wk-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => self.clients.matchAll({type: 'window'}))
    .then(cs => cs.forEach(c => c.postMessage({type: 'wk-ready', version: VERSION}))));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate'){
    e.respondWith(caches.open(VERSION).then(c => c.match('./')).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(hit => hit || fetch(req)));
});