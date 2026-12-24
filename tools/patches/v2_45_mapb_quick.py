#!/usr/bin/env python3
"""MAPB_QUICK (Neil 23 Dec: 'Do both': faster repeat visits): the opening hole on screen finds its kept map by a remembered key (MAPC_QUICK), but the other five opening maps were written down in full on every visit only to work out the key they're kept under.
Now their keys are remembered the same way (tp_mapc_b: the same signature, so only within a release), and the worker is asked for the kept picture straight away; not there: written down and painted as before. The same pixels. false = as v2.44. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-course.js'
edit(C, "    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h),", """    if (d.t === 'quick') { mcRace(() => mcGet(d.key, v => { const miss = () => postMessage({ id: d.id, miss: 1 }); try { if (!v || !v.buf || v.w !== d.w || v.h !== d.h || v.buf.byteLength !== d.w * d.h * 4 || !!v.pre !== !!d.pre) { miss(); return; } /* MAPB_QUICK: a kept map by its remembered key */
      if (!d.pre) { if (!v.mini || v.mini.byteLength !== d.mini.w * d.mini.h * 4) { miss(); return; } mcTouch(d.key, v.buf.byteLength + v.mini.byteLength); postMessage({ id: d.id, buf: v.buf, mini: v.mini, hit: 1, key: d.key, ms: MC.S }, [v.buf, v.mini]); return; }
      const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }), j = { id: d.id, cv, g, S: d.s, O: new Map(), ck: false, Q: [] }; J.set(d.id, j); g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), d.w, d.h), 0, 0); run(j, d.n); mcTouch(d.key, v.buf.byteLength); endJob(j, d, null, 2, d.key); } catch (err) { J.delete(d.id); miss(); } })); return; }
    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h),""")
edit(C, "  function* paint(make, W, H, chunk, po) { ST.again = false;", """  function* quick(e, W, H) { /* MAPB_QUICK: the kept map asked for by its key; null: not there */
    const wk = get(); if (!wk) return null; const id = ++seq, j = { id, state: 0, buf: null, pending: 0, wk, gen, t0: performance.now(), drop() {} }, mw = 384, mh = Math.round(H * (384 / W)), rc = new RecCtx(j); if (e.p) { mapCup(rc); if (rc.bad) return null; } jobs.set(id, j);
    try { wk.postMessage({ t: 'quick', id, key: e.k, w: W, h: H, pre: !!e.p, n: Float64Array.from(rc.n), s: rc.S, mini: { w: mw, h: mh, nb: 4 } }); } catch (x) { jobs.delete(id); return null; }
    try { const f0 = fgNow(); while (j.state === 0) { ST.out = true; yield HATCH_WAIT; if (j.state !== 0) break; if (fgNow() - f0 > 4000) return null; } if (j.state !== 1 || !j.buf || !j.mini) return null; ST.bq = (ST.bq || 0) + 1; ST.done++; ST.direct = (ST.direct || 0) + 1; return { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: { buf: new Uint8ClampedArray(j.mini), w: mw, h: mh } } }; } finally { jobs.delete(id); j.buf = j.mini = null; } }
  function* paint(make, W, H, chunk, po) { if (MAPB_QUICK && !po && MAP_DIRECT && MAP_STRIPS && renderer.capabilities.isWebGL2) { const e = mapbGet(Math.floor(W), Math.floor(H)); if (e) { const r = yield* quick(e, Math.floor(W), Math.floor(H)); if (r) return r; } } /* MAPB_QUICK */ ST.again = false;""")
edit(C, "if (direct) { const ph = { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: j.mini ?", "if (MAPB_QUICK && !po && direct && (j.key || j.pk)) mapbSet(j.key || j.pk, !j.key, W, H); /* MAPB_QUICK */ if (direct) { const ph = { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: j.mini ?")
edit(C, "function mapcQuick(W, H) { /* MAPC_QUICK:", """const MAPB_QUICK = true; /* MAPB_QUICK (Neil 23 Dec): the other courses' opening maps too: their keys remembered (tp_mapc_b), so a repeat visit on the same release doesn't write them down again. false = as v2.44 */
const mapbOK = () => { try { return MAPC_QUICK && MAP_CACHE && CID !== 'tut' && !COURSE_DEF[CID].dev && HOLE_N === NINE.first(CID) && !akFor() && !(HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own); } catch (e) { return false; } };
function mapbGet(W, H) { if (!mapbOK()) return null; try { const e = (JSON.parse(localStorage.getItem('tp_mapc_b') || 'null') || {})[CID]; return e && e.h === HOLE_N && e.k && !!e.p === !!pinRot(CID) && e.q === mapcQSig(W, H) ? e : null; } catch (e) { return null; } }
function mapbSet(k, p, W, H) { if (!mapbOK() || !!p !== !!pinRot(CID)) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_b') || 'null') || {}; o[CID] = { h: HOLE_N, k, p: p ? 1 : 0, q: mapcQSig(W, H) }; localStorage.setItem('tp_mapc_b', JSON.stringify(o)); } catch (e) {} }
function mapcQuick(W, H) { /* MAPC_QUICK:""")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.45'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('MAPB_QUICK applied')
