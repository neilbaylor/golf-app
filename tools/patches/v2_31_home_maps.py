#!/usr/bin/env python3
"""MR_HOME (Neil 23 Dec 08:54, 'I think so'; ready-made maps only, still behind ?maps): once the home screen is up and the later holes' data is in, the ready-made maps of every course's opening hole (hole 10 where the back nine
is picked) are fetched for the next visit, one at a time, low priority, the course in hand first, while nothing is being built; ~9 MB, once. Till now only a course played had its own. A fetch that fails waits for the next
visit. MAP_READY.home: false = as v2.30. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-flags.js', "{ wait: 20000, boot: 2000, mb: 300 }", "{ wait: 20000, boot: 2000, mb: 300, home: true /* MR_HOME (Neil 23 Dec): every course's opening hole's map fetched from the home screen, for the next visit */ }")
edit('src/js/gm-scenery.js', "function mrLater(cid) { /* in a round:", "function mrHome(c) { /* MR_HOME: on the home screen, all else in: the opening holes' files still to fetch, one at a time (c: the course in hand, first) */\n  if (!MAP_READY || !MAP_READY.home || MRD.off || MRD.hm) return; const no = MRD.hx || (MRD.hx = new Set()), go = () => { MRD.hm = 0; if (!MENU.on) return; /* (a round: mrLater; back home: again) */ let calm = false; try { calm = !document.hidden && navigator.onLine !== false && !HOLESYS.busy && HOLESYS.idle; } catch (e) {} if (!calm) { MRD.hm = setTimeout(go, 2000); return; }\n    for (const id of [c, ...Object.keys(MAP_READY_LIST)]) { const D = COURSE_DEF[id]; if (!D || D.dev || !D.holes) continue; const H = D.list || (D.list = D.holes()), h = H[NINE.first(id) - 1], n = h && h.n, k = id + '-' + n; if (!n || no.has(k) || !mrHas(id, n) || mrOwn(id, n)) continue;\n      MRD.hm = -1; no.add(k); mrFile(k, MAP_READY_LIST[id][n], false, { priority: 'low' }).then(() => MRD.sv.p.get(k)).then(ok => { if (ok) MRD.log.push(k + ' kept for next time (home)'); }).catch(e => MRD.log.push(k + ' not kept: ' + (e && e.message))).finally(() => { MRD.hm = setTimeout(go, 400); }); return; } }; MRD.hm = setTimeout(go, 1500); }\nfunction mrLater(cid) { /* in a round:")
edit('src/js/gm-holes.js', "ltrOf(k) && !LTR.d[k]); if (!L.length) return; const busy", "ltrOf(k) && !LTR.d[k]); if (!L.length) { if (MENU.on) mrHome(c); /* MR_HOME */ return; } const busy")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.31'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MR_HOME applied')
