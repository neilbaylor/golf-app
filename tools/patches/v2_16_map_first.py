#!/usr/bin/env python3
"""MAP_READY.first (Neil 22 Dec 15:29 "if you're downloading hole 1 aren't you probably also downloading the whole game?", 15:31 yes): a course's opening hole never downloads its map while the game loads (six of them
would be more than the game itself). It's painted, as ever, unless this phone has the file already: then it's read from the browser's cache only (never the network). The opening holes' files (1 and 10) are fetched for next time during a round on
that course, once the holes ahead are in and nothing is being built, so only for courses that were played. The holes after the first: as v2.15. Still only with ?maps. Idempotent; needs v2_15_map_wait.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, mark=None):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if (mark or b) in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
edit(S, "function mrGet(cid, n) { /* the file asked for", """const mrKept = () => { try { return JSON.parse(localStorage.getItem('tp_maps_k') || 'null') || {}; } catch (e) { return {}; } }, mrKeep = (k, h) => { try { const o = mrKept(); if (h) o[k] = h; else delete o[k]; localStorage.setItem('tp_maps_k', JSON.stringify(o)); } catch (e) {} }; /* MAP_READY.first: the files this phone has fetched */
const mrFirst = (cid, n) => { try { const f = NINE.first(cid), H = COURSE_DEF[cid].list || (COURSE_DEF[cid].list = COURSE_DEF[cid].holes()); return !!(H[f - 1] && H[f - 1].n === n); } catch (e) { return false; } }, mrOwn = (cid, n) => mrKept()[cid + '-' + n] === MAP_READY_LIST[cid][n]; /* the hole this course opens on; is its file here? */
function mrLater(cid) { /* in a round: the files of that course's opening holes (1, and 10 for a back nine) for the next visit, when nothing is being built */
  if (MRD.lt || !MAP_READY || MRD.off) return; let left = 60; const todo = () => { try { const H = COURSE_DEF[cid].list || (COURSE_DEF[cid].list = COURSE_DEF[cid].holes()); return [H[0], H[9]].filter(h => h && mrHas(cid, h.n) && !mrOwn(cid, h.n)).map(h => h.n)[0]; } catch (e) { return undefined; } }; if (todo() === undefined) return;
  const again = () => { MRD.lt = --left > 0 ? setTimeout(go, 5000) : 0; }, go = () => { MRD.lt = 0; const n = todo(); if (n === undefined) return; let calm = false; try { calm = !BOOT_HOLD && !MENU.on && !HOLESYS.busy && HOLESYS.idle && CID === cid && ![...MRD.P.values()].some(P => !P.t1); } catch (e) {} if (!calm) { again(); return; }
    const k = cid + '-' + n, h = MAP_READY_LIST[cid][n]; MRD.lt = -1; fetch('maps/' + k + '.' + h + '.tpm', { priority: 'low' }).then(q => q.ok ? q.arrayBuffer() : Promise.reject(new Error('HTTP ' + q.status))).then(() => { mrKeep(k, h); MRD.log.push(k + ' kept for next time'); again(); }).catch(e => { MRD.lt = 0; MRD.log.push(k + ' not kept: ' + (e && e.message)); }); };
  MRD.lt = setTimeout(go, 6000); }
function mrGet(cid, n) { /* the file asked for""", mark="const mrKept = ")
edit(S, "const P = { t0: performance.now(), t1: 0, v: null, mb: 0 }; MRD.P.set(k, P);", "const P = { t0: performance.now(), t1: 0, v: null, mb: 0, first: mrFirst(cid, n) }; MRD.P.set(k, P);")
edit(S, "(async () => { const q = await fetch('maps/' + k + '.' + MAP_READY_LIST[cid][n] + '.tpm'); if (!q.ok)", "(async () => { let q = null; if (P.first) { try { q = await fetch('maps/' + k + '.' + MAP_READY_LIST[cid][n] + '.tpm', { cache: 'only-if-cached', mode: 'same-origin' }); } catch (e) {} if (!q || !q.ok) { mrKeep(k, null); P.miss = true; throw new Error('no longer on this device'); } } else /* MAP_READY.first: from the cache or not at all */ q = await fetch('maps/' + k + '.' + MAP_READY_LIST[cid][n] + '.tpm'); if (!q.ok)")
edit(S, "P.mb = b.byteLength / 1e6; })()", "P.mb = b.byteLength / 1e6; mrKeep(k, MAP_READY_LIST[cid][n]); })()")
edit(S, "MRD.bad++; MRD.log.push(k + ' ' + (e && e.message)); console.warn(", "if (!P.miss) MRD.bad++; MRD.log.push(k + ' ' + (e && e.message)); if (!P.miss) console.warn(")
edit(S, "if (n && mrHas(id, n)) mrGet(id, n); } }", "if (n && mrHas(id, n) && mrOwn(id, n)) mrGet(id, n); } }")
edit(S, "const cid = CID, n = HOLE.n; if (!mrHas(cid, n)) return null;", "const cid = CID, n = HOLE.n; if (!mrHas(cid, n)) return null; if (mrFirst(cid, n)) { if (!mrOwn(cid, n)) return null; } else mrLater(cid); /* MAP_READY.first */")
edit('src/js/gm-course.js', "q = mrHas(CID, HOLE.n) ? null /* MAP_READY */ : mapcQuick(W, H);", "q = mrHas(CID, HOLE.n) && mrOwn(CID, HOLE.n) ? null /* MAP_READY */ : mapcQuick(W, H);")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.16'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY.first applied')
