#!/usr/bin/env python3
"""v3.23 (Neil 26 Dec, after the slow tablet's runs: 'yes'):
 - MAP_LANES: 8-core devices paint the opening maps on 4 workers, not 3 (two ?lanes=4 runs on the Adreno tablet lifted the cover
   at 7.1 and 7.3 s against 7.2-8.4 s for five 3-painter runs; peak memory ~10 MB more). ?lanes=3 = as v3.22. Phones unchanged.
 - Deleted, with their code, test links that showed no gain there: ?quickstart (QUICK_START), ?pumpearly (PUMP_EARLY),
   ?prsettle (PR_SETTLE), ?pumphop (PUMP_HOP), ?nine / ?nonine (NINE_EARLY: nineHint / nineKeep / nineOff / nineMark, nePress,
   NE_ST, its ?prof section). PINS.nineSeed stays (unused). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def cut(s, a, b='', n=1):
    if a not in s: return s
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)
def cut_lines(s, first, last_next):
    L = s.split('\n'); i = [k for k, l in enumerate(L) if l.startswith(first)]
    if not i: return s
    assert len(i) == 1, first; j = [k for k, l in enumerate(L) if l.startswith(last_next) and k > i[0]]; assert j, last_next
    return '\n'.join(L[:i[0]] + L[j[0]:])
def cut_re(s, pat, b=''):
    m = re.search(pat, s)
    if not m: return s
    assert '\n' not in m.group(0) and len(re.findall(pat, s)) == 1, pat[:60]
    return s.replace(m.group(0), b)
c = rd('js/gm-course.js')
c = cut(c, "const n = navigator.hardwareConcurrency || 2; return n >= 8 ? 3 : n >= 4 ? 2 : 1; } catch (e) { return 1; } })(); /* MAP_LANES (Neil's tablet, 23 Dec):",
           "const n = navigator.hardwareConcurrency || 2; return n >= 8 ? 4 /* v3.23 (was 3; ?lanes=3 = as before) */ : n >= 4 ? 2 : 1; } catch (e) { return 1; } })(); /* MAP_LANES (Neil's tablet, 23 Dec):")
c = cut(c, '|cardkeep|nocardkeep|swipe|nine|quickstart|pumpearly|prsettle|lean|lanes|pumphop|nolaneaware|', '|nocardkeep|lanes|nolaneaware|')  # (and three links long gone: cardkeep, swipe, lean)
wr('js/gm-course.js', c)
p = rd('js/gm-loop.js')
p = cut_re(p, r" const QUICK_START = /\[\?&\]quickstart\\b/\.test\(location\.search\); const PUMP_EARLY = /\[\?&\]pumpearly\\b/\.test\(location\.search\); /\* PUMP_EARLY \(v3\.07.*?\*/ /\* QUICK_START \(v3\.06.*?\*/")
p = cut(p, "((AHEAD_DELAY.w && !QUICK_START) /* QUICK_START */ || AHEAD_ALL)", "(AHEAD_DELAY.w || AHEAD_ALL)")
p = cut(p, " if (PUMP_EARLY && BA.p && BA.tm) { clearTimeout(BA.tm); BA.tm = 0; BA.early = performance.now(); bootPump(); } /* PUMP_EARLY (its own errors are caught in bootPump) */")
p = cut_re(p, r" const PR_SETTLE = /\[\?&\]prsettle\\b/\.test\(location\.search\) \? \{ ms: 6000, n: 0, at: 0 \} : null; /\* PR_SETTLE \(v3\.08.*?\*/")
p = cut(p, "function scaler(now) { if (PR_SETTLE && (MENU.on || INTRO.on)) PR_SETTLE.at = now; /* PR_SETTLE: a round's start counts as a hole's first moment too */\n", "function scaler(now) {\n")
p = cut(p, " && !(PR_SETTLE && now - Math.max(AHEAD_DELAY ? AHEAD_DELAY.at : 0, PR_SETTLE.at) < PR_SETTLE.ms && ++PR_SETTLE.n) /* PR_SETTLE */")
p = cut(p, "blHop(bootPump); /* (PUMP_HOP; else setTimeout 0, as before) */", "blHop(bootPump);")
p = cut(p, "    if (NE && NE.J === HD) nineMark(HD); /* NINE_EARLY (?prof) */ BOOT_JOB = false;", "    BOOT_JOB = false;")
p = cut_lines(p, "  let NE = null; /* NINE_EARLY:", "  let homeSwapAt = -1e9;")
p = cut(p, "    if (NINE_EARLY && NE) nineKeep(home, need); /* NINE_EARLY */\n")
p = cut(p, "    if (NE && NE.J === HD && !NE.e.go) { NE.e.go = performance.now(); NE.e.rdy = !!HD.ready; NE.e.n = HD.n; } /* NINE_EARLY (?prof) */\n")
p = cut(p, "  return { nineHint, get nine() { return NE ? { k: NE.k, ready: !!NE.J.ready, n: NE.J.n } : null; }, /* NINE_EARLY */ tutPre,", "  return { tutPre,")
p = cut(p, " if (NINE_EARLY) try { HOLESYS.nineHint(cid); } catch (e) { console.error(e); } /* NINE_EARLY */")
wr('js/gm-loop.js', p)
f = rd('js/gm-flags.js')
L = f.split('\n'); k = [i for i, l in enumerate(L) if l.startswith('const PUMP_HOP = ')]
if k: assert len(re.findall(r'(?:^|; |\*/ )(?:const|function) ', L[k[0]])) == 1, 'more on the line'; f = '\n'.join(L[:k[0]] + L[k[0] + 1:])
f = cut_re(f, r"function blHop\(fn\) \{ /\* the pump's next slice, at once \(PUMP_HOP: by a message; else the 0 ms timer, as before\) \*/ BLN\.pump\.hop = true; if \(!PUMP_HOP \|\| typeof MessageChannel === 'undefined'\) \{ setTimeout\(fn, 0\); return; \} if \(!BLN\.mc\) \{.*?\} BLN\.mf = fn; BLN\.mc\.port2\.postMessage\(0\); \}",
           "function blHop(fn) { /* the pump's next slice, at once (a 0 ms timer) */ BLN.pump.hop = true; setTimeout(fn, 0); }")
wr('js/gm-flags.js', f)
h = rd('js/gm-holes.js')
L = h.split('\n'); k = [i for i, l in enumerate(L) if l.startswith("const NINE_EARLY = /[?&]nine\\b/")]
if k: assert L[k[0] + 1].startswith("const NE_ST = ") and L[k[0] + 2].startswith("const NINE_BG_STAY"); assert len(re.findall(r'(?:^|; |\*/ )const ', L[k[0]])) == 1 and len(re.findall(r'(?:^|; |\*/ )const ', L[k[0] + 1])) == 1; h = '\n'.join(L[:k[0]] + L[k[0] + 2:])
wr('js/gm-holes.js', h)
m = rd('js/gm-home.js')
m = cut_lines(m, "function nePress(e, box) {", "const NINEUI = {")
m = cut(m, " if (NINE_EARLY) ci.addEventListener('pointerdown', e => nePress(e, box)); /* NINE_EARLY */")
wr('js/gm-home.js', m)
q = rd('js/gm-prof.js')
q = cut_lines(q, "function neProf(L) {", "const PROF_MEM = true;")
q = cut(q, " try { neProf(L); } catch (e) {} /* NINE_EARLY */")
q = cut(q, " · quick start after a late hole (QUICK_START, ?quickstart) ${QUICK_START ? 'on' : 'off'}")
q = cut(q, "L.push('  ?pumpearly ' + (PUMP_EARLY ? 'on' : 'off') + ' · the other courses\\' builds: asked for at '", "L.push('  the other courses\\' builds: asked for at '")
q = cut(q, " + (PUMP_HOP ? ' (?pumphop on)' : ' (?pumphop off: a 0 ms timer)') + ", " + ' (a 0 ms timer)' + ")
q = cut(q, "L.push(prhLine() + ' · ?prsettle ' + (PR_SETTLE ? 'on: ' + PR_SETTLE.n + ' step-down checks put off in a hole\\'s first 6 s' : 'off'));", "L.push(prhLine());")
wr('js/gm-prof.js', q)
x = rd('index.html'); mm = re.search(r"BUILD = 'v([0-9.]+)'", x)
if float(mm.group(1)) < 3.23: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.23'", x, count=1))
for fn in ('js/gm-loop.js', 'js/gm-course.js', 'js/gm-flags.js', 'js/gm-holes.js', 'js/gm-home.js', 'js/gm-prof.js', 'js/gm-shot.js', 'js/gm-scenery.js', 'js/game.js', 'index.html'):
    t = rd(fn)
    for nm in ('QUICK_START', 'PUMP_EARLY', 'PR_SETTLE', 'PUMP_HOP', 'NINE_EARLY', 'NE_ST', 'nePress', 'neProf', 'nineHint', 'nineKeep', 'nineOff', 'nineMark', 'quickstart', 'pumpearly', 'prsettle', 'pumphop', r'BLN\.mc', r'\bNE\b(?!\.)', r'\bNE\.'):
        n = len(re.findall(nm if '\\' in nm else r'\b' + nm + r'\b', t))
        if n: print('left', fn, nm, n)
print('ok')
