// Tiny zero-dependency web server for Railway. Serves the single-file game inside a proper page shell
// (doctype, viewport, app-icon and home-screen tags), plus the manifest and icons. Compressed when the browser accepts it.
// Multiplayer: a WebSocket endpoint at /mp on the same port (a minimal hand-rolled RFC 6455, no packages), rooms in memory.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const ELD = require('perf_hooks').monitorEventLoopDelay({ resolution: 10 }); ELD.enable(); /* /mp/stats: event-loop delay (how late the server answers), for load profiling */
const HEAD = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no">
<title>Tee Party</title>
<meta name="description" content="A free and fast 3D golf game for your phone. Pull back and flick to swing, play multiple courses and challenge your friends. No download needed.">
<link rel="canonical" href="https://teeparty.fun/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tee Party"><meta property="og:url" content="https://teeparty.fun/">
<meta property="og:title" content="Tee Party: golf for your phone"><meta property="og:description" content="A free and fast 3D golf game for your phone. Pull back and flick to swing, play multiple courses and challenge your friends. No download needed.">
<meta property="og:image" content="https://teeparty.fun/icons/share-1200x630.png?v=4"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Tee Party: a cartoon golf game on a phone">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Tee Party: golf for your phone"><meta name="twitter:description" content="A free and fast 3D golf game for your phone. Pull back and flick to swing, play multiple courses and challenge your friends. No download needed."><meta name="twitter:image" content="https://teeparty.fun/icons/share-1200x630.png?v=4">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Tee Party","url":"https://teeparty.fun/"},{"@type":"VideoGame","name":"Tee Party","url":"https://teeparty.fun/","description":"A free and fast 3D golf game for your phone. Pull back and flick to swing, play multiple courses and challenge your friends. No download needed.","image":"https://teeparty.fun/icons/share-1200x630.png?v=4","genre":"Sports","gamePlatform":"Web browser","applicationCategory":"Game","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}]}</script>
<meta name="color-scheme" content="only light"><meta name="darkreader-lock"><meta name="theme-color" content="#1d2a1a">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Tee Party">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2"><link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=2">
<!-- SEO_META (Neil 1 Dec 08:14, "we look weird in Google, can we change what appears there?"): a real description for search results, the site name, and a share card (1200x630) for links in messages and social apps; the game's own text is marked data-nosnippet so Google doesn't quote the HUD -->
<style>html,body{margin:0;height:100%;background:#1d2a1a;overscroll-behavior:none}[hidden]{display:none!important}</style>
</head><body>`;
const page = Buffer.from(HEAD + fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8') + '</body></html>');
const TYPES = { '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const files = { '/': [page, 'text/html; charset=utf-8'] };
const icons = fs.existsSync(path.join(__dirname, 'icons')) ? fs.readdirSync(path.join(__dirname, 'icons')).map(n => 'icons/' + n) : []; // missing extras never stop the game from serving
for (const f of ['manifest.webmanifest', ...icons]) if (fs.existsSync(path.join(__dirname, f)))
  files['/' + f] = [fs.readFileSync(path.join(__dirname, f)), TYPES[path.extname(f)] || 'application/octet-stream'];
files['/index.html'] = files['/'];
if (fs.existsSync(path.join(__dirname, 'sw.js'))) files['/sw.js'] = [fs.readFileSync(path.join(__dirname, 'sw.js')), 'text/javascript; charset=utf-8']; /* SW_ON (v406): the service worker; served no-cache so a new one is picked up at once */
/* SPLIT_FILES (perf2, Neil 16 Nov): tools/split_build.py writes the page as index.html plus content-hashed scripts (game/crew/hunt/aug.<hash>.js). They are served with
   a cache-forever header (a new build means new names), compressed like the page (gzip at start, brotli off the main thread). ROLLBACK: false (or a --single build) -> as before. */
const SPLIT_FILES = true, HASHED = /^\/(game|crew|hunt|aug|osler|tut|pinevalley|riviera|countydown|lab|season|three|gm-[a-z0-9]+)\.[0-9a-f]{10}\.js$|^\/[a-z]+-later\.[0-9a-f]{10}\.dat$/; /* LATER_DATA: the .dat files */ /* (osler: OslerBrook, Neil's secret link only; gm-*: the game code's parts, SPLIT_MORE) */
if (SPLIT_FILES) for (const n of fs.readdirSync(__dirname)) if (HASHED.test('/' + n)) files['/' + n] = [fs.readFileSync(path.join(__dirname, n)), n.endsWith('.dat') ? 'text/plain; charset=utf-8' : 'text/javascript; charset=utf-8'];
const MUSIC_RX = /^\/music\/[a-z0-9-]+\.[0-9a-f]{10}\.m4a$/; /* v933 MUSIC: the menu music (build.py's hashed names): cache forever, sent as is (AAC doesn't compress) */
if (fs.existsSync(path.join(__dirname, 'music'))) for (const n of fs.readdirSync(path.join(__dirname, 'music'))) if (MUSIC_RX.test('/music/' + n)) files['/music/' + n] = [fs.readFileSync(path.join(__dirname, 'music', n)), 'audio/mp4'];
const FONT_RX = /^\/fonts\/[a-z-]+\.[0-9a-f]{10}\.woff2$/; /* OWN_FONTS (v4.16): cache forever, sent as is (woff2 is compressed already) */
if (fs.existsSync(path.join(__dirname, 'fonts'))) for (const n of fs.readdirSync(path.join(__dirname, 'fonts'))) if (FONT_RX.test('/fonts/' + n)) files['/fonts/' + n] = [fs.readFileSync(path.join(__dirname, 'fonts', n)), 'font/woff2'];
const MAPS_RX = /^\/maps\/[a-z]+-\d+\.[0-9a-f]{10}\.tpm$/, MAPS = new Set(); /* MAP_READY: a hole's ready-made map (tools/maps), brotli on disk already: sent from there, cache forever */
if (fs.existsSync(path.join(__dirname, 'maps'))) for (const n of fs.readdirSync(path.join(__dirname, 'maps'))) if (MAPS_RX.test('/maps/' + n)) MAPS.add('/maps/' + n);
function sendMap(req, res, url) { const f = path.join(__dirname, url), br = /\bbr\b/.test(req.headers['accept-encoding'] || ''), h = { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', Vary: 'Accept-Encoding' };
  if (br) { h['Content-Encoding'] = 'br'; h['Content-Length'] = fs.statSync(f).size; } res.writeHead(200, h); if (req.method === 'HEAD') return res.end(); const s = fs.createReadStream(f); s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); if (br) s.pipe(res); else s.pipe(zlib.createBrotliDecompress()).on('error', () => res.destroy()).pipe(res); }
/* BR_ASYNC (Neil 11-16 14:12, "can't load the page" after a deploy): the 4 MB page's brotli (quality 11) ran synchronously before listen(), tens of seconds of CPU on a small box, so a new
   deploy started slowly. Now gzip is made at start (well under a second) and the server listens straight away; brotli is made off the main thread and served once it's ready (gzip until then).
   ROLLBACK: BR_ASYNC = false -> both made synchronously before listening, as before. */
const BR_ASYNC = true, BR_OPTS = process.env.TP_FAST_BR ? { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } } : undefined; /* TP_FAST_BR: quick local test starts only */
const BR_CHILD = true; /* BR_CHILD (fx_01): each brotli copy is made in a helper process of its own that exits when it is done, so brotli's working memory (a few hundred MB over the files at quality 11) goes back to the system; made in this process it stayed here for good. The same bytes. A helper that can't start, dies or errors: that file, and the rest, here as before. false = all here */
const BR_KID = { k: null, n: 0, bad: false, src: "const z=require('zlib');process.on('message',m=>{z.brotliCompress(Buffer.from(m.buf.buffer,m.buf.byteOffset,m.buf.byteLength),m.opts||{},(e,out)=>{try{process.send({id:m.id,out:out,err:e?String(e.message||e):null})}catch(x){process.exit(1)}})});process.on('disconnect',()=>process.exit(0));" };
function brKidEnd() { const k = BR_KID.k; BR_KID.k = null; if (k) try { k.p.disconnect(); } catch (e) {} } /* (the helper leaves once its channel closes; one that is busy is never ended: BR_LANES files at most are out) */
function brDo(buf, cb) { /* BR_CHILD: one file's brotli copy, by a helper if one can be had */
  const here = () => zlib.brotliCompress(buf, BR_OPTS || {}, cb); if (!BR_CHILD || BR_KID.bad) return here();
  try { let k = BR_KID.k; if (!k) { k = BR_KID.k = { p: require('child_process').spawn(process.execPath, ['-e', BR_KID.src], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'], serialization: 'advanced' }), w: new Map() };
      const gone = why => { if (BR_KID.k === k) BR_KID.k = null; if (k.w.size) { BR_KID.bad = true; console.error('[br] helper ' + why + ': compressing here'); } for (const [id, f] of [...k.w]) { k.w.delete(id); f(); } }; /* (its own waiting files only) */
      k.p.on('message', m => { const f = m && k.w.get(m.id); if (!f) return; k.w.delete(m.id); if (m.err || !m.out) { BR_KID.bad = true; return f(); } f(Buffer.from(m.out.buffer, m.out.byteOffset, m.out.byteLength)); });
      k.p.on('error', e => gone('error ' + (e && e.message))); k.p.on('exit', c => gone('exit ' + c)); }
    const id = ++BR_KID.n; k.w.set(id, out => { if (BR_LANES === 1) brKidEnd(); /* one helper a file: nothing piles up in it */ return out ? cb(null, out) : here(); }); k.p.send({ id, buf, opts: BR_OPTS || null }, e => { if (e && k.w.has(id)) { k.w.delete(id); BR_KID.bad = true; here(); } });
  } catch (e) { BR_KID.bad = true; here(); } }
const BR_LANES = 1, BR_Q = []; /* BR_QUEUE: brotli one file at a time (all at once took ~510 MB at its peak just after a start) */
const cache = {}; for (const [k, [buf, type]] of Object.entries(files)) {
  const raw = type === 'audio/mp4' || type === 'font/woff2'; /* (v933: music is sent as is) */ const c = cache[k] = { buf, type, gz: raw ? null : zlib.gzipSync(buf, { level: 9 }), br: BR_ASYNC ? null : zlib.brotliCompressSync(buf, BR_OPTS), etag: '"' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16) + '"' };
  if (BR_ASYNC && type !== 'image/png' && !raw && !BR_Q.some(q => q.buf === buf && q.also.push(c))) BR_Q.push({ k, buf, also: [c] }); } /* (the page is listed twice, '/' and '/index.html': made once) */
{ const late = q => (/\.dat$/.test(q.k) ? 1 : 0); BR_Q.sort((a, b) => late(a) - late(b)); const t0 = Date.now(); let on = 0; const next = () => { const q = BR_Q.shift(); if (!q) { if (!on) console.log('[br] all files compressed, ' + Math.round((Date.now() - t0) / 1000) + ' s'); return; } on++;
  brDo(q.buf, (e, out) => { on--; if (!e) for (const c of q.also) c.br = out; else console.error('[br]', q.k, e.message); if (!BR_Q.length && !on) brKidEnd(); next(); }); }; for (let i = 0; i < BR_LANES; i++) next(); }
const PROF_LOG = true, PROFS = new Map(); /* PROF_LOG (Neil 11-18): the game's ?prof report can be sent here (POST /prof -> a 6-letter code; read at /prof/<code>, newest first at /prof/list). In memory only, the last 40; gone on a restart or deploy. ROLLBACK: false -> no /prof routes */
const PROF_JSP = true; /* sd626 (Neil 11-28): the game's ?prof can sample its own script with Chrome's JS Self-Profiling API, which a page may only use when its response says Document-Policy: js-profiling. Sent on the page only for a ?prof address (which also sets the tp_prof=1 cookie, so a reload without it keeps it) or that cookie; ?noprof clears it. Everyone else gets the page exactly as before. ROLLBACK: false -> never sent */
/* COURSE_RECORDS (Neil 8 Dec 13:18): the top 3 of all time per course and format, kept in records.json on the Railway volume (mounted at /data;
   RECORDS_DIR overrides; with neither it sits next to this file and a deploy starts it over from the seed). Seeded with Neil at -1, E and +1 on every board.
   Forgery: a round gets a one-use token (id + key, POST /api/rec/start) on its first tee; the score comes back with each hole's strokes and the ms since
   the token, signed HMAC-SHA256 with the round's key. Checked here: the token (unused, under 12 h, same course and format), the hole count, each hole
   at least 5 s after the last, the whole round at least 15 s a hole and no longer than the server's own clock says, plausible strokes, the signature.
   Rate limits per address: 60 rounds and 30 scores an hour. ROLLBACK: REC_ON = false -> no /api/rec routes
   REC_LATER (v902, Neil 12 Dec): a spare token ({ spare: 1 }, no course) lives 7 days and is kept on disk (rec_tokens.json beside records.json, so a deploy
   keeps every token); one spare covers up to 10 rounds sent together ({ id, r: [{ c, f, g, n, a, h, sig }] }, a = the round's start in ms since the token):
   each round at least 5 s a hole and 15 s a hole overall, no round starting before the last one ended, the last ending before now; dated by when it was played. */
const REC_ON = true, REC_FAST = !!process.env.REC_FAST;
const REC_DIR = process.env.RECORDS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || (fs.existsSync('/data') ? '/data' : __dirname), REC_FILE = path.join(REC_DIR, 'records.json'); /* v879: Railway's own volume path first (it isn't always /data) */
const REC_VOL = !!(process.env.RECORDS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || REC_DIR === '/data'); if (!REC_VOL) console.warn('[rec] WARNING: no volume found: records are kept next to server.js and a deploy starts them over');
const REC_PAR = { hunt: { '9': 35 }, augusta: { f9: 36, b9: 36, '18': 72 }, osler: { f9: 35, b9: 36, '18': 71 }, riviera: { f9: 35, b9: 36, '18': 71 }, pinevalley: { f9: 35, b9: 35, '18': 70 }, countydown: { f9: 35, b9: 36, '18': 71 } /* SIX */ };
const REC_UNDER = { 9: 16, 18: 30 }; /* v0.01 (Neil 13 Dec): the most under par a score may be (9 holes / 18); was 10 / 18, which refused a real -11 on Toronto Hunt */
const recDay = ms => { try { return new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } };
const recToday = () => { try { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }); } catch (e) { return new Date().toISOString().slice(0, 10); } };
function recSave() { try { fs.mkdirSync(REC_DIR, { recursive: true }); const tmp = REC_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ v: 2, b: REC_B })); fs.renameSync(tmp, REC_FILE); } catch (e) { console.error('[rec] save failed:', e.message); } }
let REC_B = null; try { REC_B = JSON.parse(fs.readFileSync(REC_FILE, 'utf8')).b; } catch (e) {}
const REC_CREW = [['neil', 'Neil'], ['hunter', 'Hunter'], ['sean', 'Sean'], ['sherbo', 'Sherbo'], ['darren', 'Darren'], ['henry', 'Henry'], ['nyz', 'Nyz'], ['marsh', 'Marsh'], ['piggy', 'Ryan'], ['mae', 'Mae'], ['jt', 'JT'], ['mccarthy', 'McCarthy']]; /* v874 (Neil 11 Dec): the seeded records are random golfers, each playing as themselves */
const recSeedRow = (s, d) => { const [g, n] = REC_CREW[crypto.randomInt(REC_CREW.length)]; return { n, g, s, d }; };
let REC_ADD = false; /* SIX */ let REC_V = 1; try { REC_V = JSON.parse(fs.readFileSync(REC_FILE, 'utf8')).v || 1; } catch (e) {}
{ const seed = !REC_B, d = recToday(); REC_B = REC_B || {}; for (const c in REC_PAR) { REC_B[c] = REC_B[c] || {}; for (const f in REC_PAR[c]) if (!Array.isArray(REC_B[c][f])) { const p = REC_PAR[c][f]; REC_B[c][f] = seed || (c === 'countydown' && (REC_ADD = true)) /* SIX: a new course starts with the same three random golfers, saved once */ ? [p - 1, p, p + 1].map(s => recSeedRow(s, d)) : []; } }
  if (!seed && REC_V < 2) { let n = 0; for (const c in REC_PAR) for (const f in REC_PAR[c]) { const p = REC_PAR[c][f]; REC_B[c][f] = REC_B[c][f].map(e => e && e.n === 'Neil' && e.g === 'neil' && e.d === '2026-12-08' && Math.abs(e.s - p) <= 1 ? (n++, recSeedRow(e.s, e.d)) : e); } console.log('[rec] v2: seeded lines swapped for random golfers:', n); REC_V = 2; recSave(); }
  if (seed || REC_ADD) recSave(); console.log('[rec] records:', REC_FILE, seed ? '(seeded)' : '(loaded)'); }
const REC_TOK = new Map(), REC_RATE = new Map();
const REC_TTL = 7 * 864e5, REC_MAXR = 10, REC_TOK_FILE = path.join(REC_DIR, 'rec_tokens.json'), recLife = t => (t.c ? 12 * 3600e3 : REC_TTL); /* REC_LATER (v902) */
let recTokT = null; const recTokSave = () => { if (recTokT) return; recTokT = setTimeout(() => { recTokT = null; try { fs.mkdirSync(REC_DIR, { recursive: true }); const tmp = REC_TOK_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify([...REC_TOK])); fs.renameSync(tmp, REC_TOK_FILE); } catch (e) { console.error('[rec] token save failed:', e.message); } }, 1000); };
try { const now = Date.now(); for (const [k, t] of JSON.parse(fs.readFileSync(REC_TOK_FILE, 'utf8'))) if (t && typeof t.k === 'string' && now - t.t0 < recLife(t)) REC_TOK.set(k, t); console.log('[rec] tokens kept:', REC_TOK.size); } catch (e) {}
const recIp = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';
const recRate = (k, max, ms) => { const now = Date.now(), a = (REC_RATE.get(k) || []).filter(t => now - t < ms); a.push(now); REC_RATE.set(k, a); return a.length <= max; };
setInterval(() => { const now = Date.now(); let tk = 0; for (const [k, t] of REC_TOK) if (now - t.t0 > recLife(t)) { REC_TOK.delete(k); tk++; } if (tk) recTokSave(); for (const [k, a] of REC_RATE) if (!a.length || now - a[a.length - 1] > 3600e3) REC_RATE.delete(k); }, 600e3).unref();
const recSame = (a, b) => { if (typeof a !== 'string') return false; const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); }; /* bytes, not characters: timingSafeEqual throws on unequal lengths */
const recHas = (c, f) => typeof c === 'string' && typeof f === 'string' && Object.prototype.hasOwnProperty.call(REC_PAR, c) && Object.prototype.hasOwnProperty.call(REC_PAR[c], f); /* a real course and format (not 'constructor') */
const recJson = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
const recName = n => [...String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} .'\-_!&]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 10).join('').trim();
function recRound(t, id, x, end) { /* REC_LATER: one queued round's checks (as a single round's, from its own start a) */
  if (!x || typeof x !== 'object') return { err: 'shape' }; const { c, f, h, a } = x; if (!recHas(c, f)) return { err: 'course' };
  const need = f === '18' ? 18 : 9; if (!Array.isArray(h) || h.length !== need || !Number.isInteger(a) || a < 0) return { err: 'shape' }; if (!REC_FAST && a < end) return { err: 'overlap' };
  const ns = new Set(); let prev = a, tot = 0;
  for (const y of h) { if (!Array.isArray(y) || y.length !== 3) return { err: 'hole' }; const [hn, st, dt] = y;
    if (!Number.isInteger(hn) || hn < 1 || hn > 18 || ns.has(hn) || !Number.isInteger(st) || st < 1 || st > 15 || !Number.isInteger(dt)) return { err: 'hole' };
    if (!REC_FAST && dt - prev < 5000) return { err: 'fast hole' }; ns.add(hn); prev = dt; tot += st; }
  const now = Date.now(); if (!REC_FAST && (prev > now - t.t0 + 3000 || prev - a < need * 15000)) return { err: 'timing' };
  if (tot < REC_PAR[c][f] - (need === 18 ? REC_UNDER[18] : REC_UNDER[9])) return { err: 'implausible' };
  const g = typeof x.g === 'string' ? x.g : ''; if (!/^[a-z]{2,12}$/.test(g)) return { err: 'golfer' };
  const raw = typeof x.n === 'string' ? x.n : '', nm = recName(raw); if (!nm) return { err: 'name' };
  const want = crypto.createHmac('sha256', Buffer.from(t.k, 'hex')).update([id, c, f, g, raw, a, h.map(y => y.join('.')).join(',')].join('|')).digest('hex');
  if (!recSame(x.sig, want)) return { err: 'signature' };
  return { c, f, g, nm, tot, end: prev, d: recDay(Math.min(now, t.t0 + prev)), late: now - (t.t0 + prev) > 120e3 }; }
function recApi(req, res, url) {
  if (url === '/api/rec' && (req.method === 'GET' || req.method === 'HEAD')) return recJson(res, 200, { b: REC_B });
  if (req.method !== 'POST' || (url !== '/api/rec/start' && url !== '/api/rec/submit')) return recJson(res, 404, { err: 'not found' });
  let n = 0; const ch = []; req.on('data', d => { n += d.length; if (n > 32768) req.destroy(); else ch.push(d); }); /* (v902: room for 10 queued rounds) */
  req.on('end', () => { if (n > 32768) return; let q; try { q = JSON.parse(Buffer.concat(ch).toString('utf8')); } catch (e) { return recJson(res, 400, { err: 'bad request' }); }
    if (!q || typeof q !== 'object') return recJson(res, 400, { err: 'bad request' }); const ip = recIp(req);
    if (url === '/api/rec/start') { const sp = q.spare === 1, c = q.c, f = q.f; if (!sp && !recHas(c, f)) return recJson(res, 400, { err: 'course' }); /* REC_LATER: a spare has no course */
      if (!recRate('s' + ip, 60, 3600e3)) return recJson(res, 429, { err: 'slow down' });
      const id = crypto.randomBytes(12).toString('base64url'), k = crypto.randomBytes(24).toString('hex'); REC_TOK.set(id, sp ? { k, t0: Date.now() } : { c, f, k, t0: Date.now() }); while (REC_TOK.size > 50000) REC_TOK.delete(REC_TOK.keys().next().value); recTokSave(); return recJson(res, 200, { id, k }); }
    const no = why => { console.log('[rec] refused:', why); return recJson(res, 400, { err: 'refused' }); };
    if (!recRate('u' + ip, 30, 3600e3)) return recJson(res, 429, { err: 'slow down' });
    const t = typeof q.id === 'string' && REC_TOK.get(q.id); if (!t) return no('token'); REC_TOK.delete(q.id); recTokSave(); /* one try a round (REC_LATER: one send a token) */
    if (Array.isArray(q.r)) { /* REC_LATER: the rounds queued on a phone under one token, in the order played */
      if (t.c || !q.r.length || q.r.length > REC_MAXR) return no('shape'); if (Date.now() - t.t0 > REC_TTL) return no('old token');
      let end = 0, ch = false; const ranks = [];
      for (const x of q.r) { const v = recRound(t, q.id, x, end); if (v.err) { console.log('[rec] refused:', v.err); ranks.push(null); continue; } end = v.end;
        const L = REC_B[v.c][v.f], pos = L.filter(e => e.s <= v.tot).length; if (pos >= 3) { ranks.push(null); continue; }
        L.splice(pos, 0, { n: v.nm, g: v.g, s: v.tot, d: v.d }); if (L.length > 3) L.length = 3; ch = true; ranks.push(pos + 1); console.log('[rec]', v.c, v.f, v.tot, v.nm, v.g, '-> #' + (pos + 1), v.late ? '(sent later)' : ''); }
      if (ch) recSave(); return recJson(res, 200, { ok: true, ranks, b: REC_B }); }
    const { c, f } = t, need = f === '18' ? 18 : 9, h = q.h;
    if (!recHas(c, f) || q.c !== c || q.f !== f || !Array.isArray(h) || h.length !== need) return no('shape');
    const ns = new Set(); let prev = 0, tot = 0;
    for (const x of h) { if (!Array.isArray(x) || x.length !== 3) return no('hole'); const [hn, st, dt] = x;
      if (!Number.isInteger(hn) || hn < 1 || hn > 18 || ns.has(hn) || !Number.isInteger(st) || st < 1 || st > 15 || !Number.isInteger(dt)) return no('hole');
      if (!REC_FAST && dt - prev < 5000) return no('fast hole'); ns.add(hn); prev = dt; tot += st; }
    if (!REC_FAST && (prev > Date.now() - t.t0 + 3000 || prev < need * 15000)) return no('timing');
    const P = REC_PAR[c][f]; if (tot < P - (need === 18 ? REC_UNDER[18] : REC_UNDER[9])) return no('implausible');
    const g = typeof q.g === 'string' ? q.g : ''; if (!/^[a-z]{2,12}$/.test(g)) return no('golfer');
    const raw = typeof q.n === 'string' ? q.n : '', nm = recName(raw); if (!nm) return no('name');
    const want = crypto.createHmac('sha256', Buffer.from(t.k, 'hex')).update([q.id, c, f, g, raw, h.map(x => x.join('.')).join(',')].join('|')).digest('hex');
    if (!recSame(q.sig, want)) return no('signature');
    const L = REC_B[c][f], pos = L.filter(e => e.s <= tot).length; /* ties: the earlier score keeps its place */
    if (pos >= 3) return recJson(res, 200, { ok: true, rank: null, b: REC_B });
    L.splice(pos, 0, { n: nm, g, s: tot, d: recToday() }); if (L.length > 3) L.length = 3; recSave(); console.log('[rec]', c, f, tot, nm, g, '-> #' + (pos + 1));
    return recJson(res, 200, { ok: true, rank: pos + 1, b: REC_B }); });
}
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0], qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?') + 1) : '';
  if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (PROF_LOG && url === '/prof' && req.method === 'POST') { let n = 0; const ch = []; req.on('data', d => { n += d.length; if (n > 120000) { res.writeHead(413); res.end(); req.destroy(); } else ch.push(d); }); req.on('end', () => { if (n > 120000) return; const id = crypto.randomBytes(3).toString('hex').toUpperCase(); PROFS.set(id, { t: new Date().toISOString(), text: Buffer.concat(ch).toString('utf8') }); while (PROFS.size > 40) PROFS.delete(PROFS.keys().next().value); res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify({ id })); }); return; } /* PROF_LOG: a ?prof report sent from a phone */
  if (PROF_LOG && url === '/prof/list') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end([...PROFS].reverse().map(([k, v]) => `${k} ${v.t} ${v.text.split('\n')[0]}`).join('\n') || 'none'); }
  if (PROF_LOG && url.startsWith('/prof/')) { const r = PROFS.get(url.slice(6).toUpperCase()); res.writeHead(r ? 200 : 404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(r ? r.text : 'Not found'); }
  if (REC_ON && url.startsWith('/api/rec')) return recApi(req, res, url); /* COURSE_RECORDS */
  if (url === '/mp/stats') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(MP.stats())); } /* rooms, sockets, message and byte counts (for profiling) */
  if (MAPS.has(url)) return sendMap(req, res, url); /* MAP_READY */
  const f = cache[url]; if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  const h = { 'Content-Type': f.type, 'Cache-Control': f.type.startsWith('text/html') || url === '/sw.js' ? 'no-cache' : (SPLIT_FILES && HASHED.test(url)) || MUSIC_RX.test(url) || FONT_RX.test(url) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400', ETag: f.etag, Vary: 'Accept-Encoding' };
  if (PROF_JSP && f.type.startsWith('text/html')) { const q = /(?:^|&)prof(?:[=&]|$)/.test(qs), off = /(?:^|&)noprof(?:[=&]|$)/.test(qs), ck = /(?:^|;\s*)tp_prof=1(?:;|$)/.test(req.headers.cookie || '');
    if (q || (ck && !off)) h['Document-Policy'] = 'js-profiling'; if (q) h['Set-Cookie'] = 'tp_prof=1; Path=/; Max-Age=2592000; SameSite=Lax'; else if (off) h['Set-Cookie'] = 'tp_prof=; Path=/; Max-Age=0'; } /* PROF_JSP (on the 304 too: a revalidated page keeps the header) */
  if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, h); return res.end(); }
  if (f.type === 'audio/mp4') { h['Accept-Ranges'] = 'bytes'; const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); if (m) { const len = f.buf.length, a = m[1] === '' ? len - +m[2] : +m[1], b = m[1] === '' || m[2] === '' ? len - 1 : Math.min(+m[2], len - 1); /* v933: Safari's <audio> asks for byte ranges */
    if (!(a >= 0 && a <= b)) { res.writeHead(416, { 'Content-Range': `bytes */${len}` }); return res.end(); } h['Content-Range'] = `bytes ${a}-${b}/${len}`; h['Content-Length'] = b - a + 1; res.writeHead(206, h); return res.end(req.method === 'HEAD' ? undefined : f.buf.subarray(a, b + 1)); } }
  const ae = req.headers['accept-encoding'] || '', pngish = f.type === 'image/png' || f.type === 'audio/mp4' || f.type === 'font/woff2';
  const [body, enc] = !pngish && f.br && /\bbr\b/.test(ae) ? [f.br, 'br'] : !pngish && /\bgzip\b/.test(ae) ? [f.gz, 'gzip'] : [f.buf, null];
  if (enc) h['Content-Encoding'] = enc;
  res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
});

/* ================= MULTIPLAYER =================
   Rooms by code (1-10 letters or digits, case-insensitive), max 4 golfers, no host. The server holds the authoritative state (players, course, hole, turn, balls,
   scores, seeds) and relays aim / shot / chat / typing / reaction events. Shots are computed on the shooter's phone and replayed
   from their inputs + seed everywhere else; the shooter's own result is what the server keeps. Timings below are the knobs. */
const MP = (() => {
  const T = {
    MAX: 4,                 // golfers per room
    EMPTY_GRACE: 120000,    // an empty room lives this long (refresh / flaky network), then it's deleted
    EMPTY_END: 45000,       // MP_EMPTY_END (Neil, v362: "when there are no active players in the game, let's just end it"): a round with nobody connected ends after this (a phone reload or a server restart with MP_RESTORE fits in it); a phone back later is told 'ended'; a newcomer to such a round gets a fresh lobby at once. 0 = off
    LOBBY_DROP: 20000,      // a golfer gone this long from the lobby gives up their seat
    IDLE: 30000,            // no input on your turn this long: the countdown ring appears...
    RING: 15000,            // ...for this long, then the game auto-hits for you
    HOLD_CAP: 45000,        // the chat composer pauses your turn timer, up to this long
    RECONNECT: 20000,       // a dropped golfer's turn waits this long for them, then their shots are auto-played
    AUTO_NUDGE: 6000,       // an auto-hit the active phone hasn't sent by now is played by another phone (the proxy)
    NEXT_WAIT: 45000,       // after a shot, the shooter reports where the ball ended up; failing that, the server uses the shot's own result
    CARD_AUTO: 30000,       // the end-of-hole group card moves on by itself after this long
    PU_OVER: 3,             // picked up: scored as par + this
    MAX_OVER: 3,            // MAX_TRIPLE: a shot that leaves you at par + this without holing out ends your hole there, picked up (0 = off: the old par + 7 cap)
    CHAT_MAX: 40,           // characters
    KICK: 1,                // MP_KICK (Neil 12:39-12:40): a golfer who hasn't played for IDLE on their turn (or is gone that long on it) is "away": the others get PLAY FOR / REMOVE / WAIT.
                            //   No timed auto-hit any more (the idle ring is a "hurry" nudge, a dropped golfer's turn waits): the room waits for someone to choose. 0 = the old IDLE + RING auto-hit and RECONNECT auto-play
    PF_WAIT: 20000,         // MP_KICK: a PLAY FOR not played by then is stale: the modal comes back and someone else may take over (the first phone's shot is still taken if it comes)
    MIN_PLAYERS: 2,         // MP_MIN2 (Neil 12:24): a round starts only with this many golfers in the room (1 = off: anyone can tee off alone, as before). Only starting is gated: a round carries on if golfers leave
    FRAME_MAX: 16384,       // bytes per message
    HOLD_MAX: 3000,         // NEXT_HOLD: the most a 'next' may hold off the next golfer's idle clock (the result card is 2.75 s)
    REACT_N_MAX: 20,        // REACT_BATCH: the most taps one reaction message may count
    REACT_N_RATE: 8,        // REACT_BATCH: counted taps relayed per second per socket (burst REACT_N_BURST); over it the count is cut, then the message dropped
    REACT_N_BURST: 24,
    AIM_MAX: 1024,         // MP_AIMCAP: bytes per aim message (a real one is ~150): bigger ones are dropped, not relayed to three phones 20 times a second
    BP_SOFT: 65536,         // MP_BP: a socket with this much unsent: aim updates to it are skipped (the next one supersedes them anyway)
    BP_HARD: 1048576,       // MP_BP: ...and with this much it is cut (a phone that hasn't read 1 MB isn't reading): it reconnects and resyncs from the welcome
    FLY_EST: 10000,         // MP_GONE_NEXT: a shot's flight + roll when the phone didn't say (an older phone sends no dur)
    GONE_CARD: 4500,        // MP_GONE_NEXT: ...plus its result card (2.75 s) and some slack: then the others move on without the shooter's report
    GONE_MIN: 3000,         // MP_GONE_NEXT: never sooner than this after the shooter went (a blip reconnects and resends its report in well under that)
    TAKE_MIN: 3000,         // TAKE_BACK: a seat gone this long (or left with Quit) can be taken back by its golfer from a new page
  };
  const MP_BP = true;       /* ROLLBACK: false -> every message is queued for every socket however far behind it is (before perf2) */
  const MP_RESTORE = true;  /* ROLLBACK: false -> a server restart (every deploy) loses every room: a phone coming back gets a new, empty lobby under the same code (before perf2).
    true: a phone reconnecting to a room the server doesn't have sends its last copy of the room (snap: the 'room' state it was sent, plus its own player id); the server rebuilds the room from it
    (course, phase, hole, pars, the pins seed, turn, balls, scores, seats), the phone takes its old seat back, and the others take theirs back by id when they return (meanwhile they are 'dropped', as after any blip).
    A shot in the air at the restart is lost (its turn goes back to aiming from the ball's last spot). */
  const NEXT_HOLD = true;   /* mplag (MP_EARLY_NEXT on the phones): a 'next' sent while its result card is still up says how long (hold, ms, at most HOLD_MAX); the next golfer's idle / away clock starts when the card goes, as it did when 'next' came after the card.
    ROLLBACK: false -> the clock starts at the 'next' (an early one would start it up to 2.75 s before the turn shows). An old phone sends no hold: as before */
  const FLY_FF_ALL = true; /* the fly-over's fast-forward relayed (on / off, this hole). ROLLBACK: false -> not relayed */
  const CAMFF_ALL = true; /* see 'camff' (false = not relayed) */
  const FLY_SKIP_ALL = true; /* Neil (11-16): a Skip on the hole's fly-over on any phone skips it for everyone: its 'flyskip' (for this hole) is relayed once per hole to the others; a second press anywhere is dropped. ROLLBACK: false -> not relayed (each phone's own fly-over) */
  const MP_GONE_NEXT = true; /* mp575: the shooter's phone gone (socket closed) or put away ('vis' off: locked, app switched) with their ball in the air: the others got the whole flight and
    result card, then waited NEXT_WAIT (45 s) for a report that can't come. Now the shot's own result (the fallback, as after 45 s) is used once the flight (the shot's dur, else FLY_EST) and its card
    are over, at least GONE_MIN after they went; back in time, their own report counts as before. The 45 s is also timed from the shot now: anyone else's drop / rejoin re-armed it (it could be put off forever).
    ROLLBACK: false -> NEXT_WAIT from the last timers() call, as before. An older phone sends no dur / vis: only a closed socket counts, with FLY_EST */
  const TEE_CHECK = true;   /* mp575: TEE OFF racing a course (or nine) change: the TEE OFF's pars were the old course's, the room the new one (Hunt's 18 pars on 9-hole OslerBrook: hole 10 doesn't exist).
    A new phone's teeoff says which course and nine its pars are for; a mismatch is refused ('stale', its phone shows the message and the lobby has the new course). Pars longer than the course are refused too
    (an older phone's race). ROLLBACK: false -> any pars, as before */
  const COURSE_N = { hunt: 18, augusta: 18, osler: 9, riviera: 18, pinevalley: 18, countydown: 18 }; /* TEE_CHECK: holes per course, checked only for an older phone's TEE OFF (a new one names its course): OslerBrook is 9 today, raise it here when it grows. Unknown: 18 */
  const SHOT_CATCH = true;  /* mp575: a phone back (reconnect) while someone's ball is in the air never saw that shot (it was sent to the dead socket): the ball just jumped at the next turn. A new phone's hello
    says the last shot it has (shotSeen); if the one in the air is newer it is sent again (re:1) after the welcome. Never to the phone that played it. ROLLBACK: false -> not resent. An older phone sends no shotSeen: as before */
  const TAKE_BACK = true;   /* mp575: a golfer who tapped Quit mid-round (their page forgets the room) and comes back with the code or link, same golfer, was told "That golfer is taken" by their own empty seat
    (another golfer: a second, late-joining seat, and the old one held up every turn until removed). Now a disconnected seat (left with Quit, or gone over TAKE_MIN) is given back to whoever asks for
    that golfer. A connected one is still taken; a blip reconnects with its own sid long before TAKE_MIN. ROLLBACK: false -> "taken", as before */
  const REJOIN_GONE = true; /* mp575: a page reload that quietly rejoins its room from sessionStorage (a refresh, or Safari reloading a tab it had put away) says rejoin:1; if this server has no seat for it
    (the room is gone or the seat isn't theirs) it gets err 'gone' instead of a fresh lobby under that code, or a late joiner's seat in whoever's round now has the code (and a round with nobody
    connected isn't ended by it). ROLLBACK: false -> seated as any newcomer, as before. An older phone never sends rejoin */
  const DEV_SEAT = true, DEV_SEAT_LIVE = true; /* mp_rejoin_v1 (Neil 11 Dec): the device that holds a seat gets it back (see hello). false = as v877 */
  const MP_FRAME_ONCE = true; /* mpperf: a broadcast's frame (header + JSON) is built once and the same Buffer written to each socket (was one Buffer.concat per golfer). Same bytes. false = as before */
  const REACT_BATCH = true; /* mpperf (Neil 11 Dec 21:47): see 'react' (false = as before) */
  const MP_AIMCAP = true;   /* ROLLBACK: false -> aim messages of any size up to FRAME_MAX are relayed (before perf2) */
  for (const k in T) if (process.env['MP_' + k]) T[k] = +process.env['MP_' + k]; /* e.g. MP_IDLE=3000 for quick tests */
  const EMO = ['❤️', '😂', '🔥', '👏', '😮', '🙈'];
  const COURSES = { hunt: 'The Fox Nine', augusta: 'Peach National', osler: 'Turtle Bay', riviera: 'Palisade Country Club', pinevalley: 'Coniferous Club', countydown: 'Clover Links' /* SIX */ }; /* PV_PUBLIC (Neil 7 Dec): Coniferous Club (pinevalley) in rooms */ /* PAL_PUBLIC (Neil 4 Dec): Palisade (riviera) in rooms */ /* OSLER_PUBLIC (Neil 11-22): OslerBrook for everyone */
  const RATE = { aim: [20, 30], chat: [1.2, 3], react: [5, 8], typing: [2, 4], ff: [6, 10], flyff: [6, 10], act: [2, 4], who: [2, 4], course: [2, 4], hello: [1, 3], '*': [60, 90] }; /* per second, burst */
  const ENDED = new Map(); let endedN = 0; /* MP_EMPTY_END: code -> the ended round's sids and ids (15 min), so its phones are told rather than seated in a ghost room */
  Object.setPrototypeOf(COURSES, null); Object.setPrototypeOf(COURSE_N, null); /* only real courses are found in them */
  const rooms = new Map(), socks = new Set(); let msgsIn = 0, msgsOut = 0, bytesIn = 0, bytesOut = 0, bpSkip = 0, bpCut = 0, restoredN = 0;
  const now = () => Date.now();
  const rid = n => crypto.randomBytes(n).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, n);

  /* ---------- RFC 6455: handshake, frames (text, close, ping/pong, continuation), masked from clients, unmasked from us ---------- */
  function upgrade(req, sock) { sock.on('error', () => {}); /* a reset on a refused connection must not end the process */
    const url = (req.url || '').split('?')[0], key = req.headers['sec-websocket-key'];
    if (url !== '/mp' || !key || String(req.headers.upgrade || '').toLowerCase() !== 'websocket') { sock.end('HTTP/1.1 400 Bad Request\r\n\r\n'); return; }
    const acc = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
    sock.setNoDelay(true); sock.setKeepAlive(true, 20000);
    const c = { sock, buf: Buffer.alloc(0), frag: null, room: null, pid: null, alive: true, bucket: {}, closed: false };
    socks.add(c);
    sock.on('data', d => { c.buf = c.buf.length ? Buffer.concat([c.buf, d]) : d; try { parse(c); } catch (e) { kill(c, 1002); } });
    sock.on('close', () => gone(c)); sock.on('error', () => gone(c)); sock.on('end', () => gone(c));
  }
  function parse(c) {
    for (;;) {
      const b = c.buf; if (b.length < 2) return;
      const fin = b[0] & 0x80, op = b[0] & 0x0f, masked = b[1] & 0x80; let len = b[1] & 0x7f, o = 2;
      if (!masked) return kill(c, 1002);
      if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); o = 4; }
      else if (len === 127) { if (b.length < 10) return; if (b.readUInt32BE(2) !== 0) return kill(c, 1009); len = b.readUInt32BE(6); o = 10; }
      if (len > T.FRAME_MAX) return kill(c, 1009);
      if (b.length < o + 4 + len) return;
      const mask = b.slice(o, o + 4), data = Buffer.allocUnsafe(len); for (let i = 0; i < len; i++) data[i] = b[o + 4 + i] ^ mask[i & 3];
      c.buf = b.slice(o + 4 + len);
      if (op === 0x8) { kill(c, 1000); return; }
      if (op === 0x9) { frame(c, 0xA, data); continue; }
      if (op === 0xA) { c.alive = true; continue; }
      if (op === 0x1 || op === 0x2) { if (fin) message(c, data); else c.frag = [data]; continue; }
      if (op === 0x0 && c.frag) { c.frag.push(data); if (c.frag.reduce((a, x) => a + x.length, 0) > T.FRAME_MAX) return kill(c, 1009); if (fin) { const d = Buffer.concat(c.frag); c.frag = null; message(c, d); } continue; }
      return kill(c, 1002);
    }
  }
  function frameBuf(op, data) { const n = data.length; let h;
    if (n < 126) { h = Buffer.from([0x80 | op, n]); } else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); } else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeUInt32BE(0, 2); h.writeUInt32BE(n, 6); }
    return Buffer.concat([h, data]); }
  function frame(c, op, data, fb) {
    if (c.closed || c.sock.destroyed) return;
    try { c.sock.write(fb || frameBuf(op, data)); } catch (e) {} /* (MP_FRAME_ONCE: fb = an already framed broadcast) */
    if (MP_BP && c.sock.writableLength > T.BP_HARD) { bpCut++; c.closed = true; try { c.sock.destroy(); } catch (e) {} } /* MP_BP: not reading at all: cut (its 'close' event runs gone(), as for any drop) */
  }
  function send(c, o, buf, fb) { if (!c || c.closed) return; if (MP_BP && o.t === 'aim' && c.sock.writableLength > T.BP_SOFT) { bpSkip++; return; } /* MP_BP: behind: skip aim frames */ const s = buf || Buffer.from(JSON.stringify(o)); msgsOut++; bytesOut += s.length; frame(c, 0x1, s, fb); }
  function kill(c, code = 1000) { if (c.closed) return; const d = Buffer.alloc(2); d.writeUInt16BE(code, 0); frame(c, 0x8, d); c.closed = true; try { c.sock.end(); } catch (e) {} setTimeout(() => { try { c.sock.destroy(); } catch (e) {} }, 1000); gone(c); }
  setInterval(() => { for (const c of socks) { if (!c.alive) { kill(c, 1001); continue; } c.alive = false; frame(c, 0x9, Buffer.alloc(0)); } }, 25000).unref(); /* dead sockets: no pong within 25 s */
  function rate(c, t) { /* token buckets: one per message type and one overall */
    const ok = k => { const [r, burst] = RATE[k] || RATE['*'], B = c.bucket[k] || (c.bucket[k] = { n: burst, t: now() }); B.n = Math.min(burst, B.n + (now() - B.t) / 1000 * r); B.t = now(); if (B.n < 1) return false; B.n--; return true; };
    return ok('*') && (!RATE[t] || ok(t)); }

  /* ---------- rooms ---------- */
  const pub = R => ({ code: R.code, course: R.course, phase: R.phase, hole: R.hole, nHoles: R.pars.length || 0, pars: R.pars, seed: R.seed, turn: R.turn, tstate: R.tstate, shotN: R.shotN, auto: R.autoFor || null, away: R.away || null,
    players: R.players.map(p => ({ id: p.id, seat: p.seat, name: p.name, who: p.who, conn: !!p.c, pu: !!p.pu, wait: !!p.wait, ball: p.ball, scores: p.scores, lefty: !!p.lefty, ...(p.out ? { out: true } : {}) })), cardAt: R.cardAt ? Math.max(0, R.cardAt - now()) : null });
  const broadcast = (R, o, except) => { let buf = null, fb = null; for (const p of R.players) if (p.c && p !== except) { if (!buf) { buf = Buffer.from(JSON.stringify(o)); if (MP_FRAME_ONCE) fb = frameBuf(0x1, buf); } send(p.c, o, buf, fb); } }; /* the message is serialised once, not once per golfer (MP_FRAME_ONCE: framed once too) */
  const sync = R => broadcast(R, { t: 'room', room: pubN(R) });
  const NINES_PICK = true, NINES = ['18', 'f9', 'b9']; /* undo switch (Neil 11-16): the room's F9 / B9 / 18 pick (R.nine; the client sends that nine's pars at TEE OFF, so R.hole / R.pars are the round's own 1..9). false = no 'nine' in the room, as before */
  const pubN = R => NINES_PICK ? { ...pub(R), nine: R.nine || '18' } : pub(R);
  const P = (R, id) => R.players.find(p => p.id === id);
  function room(code) { let R = rooms.get(code); if (!R) { R = { code, players: [], course: 'hunt', phase: 'lobby', hole: 0, pars: [], seed: crypto.randomBytes(4).readUInt32BE(0), turn: null, tstate: null, shotN: 0, timers: {}, made: now() }; rooms.set(code, R); } return R; }
  function clearT(R, k) { if (R.timers[k]) { clearTimeout(R.timers[k]); delete R.timers[k]; } }
  function setT(R, k, ms, fn) { clearT(R, k); R.timers[k] = setTimeout(() => { delete R.timers[k]; fn(); }, Math.max(0, ms)); }
  function nameFor(R, p, who, name) { let n = recName(name || who || 'Golfer') || 'Golfer'; /* NAME_10 (v927): the course-record name's rule */ const same = R.players.filter(q => q !== p && q.name.replace(/ \d$/, '') === n).length; return same ? n + ' ' + (same + 1) : n; }

  const int = (x, lo, hi, d) => typeof x === 'number' && isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : d;
  function endRoom(R) { for (const k in R.timers) clearT(R, k); for (const [k, e] of ENDED) if (now() - e.at > 900000) ENDED.delete(k); /* forget rounds ended over 15 min ago (wasEnded ignores them anyway) */ ENDED.set(R.code, { at: now(), sids: new Set(R.players.map(p => p.sid).filter(Boolean)), ids: new Set(R.players.map(p => p.id)) }); if (rooms.get(R.code) === R) rooms.delete(R.code); endedN++;
    for (const p of R.players) if (p.c) { const o = p.c; p.c = null; o.room = null; o.pid = null; send(o, { t: 'ended', msg: 'This round ended' }); } }
  const wasEnded = (code, m) => { const e = ENDED.get(code); if (!e) return false; if (now() - e.at > 900000) { ENDED.delete(code); return false; } return !!((m.sid && e.sids.has(String(m.sid))) || (typeof m.you === 'string' && e.ids.has(m.you))); };
  function restore(code, m) { /* MP_RESTORE: a room rebuilt from a returning phone's last copy of it, every field checked */
    const s = m.snap, you = typeof m.you === 'string' ? m.you : null;
    if (!s || typeof s !== 'object' || String(s.code || '').toUpperCase() !== code || !['play', 'hole', 'done'].includes(s.phase) || !Array.isArray(s.players) || !s.players.length || s.players.length > T.MAX * 3 || s.players.filter(q => q && !q.out).length > T.MAX) return null; /* (removed golfers' rows come on top) */
    if (!Array.isArray(s.pars) || !s.pars.length || s.pars.length > 36 || !s.pars.every(x => num(x, 2, 7)) || !you || !s.players.some(q => q && q.id === you)) return null;
    const R = room(code), np = s.pars.length; R.restored = now(); R.course = COURSES[s.course] ? s.course : 'hunt'; R.phase = s.phase; R.pars = s.pars.map(x => Math.round(x)); R.hole = int(s.hole, 1, np, 1); if (num(s.seed, 0, 4294967295)) R.seed = s.seed >>> 0; R.shotN = int(s.shotN, 0, 1e6, 0);
    if (NINES_PICK) R.nine = NINES.includes(s.nine) ? s.nine : '18'; /* NINES_PICK: the round's nine comes back with the room */
    const sc = A => Array.isArray(A) ? A.slice(0, np).map(x => x && typeof x === 'object' && num(x.s, 1, 99) ? { s: Math.round(x.s), par: int(x.par, 2, 7, 4), ...(x.pu ? { pu: true } : {}), ...(x.max ? { max: true } : {}) } : null) : [];
    const ball = b => b && typeof b === 'object' ? { u: num(b.u, -2000, 2000) ? b.u : 0, v: num(b.v, -2000, 2000) ? b.v : 0, lie: String(b.lie || 'tee').slice(0, 12), stroke: int(b.stroke, 1, 40, 1), toPin: num(b.toPin, 0, 1e4) ? b.toPin : 1e4, done: !!b.done, holed: !!b.holed, ...(b.wait ? { wait: true } : {}), ...(b.puNow ? { puNow: true } : {}), ...(b.left ? { left: true } : {}), ...(b.out ? { out: true } : {}) } : null;
    const seen = new Set(); R.players = [];
    for (const q of s.players) { if (!q || typeof q.id !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(q.id) || seen.has(q.id)) continue; seen.add(q.id);
      R.players.push({ id: q.id, sid: null, seat: int(q.seat, 0, T.MAX - 1, R.players.length), name: recName(q.name || 'Golfer') || 'Golfer', who: /^[a-z]{2,16}$/.test(q.who || '') ? q.who : 'neil', lefty: !!q.lefty, c: null, discAt: now(), scores: sc(q.scores), ball: ball(q.ball), pu: !!q.pu, wait: !!q.wait, ...(q.out ? { out: true } : {}) }); }
    R.players.sort((a, b) => a.seat - b.seat);
    R.turn = R.phase === 'play' && R.players.some(p => p.id === s.turn) ? s.turn : null; R.tstate = R.turn ? 'aim' : null; R.shot = null; R.autoFor = null; R.idle = { start: now(), held: 0, holdAt: null };
    if (R.phase === 'play' && !R.turn) { const live = R.players.filter(p => p.ball && !p.ball.done); if (!live.length) R.phase = 'hole'; }
    if (R.phase === 'hole') { R.cardAt = now() + T.CARD_AUTO; setT(R, 'card', T.CARD_AUTO, () => { if (R.phase === 'hole') startHole(R, R.hole + 1); }); }
    restoredN++; return R; }
  function hello(c, m) {
    const code = String(m.code || '').toUpperCase(); if (!/^[A-Z0-9]{1,10}$/.test(code)) return send(c, { t: 'err', code: 'code', msg: 'Room codes are 1 to 10 letters or numbers' });
    if (c.room && c.room.code === code) leave(c, true); /* the same room again: a plain rejoin */
    let R0 = rooms.get(code); const dev = DEV_SEAT && typeof m.dev === 'string' && /^[A-Za-z0-9]{8,32}$/.test(m.dev) ? m.dev : null, wd = m.who, devSeat = R => dev ? R.players.find(q => q.dev === dev && !q.out && q.who === wd && (DEV_SEAT_LIVE || !q.c)) || R.players.find(q => q.dev === dev && !q.out && !q.c) : null; /* DEV_SEAT: this device's own seat: its golfer's (live or not), else a dropped one of this device's (a second tab with another golfer keeps its own seat) */
    const seat = R => (m.sid && R.players.some(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R.players.some(q => q.sid === null && !q.out && q.id === m.you)) || !!devSeat(R);
    if (REJOIN_GONE && m.rejoin && !m.snap && !(R0 && seat(R0))) return send(c, T.EMPTY_END && wasEnded(code, m) ? { t: 'ended', msg: 'This round ended' } : { t: 'err', code: 'gone', msg: '' }); /* REJOIN_GONE: nothing here is theirs any more */
    if (R0 && R0.phase === 'done' && !m.snap && !m.rejoin && R0.players.every(q => !q.c && (q.out || longGone(q)))) { for (const k in R0.timers) clearT(R0, k); rooms.delete(code); R0 = null; } /* DONE_KEEP: the code typed again after everyone has left a finished round: a fresh lobby, as before */
    if (T.EMPTY_END && R0 && (R0.phase === 'play' || R0.phase === 'hole') && !R0.players.some(q => q.c) && !seat(R0)) { endRoom(R0); R0 = null; } /* MP_EMPTY_END: a newcomer to a round nobody is in: it ends, a fresh lobby under the code */
    if (!R0 && MP_RESTORE && !(T.EMPTY_END && wasEnded(code, m))) R0 = restore(code, m); /* (never rebuild a round that ended for want of players) */
    if (T.KICK && m.snap && typeof m.you === 'string' && R0 && R0.players.some(q => q.out && q.id === m.you)) return send(c, { t: 'removed', msg: 'You were removed from the room' }); /* OUT_TELL: removed while offline, and reconnecting by itself (it sends its copy of the room; typing the code doesn't) */
    const want = /^[a-z]{2,16}$/.test(m.who || '') ? m.who : 'neil'; let p0 = R0 && ((m.sid && R0.players.find(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R0.players.find(q => q.sid === null && !q.out && q.id === m.you)) || devSeat(R0)); /* (DEV_SEAT: or the seat this device holds: a lost 'leave', an app closed and opened again) */
    if (TAKE_BACK && R0 && !p0 && !m.rejoin) { const t = R0.players.find(q => q.who === want && !q.out && !q.c); if (t && (t.left || (t.discAt && now() - t.discAt > T.TAKE_MIN))) { p0 = t; t.sid = m.sid ? String(m.sid).slice(0, 32) : rid(16); t.left = false; if (t.ball && t.ball.left) delete t.ball.left; } } /* TAKE_BACK: their own empty seat */
    if (T.EMPTY_END && !p0 && wasEnded(code, m)) return send(c, { t: 'ended', msg: 'This round ended' }); /* one of the ended round's phones, back */
    if (p0 && p0.sid === null) p0.sid = m.sid ? String(m.sid).slice(0, 32) : rid(16); /* MP_RESTORE: a seat from a rebuilt room, taken back by its own player */
    if (R0 && !p0) { const t = R0.players.find(q => q.who === want && !q.out); if (t) return send(c, { t: 'err', code: 'taken', who: want, by: t.name, taken: R0.players.map(q => ({ who: q.who, name: q.name })), msg: 'That golfer is taken' }); } /* golfers are unique per room: first come, first served */
    if (R0 && !p0 && R0.phase === 'done' && R0.players.filter(q => !q.out).length >= T.MAX) { const g = R0.players.find(q => !q.out && longGone(q)); if (g) R0.players = R0.players.filter(q => q !== g); } /* DONE_KEEP: a newcomer needs the seat */
    if (R0 && !p0 && R0.players.filter(q => !q.out).length >= T.MAX) return send(c, { t: 'err', code: 'full', msg: 'That room is full (4 players)' });
    if (c.room) leave(c, true); /* switching rooms from the lobby: the old seat is only given up once the new room has said yes */
    const R = room(code); clearT(R, 'empty'); clearT(R, 'end');
    let p = p0;
    if (!p && T.KICK && R0) { const q = R0.players.find(x => x.out && x.who === want); /* MP_KICK (Neil): a removed golfer back with the code or link: their own row again, as a late joiner (in from the next hole; holes missed stay blank, so they can't win) */
      if (q) { p = q; p.out = false; p.sid = rid(16); p.pu = false; if (R.phase === 'play' || R.phase === 'hole') { p.wait = true; p.ball = { u: 0, v: 0, lie: 'tee', stroke: 1, done: true, holed: false, wait: true }; }
        if (R.players.some(x => x !== p && !x.out && x.seat === p.seat)) { const seats = R.players.filter(x => x !== p && !x.out).map(x => x.seat); let seat = 0; while (seats.includes(seat)) seat++; p.seat = seat; R.players.sort((a, b) => a.seat - b.seat); } } }
    if (p) { if (p.c && p.c !== c) { const o = p.c; o.room = null; o.pid = null; send(o, { t: 'err', code: 'moved', msg: 'Opened somewhere else' }); kill(o, 4000); } } /* a refresh (or a second tab) takes the seat back */
    else {
      if (R.players.filter(q => !q.out).length >= T.MAX) return send(c, { t: 'err', code: 'full', msg: 'That room is full (4 players)' });
      const seats = R.players.filter(q => !q.out).map(q => q.seat); /* (MP_KICK: a removed golfer's seat is free) */ let seat = 0; while (seats.includes(seat)) seat++;
      p = { id: rid(6), sid: rid(16), seat, name: '', who: 'neil', c: null, scores: [], ball: null, pu: false, wait: false };
      R.players.push(p); R.players.sort((a, b) => a.seat - b.seat);
      if (R.phase === 'play' || R.phase === 'hole') { p.scores = new Array(R.phase === 'play' ? R.hole - 1 : R.hole).fill(null); p.wait = true; p.ball = { u: 0, v: 0, lie: 'tee', stroke: 1, done: true, holed: false, wait: true }; } /* a late joiner: in the game now, tees off on the next hole that starts; the holes before are blank (no penalty) */
      else if (R.phase === 'done') p.scores = new Array(R.pars.length).fill(null);
    }
    if (R.players.length === 1 && R.phase === 'lobby' && COURSES[m.course]) R.course = m.course; /* a new room starts on the course its first golfer had picked */
    if (!R.players.some(q => q !== p && q.who === want && !q.out)) { p.who = want; p.name = nameFor(R, p, p.who, m.name); p.lefty = !!m.lefty; } else if (!p.name) p.name = nameFor(R, p, p.who, m.name); /* a rejoin keeps its golfer if the one asked for is now someone else's */
    p.c = c; p.discAt = null; c.room = R; c.pid = p.id; if (DEV_SEAT) { if (dev) p.dev = dev; if (p.left && p.ball && p.ball.left) delete p.ball.left; } /* DEV_SEAT: the seat is this device's (never sent to the others) */ if (TAKE_BACK) p.left = false; /* (back by any route: not a Quit's empty seat any more) */
    if (T.KICK) back(R, p, true); /* MP_KICK: a reconnect is coming back */
    if (p.pu && R.phase === 'play') { p.pu = false; if (p.ball && p.ball.done && p.ball.puNow) joinHole(R, p); } /* back from a drop: in from the next turn */
    send(c, { t: 'welcome', you: p.id, sid: p.sid, room: pubN(R), T: { IDLE: T.IDLE, RING: T.RING, HOLD_CAP: T.HOLD_CAP, RECONNECT: T.RECONNECT, CHAT_MAX: T.CHAT_MAX, CARD_AUTO: T.CARD_AUTO } });
    if (MP_GONE_NEXT) p.hid = false; /* (a new page / socket: on screen) */
    if (SHOT_CATCH && R.phase === 'play' && R.tstate === 'flight' && R.shot && R.shotMsg && R.shotMsg.n === R.shotN && R.shot.by !== p.id && typeof m.shotSeen === 'number' && m.shotSeen < R.shotN) setTimeout(() => { if (p.c === c && R.tstate === 'flight' && R.shotMsg && R.shotMsg.n === R.shotN) send(c, { ...R.shotMsg, re: 1 }); }, 0); /* SHOT_CATCH: after the welcome and room */
    sync(R); if (R.phase === 'play' && (R.turn === p.id || (MP_GONE_NEXT && R.tstate === 'flight' && R.shot && R.shot.by === p.id) || (MP_RESTORE && R.restored && !R.timers.auto && !R.timers.ring && !R.timers.idle))) timers(R);
  }
  function joinHole(R, p) { p.ball = { u: 0, v: 0, lie: 'tee', stroke: 1, toPin: 1e4, done: false, holed: false }; const sc = p.scores[R.hole - 1]; if (sc && sc.pu) p.scores.length = R.hole - 1; }
  function leave(c, quiet) { const R = c.room; if (!R) return; const p = P(R, c.pid); c.room = null; c.pid = null; if (!p) return;
    if (R.phase === 'lobby') R.players = R.players.filter(q => q !== p); else { p.c = null; p.discAt = now(); if (p.ball) p.ball.left = true; if (TAKE_BACK) p.left = true; }
    if (!quiet) send(c, { t: 'left' }); after(R); }
  function gone(c) { socks.delete(c); if (c.closed !== true) c.closed = true; const R = c.room; if (!R) return; const p = P(R, c.pid); c.room = null; if (!p || p.c !== c) return;
    p.c = null; p.discAt = now(); if (MP_GONE_NEXT) p.goneAt = now(); if (R.phase === 'lobby') dropLater(R, p); after(R); }
  const longGone = p => !p.c && (!!p.left || now() - (p.discAt || 0) >= T.LOBBY_DROP); /* quit, or gone past the lobby's wait */
  function dropLater(R, p) { setT(R, 'drop:' + p.id, (p.discAt || 0) + T.LOBBY_DROP - now(), () => { if (!p.c && R.phase === 'lobby') { R.players = R.players.filter(q => q !== p); after(R); } }); } /* LOBBY_LATE: only while the room is still in its lobby */
  function toLobby(R) { R.phase = 'lobby'; R.players = R.players.filter(p => !p.out && !longGone(p)); for (const p of R.players) if (!p.c) dropLater(R, p); } /* DONE_KEEP: from the round's card back to the lobby: whoever has gone leaves here (MP_KICK: and removed golfers' rows) */
  function after(R) { /* someone left or dropped */
    if (!R.players.some(p => p.c)) { setT(R, 'empty', T.EMPTY_GRACE, () => { for (const k in R.timers) clearT(R, k); rooms.delete(R.code); });
      if (T.EMPTY_END && (R.phase === 'play' || R.phase === 'hole')) setT(R, 'end', T.EMPTY_END, () => { if (!R.players.some(p => p.c) && rooms.get(R.code) === R) endRoom(R); }); } /* MP_EMPTY_END: nobody left in the round */
    if (!R.players.length || (R.phase === 'done' && R.players.every(p => !p.c && (p.left || p.out)))) { for (const k in R.timers) clearT(R, k); rooms.delete(R.code); return; }
    sync(R); if (R.phase === 'play') timers(R); }

  /* ---------- the round ---------- */
  function teeoff(R, m) {
    const pars = Array.isArray(m.pars) ? m.pars.slice(0, 18).map(x => Math.round(+x)).filter(x => x >= 3 && x <= 6) : [];
    if (!pars.length || (R.phase !== 'lobby' && R.phase !== 'done')) return;
    R.pars = pars; R.phase = 'play'; R.hole = 0; R.seed = crypto.randomBytes(4).readUInt32BE(0); for (const p of R.players) { p.scores = []; p.pu = false; p.wait = false; }
    for (const p of R.players) clearT(R, 'drop:' + p.id); /* LOBBY_LATE */ R.players = R.players.filter(p => !p.out && !longGone(p)); R.away = null; startHole(R, 1); }
  function startHole(R, n) {
    R.hole = n; R.phase = 'play'; R.cardAt = null; clearT(R, 'card'); R.flyskip = 0; /* (FLY_SKIP_ALL: a new hole, a new fly-over) */
    for (const p of R.players) { p.wait = false; /* late joiners are in from this hole */ if (p.out) { p.ball = { u: 0, v: 0, lie: 'tee', stroke: 1, done: true, holed: false, out: true }; continue; } /* MP_KICK: removed: no more holes (blank on the card) */ if (p.c) p.pu = false; /* PU_BACK */ else if (p.discAt && R.hole > 1) p.pu = true; /* still gone at the end of the last hole: picked up from here on */
      p.ball = p.pu ? { u: 0, v: 0, lie: 'tee', stroke: 1, done: true, holed: false, puNow: true } : { u: 0, v: 0, lie: 'tee', stroke: 1, toPin: 1e4, done: false, holed: false };
      if (p.pu) p.scores[n - 1] = { s: R.pars[n - 1] + T.PU_OVER, par: R.pars[n - 1], pu: true }; }
    R.turn = null; nextTurn(R); }
  const HONOUR = true; /* Neil (11-20): on the tee, whoever had the lowest score on the last hole goes first; a tie goes back a hole at a time; all tied (and hole 1): seat (joining) order. ROLLBACK: false -> seat order on every tee */
  const honourCmp = (R, a, b) => { for (let h = R.hole - 1; h >= 1; h--) { const x = a.scores[h - 1], y = b.scores[h - 1], d = (x && x.s || 99) - (y && y.s || 99); if (d) return d; } return a.seat - b.seat; };
  function nextTurn(R) {
    const live = R.players.filter(p => p.ball && !p.ball.done && !p.out); if (CAMFF_ALL) R.prevBy = R.shot ? R.shot.by : R.prevBy; R.shot = null; R.autoFor = null; R.away = null; clearT(R, 'pf'); clearT(R, 'away');
    if (!live.length) return endHole(R);
    const tee = live.filter(p => p.ball.stroke === 1 && p.ball.lie === 'tee' && !p.ball.left); if (HONOUR && tee.length > 1) tee.sort((a, b) => honourCmp(R, a, b));
    const pick = tee.length ? tee[0] : live.slice().sort((a, b) => (b.ball.toPin - a.ball.toPin) || (a.seat - b.seat))[0]; /* tee shots in seat order, then farthest from the hole */
    R.turn = pick.id; R.tstate = 'aim'; R.shotN++; R.idle = { start: now() + (NEXT_HOLD ? R.hold || 0 : 0), held: 0, holdAt: null }; R.hold = 0; sync(R); timers(R); }
  function timers(R) { /* the active golfer's clock: idle ring, auto-hit, or a dropped golfer's reconnect wait */
    clearT(R, 'idle'); clearT(R, 'ring'); clearT(R, 'auto'); clearT(R, 'nudge');
    const p = P(R, R.turn); if (!p || R.phase !== 'play') return;
    if (R.tstate === 'flight') { if (!MP_GONE_NEXT) { setT(R, 'next', T.NEXT_WAIT, () => fallbackNext(R)); return; }
      const S = R.shot, by = S && P(R, S.by), at = S && S.at || now(); let due = at + T.NEXT_WAIT; /* MP_GONE_NEXT: from the shot, not from this call */
      if (by && (!by.c || by.hid)) due = Math.min(due, Math.max(at + (S.dur || T.FLY_EST) + T.GONE_CARD, (by.goneAt || now()) + T.GONE_MIN)); /* the shooter's phone is gone or put away */
      setT(R, 'next', due - now(), () => fallbackNext(R)); return; }
    if (T.KICK && !p.c) { broadcast(R, { t: 'timer', pid: p.id, ms: null }); const I = R.idle || {}; setT(R, 'away', Math.max(0, Math.max(I.start || 0, p.discAt || now()) + T.IDLE - now()), () => away(R, p)); return; } /* MP_KICK: gone on their turn: no auto-play; away after IDLE */
    if (!p.c) { const wait = Math.max(1500, (p.discAt || now()) + T.RECONNECT - now()); broadcast(R, { t: 'timer', pid: p.id, ms: wait, total: T.RECONNECT, why: 'reconnect' }); setT(R, 'auto', wait, () => autoHit(R, true)); return; }
    const I = R.idle; if (I.holdAt) { const cap = Math.max(0, T.HOLD_CAP - (now() - I.holdAt)); setT(R, 'idle', cap, () => { I.held += now() - I.holdAt; I.holdAt = null; I.capped = true; timers(R); }); broadcast(R, { t: 'timer', pid: p.id, ms: null }); return; }
    if (T.KICK) { const idleIn = T.IDLE - (now() - I.start); /* MP_KICK: no auto-hit; at IDLE a "hurry" nudge ring (no countdown) and the others are told (away) */
      if (idleIn > 0) { if (I.ring !== false) broadcast(R, { t: 'timer', pid: p.id, ms: null }); I.ring = false; setT(R, 'ring', idleIn, () => timers(R)); }
      else { if (!I.ring) broadcast(R, { t: 'timer', pid: p.id, ms: null, nudge: true, why: 'nudge' }); I.ring = true; away(R, p); } return; }
    const left = T.IDLE + T.RING - (now() - I.start), ringIn = left - T.RING;
    if (ringIn > 0) { if (I.ring !== false) broadcast(R, { t: 'timer', pid: p.id, ms: null }); I.ring = false; setT(R, 'ring', ringIn, () => timers(R)); }
    else { broadcast(R, { t: 'timer', pid: p.id, ms: Math.max(0, left), total: T.RING, why: 'idle' }); I.ring = true; }
    setT(R, 'auto', Math.max(0, left), () => { if (now() - I.start < T.IDLE + T.RING - 50) return timers(R); autoHit(R, false); }); } /* (aim input moves I.start without rescheduling: checked when the timer fires) */
  function autoHit(R, proxyOnly) { const p = P(R, R.turn); if (!p || R.tstate !== 'aim') return;
    const proxy = () => { const q = R.players.find(x => x.c && x !== p); if (!q) return; R.autoFor = { pid: p.id, by: q.id }; send(q.c, { t: 'auto', pid: p.id }); };
    if (!proxyOnly && p.c) { R.autoFor = { pid: p.id, by: p.id }; send(p.c, { t: 'auto', pid: p.id }); setT(R, 'nudge', T.AUTO_NUDGE, () => { if (R.tstate === 'aim' && R.turn === p.id) proxy(); }); }
    else proxy(); }
  function away(R, p) { if (!T.KICK || R.phase !== 'play' || R.tstate !== 'aim' || R.turn !== p.id || R.away === p.id || p.out) return; R.away = p.id; sync(R); } /* MP_KICK: the others' modal */
  function back(R, p, quiet) { if (!T.KICK) return; let ch = false; if (R.away === p.id) { R.away = null; ch = true; } /* MP_KICK: they're back: the modal goes everywhere */
    if (R.phase === 'play' && R.turn === p.id && R.tstate === 'aim' && R.idle) { R.idle.start = now(); if (R.idle.ring || ch) timers(R); } if (ch && !quiet) sync(R); }
  function playFor(R, p, m) { const X = P(R, m.pid); /* MP_KICK: PLAY FOR <NAME>: this phone plays the away golfer's shot now (the proxy auto-hit) */
    if (!T.KICK || !X || X === p || R.phase !== 'play' || R.tstate !== 'aim' || R.turn !== X.id || R.away !== X.id || (R.autoFor && !R.autoFor.stale)) return;
    const was = (R.autoFor && R.autoFor.bys) || []; for (const id of was) { const q = P(R, id); if (q && q.c && q !== p) send(q.c, { t: 'auto-cancel', pid: X.id }); } /* a takeover: the earlier phone drops an AUTO HIT it hasn't played (if it already has, its shot still counts: first one wins) */
    R.autoFor = { pid: X.id, by: p.id, bys: [...was, p.id] }; send(p.c, { t: 'auto', pid: X.id }); sync(R);
    setT(R, 'pf', T.PF_WAIT, () => { if (R.autoFor && R.autoFor.pid === X.id && R.tstate === 'aim' && R.turn === X.id) { R.autoFor.stale = true; sync(R); } }); } /* (not played yet: someone else may take over; any phone that tapped it can still play it, the first shot counts) */
  function remove(R, p, m) { const X = P(R, m.pid); /* MP_KICK: REMOVE <NAME>: out of the room (their card stays, marked as left); the round carries on */
    if (!T.KICK || !X || X === p || X.out || (R.phase !== 'play' && R.phase !== 'hole') || R.away !== X.id) return;
    X.out = true; X.pu = false; X.wait = false; X.sid = null; X.discAt = now(); X.ball = { ...(X.ball || { u: 0, v: 0, lie: 'tee', stroke: 1, holed: false }), done: true, out: true }; R.away = null;
    if (X.c) { const o = X.c; X.c = null; o.room = null; o.pid = null; send(o, { t: 'removed', by: p.name, msg: 'You were removed from the room' }); }
    if (R.turn === X.id && R.tstate === 'aim') nextTurn(R); else sync(R); }
  function act(R, p, m) { if (R.turn !== p.id || R.tstate !== 'aim' || !R.idle) return; const I = R.idle;
    if (m.hold === true && !I.holdAt && !I.capped) I.holdAt = now(); else if (m.hold === false && I.holdAt) { I.held += now() - I.holdAt; I.holdAt = null; I.start = now(); } else if (m.hold == null) I.start = now(); timers(R); }
  const num = (x, lo, hi) => typeof x === 'number' && isFinite(x) && x >= lo && x <= hi;
  function shot(R, p, m) { /* from the active golfer, or the proxy playing for them */
    const as = m.as || p.id; if (R.phase !== 'play' || R.tstate !== 'aim' || R.turn !== as) return;
    if (as !== p.id && !(R.autoFor && R.autoFor.pid === as && (R.autoFor.by === p.id || (R.autoFor.bys || []).includes(p.id)))) return; /* (MP_KICK: any phone that tapped PLAY FOR this turn) */
    const r = m.res || {}; if (!num(r.u, -2000, 2000) || !num(r.v, -2000, 2000)) return;
    R.tstate = 'flight'; R.shot = { by: p.id, as, ...(MP_GONE_NEXT ? { at: now(), dur: num(m.dur, 0, 60000) ? m.dur : 0 } : {}), res: { u: r.u, v: r.v, lie: String(r.lie || 'rough').slice(0, 12), holed: !!r.holed, water: !!r.water, toPin: num(r.toPin, 0, 5000) ? r.toPin : 999 } };
    const o = { t: 'shot', from: as, by: p.id, n: R.shotN, auto: !!m.auto, d: m.d }; if (SHOT_CATCH) R.shotMsg = o; broadcast(R, o, p); timers(R); }
  function next(R, p, m) { const as = m.as || p.id, q = P(R, as); if (!q || R.turn !== as || R.tstate !== 'flight' || !R.shot || R.shot.by !== p.id) return; /* only from the phone that played the shot */
    if (!num(m.stroke, 1, 40)) return; const b = m.ball || {}; if (!num(b.u, -2000, 2000) || !num(b.v, -2000, 2000)) return;
    if (NEXT_HOLD) { R.hold = num(m.hold, 0, T.HOLD_MAX) ? m.hold : 0; R.go = R.hold ? { by: p.id, n: R.shotN } : null; } /* NEXT_HOLD: the result card is still up for this long on the phones: the next golfer's idle clock starts after it (or at the hitter's 'go') */
    apply(R, q, { u: b.u, v: b.v, lie: String(m.lie || 'rough').slice(0, 12), stroke: Math.round(m.stroke), toPin: num(m.toPin, 0, 5000) ? m.toPin : 999, holed: !!m.holed, strokes: Math.round(m.strokes || m.stroke) }); }
  function fallbackNext(R) { const S = R.shot, q = S && P(R, S.as); if (!q || R.tstate !== 'flight') return; const b = q.ball, r = S.res;
    if (r.water) apply(R, q, { u: b.u, v: b.v, lie: b.lie, stroke: b.stroke + 2, toPin: b.toPin, holed: false });
    else apply(R, q, { u: r.u, v: r.v, lie: r.lie, stroke: b.stroke + 1, toPin: r.toPin, holed: r.holed, strokes: b.stroke }); }
  function apply(R, q, b) { clearT(R, 'next');
    const par = R.pars[R.hole - 1], MAXS = T.MAX_OVER > 0 ? par + T.MAX_OVER : par + 7; /* strokes taken (b.stroke is the next one to play): at par + 3 without holing out, the hole ends there (MAX_TRIPLE, as in single player) */
    if (b.holed) { q.ball = { ...q.ball, u: b.u, v: b.v, lie: 'green', toPin: 0, done: true, holed: true }; q.scores[R.hole - 1] = { s: b.strokes, par }; }
    else if (b.stroke - 1 >= MAXS) { q.ball = { ...q.ball, u: b.u, v: b.v, lie: b.lie, done: true }; q.scores[R.hole - 1] = { s: T.MAX_OVER > 0 ? MAXS : par + T.PU_OVER, par, pu: true, max: T.MAX_OVER > 0 }; } /* max: picked up at the triple-bogey cap (the card says "Picked up") */
    else q.ball = { u: b.u, v: b.v, lie: b.lie, stroke: b.stroke, toPin: b.toPin, done: !!q.out, holed: false }; /* (MP_KICK: a removed golfer's last shot lands, then they're done) */
    nextTurn(R); }
  function endHole(R) { R.turn = null; R.tstate = null; R.away = null; for (const p of R.players) if (!p.scores[R.hole - 1] && !p.wait && !p.out) p.scores[R.hole - 1] = { s: R.pars[R.hole - 1] + T.PU_OVER, par: R.pars[R.hole - 1], pu: true }; else if (p.wait) p.scores[R.hole - 1] = null; /* a late joiner's waiting hole stays blank */
    if (R.hole >= R.pars.length) { R.phase = 'done'; R.cardAt = null; sync(R); return; }
    R.phase = 'hole'; R.cardAt = now() + T.CARD_AUTO; sync(R); setT(R, 'card', T.CARD_AUTO, () => { if (R.phase === 'hole') startHole(R, R.hole + 1); }); }

  function message(c, data) {
    msgsIn++; bytesIn += data.length; let m; try { m = JSON.parse(data.toString('utf8')); } catch (e) { return; }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    if (!rate(c, m.t)) { if (m.t !== 'aim' && m.t !== 'typing' && m.t !== 'react' && m.t !== 'ff' && m.t !== 'flyff') send(c, { t: 'err', code: 'rate', msg: 'Slow down a little' }); return; }
    if (m.t === 'ping') return send(c, { t: 'pong', at: m.at });
    if (m.t === 'hello') return hello(c, m);
    const R = c.room, p = R && P(R, c.pid); if (!p) return send(c, { t: 'err', code: 'noroom', msg: 'Not in a room' });
    if (T.KICK && (m.t === 'act' || m.t === 'chat' || m.t === 'react' || (m.t === 'typing' && m.on) || (m.t === 'aim' && m.in) || (m.t === 'shot' && !m.auto && !m.as))) back(R, p); /* MP_KICK: coming back: their own input (aim only when flagged as the player's own: in:1, not a wind update) */
    if ((m.t === 'shot' || m.t === 'next') && typeof m.id === 'string') { const seen = R.seen || (R.seen = []); if (seen.includes(m.id)) return; seen.push(m.id.slice(0, 40)); if (seen.length > 64) seen.shift(); } /* a shot (or its result) resent after a reconnect counts once */
    switch (m.t) {
      case 'leave': return leave(c);
      case 'nine': if (NINES_PICK && NINES.includes(m.v) && (R.phase === 'lobby' || R.phase === 'done')) { R.nine = m.v; if (R.phase === 'done') toLobby(R); sync(R); } /* (MP_KICK: back in the lobby, removed golfers' rows go, as for 'lobby' / 'course') */ return; /* NINES_PICK: F9 / B9 / 18 on an 18-hole course, for the whole room (like 'course': anyone in the room, between rounds) */
      case 'who': if (/^[a-z]{2,16}$/.test(m.who || '') && (R.phase === 'lobby' || R.phase === 'done')) { const t = R.players.find(q => q !== p && q.who === m.who); if (t) return send(c, { t: 'err', code: 'taken', who: m.who, by: t.name, taken: R.players.filter(q => q !== p).map(q => ({ who: q.who, name: q.name })), msg: 'That golfer is taken' });
        p.who = m.who; p.name = nameFor(R, p, m.who, m.name); p.lefty = !!m.lefty; sync(R); } return;
      case 'course': if (COURSES[m.id] && (R.phase === 'lobby' || R.phase === 'done')) { R.course = m.id; if (R.phase === 'done') toLobby(R); sync(R); } return;
      case 'lobby': if (R.phase === 'done') { toLobby(R); sync(R); } return;
      case 'teeoff': if (R.players.filter(q => !q.out && !longGone(q)).length < T.MIN_PLAYERS && (R.phase === 'lobby' || R.phase === 'done')) return send(c, { t: 'err', code: 'min2', msg: 'Waiting for a friend to join' }); /* MP_MIN2 (an older phone just sees the message) */
        if (TEE_CHECK && (R.phase === 'lobby' || R.phase === 'done') && (m.course != null ? m.course !== R.course || (NINES_PICK && m.nine != null && m.nine !== (R.nine || '18')) : Array.isArray(m.pars) && m.pars.length > (COURSE_N[R.course] || 18))) { sync(R); return send(c, { t: 'err', code: 'stale', msg: 'The course just changed. Tap Tee off again' }); } /* TEE_CHECK */
        return teeoff(R, m);
      case 'nexthole': if (R.phase === 'hole') startHole(R, R.hole + 1); return;
      case 'aim': if (R.turn === p.id && R.tstate === 'aim' && m.d && typeof m.d === 'object' && (!MP_AIMCAP || data.length <= T.AIM_MAX)) { broadcast(R, { t: 'aim', from: p.id, n: R.shotN, d: m.d }, p); if (R.idle && !R.idle.holdAt && (!T.KICK || m.in)) { R.idle.start = now(); if (R.idle.ring) timers(R); } } return; /* aiming is input: it holds off the idle clock (MP_KICK: only the player's own aim, in:1; wind updates don't) */
      case 'act': return act(R, p, m);
      case 'vis': if (MP_GONE_NEXT) { const h = m.on === false; if (h !== !!p.hid) { p.hid = h; if (p.goneAt == null || h) p.goneAt = now(); if (R.phase === 'play' && R.tstate === 'flight' && R.shot && R.shot.by === p.id) timers(R); } } return; /* MP_GONE_NEXT: this phone was put away (on:false) or is back */
      case 'flyff': if (FLY_FF_ALL && R.phase === 'play' && m.hole === R.hole) broadcast(R, { t: 'flyff', hole: R.hole, from: p.id, on: !!m.on }, p); return; /* FLY_FF_ALL (Neil 11-18): holding fast-forward on the hole's fly-over: everyone's runs at 3x */
      case 'camff': if (CAMFF_ALL && R.phase === 'play' && (R.prevBy === p.id || R.shot && R.shot.by === p.id)) broadcast(R, { t: 'camff', from: p.id }, p); return; /* CAMFF_ALL (Neil 11-27): the player who just hit skipped the camera's glide to the next ball: everyone's skips with it */
      case 'flyskip': if (FLY_SKIP_ALL && R.phase === 'play' && m.hole === R.hole && R.flyskip !== R.hole) { R.flyskip = R.hole; broadcast(R, { t: 'flyskip', hole: R.hole, from: p.id }, p); } return; /* FLY_SKIP_ALL: once per hole */
      case 'go': if (NEXT_HOLD && R.go && R.go.by === p.id && m.n === R.go.n) { R.go = null; broadcast(R, { t: 'go', n: m.n, from: p.id }, p); if (R.phase === 'play' && R.tstate === 'aim' && R.idle && R.idle.start > now()) { R.idle.start = now(); timers(R); } } return; /* NEXT_HOLD: the hitter tapped their result card away early (only that phone, once): the others may move on after 1.7 s, and the next golfer's clock starts now, as when that tap sent 'next' */
      case 'playfor': return playFor(R, p, m);
      case 'kick': return remove(R, p, m);
      case 'shot': return shot(R, p, m);
      case 'next': return next(R, p, m);
      case 'chat': { const s = typeof m.text === 'string' ? m.text.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim() : ''; if (!s || [...s].length > T.CHAT_MAX) return send(c, { t: 'err', code: 'chat', msg: 'Messages are 1 to 40 characters' });
        return broadcast(R, { t: 'chat', from: p.id, text: s, id: rid(6) }); }
      case 'typing': return broadcast(R, { t: 'typing', from: p.id, on: !!m.on }, p);
      case 'ff': if (R.tstate === 'flight' && R.shot && R.shot.by === p.id) broadcast(R, { t: 'ff', from: R.shot.as, n: R.shotN, on: !!m.on }, p); return; /* MP_FF_SHARE (Neil 11-17): the shooter holding fast-forward: the others' replay speeds up too */
      case 'react': if (!EMO.includes(m.e)) return; if (REACT_BATCH && m.n != null) { const B = c.rn || (c.rn = { n: T.REACT_N_BURST, t: now() }), t = now(); B.n = Math.min(T.REACT_N_BURST, B.n + (t - B.t) / 1000 * T.REACT_N_RATE); B.t = t; const n = Math.min(int(m.n, 1, T.REACT_N_MAX, 1), Math.floor(B.n)); if (n < 1) return; B.n -= n; return broadcast(R, { t: 'react', from: p.id, e: m.e, n }, p); } /* REACT_BATCH: a counted burst, capped per socket; not echoed to its sender */
        broadcast(R, { t: 'react', from: p.id, e: m.e }); return;
    }
  }
  function stats() { let players = 0, conn = 0; for (const R of rooms.values()) { players += R.players.length; conn += R.players.filter(p => p.c).length; }
    const cpu = process.cpuUsage(), mu = process.memoryUsage(); setImmediate(() => ELD.reset());
    return { rooms: rooms.size, sockets: socks.size, players, connected: conn, bpSkip, bpCut, restored: restoredN, ended: endedN, msgsIn, msgsOut, bytesIn, bytesOut, mem: mu.rss, heap: mu.heapUsed, cpuMs: Math.round((cpu.user + cpu.system) / 1000), lag: { p50: +(ELD.percentile(50) / 1e6).toFixed(2), p99: +(ELD.percentile(99) / 1e6).toFixed(2), max: +(ELD.max / 1e6).toFixed(2) }, up: Math.round(process.uptime()) }; } /* lag: since the previous stats read (it resets) */
  function drain() { for (const c of [...socks]) kill(c, 1012); } /* MP_DRAIN: 1012 'service restart' to every phone: they reconnect (with their sid) to the new instance */
  return { upgrade, stats, T, rooms, drain };
})();
server.on('upgrade', (req, sock) => MP.upgrade(req, sock));
const MP_DRAIN = true; /* ROLLBACK: false -> SIGTERM (a Railway redeploy) kills the process at once: every phone sees an abrupt drop (1006) and buffered messages are lost (before perf2) */
if (MP_DRAIN) process.on('SIGTERM', () => { console.log('SIGTERM: closing sockets (1012) and exiting'); try { server.close(); } catch (e) {} try { MP.drain(); } catch (e) {} setTimeout(() => process.exit(0), 1500); });
server.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('Tee Party on port ' + (process.env.PORT || 3000)));
