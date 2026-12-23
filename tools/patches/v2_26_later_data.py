#!/usr/bin/env python3
"""LATER_DATA (Neil 22 Dec 21:06, 'Yes' to shrinking the first download: ~7.5 MB before anyone could play, ~6.4 of it every hole of all six courses): the build step moves the long strings (terrain grids and the like) of every
hole but each course's first out of the course's script into <course>-later.<hash>.dat; a mark (@@n@@) stays in their place. The page starts on the light scripts; a hole that needs its strings waits for the file (the
usual pill), it's fetched as soon as the home screen has settled (the course picked first, then the others, one at a time: offline play as before) and kept in Cache Storage 'later-1'. src/ is unchanged but for the
places that read the strings. LATER_DATA = False in tools/build.py: whole scripts, as v2.25. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
H, L, B, I = 'src/js/gm-holes.js', 'src/js/gm-loop.js', 'tools/build.py', 'src/index.html'
# ---- the build step
edit(B, "def build(check=False):\n", '''LATER_DATA = True # (Neil 22 Dec) the long strings of every hole but a course's first leave its script for <course>-later.<hash>.dat, fetched after the page is up (gm-holes LTR). False = whole scripts
LATER = {'countydown': 'countydown', 'osler': 'osler', 'pinevalley': 'pinevalley', 'riviera': 'riviera', 'aug': 'augusta', 'hunt': 'hunt'} # script name: course id
LATER_MIN = 3000
DAT = re.compile(r'^([a-z]+-later)\\.([0-9a-f]{10})\\.dat$')
def later(name, data):
    """(the script with marks, the strings one a line): hole n's strings are the marks in its own part of the data"""
    s = data.decode('utf-8'); out = []; at = 0; L = []; tok = re.compile(r'"((?:[^"\\\\]|\\\\.)*)"(:?)')
    regs = [(m.end() - 1, json.JSONDecoder().raw_decode(s, m.end() - 1)[1]) for m in re.finditer(r'(?:const P = |const [A-Z]+_HOLES = |\\}\\)\\(|\\["[a-z]+"\\] = )\\{(?="\\d+L?":\\{)', s)]
    assert len(regs) == (1 if name == 'countydown' else 2), (name, len(regs))
    for a, z in regs:
        hole = None
        for m in tok.finditer(s, a, z):
            if m[2] and re.fullmatch(r'\\d+L?', m[1]) and re.match(r'\\{"(?:HOLE|u0)"', s[m.end():m.end() + 8]): hole = m[1]
            elif not m[2] and len(m[1]) >= LATER_MIN and hole != '1':
                assert hole and '@@' not in m[1][:2]; v = json.loads('"' + m[1] + '"'); assert '\\n' not in v; out.append(s[at:m.start()]); out.append(f'"@@{len(L)}@@"'); at = m.end(); L.append((m[0], v))
    out.append(s[at:]); r = ''.join(out); back = re.sub(r'"@@(\\d+)@@"', lambda m: L[int(m[1])][0], r); assert back == s, name + ': later() is not reversible'
    return r.encode('utf-8'), '\\n'.join(v for _, v in L).encode('utf-8')

