/* Tee Party service worker (SW_ON in the page; Neil 17 Nov, v406).
   Online, nobody runs an old version: every open still asks the server for the page (it's served no-cache, so the HTTP cache revalidates with its
   ETag: a 304 when nothing changed) and the network's page is the one used. The copy kept here is only used when the network FAILS (offline,
   no signal), so the game still opens. The content-hashed scripts (game/crew/hunt/aug.<hash>.js) are cache-first: a new build has new names.
   three.js (cdnjs, versioned URL) and the fonts are kept after first use. A page is only kept once its scripts are kept too (never a page whose
   scripts are missing), and scripts no kept page names are dropped. Kill switch: SW_ON = false in the page unregisters this and deletes its caches. */
const SW_FRESH = true; /* SW_FRESH (v1.85, Neil 21 Dec, his tablet stuck on a days-old build): a restored tab or a Back asks for the page 'from cache first', and passing that on never reached the server; the page is now always checked with it (no-cache: a 304 when nothing changed). false = as v1.84 */
const FAST_OFF = { ms: 2500 }; /* FAST_OFF (Neil 30 Nov 22:21, "offline does work but it takes a long time to realise it's offline"): with no signal the page request waited for the network to give up (iOS can take many seconds in airplane mode) before falling back to the kept copy. Now: known offline (navigator.onLine false) -> the kept page at once; otherwise the network gets 2.5 s, then the kept page is used (and a page that arrives later is still kept for next time). The fonts' stylesheet is served from the kept copy straight away. null = network first with no time limit, as before */
const CACHE = 'tp-1', HASHED = /^\/(game|crew|hunt|aug|osler|tut|riviera|pinevalley|countydown|season|three|gm-[a-z0-9]+)\.[0-9a-f]{10}\.js$/, NAMES = /\b(?:game|crew|hunt|aug|osler|tut|riviera|pinevalley|countydown|season|three|gm-[a-z0-9]+)\.[0-9a-f]{10}\.js\b/g; /* (gm-*: the game code's parts, SPLIT_MORE) */ /* osler: OslerBrook (Neil's secret link): kept once fetched, never prefetched */
const MUS = /^\/music\/[a-z0-9-]+\.[0-9a-f]{10}\.m4a$/, MUSN = /music\/[a-z0-9-]+\.[0-9a-f]{10}\.m4a/g; /* v933 MUSIC: kept once played (never fetched ahead) */
const FNT = /^\/fonts\/[a-z-]+\.[0-9a-f]{10}\.woff2$/, FNTN = /\/fonts\/[a-z-]+-latin\.[0-9a-f]{10}\.woff2/g; /* OWN_FONTS (v4.16): the page's fonts, kept with it (the plain Latin ones ahead; the others once used) */
const LAT = /^\/[a-z]+-later\.[0-9a-f]{10}\.dat$/, LATN = /\b[a-z]+-later\.[0-9a-f]{10}\.dat\b/g, LATC = 'later-1', LATJ = /^\/[a-z]+-later\.[0-9a-f]{10}\.dat\.js$/; /* OFFLINE_WHOLE: the later holes' data (LATER_DATA), in the page's own cache */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('tp-') && k !== CACHE) await caches.delete(k); await self.clients.claim();
  try { const r = await fetch('/', { cache: 'no-cache' }); if (r.ok) await keepPage(r); } catch (er) {} })())); /* the first visit loaded before this existed: keep the page now (its scripts come from the browser's HTTP cache, no download) */

