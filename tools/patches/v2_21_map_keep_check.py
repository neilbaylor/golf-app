#!/usr/bin/env python3
"""MAP_KEEP_CHECK (Neil's v2.19 iPhone log, 22 Dec 17:14: 2 maps from the phone, but 10, 13, 14 and 15, fetched in the round before, had to be fetched again; and 'kept for next time' was logged before the save had
finished): a map counts as kept only once its save is done and the file is found again; a failed save isn't retried in that round. ?prof only: what the phone still has at the start against the game's own list, with
ages, and how long the saves took. Nothing else changes. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
edit(S, "late: 0, bad: 0, off: false, log: [] }; /* MAP_READY */", "late: 0, bad: 0, off: false, log: [], sv: { p: new Map(), n: 0, ok: 0, max: 0 }, at0: '' }; /* MAP_READY (MAP_KEEP_CHECK: sv, the saves: under way, begun, done, the slowest's ms; at0: what was here at the start, ?prof) */")
edit(S, "if (c) mrStore(c, u, k, h, b.slice(0)); return b; }", "if (c) MRD.sv.p.set(k, mrStore(c, u, k, h, b.slice(0))); return b; }")
edit(S, "async function mrStore(c, u, k, h, b) { try { await c.put(u, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); mrKeep(k, h, b.byteLength);",
 "async function mrStore(c, u, k, h, b) { const t0 = performance.now(), V = MRD.sv; V.n++; try { const z0 = b.byteLength; await c.put(u, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); if (!await c.match(u)) throw new Error('gone after saving'); /* MAP_KEEP_CHECK */ mrKeep(k, h, z0); V.ok++; V.max = Math.max(V.max, performance.now() - t0);")
edit(S, "for (const n of drop) mrKeep(n, null); } catch (e) { MRD.log.push(k + ' not kept: ' + (e && e.message)); } }", "for (const n of drop) mrKeep(n, null); return true; } catch (e) { MRD.log.push(k + ' not kept: ' + (e && e.message)); return false; } }\nasync function mrAudit() { /* MAP_KEEP_CHECK, ?prof only: the files here at the start, against the game's own list (h: hours since each was saved or used) */\n  const o = mrKept(), age = n => ((Date.now() - o[n].t) / 36e5).toFixed(1) + ' h'; try { const has = new Set(); for (const r of await (await caches.open(MR_CACHE)).keys()) { const m = /\\/maps\\/([a-z]+-\\d+)\\./.exec(new URL(r.url).pathname); if (m) has.add(m[1]); }\n    const L = Object.keys(o), gone = L.filter(n => !has.has(n)); MRD.at0 = has.size + ' files here, ' + L.length + ' on the list' + (gone.length ? '; gone: ' + gone.map(n => n + ' (' + age(n) + ')').join(', ') : '') + (has.size ? '; here: ' + [...has].map(n => n + (o[n] ? ' (' + age(n) + ')' : ' (not on the list)')).join(', ') : ''); } catch (e) { MRD.at0 = 'not readable: ' + (e && e.message); } }")
edit(S, "mrFile(k, h, false, { priority: 'low' }).then(b => { mrKeep(k, h, b.byteLength); MRD.log.push(k + ' kept for next time'); again(); })", "mrFile(k, h, false, { priority: 'low' }).then(() => MRD.sv.p.get(k)).then(ok => { if (!ok) { MRD.lt = 0; return; } /* MAP_KEEP_CHECK: really saved, or no more tries this round */ MRD.log.push(k + ' kept for next time'); again(); })")
edit(S, "function mrBoot() { if (!MAP_READY || MRD.boot) return; MRD.boot = true; try {", "function mrBoot() { if (!MAP_READY || MRD.boot) return; MRD.boot = true; if (/[?&]prof\\b/.test(location.search)) mrAudit(); try {")
edit('src/js/gm-prof.js', "${MRD.log.join(', ') || '-'}`); } catch (e) {} /* MAP_READY */", "${MRD.log.join(', ') || '-'}`, `  saves: ${MRD.sv.ok} of ${MRD.sv.n} done, slowest ${Math.round(MRD.sv.max)} ms · at the start: ${MRD.at0 || '-'}`); } catch (e) {} /* MAP_READY */")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.21'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_KEEP_CHECK applied')
