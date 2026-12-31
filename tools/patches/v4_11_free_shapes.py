#!/usr/bin/env python3
r"""v4.11 (Neil 31 Dec 07:57 "do them behind links", 08:06 "Make sure we don't break Home Screen course fast switching"): ?freeshapes, a test link (off for everyone else).
The page keeps a copy of every mesh after the graphics chip has its own. For the holes held behind the home screen, the ground's (its batch, its tiles' views of it) and the fine green's copies are
moved to the phone's storage (CacheStorage 'shapes-1', one file a hole, written over each time) and let go, on a quiet home screen, one hole at a time, only once the file has been read back.
Nothing on the chip changes, so switching courses draws exactly as before. They are read back when they're needed: (1) a hole is played: occTick's ground bounds (occGridG) reads its tiles once;
(2) the graphics context is lost: glCur / glJob, before anything is drawn. If the file can't be read then: (1) no ground bounds (OCC off for that hole: the same picture), (2) a reload onto the same spot (glrReload).
Any failure to store turns it off for the visit with nothing let go. ?prof has a line. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-flags.js'; s = rd(f)
if 'SHAPES_OUT' not in s:
    s = r(s, "const GREEN_MAP_LIST = ", "const SHAPES_OUT = /[?&]freeshapes\\b/.test(location.search) && !!window.caches; /* v4.11 test link (tools/patches/v4_11_free_shapes.py) */\nconst GREEN_MAP_LIST = ")
    wr(f, s)

f = 'src/js/gm-scenery.js'; s = rd(f)
if 'SHAPES_OUT' not in s:
    s = r(s, "const AKP = { ext: undefined };", """const SHF = { C: 'shapes-1', id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), k: 0, busy: false, off: false, n: 0, mb: 0, back: 0, ms: 0, log: [] }; /* SHAPES_OUT */
try { if (SHAPES_OUT) localStorage.setItem('tp_shf', '1'); else if (localStorage.getItem('tp_shf')) { localStorage.removeItem('tp_shf'); caches.delete(SHF.C).catch(() => {}); } } catch (e) {} /* (the link no longer used: its files go) */
const shUp = function () { this.__up = GLR.gen; }, shIs = o => !!o.geometry && !!(o.userData.groundBatch || o.userData.cdFine || o.userData.courseTile), shArr = g => { const A = Object.values(g.attributes); if (g.index) A.push(g.index); return A; };
function shMark(grp) { if (SHAPES_OUT) grp.traverse(o => { if (shIs(o)) for (const a of shArr(o.geometry)) if (a.onUpload) a.onUpload(shUp); }); } /* SHAPES_OUT: before a hole's first draw: its arrays say when the chip has them */
function shParts(grp) { /* SHAPES_OUT: the array buffers that can go: every view of them known, on the chip (or never drawn: the batched tiles) */
  const B = new Map(), seen = new Set(); grp.traverse(o => { if (!shIs(o)) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); for (const a of shArr(g)) { if (seen.has(a)) continue; seen.add(a); const x = a.array; if (!x || !x.length) continue; let e = B.get(x.buffer); if (!e) B.set(x.buffer, e = { ab: x.buffer, L: [], ok: true }); if (a.usage !== 35044 || (!o.userData.gbHide && a.__up !== GLR.gen)) e.ok = false; e.L.push({ a, C: x.constructor, o: x.byteOffset, n: x.length, v: a.version }); } });
  return [...B.values()].filter(e => e.ok && e.ab.byteLength >= 16384); }
async function shOut(grp, key, alive) { /* SHAPES_OUT: a held hole's copies to the phone's storage, read back, then let go */
  if (SHF.busy) return; SHF.busy = true; const t0 = performance.now(), gen = GLR.gen; try { const P = shParts(grp); if (!P.length) return; const id = SHF.id + '-' + (++SHF.k), u = 'shapes/' + key.replace(/[^a-z0-9]+/gi, '-'), bits = []; let z = 0; for (const e of P) { e.at = z; bits.push(e.ab); z += e.ab.byteLength; const pad = (8 - z % 8) % 8; if (pad) { bits.push(new Uint8Array(pad)); z += pad; } }
    const c = await caches.open(SHF.C); await c.put(u, new Response(new Blob(bits), { headers: { 'x-id': id } })); const q = await c.match(u); if (!q || q.headers.get('x-id') !== id || (await q.blob()).size !== z) throw new Error('not kept');
    if (!alive() || GLR.lost || GLR.gen !== gen || P.some(e => e.L.some(l => l.a.array.buffer !== e.ab || l.a.version !== l.v))) return;
    for (const e of P) { for (const l of e.L) l.a.array = new l.C(0); e.len = e.ab.byteLength; e.ab = null; } grp.__shf = { u, id, z, P, p: null, bad: false }; SHF.n++; SHF.mb += z / 1e6; SHF.log.push(key + ' ' + (z / 1e6).toFixed(1) + ' MB out, ' + Math.round(performance.now() - t0) + ' ms');
  } catch (e) { SHF.off = true; SHF.log.push(key + ' kept in memory: ' + (e && e.message)); } finally { SHF.busy = false; } }