const IV = { ignoreVary: true }; /* (the server sends Vary: Accept-Encoding; a kept copy must match whatever asks) */
const inflight = new Map(); /* one download per script, shared by the page's own request and the keep step */
function keepFirst(url, opts) { /* cache-first, filled from the network */
  if (inflight.has(url)) return inflight.get(url).then(r => r.clone()); /* (each asker gets its own copy of the body) */
  const p = (async () => { const c = await caches.open(CACHE), hit = await c.match(url, IV); if (hit) return hit;
    const r = await fetch(url, opts); if (r.ok || r.type === 'opaque') await c.put(url, r.clone()); return r; })();
  inflight.set(url, p); p.then(() => inflight.delete(url), () => inflight.delete(url)); return p.then(r => r.clone());
}
function keepLater(url) { /* OFFLINE_WHOLE: kept copy first, else the network, kept; one download for the page's request and keepPage's */
  if (inflight.has(url)) return inflight.get(url).then(r => r.clone());
  const p = (async () => { const c = await caches.open(LATC), hit = await c.match(url, IV); if (hit) return hit; const A = new AbortController(), to = setTimeout(() => A.abort(), 180000); /* (a stuck download never blocks the next try) */ const r = await fetch(url, { signal: A.signal, cache: 'reload' /* LATER_WHOLE: from the server: the browser's own copy may be one cut short */ }); if (r.ok) await c.put(url, r.clone()); clearTimeout(to); return r; })();
  inflight.set(url, p); p.then(() => inflight.delete(url), () => inflight.delete(url)); return p.then(r => r.clone());
}
const kept = (r, k) => { try { const a = r.headers.get('etag'), b = k && k.headers.get('etag'); return !!a && a === b; } catch (e) { return false; } }; /* SW_LEAN (v4.19) */
async function keepPage(r) { /* after a good page from the network: keep its scripts, then the page, then drop scripts nothing names */
  const text = await r.clone().text(), cdOpen = /\bvar CD_OPEN\s*=\s*true\b/.test(text), cdHid = n => !cdOpen && n.startsWith('countydown.'), want = [...new Set(text.match(NAMES) || [])].filter(n => !cdHid(n)); /* (Course 6's data while it's hidden, i.e. the page does not say var CD_OPEN = true: not fetched ahead, and old copies go below) */
  for (const n of want) { /* SW_WHOLE (v2.90): every script the page names, the tour, OslerBrook, Palisade and the practice hole too (they were skipped: missing with no signal after a first visit) */ const res = await keepFirst(new URL('/' + n, self.location.origin).href); if (!res.ok) return; }
  for (const x of new Set(text.match(/https:\/\/cdnjs\.cloudflare\.com\/[^"'\s]+\.js/g) || [])) { try { await keepFirst(x, { mode: 'no-cors', credentials: 'omit' }); } catch (er) {} } /* three.js too, so the first visit is enough to open offline */
  for (const n of new Set(text.match(FNTN) || [])) { try { await keepFirst(new URL(n, self.location.origin).href); } catch (er) {} } /* OWN_FONTS */
  for (const n of new Set(text.match(LATN) || [])) { if (cdHid(n.replace('-later', ''))) continue; const at = new URL('/' + n, self.location.origin).href, len = text.match(new RegExp('"' + n.replace(/\./g, '\\.') + '": (\\d+)')); let whole = false; for (let i = 0; i < 3 && !whole; i++) { const res = await keepLater(at); if (!res.ok) return; whole = !len || (await res.text()).length === +len[1]; if (!whole) await (await caches.open(LATC)).delete(at, IV); } if (!whole) return; /* LATER_WHOLE: nor a file cut short (fetched again) */ } /* OFFLINE_WHOLE: never a page whose holes aren't all here */
  const c = await caches.open(CACHE), old = await c.match('/', IV), oldText = old ? await old.text() : '', oldNames = oldText.match(NAMES) || [];
  await c.put('/', r);
  const keep = new Set([...want, ...oldNames.filter(n => !cdHid(n))]); /* (and the previous page's: a tab opened just before a deploy may still ask for them) */
  const mkeep = new Set(text.match(MUSN) || []); for (const q of await c.keys()) { const p = new URL(q.url).pathname; if (HASHED.test(p) && !keep.has(p.slice(1))) await c.delete(q); else if (MUS.test(p) && !mkeep.has(p.slice(1))) await c.delete(q); else if (/^(fonts\.g|cdnjs\.)/.test(new URL(q.url).hostname)) await c.delete(q); /* (OWN_FONTS, OWN_THREE: the copies from other sites, no longer asked for) */ }
  const lk = new Set([...(text.match(LATN) || []), ...(oldText.match(LATN) || [])]), lc = await caches.open(LATC); for (const q of await lc.keys()) if (!lk.has(new URL(q.url).pathname.slice(1))) await lc.delete(q); /* OFFLINE_WHOLE */
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url);
  if (u.origin === self.location.origin) {
    if (q.mode === 'navigate' || u.pathname === '/' || u.pathname === '/index.html') {
      e.respondWith((async () => { const off = !!(FAST_OFF && self.navigator && self.navigator.onLine === false), hitP = caches.match('/', IV).catch(() => undefined); if (off) { const h = await hitP; if (h) return h; } /* FAST_OFF: known offline: the kept page at once */ /* SW_LEAN: else the network at once, beside the look-up of the kept page */
        let fq = q; if (SW_FRESH) { try { fq = new Request(q, { cache: 'no-cache' }); } catch (er) {} } /* SW_FRESH */
        const net = fetch(fq).then(async r => { if (!r.ok || kept(r, await hitP)) return r; /* SW_LEAN: the very page kept here (only ever kept once everything it names was here): nothing to keep, and its body goes straight through */ e.waitUntil(keepPage(r.clone()).catch(() => {})); return r; }); net.catch(() => {});
        const hit = await hitP;
        if (!FAST_OFF || !hit) { try { return await net; } catch (er) { if (hit) return hit; throw er; } }
        return await new Promise(res => { let done = false; const t = setTimeout(() => { if (!done) { done = true; res(hit); } }, FAST_OFF.ms); net.then(r => { if (!done) { done = true; clearTimeout(t); res(r); } }, () => { if (!done) { done = true; clearTimeout(t); res(hit); } }); }); })()); /* network first: the cached page only when it fails, or (FAST_OFF) when the network hasn't answered in FAST_OFF.ms (the new page is still kept when it arrives, for next time) */
      return; }
    if (MUS.test(u.pathname)) { const full = u.origin + u.pathname, rg = q.headers.get('range'); if (!rg) { e.respondWith(keepFirst(full)); return; } /* v933 MUSIC: the loops and stings (fetch) are kept; the songs' <audio> asks for byte ranges: served from the kept copy, else the network (and the whole file kept for next time) */
      e.respondWith((async () => { const hit = await (await caches.open(CACHE)).match(full, IV); if (!hit) { e.waitUntil(keepFirst(full).catch(() => {})); return fetch(q); }
        const buf = await hit.arrayBuffer(), len = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(rg) || ['', '0', '']; const a = m[1] === '' ? Math.max(0, len - +m[2]) : +m[1], b = m[1] === '' || m[2] === '' ? len - 1 : Math.min(+m[2], len - 1);
        return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': `bytes ${a}-${b}/${len}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } }); })()); return; }
    if (FNT.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; } /* OWN_FONTS */
    if (LATJ.test(u.pathname)) { e.respondWith((async () => { let t = null; const n = u.pathname.slice(1, -3); try { const h = await (await caches.open(LATC)).match(u.origin + '/' + n, IV); if (h) t = await h.text(); } catch (er) {} return new Response(t === null ? '' : 'window.__laterT = { u: ' + JSON.stringify(n) + ', t: ' + JSON.stringify(t) + ' };', { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } }); })()); return; } /* LATER_KEPT (v4.21): the kept copy as a script, for a page that opens on a later hole; never the network */
    if (LAT.test(u.pathname)) { e.respondWith(keepLater(u.origin + u.pathname)); return; } /* LATER_DATA */
    if (HASHED.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; }
    if (u.pathname === '/manifest.webmanifest' || u.pathname.startsWith('/icons/')) { e.respondWith(fetch(q).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(q, c)); } return r; }).catch(() => caches.match(q, IV).then(h => h || Response.error()))); return; }
    return; /* anything else (healthz, /mp/stats, sw.js): straight to the network */
  }
  if (u.hostname === 'cdnjs.cloudflare.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(keepFirst(q.url, { mode: q.mode === 'cors' ? 'cors' : 'no-cors', credentials: 'omit' })); return; } /* versioned URLs: never change */
  if (u.hostname === 'fonts.googleapis.com') { e.respondWith((async () => { const hit = FAST_OFF ? await caches.match(q, IV) : null; const net = fetch(q).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(q, c)); return r; }); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net.catch(() => caches.match(q, IV).then(h => h || Response.error())); })()); return; } /* FAST_OFF: the fonts' stylesheet from the kept copy at once (refreshed behind it); it was network-first, so offline it waited for the network to give up before the page could draw */
});