def build(check=False):
''')
edit(B, "raw = open(os.path.join(SRC, 'js', fn), 'rb').read(); data = slim(fn, raw)\n", "raw = open(os.path.join(SRC, 'js', fn), 'rb').read(); data = slim(fn, raw)\n        if LATER_DATA and name in LATER: data, dat = later(name, data); lk = f'{name}-later'; dats[lk] = (hashlib.sha256(dat).hexdigest()[:10], dat); page = page.replace(f'%%{lk}%%', f'{lk}.{dats[lk][0]}.dat')\n")
edit(B, "    out = {}; smap = {}\n", "    out = {}; smap = {}; dats = {}; lj = os.path.join(ROOT, 'tools', 'later.json')\n")
edit(B, "    mus = {}\n    mdir", "    if not LATER_DATA: page = re.sub(r'%%[a-z]+-later%%', '', page)\n    mus = {}\n    mdir")
edit(B, "    md = os.path.join(ROOT, 'music'); os.makedirs", '''    was = json.load(open(lj)) if os.path.exists(lj) else {}; now = {k: [h] + [x for x in was.get(k, []) if x != h][:1] for k, (h, _) in dats.items()} # (the version before stays: a tab opened before a deploy may still ask for it)
    for k, (h, dat) in dats.items(): open(os.path.join(ROOT, f'{k}.{h}.dat'), 'wb').write(dat)
    for f in os.listdir(ROOT):
        m = DAT.match(f)
        if m and m[2] not in now.get(m[1], []): os.remove(os.path.join(ROOT, f))
    open(lj, 'w').write(json.dumps(now, indent=1) + '\\n')
    md = os.path.join(ROOT, 'music'); os.makedirs''')
# ---- the server and the service worker
edit('server.js', "|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/; /* (osler:", "|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$|^\\/[a-z]+-later\\.[0-9a-f]{10}\\.dat$/; /* LATER_DATA: the .dat files */ /* (osler:")
edit('server.js', "files['/' + n] = [fs.readFileSync(path.join(__dirname, n)), 'text/javascript; charset=utf-8'];\nconst MUSIC_RX", "files['/' + n] = [fs.readFileSync(path.join(__dirname, n)), n.endsWith('.dat') ? 'text/plain; charset=utf-8' : 'text/javascript; charset=utf-8'];\nconst MUSIC_RX")
edit('sw.js', "    if (HASHED.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; }", "    if (/^\\/[a-z]+-later\\.[0-9a-f]{10}\\.dat$/.test(u.pathname)) { e.respondWith(caches.match(u.origin + u.pathname, IV).then(h => h || fetch(q))); return; } /* LATER_DATA: the holes' later data: kept by the page itself (Cache Storage later-1) */\n    if (HASHED.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; }")
# ---- the page: the files' names
edit(I, "  window.__splitN = N; pre(N.aug);", "  window.__later = { countydown: \"%%countydown-later%%\", osler: \"%%osler-later%%\", pinevalley: \"%%pinevalley-later%%\", riviera: \"%%riviera-later%%\", augusta: \"%%aug-later%%\", hunt: \"%%hunt-later%%\" }; /* LATER_DATA (tools/build.py) */\n  window.__splitN = N; pre(N.aug);")
# ---- the game
edit(H, "function normHole(j, course) { if (j._norm) return j._norm;", '''const LTR = { d: {}, st: {}, done: new Set(), on: null, t: 0, log: [], need: '' }; /* LATER_DATA: each course's later strings (d), their fetch (st), the holes filled in, for ?prof */
const ltrOf = cid => (window.__later && window.__later[cid]) || ''; /* its file ('' : whole scripts, or a course without one) */
function ltrLoad(cid) { /* LATER_DATA: the file asked for, once: from Cache Storage, else the network, kept; tried again after 1.5, 3, 6 ... 30 s */
  const u = ltrOf(cid); let S = LTR.st[cid]; if (!u || LTR.d[cid] || (S && (S.on || performance.now() < S.next))) return; if (!S) S = LTR.st[cid] = { n: 0, next: 0, on: false }; S.on = true; const t0 = performance.now();
  (async () => { let c = null, own = true, t = null; try { c = await caches.open('later-1'); } catch (e) {} const hit = c && await c.match(u).catch(() => null); if (hit) t = await hit.text();
    if (!t) { own = false; const r = await fetch(u); if (r.status === 404) S.gone = true; if (!r.ok) throw new Error('HTTP ' + r.status); t = await r.text(); if (c) try { await c.put(u, new Response(t, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })); const k = u.split('.')[0]; for (const q of await c.keys()) { const p = new URL(q.url).pathname.slice(1); if (p !== u && p.split('.')[0] === k) await c.delete(q); } } catch (e) {} }
    LTR.d[cid] = t.split('\\n'); LTR.log.push(cid + (own ? ' from this device ' : ' ' + (t.length / 1e6).toFixed(1) + ' MB ') + Math.round(performance.now() - t0) + ' ms'); })()
    .catch(e => { S.n++; S.next = performance.now() + Math.min(30000, 750 * Math.pow(2, S.n)); LTR.log.push(cid + ' ' + (e && e.message)); if (S.gone && S.n > 1 && LTR.need === cid) try { if (!sessionStorage.getItem('tp_ltr')) { sessionStorage.setItem('tp_ltr', '1'); location.reload(); } } catch (x) {} }).finally(() => { S.on = false; }); } /* (gone from the server while a hole waits for it: this page is older than the last two versions of that course's data: opened again, once) */
const ltrHas = (cid, n) => n === 1 || !ltrOf(cid) || !!LTR.d[cid]; /* hole n can be built (a course's first hole is whole in its script) */
function ltrWait(cid, n) { if (ltrHas(cid, n)) return false; LTR.need = cid; ltrLoad(cid); return true; } /* (holeAUGDg: true: on its way) */
function ltrLight(cid, n, j) { /* true: hole n's data j still has marks for strings that aren't here; filled in when they are */
  const k = cid + ':' + n; if (n === 1 || !ltrOf(cid) || LTR.done.has(k)) return false; const D = LTR.d[cid]; if (!D) return true; const rx = cid === 'countydown' ? /^@@(\\d+)@@$/ : /@@(\\d+)@@/, seen = new Set();
  const w = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (Array.isArray(o) && typeof o[0] === 'number') return; for (const p of Object.keys(o)) { const v = o[p]; if (typeof v === 'string') { const m = rx.exec(v); if (m) { if (D[+m[1]] === undefined) throw new Error('LATER_DATA ' + k + ' ' + m[1]); o[p] = v.replace(m[0], () => D[+m[1]]); } } else w(v); } };
  w(j); const F = window.FG_DATA && window.FG_DATA[cid]; if (F) { w(F[n]); w(F[n + 'L']); } LTR.done.add(k); return false; }