function shBack(grp) { /* SHAPES_OUT: read back, once; the hole's arrays as they were */
  const S = grp.__shf; if (!S || S.p) return S && S.p; const t0 = performance.now(); return S.p = (async () => { const q = await (await caches.open(SHF.C)).match(S.u); if (!q || q.headers.get('x-id') !== S.id) throw new Error('gone'); const b = await q.arrayBuffer(); if (b.byteLength !== S.z) throw new Error('size'); if (grp.__shf !== S) return;
    for (const e of S.P) { const ab = b.slice(e.at, e.at + e.len); for (const l of e.L) l.a.array = new l.C(ab, l.o, l.n); } grp.__shf = null; grp.__shT = undefined; SHF.back++; SHF.mb -= S.z / 1e6; SHF.ms = Math.max(SHF.ms, performance.now() - t0); })().catch(e => { S.bad = true; SHF.off = true; SHF.log.push(S.u + ' not read back: ' + (e && e.message)); }); }
function* shWaitG(grp) { /* (a restore: false = it can't be read back) */ while (grp && grp.__shf) { if (grp.__shf.bad) return false; shBack(grp); yield HATCH_WAIT; } return true; }
const AKP = { ext: undefined };""")
    wr(f, s)

f = 'src/js/gm-course.js'; s = rd(f)
if 'SHAPES_OUT' not in s:
    s = r(s, "  while (!CULL.occG) { if (!OCC.gi)", "  if (SHAPES_OUT && !CULL.occG && CULL.length) { const g = CULL[0].m.parent; if (g && g.__shf) { if (g.__shf.bad) CULL.occG = 'none'; else { shBack(g); return false; } } } /* v4.11: its ground's numbers read back first */\n  while (!CULL.occG) { if (!OCC.gi)")
    wr(f, s)

f = 'src/js/gm-loop.js'; s = rd(f)
if 'SHAPES_OUT' not in s:
    s = r(s, "  function* upload() { /* a prebuilt hole onto the GPU before it's shown: textures one at a time, then programs, then buffers (one 1-px draw) */\n", "  function* upload() { /* a prebuilt hole onto the GPU before it's shown: textures one at a time, then programs, then buffers (one 1-px draw) */\n    if (SHAPES_OUT) shMark(HS.group); /* v4.11 */\n")
    s = r(s, "cur = HD; jobs.delete(HD.key); setHoleVars(HD.v); scene.add(HS.group);", "cur = HD; jobs.delete(HD.key); setHoleVars(HD.v); if (SHAPES_OUT) shMark(HS.group); /* (the page's first hole: never through upload()) */ scene.add(HS.group);")
    s = r(s, "  function warmOne(HD) {", """  function shTick(now) { /* SHAPES_OUT: on a quiet home screen (mrSwapTick's conditions), the next held hole's copies sent to storage */
    if (SHF.off || SHF.busy || GLR.lost || document.hidden || !MENU.on || INTRO.on || down || now - lastPtr <= 600 || now <= (INTRO.calm || 0) || now - homeSwapAt < 1500) return false;
    const L = [[cur, cur && HS && HS.group]]; for (const j of jobs.values()) if (j.ready && !j.err && j !== cur && j.warmed && j.v && j.v.HS) L.push([j, j.v.HS.group]);
    for (const [J, g] of L) { if (!J || !g || g.__shf || g.__shT === GLR.gen) continue; g.__shT = GLR.gen; shOut(g, J.key, () => !J.dead && (J !== cur || MENU.on)); return true; } return false; }
  function warmOne(HD) {""")
    s = r(s, "    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return; /* MR_SWAP */\n", "    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return; /* MR_SWAP */\n    if (SHAPES_OUT && !W && !HD && shTick(now)) return; /* v4.11 */\n")
    s = r(s, "function* glCur() { const t0 = performance.now(), ct = courseTex,", "function* glCur() { if (SHAPES_OUT && !(yield* shWaitG(HS.group))) { glrReload(); return; } /* v4.11 */ const t0 = performance.now(), ct = courseTex,")
    s = r(s, "function* glJob(HD) { yield; yield* glPaint();", "function* glJob(HD) { yield; if (SHAPES_OUT && !(yield* shWaitG(HS.group))) throw new Error('shapes gone'); /* v4.11 */ yield* glPaint();")
    wr(f, s)

f = 'src/js/gm-prof.js'; s = rd(f)
if 'SHAPES_OUT' not in s:
    s = r(s, "    try { if (GREEN_MAPS) L.push(", "    try { if (SHAPES_OUT) L.push('', `spare shape copies (?freeshapes): ${SHF.off ? 'OFF after a failure · ' : ''}${SHF.n} holes' let go, ${SHF.mb.toFixed(1)} MB of script memory free now · read back ${SHF.back} times, longest ${Math.round(SHF.ms)} ms · ${SHF.log.slice(-10).join('; ')}`); } catch (e) {} /* v4.11 */\n    try { if (GREEN_MAPS) L.push(")
    wr(f, s)

f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.11: wr(f, s.replace(m.group(0), "BUILD = 'v4.11'"))
