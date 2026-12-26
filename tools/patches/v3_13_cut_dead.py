#!/usr/bin/env python3
"""v3.13 (no change for players): ?prflip deleted (it ruled out the render-scale step as the flicker's cause; ?black stays as a tool
and still doesn't save the play level). Dead code behind links removed in v3.05 cut out: LEAN_ROUND (?lean: park / parkTick /
leanSet / leanJob / leanNext and their hooks), CD_WARM_BIG (?warmlite: cdWarmBig and its WB lists), CARD_CPU_BOOT (?cardgpu:
folded to true), CARD_WORKER's entry in cdCardG (?cardworker; the painters' recorder argument stays, unused). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def cut(s, a, b='', n=1):
    if a not in s: return s
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)
def cut_lines(s, first, last):
    """drop the whole lines from the one starting with `first` to the one starting with `last` (inclusive)"""
    L = s.split('\n'); i = [k for k, l in enumerate(L) if l.startswith(first)]
    if not i: return s
    assert len(i) == 1, first; j = [k for k, l in enumerate(L) if l.startswith(last) and k >= i[0]]; assert j, last
    return '\n'.join(L[:i[0]] + L[j[0] + 1:])
p = rd('js/gm-loop.js')
# ?prflip
p = cut(p, "const PR_FLIP = /[?&]prflip\\b/.test(location.search) ? { t: 0, i: 0, n: 0 } : null, PR_NOSAVE = /[?&](prflip|black)\\b/.test(location.search); /* v3.11 test links: see tools/patches/v3_11_prflip.py */",
           "const PR_NOSAVE = /[?&]black\\b/.test(location.search); /* (?black's read-backs can slow frames: its visits don't save the play level) */")
p = cut(p, " if (PR_FLIP && !PR_FORCE && !MENU.on && !BOOT.on && now - PR_FLIP.t > 2000) { PR_FLIP.t = now; const hi = Math.min(GLMAX, 1.5); SC.pending = (PR_FLIP.i++ & 1) ? hi : hi - .25; PR_FLIP.n++; } /* (?prflip) */")
# LEAN_ROUND
p = cut_lines(p, "  const PKQ = []; /* LEAN_ROUND", "  const leanNext = () => {")
p = cut(p, "if (HD.lean) { if (HD.t0) { LEANS.log.push(HD.cid + ' ' + Math.round(performance.now() - HD.t0) + ' (work ' + Math.round(HD.ms) + ', longest step ' + Math.round(HD.max) + (HD.ls ? ': ' + HD.ls.join(' ') : '') + ')'); HD.t0 = 0; HD.ls = null; } } /* (LEAN_ROUND: not a build: the pill's scale stays) */ else est = Math.max(20, HD.n);", "est = Math.max(20, HD.n);")
p = cut(p, " if (HD.lean && HD.t0 && dt > 12) (HD.ls = HD.ls || []).push(HD.at + ' ' + Math.round(dt)); /* (LEAN_ROUND, ?prof) */")
p = cut(p, "    if (LEAN_ROUND) leanSet(home); /* LEAN_ROUND */\n")
p = cut(p, " if (LEAN_ROUND && PKQ.length) parkTick(); /* LEAN_ROUND */")
p = cut(p, "W ? null : LEAN_ROUND ? leanNext() : (ORDER_NEXT && ordNext())", "W ? null : (ORDER_NEXT && ordNext())")
p = cut(p, "      if (LEAN_ROUND && W && HD.lean && MENU.on && want.pill) budget = Math.max(budget, LEAN_ROUND.pill); /* LEAN_ROUND: picked before it was back, the pill up: more of the frame */ if (budget < .5)", "      if (budget < .5)")
p = cut(p, "      if (LEAN_ROUND && HD.lean && HD.idle && !HD.ready) for (const J of [...jobs.values()].filter(j => j.lean && !j.ready && !j.parked && j !== HD).sort((a, b) => a.rk - b.rk)) { if (performance.now() - t0 >= budget) break; do step(J); while (!J.ready && !J.idle && performance.now() - t0 < budget); } /* LEAN_ROUND: this one waits on the painter: the next ones' steps meanwhile */\n")
p = cut(p, "{ pill: LEAN_ROUND && !HOLESYS.isReady(cid, NINE.first(cid)) ? 'home' : false /* LEAN_ROUND: not back yet: the loader */, hold: 260 }", "{ pill: false, hold: 260 }")
p = cut(p, "if (HD.err || HD.dead || HD.parked) continue; /* (LEAN_ROUND: a hole that let go has nothing on the GPU to bring back) */", "if (HD.err || HD.dead) continue;")
# CD_WARM_BIG
p = cut(p, ", WB = CD_WARM_BIG && W1 && grp.userData.cdW1 ? [] : null; /* (WARM1_ALL: CD_WARM_BIG stays Course 6's) */", ";", 2)
p = cut(p, " if (WB) cdWarmBig(o, WB); }); /* (CD_WARM1) */ /* (CD_WARM_BIG) */", " }); /* (CD_WARM1) */", 2)
p = cut(p, "try { if (WB) GBQ.w1 = true; cvTouched();", "try { cvTouched();", 2)
p = cut(p, "finally { GBQ.w1 = false; if (WB) for (const [g, s0, c0] of WB) g.setDrawRange(s0, c0); if (W1)", "finally { if (W1)", 2)
wr('js/gm-loop.js', p)
c = rd('js/gm-course.js')
c = cut(c, "!/^(prof|black|prflip|noflickfix|maps|nomaps|", "!/^(prof|black|noflickfix|maps|nomaps|")
L = c.split('\n'); k = [i for i, l in enumerate(L) if l.startswith('function cdWarmBig(o, WB) {')]
if k: assert L[k[0] + 2].startswith('function gbPre('), L[k[0] + 2][:40]; c = '\n'.join(L[:k[0]] + L[k[0] + 2:])
c = cut(c, "const nU = warm && GBQ.w1 ? Math.min(1, L.n) : L.n; /* (CD_WARM_BIG: a Course 6 warm-up lists one tile) */", "const nU = L.n;")
wr('js/gm-course.js', c)
f = rd('js/gm-flags.js')
for nm in ('LEAN_ROUND', 'LEANS', 'CD_WARM_BIG', 'CARD_CPU_BOOT', 'CARD_WORKER'):
    L = f.split('\n'); k = [i for i, l in enumerate(L) if l.startswith('const ' + nm + ' = ')]
    if k: assert len(k) == 1; print(nm, 'line has more consts:', len(re.findall(r'(?:^|; |\*/ )const ', L[k[0]]))); f = '\n'.join(L[:k[0]] + L[k[0] + 1:]) if len(re.findall(r'(?:^|; |\*/ )const ', L[k[0]])) == 1 else f
wr('js/gm-flags.js', f)
for fn in ('js/gm-scenery.js', 'js/gm-loop.js', 'js/gm-course.js'):
    s = rd(fn)
    s = cut(s, "  if (!ck && CARD_BOOT && CARD_CPU && CARD_CPU_BOOT) return", "  if (!ck && CARD_BOOT && CARD_CPU) return")
    s = cut(s, "(ck || CARD_CPU_BOOT) && CARD_CPU ? { willReadFrequently: true } : undefined", "CARD_CPU ? { willReadFrequently: true } : undefined", 2)
    s = cut(s, "const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, c = CARD_WORKER && ck && TEX_WORKER2 && TW_STEP ? cv() : null, j = c && MAPW.texOpen(c); if (j) { j.cpu = true; yield* pcG(j.rc); const r = MAPW.texEnd(j); if (r === 0) return new THREE.CanvasTexture(c); if (r) return MAPW.twOn(new THREE.CanvasTexture(c), j); }", "const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };")
    wr(fn, s)
q = rd('js/gm-prof.js')
L = q.split('\n'); k = [i for i, l in enumerate(L) if l.startswith("    try { if (LEAN_ROUND) L.push('', `lean round")]
if k: q = '\n'.join(L[:k[0]] + L[k[0] + 1:])
wr('js/gm-prof.js', q)
h = rd('index.html'); L = h.split('\n'); k = [i for i, l in enumerate(L) if l.startswith('const CD_WARM_BIG = false;')]
if k: assert len(re.findall(r'(?:^|; |\*/ )const ', L[k[0]])) == 1; wr('index.html', '\n'.join(L[:k[0]] + L[k[0] + 1:]))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.13: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.13'", h, count=1))
for fn in ('js/gm-loop.js', 'js/gm-course.js', 'js/gm-flags.js', 'js/gm-scenery.js', 'js/gm-prof.js', 'js/gm-home.js', 'js/game.js', 'index.html'):
    s = rd(fn)
    for nm in ('LEAN_ROUND', 'LEANS', 'CD_WARM_BIG', 'CARD_CPU_BOOT', 'PR_FLIP', 'leanSet', 'leanJob', 'leanNext', 'parkTick', 'PKQ', 'cdWarmBig', r'\bWB\b', r'CARD_WORKER &&'):
        n = len(re.findall(nm if '\\' in nm else r'\b' + re.escape(nm), s))
        if n: print('left', fn, nm, n)
print('ok')
