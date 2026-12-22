#!/usr/bin/env python3
"""MAP_READY.keep (Neil's v2.16 iPhone log, 22 Dec 16:12: 'countydown-10 no longer on this device', and holes 11-14 downloaded again ten minutes after he'd played them: Safari's own cache doesn't keep files this size):
the game keeps the ready-made maps itself, in Cache Storage ('maps-1', as sw.js keeps the music), at most MAP_READY.mb MB: the ones not used for longest go first; an updated hole's old file goes when the new one comes.
A kept file is never asked of the network. With nobody waiting, a map on its way is given MAP_READY.wait 20 s (his took 5-10 s). Still only with ?maps. Idempotent; needs v2_16_map_first.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, mark=None):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if (mark or b) in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
edit('src/js/gm-flags.js', "? { wait: 8000, boot: 2000 } : null;", "? { wait: 20000, boot: 2000, mb: 160 } : null; /* (mb: the most the phone keeps) */")
edit(S, "mrKeep = (k, h) => { try { const o = mrKept(); if (h) o[k] = h; else delete o[k]; localStorage.setItem('tp_maps_k', JSON.stringify(o)); } catch (e) {} };", """mrKeep = (k, h, s) => { try { const o = mrKept(); if (h) o[k] = { h, t: Date.now(), s: s || (o[k] && o[k].s) || 0 }; else delete o[k]; localStorage.setItem('tp_maps_k', JSON.stringify(o)); } catch (e) {} };
const MR_CACHE = 'maps-1'; /* MAP_READY.keep (not 'tp-...': sw.js clears those) */
async function mrFile(k, h, local, opts) { /* a map's file: the game's own copy, else (not local) the network's, kept for next time */
  const u = 'maps/' + k + '.' + h + '.tpm'; let c = null; try { c = await caches.open(MR_CACHE); } catch (e) {} const hit = c && await c.match(u).catch(() => null); if (hit) { const b = await hit.arrayBuffer(); mrKeep(k, h, b.byteLength); MRD.own++; return b; } if (local) return null;
  const q = await fetch(u, opts || {}); if (!q.ok) throw new Error('HTTP ' + q.status); const b = await q.arrayBuffer(); if (c) mrStore(c, u, k, h, b.slice(0)); return b; }
async function mrStore(c, u, k, h, b) { try { await c.put(u, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); mrKeep(k, h, b.byteLength); const o = mrKept(), L = Object.entries(o).sort((x, y) => x[1].t - y[1].t); let z = 0; for (const e of L) z += e[1].s || 0; const drop = new Set(); for (const [n, e] of L) { if (z <= MAP_READY.mb * 1e6) break; if (n === k) continue; z -= e.s || 0; drop.add(n); }
    for (const r of await c.keys()) { const m = /\\/maps\\/([a-z]+-\\d+)\\.([0-9a-f]{10})\\.tpm$/.exec(new URL(r.url).pathname); if (m && (drop.has(m[1]) || (m[1] === k && m[2] !== h))) await c.delete(r); } for (const n of drop) mrKeep(n, null); } catch (e) { MRD.log.push(k + ' not kept: ' + (e && e.message)); } } /* (over mb: the ones not used for longest; this hole's older file too) */""", mark="const MR_CACHE = ")
edit(S, "const MRD = { P: new Map(), used: 0,", "const MRD = { own: 0, P: new Map(), used: 0,")
edit(S, "mrOwn = (cid, n) => mrKept()[cid + '-' + n] === MAP_READY_LIST[cid][n];", "mrOwn = (cid, n) => (mrKept()[cid + '-' + n] || {}).h === MAP_READY_LIST[cid][n];")
p = os.path.join(R, S); s = open(p, encoding='utf-8').read()
if 'await mrFile(k, MAP_READY_LIST[cid][n], P.first)' not in s:
    i = s.index("(async () => { let q = null; if (P.first) {"); j = s.index("d = new DataView(b);", i)
    s = s[:i] + "(async () => { const b = await mrFile(k, MAP_READY_LIST[cid][n], P.first); if (!b) { mrKeep(k, null); P.miss = true; throw new Error('no longer on this device'); } /* MAP_READY.first: its own copy or not at all */ const " + s[j:]
    a = "P.mb = b.byteLength / 1e6; mrKeep(k, MAP_READY_LIST[cid][n]); })()"; assert s.count(a) == 1; s = s.replace(a, "P.mb = b.byteLength / 1e6; })()")
    a = "fetch('maps/' + k + '.' + h + '.tpm', { priority: 'low' }).then(q => q.ok ? q.arrayBuffer() : Promise.reject(new Error('HTTP ' + q.status))).then(() => { mrKeep(k, h); MRD.log.push(k + ' kept for next time'); again(); })"; assert s.count(a) == 1
    s = s.replace(a, "mrFile(k, h, false, { priority: 'low' }).then(b => { mrKeep(k, h, b.byteLength); MRD.log.push(k + ' kept for next time'); again(); })"); open(p, 'w', encoding='utf-8').write(s)
edit('src/js/gm-prof.js', "`ready-made maps: ${MRD.used} used, ", "`ready-made maps: ${MRD.used} used, ${MRD.own} from this device, ")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.17'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY.keep applied')
