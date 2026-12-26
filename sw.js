/* Wortkasten offline cache. VERSION changes with every new upload; FILES lists every file with the start of its SHA-256.
   A file is taken from the previous offline copy when its hash is unchanged, otherwise downloaded past every cache and
   checked; if any file does not match yet (upload still running), installing fails and is tried again on the next start. */
const VERSION = 'wk-f8dccf95b247';
const FILES = [
  ['./', 'db2e2164659e2c97'],
  ['manifest.webmanifest', 'f9ca454cc8770a81'],
  ['icons/icon-180.png', 'd574b96888ab03fc'],
  ['icons/icon-192.png', 'c6d153c64794a598'],
  ['icons/icon-512.png', 'de87b5ade313b0a0'],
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
  ['fonts/bvp-700-vietnamese.woff2', '4f58af2d1c3e28a9']
];
/* Audio, PDFs and voice files: saved in their own cache the first time they are opened with internet,
   then they work offline. Kept across updates while the file's hash is the same. */
const MEDIA = new Map([
  ['pdf/tu-vung-a1-1.pdf', 'dd0f5d4e28269cc3'],
  ['pdf/tu-vung-a1-2.pdf', 'da48bfa92ecc4777'],
  ['pdf/tu-vung-a2-1.pdf', 'e71f792395da5712'],
  ['pdf/tu-vung-a2-2.pdf', '0354f06189717093'],
  ['pdf/tu-vung-b1-1.pdf', 'c80e76f4841927cd'],
  ['pdf/tu-vung-b1-2.pdf', 'bf29d199bd6ea31d'],
  ['audio/b3l1.json?v=5', 'fc39f159646d233f'],
  ['audio/b3l2.json?v=5', '0f1f8614ec8619eb'],
  ['audio/b3l3.json?v=5', '15c8d3e4dc257fdf'],
  ['audio/b3l4.json?v=5', '1c054f5e4e326d20'],
  ['audio/b3l5.json?v=5', '241716e0fa8cf818'],
  ['audio/b3l6.json?v=5', '60a35e79e21ffccc'],
  ['audio/b3l7.json?v=5', 'c169498380d1e5f8'],
  ['audio/b4l10.json?v=5', 'b6334717026d6530'],
  ['audio/b4l11.json?v=5', '79ee40e307e18be4'],
  ['audio/b4l12.json?v=5', 'bd50b90e7269b3d4'],
  ['audio/b4l13.json?v=5', 'e14bfa61b74fdb90'],
  ['audio/b4l14.json?v=5', '2783cd72a77f3435'],
  ['audio/b4l8.json?v=5', '98f1127fbbaa9050'],
  ['audio/b4l9.json?v=5', '776ba5ad69df0866'],
  ['audio/b5l1.json?v=5', '3048cdbf1e8e00bf'],
  ['audio/b5l2.json?v=5', '400d71bfaec1c604'],
  ['audio/b5l3.json?v=5', '47fd178aedd83b04'],
  ['audio/b5l4.json?v=5', '40c5e000d2c14784'],
  ['audio/b5l5.json?v=5', 'aa7fb73c6ee2ac13'],
  ['audio/b5l6.json?v=5', '4222a26b4575e073'],
  ['audio/b5l7.json?v=5', '291ccc3fab7ff0de'],
  ['audio/b6l10.json?v=5', 'ff2d0acd927d7516'],
  ['audio/b6l11.json?v=5', '67fd216525bb8b80'],
  ['audio/b6l12.json?v=5', '916f92c340ec6670'],
  ['audio/b6l13.json?v=5', '5bae0b2986fc6a54'],
  ['audio/b6l14.json?v=5', 'cf534364702c61d1'],
  ['audio/b6l8.json?v=5', '14f0935c25463cdc'],
  ['audio/b6l9.json?v=5', '3086f920ee83314a'],
  ['audio/kurs.json?v=5', '0e42b57f98bc4467'],
  ['audio/l1.json?v=5', '8a40ea4d1febb697'],
  ['audio/l10.json?v=5', 'e6a69ef00a826646'],
  ['audio/l11.json?v=5', '5b5445a7b0246389'],
  ['audio/l12.json?v=5', '3668ba7f0b84bf3c'],
  ['audio/l13.json?v=5', '990cd959f8e6a70f'],
  ['audio/l14.json?v=5', '2763f7213243d30e'],
  ['audio/l2.json?v=5', '935aaf47c74e9963'],
  ['audio/l3.json?v=5', '285f0e678329d49a'],
  ['audio/l4.json?v=5', 'd26a5a885f03036a'],
  ['audio/l5.json?v=5', '887322ff256fc7d8'],
  ['audio/l6.json?v=5', '86dd41e1b63237e4'],
  ['audio/l7.json?v=5', '2efc564f73f914bb'],
  ['audio/l8.json?v=5', '9e109aea8ada39e6'],
  ['audio/l9.json?v=5', '66de24bf1547c421'],
  ['audio/v3-kt.json?v=5', '76b0214743992f49'],
  ['audio/v3-l1.json?v=5', 'b9760f649eb45a20'],
  ['audio/v3-l10.json?v=5', 'a1c3aed8570a95ff'],
  ['audio/v3-l11.json?v=5', '258761aaf5975375'],
  ['audio/v3-l12.json?v=5', 'e88273b7cfd26d14'],
  ['audio/v3-l13.json?v=5', '9cc105ee6f108e2b'],
  ['audio/v3-l14.json?v=5', '3b7786d58e75757a'],
  ['audio/v3-l2.json?v=5', '83e5b28696a96e28'],
  ['audio/v3-l3.json?v=5', '1abe46c7b7f4e192'],
  ['audio/v3-l4.json?v=5', 'c6257e7f3e6faeaf'],
  ['audio/v3-l5.json?v=5', '0c7f626fb77be775'],
  ['audio/v3-l6.json?v=5', 'f5b1a20d6e9d3817'],
  ['audio/v3-l7.json?v=5', '3170aeb786c4ab51'],
  ['audio/v3-l8.json?v=5', '02804085923ff7c9'],
  ['audio/v3-l9.json?v=5', '0bd23cc0985c0359'],
  ['audio/v3-thi.json?v=5', '15dce289ed67a91e'],
  ['audio/v3x.json?v=5', 'd03ce795232dcfca'],
  ['tts/LICENSES.txt', 'a05c40de5f192b6c'],
  ['tts/ort.wasm.min.js', 'b8a78c408c40da65'],
  ['tts/ort-wasm-core.js', '30ed0b5cd1182ede'],
  ['tts/ort-wasm-simd-threaded.wasm.1', 'c384617c81784e10'],
  ['tts/ort-wasm-simd-threaded.wasm.2', 'dcb88fdfae350637'],
  ['tts/piper_phonemize.data.1', 'f02e439cf565fa58'],
  ['tts/piper_phonemize.data.2', '8a6391a7d79a74c1'],
  ['tts/piper_phonemize.js', 'fef0c2fc442d24fd'],
  ['tts/piper_phonemize.wasm', 'b777cd107a91d2bc'],
  ['tts/ramona.json', '64906ab7a050ac68'],
  ['tts/ramona.onnx.1', 'a5fa835a80b3ff98'],
  ['tts/ramona.onnx.2', '865fb73eb3c94f11'],
  ['tts/ramona.onnx.3', 'c5bce9631b7bd6e7'],
  ['tts/ramona.onnx.4', 'ea528e2f34c73d92'],
  ['tts/ramona.onnx.5', '5fb53e740bfd6b57'],
  ['tts/ramona.onnx.6', '8ac6fbdf8bae7736'],
  ['tts/ramona.onnx.7', 'a12a6871071a1c31'],
  ['vendor/pdfjs/pdf.min.js', '5b5799e6f8c68066'],
  ['vendor/pdfjs/pdf.worker.min.js', 'feabdf309770ed24']
]);
/* saved one by one after each start, without waiting to be opened */
const WARM = [
  'pdf/tu-vung-a1-1.pdf',
  'pdf/tu-vung-a1-2.pdf',
  'audio/kurs.json?v=5',
  'audio/l1.json?v=5',
  'audio/l10.json?v=5',
  'audio/l11.json?v=5',
  'audio/l12.json?v=5',
  'audio/l13.json?v=5',
  'audio/l14.json?v=5',
  'audio/l2.json?v=5',
  'audio/l3.json?v=5',
  'audio/l4.json?v=5',
  'audio/l5.json?v=5',
  'audio/l6.json?v=5',
  'audio/l7.json?v=5',
  'audio/l8.json?v=5',
  'audio/l9.json?v=5',
  'audio/v3-kt.json?v=5',
  'audio/v3-l1.json?v=5',
  'audio/v3-l10.json?v=5',
  'audio/v3-l11.json?v=5',
  'audio/v3-l12.json?v=5',
  'audio/v3-l13.json?v=5',
  'audio/v3-l14.json?v=5',
  'audio/v3-l2.json?v=5',
  'audio/v3-l3.json?v=5',
  'audio/v3-l4.json?v=5',
  'audio/v3-l5.json?v=5',
  'audio/v3-l6.json?v=5',
  'audio/v3-l7.json?v=5',
  'audio/v3-l8.json?v=5',
  'audio/v3-l9.json?v=5',
  'audio/v3-thi.json?v=5',
  'audio/v3x.json?v=5',
  'vendor/pdfjs/pdf.min.js',
  'vendor/pdfjs/pdf.worker.min.js'
];
const MEDIA_CACHE = 'wkx-media';
const keyOf = path => path + (path.indexOf('?') < 0 ? '?' : '&') + 'h=' + MEDIA.get(path);
/* saves the next missing WARM file; the page asks again until none is left. Then the older offline copies can go. */
async function warmOne(){
  const c = await caches.open(MEDIA_CACHE), miss = [];
  for (const p of WARM) if (!(await c.match(keyOf(p)))) miss.push(p);
  let net = false;
  if (miss.length){
    const old = await fromOld(miss[0], MEDIA.get(miss[0]));
    if (old) await c.put(keyOf(miss[0]), old);
    else { net = true; await media(miss[0]); }
    if (!(await c.match(keyOf(miss[0])))) return {stop: true, net};
  }
  const left = Math.max(0, miss.length - 1);
  if (!left){
    /* list first, then look: a newer version that is installing or waiting must keep its files */
    const keys = await caches.keys(), g = self.registration;
    if (!g.installing && !g.waiting) await Promise.all(keys.filter(k => k.startsWith('wk-') && k !== VERSION).map(k => caches.delete(k)));
  }
  return {left, net};
}
let job = null;
const warmOnce = () => job || (job = warmOne().finally(() => { job = null; }));
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'wk-warm') return;
  e.waitUntil(warmOnce().catch(() => ({stop: true})).then(r => e.source && e.source.postMessage(Object.assign({type: 'wk-warmed'}, r))));
});
async function media(path){
  const hash = MEDIA.get(path), key = path + (path.indexOf('?') < 0 ? '?' : '&') + 'h=' + hash;
  const c = await caches.open(MEDIA_CACHE);
  const hit = await c.match(key);
  if (hit) return hit;
  const old = await fromOld(path, hash);
  if (old) return old;
  const r = await fetch(path, {cache: 'no-store'});
  if (!r.ok) return r;
  const buf = await r.arrayBuffer();
  const res = new Response(buf, {status: 200, headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}});
  if (await hex(buf) === hash){
    /* drop the older copy of the same file */
    for (const k of await c.keys()){ const u = new URL(k.url); if (u.pathname === new URL(key, self.registration.scope).pathname && k.url.indexOf('h=' + hash) < 0) await c.delete(k); }
    await c.put(key, res.clone());
  }
  return res;
}
const hex = buf => crypto.subtle.digest('SHA-256', buf).then(d => Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16));
async function fromOld(path, hash){
  for (const k of await caches.keys()){
    if (!k.startsWith('wk-') || k === VERSION) continue;
    const c = await caches.open(k), meta = await c.match('wk-hashes');
    if (!meta) continue;
    const known = await meta.json(), bare = path.split('?')[0];
    const name = Object.keys(known).find(n => n.split('?')[0] === bare && known[n] === hash);
    if (!name) continue;
    const r = await c.match(name);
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
  e.waitUntil(self.clients.claim()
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
  const rel = url.href.slice(self.registration.scope.length);
  if (MEDIA.has(rel)){ e.respondWith(media(rel).catch(() => fetch(req))); return; }
  e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(hit => hit || fetch(req)));
});