function ltrSync(cid, n) { /* the page's own hole past the first (a round in progress, a back nine): the boot builds it straight through, so its strings are read now */
  if (ltrHas(cid, n)) return; const u = ltrOf(cid); for (let i = 0; i < 3 && !LTR.d[cid]; i++) try { const x = new XMLHttpRequest(); x.open('GET', u, false); x.send(); if (x.status === 200) { LTR.d[cid] = x.responseText.split('\\n'); LTR.log.push(cid + ' with the page'); const t = x.responseText; caches.open('later-1').then(c => c.match(u).then(h => h || c.put(u, new Response(t)))).catch(() => {}); } } catch (e) {} if (!LTR.d[cid]) { try { window.__splitFail(); } catch (e) {} throw new Error('LATER_DATA: no data for ' + cid); } }
function ltrAhead() { /* the home screen settled, or a round under way: the course in hand, then the others, one at a time */
  if (LTR.t || !window.__later) return; const go = () => { LTR.t = 0; if (INTRO.on || BOOT_HOLD || (BOOT_REHEARSE && !ROUND.auto && window.__rehMs === undefined)) { LTR.t = setTimeout(go, 400); return; } /* (the loading screen's rehearsal shows every course in turn) */ let c = CID, calm = false; try { if (MENU.on) c = MENU.course || CID; calm = !BOOT_HOLD && !INTRO.on && SW.phase === 'idle' && G.view !== 'flight' && !document.hidden; } catch (e) {} const L = [c, ...Object.keys(window.__later)].filter(k => COURSE_DEF[k] && !COURSE_DEF[k].dev && ltrOf(k) && !LTR.d[k]); if (!L.length) return; const busy = Object.keys(LTR.st).some(k => LTR.st[k].on);
    if (!busy && (L[0] === c || calm)) ltrLoad(L[0]); LTR.t = setTimeout(go, L[0] === c && !busy ? 1500 : 4000); }; LTR.t = setTimeout(go, 1200); }
const HCARD = (j, course) => { const n = j.HOLE.n, card = (course === 'hunt' && HUNT_CARD[n]) || {}; return Object.assign({ n, par: card.par ?? j.HOLE.par, yds: j.HOLE.yds || Math.floor(j.lenYds), hcp: card.hcp ?? j.HOLE.hcp }, j.HOLE.name ? { name: j.HOLE.name } : {}, course === 'hunt' && H4_TIPS && HUNT_TIPS[n] ? { yds: HUNT_TIPS[n].yds } : {}); }; /* LATER_DATA: a hole's card line, as normHole makes it, from the light data */
function normHole(j, course) { if (j._norm) return j._norm; if (ltrLight(course, j.HOLE.n, j)) return { HOLE: HCARD(j, course) }; /* LATER_DATA (only a course's list asks before the strings are in) */''')
edit(H, "function* holeAUGDg(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */\n", "function* holeAUGDg(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */\n  while (ltrWait(cid, n)) yield HATCH_WAIT; /* LATER_DATA */\n")
edit(H, "function holeAUGD(cid, n) { /* a course's hole number, built from its data (null: the Hunt's hand-tuned hole 1) */\n", "function holeAUGD(cid, n) { /* a course's hole number, built from its data (null: the Hunt's hand-tuned hole 1) */\n  ltrSync(cid, n); if (cid === 'augusta' && AUG_HOLES[n]) ltrLight(cid, n, AUG_HOLES[n]); /* LATER_DATA */\n")
edit(H, "  if (cid === 'augusta') return AUG_HOLES[n] ? yield* buildDataHoleG(", "  if (cid === 'augusta' && AUG_HOLES[n]) ltrLight(cid, n, AUG_HOLES[n]); /* LATER_DATA */\n  if (cid === 'augusta') return AUG_HOLES[n] ? yield* buildDataHoleG(")
edit('src/js/countydown.js', "get() { if (!h) { h = open(P[n]); P[n] = null; } return h; }", "get() { if (!h) { if (typeof ltrLight === 'function' && ltrLight('countydown', +n, P[n])) return P[n]; h = open(P[n]); P[n] = null; } return h; }")
edit('src/js/gm-home.js', "  BOOT_AHEAD_ON = false; /* BOOT_AHEAD_HOLD */ MENU.on = on;", "  ltrAhead(); /* LATER_DATA */ BOOT_AHEAD_ON = false; /* BOOT_AHEAD_HOLD */ MENU.on = on;")
edit('src/js/gm-prof.js', "    try { if (MAP_READY) L.push('', `ready-made maps:", "    try { if (window.__later) L.push('', `later holes' data: ${LTR.log.join(', ') || '-'} · holes filled in ${LTR.done.size}`); } catch (e) {} /* LATER_DATA */\n    try { if (MAP_READY) L.push('', `ready-made maps:")
p = os.path.join(R, I); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.26'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('LATER_DATA applied')
