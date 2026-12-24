#!/usr/bin/env python3
"""LATE_DATA (Neil 23 Dec 'Do 1,2,5': opening holes get the connection first): on a fresh open the start-up waited for all six courses' data (1.9 MB) before it built anything. Now the page's own course, Toronto Hunt and
the game code come first; the other courses' files are asked for once the code is in, while the page's first hole builds, and each course's first hole starts as soon as its own file is here. Nothing is shown earlier or
left out: the cover still lifts when all six opening holes are ready. Links to a hole, a round in progress and the tutorial load everything first, as before. The two crests that sat in course files moved to gm-cdat."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
I, H, L, C = 'src/index.html', 'src/js/gm-holes.js', 'src/js/gm-loop.js', 'src/js/gm-cdat.js'
# the crests
rd = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
if 'const PV_LOGO = ' not in rd(C):
    p, k = rd('src/js/pinevalley.js'), rd('src/js/countydown.js')
    m = re.search(r", (PV_LOGO = 'data:[^']*');", p); q = re.search(r"const (CD_LOGO = 'data:[^']*');[^\n]*\n", k); assert m and q
    wr('src/js/pinevalley.js', p.replace(m[0], ';')); wr('src/js/countydown.js', k.replace(q[0], ''))
    c = rd(C); wr(C, c.rstrip('\n') + "\n/* LATE_DATA: the two crests that came with their courses' data (Neil's: Coniferous Club, Clover Links) */\nconst " + m[1] + ';\nconst ' + q[1] + ';\n')
# the page
edit(I, "window.__splitN = N; pre(N.aug); /* BOOT_PRELOAD: in every boot (BOOT_ALL) */ pre(N.osler);", """window.__splitN = N; var LT = window.__late = {}; /* LATE_DATA (Neil 23 Dec): a fresh open picks its course here; the others' data ({course: file}) comes after the code (__lateGo), and their first holes wait for it. {} = everything first */
  if (!h && !at && window.__cdPub && !window.__lateOff /* (tools) */) { if (window.__openPick === undefined) window.__openPick = ['augusta', 'osler', 'riviera', 'pinevalley', 'countydown', 'hunt'][Math.min(5, Math.floor(Math.random() * 6))]; [['augusta', 'aug'], ['osler', 'osler'], ['riviera', 'riviera'], ['countydown', 'countydown'], ['pinevalley', 'pinevalley']].forEach(function (c) { if (c[0] !== window.__openPick) LT[c[0]] = N[c[1]]; }); }
  window.__lateGo = function () { Object.keys(LT).forEach(function (id) { var n = 0, go = function () { var s = document.createElement('script'); s.src = LT[id]; s.async = true; s.onerror = function () { s.remove(); if (++n === 3) window.__splitFail(); setTimeout(go, n < 3 ? 700 : 3000); }; document.head.appendChild(s); }; go(); }); };
  if (!LT.augusta) pre(N.aug); /* BOOT_PRELOAD: in every boot (BOOT_ALL) */ if (!LT.osler) pre(N.osler);""")
edit(I, "}; pre(N.riviera); var sr = null", "}; if (!LT.riviera) pre(N.riviera); var sr = null")
edit(I, "}; pre(N.pinevalley); if (window.__cdPub) pre(N.countydown);", "}; if (!LT.pinevalley) pre(N.pinevalley); if (window.__cdPub && !LT.countydown) pre(N.countydown);")
edit(I, "<script>(function () { var h = location.hash; if (!h && window.__openPick === undefined)", "<script>if (location.hash) window.__late = {}; /* LATE_DATA: only a plain open */\n(function () { var h = location.hash; if (!h && window.__openPick === undefined)")
edit(I, "if (window.__augBoot) document.write(", "if (window.__augBoot && !__late.augusta) document.write(")
for a, w, id in (("window.__oslBoot = true; document.write(", "window.__oslBoot = true; if (!__late.osler) document.write(", 0), ("window.__rivBoot = true; document.write(", "window.__rivBoot = true; if (!__late.riviera) document.write(", 0),
                 ("window.__pvBoot = true; document.write(", "window.__pvBoot = true; if (!__late.pinevalley) document.write(", 0), ("window.__cdBoot = true; document.write(", "window.__cdBoot = true; if (!__late.countydown) document.write(", 0)): edit(I, a, w)
edit(I, '<script src="%%game%%" onerror="__splitFail()"></script>', '<script>if (!location.hash) __lateGo(); /* LATE_DATA: the code is all here */</script>\n<script src="%%game%%" onerror="__splitFail()"></script>')
# the builds
edit(H, "  if (CD_ON && cid === 'countydown') return typeof CD_HOLES !== 'undefined' && CD_HOLES[n] ? yield*", "  if (CD_ON && cid === 'countydown') while (typeof CD_HOLES === 'undefined' && window.__late && window.__late.countydown) yield HATCH_WAIT; /* LATE_DATA: on its way (the other courses wait below) */\n  if (CD_ON && cid === 'countydown') return typeof CD_HOLES !== 'undefined' && CD_HOLES[n] ? yield*")
s = rd(L); a = "BOOT_HOLD = true; setTimeout(bootPump, 0); }\n    if (id !== CID && "; b = "BOOT_HOLD = true; setTimeout(bootPump, 0); }\n    if (id !== CID && (window.__late && window.__late[id] /* LATE_DATA: its build waits for its file */ || "
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b); i = s.index(b); j = s.index("!(id === 'countydown' && typeof CD_HOLES === 'undefined') && (BOOT_FINISH", i); t = "!(id === 'countydown' && typeof CD_HOLES === 'undefined')"; s = s[:j] + t + ')' + s[j + len(t):]; wr(L, s)
edit('tools/hk_sig.js', "await c.addInitScript(PROBE, seed);", "await c.addInitScript(PROBE, seed); await c.addInitScript(() => { window.__lateOff = 1; }); /* (LATE_DATA: every list from its data) */")
p = os.path.join(R, I); s = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m[1]) < 2.49: open(p, 'w', encoding='utf-8').write(s.replace(m[0], "BUILD = 'v2.49'"))
print('LATE_DATA applied')
