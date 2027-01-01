"""v4.24 (Neil 1 Jan 09:37, "Yes"): 13 off links from 25-28 Dec and the leftover ?maps deleted; what they switched off is on for everyone, as it was.
Gone: ?nocardkeep ?notilekeep ?nosigall ?nomapfirst ?nomapswap ?nolaneaware ?noswipekeep ?noshotwarm ?noswpearly ?nograinin ?notintfast ?noflickfix
?tutdimall ?maps. Kept: ?nomaps (for good) and the 17 from 29 Dec on (due about 8 Jan). Each constant stays, so a feature can still be turned off in
the source. gm-course's list of switches that don't change a hole's fingerprint keeps the old names on purpose. Run again: no change."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def sub(s, a, b, n=1): assert s.count(a) == n, (a[:90], s.count(a)); return s.replace(a, b)
def T(x): return "!/[?&]" + x + "\\b/.test(location.search)"
s = rd('src/index.html')
if 'nocardkeep' in s:
    s = sub(s, "if (/[?&]nocardkeep\\b/.test(location.search) || !window.indexedDB) return; /* (v3.02: on for everyone) */", "if (!window.indexedDB) return;")
    s = sub(s, "if (/[?&]notilekeep\\b/.test(location.search) || !window.indexedDB) return;", "if (!window.indexedDB) return;")
    s = sub(s, "const SWIPE = " + T('noswipekeep') + " ? { cad: 300 } : null; /* v2.99 (Neil 25 Dec 22:53): on for everyone; ?noswipekeep = off */", "const SWIPE = { cad: 300 }; /* v2.99 (Neil 25 Dec 22:53): on for everyone; null = off */")
    s = sub(s, "!(O.all || /[?&]maps\\b/.test(location.search) || sessionStorage.getItem('tp_maps') === '1')", "!O.all", 2)
    m = re.search(r"BUILD = 'v([0-9.]+)'", s)
    if float(m.group(1)) < 4.24: s = s.replace(m.group(0), "BUILD = 'v4.24'")
    wr('src/index.html', s)
s = rd('src/js/gm-flags.js')
if 'nograinin' in s:
    s = sub(s, "const CARD_KEEP = " + T('nocardkeep') + " ? { mb: 80, px: 131072, wait: 400 } : null;", "const CARD_KEEP = { mb: 80, px: 131072, wait: 400 };")
    s = sub(s, "; ?nocardkeep = off; was ?cardkeep", "; null = off; was ?cardkeep")
    s = sub(s, "const SIG_ALL = " + T('nosigall') + ";", "const SIG_ALL = true;")
    s = sub(s, "?nosigall (false) = signed", "false = signed")
    s = sub(s, " fingerprints in this release; ?nosigall = by the build)\"", " fingerprints in this release)\"")
    s = sub(s, "'by the build (?nosigall)'", "'by the build'")
    s = sub(s, "const SHOT_WARM = /[?&]noshotwarm\\b/.test(location.search) ? null : { n: 8 };", "const SHOT_WARM = { n: 8 };")
    s = sub(s, "; ?noshotwarm = off;", "; null = off;")
    s = sub(s, "const SWP_EARLY = " + T('noswpearly') + ";", "const SWP_EARLY = true;")
    s = sub(s, "?noswpearly = as before", "false = as before")
    s = sub(s, "const GRAIN_IN = " + T('nograinin') + " ? (() => {", "const GRAIN_IN = (() => {")
    s = sub(s, "  return G0; })() : null;\nconst PROBE_OFF", "  return G0; })();\nconst PROBE_OFF")
    s = sub(s, "?nograinin = the pass, as before", "null = the pass, as before")
    s = sub(s, "const TINT_FAST = " + T('notintfast') + ";", "const TINT_FAST = true;")
    s = sub(s, "; ?notintfast = the old shader;", "; false = the old shader;")
    s = sub(s, "const TUT_DIM_LEAN = " + T('tutdimall') + ";", "const TUT_DIM_LEAN = true;")
    s = sub(s, "if (/[?&]nomaps\\b/.test(location.search)) { sessionStorage.removeItem('tp_maps'); return false; } if (/[?&]maps\\b/.test(location.search)) sessionStorage.setItem('tp_maps', '1'); return MAP_READY_ALL || sessionStorage.getItem('tp_maps') === '1'; }", "if (/[?&]nomaps\\b/.test(location.search)) return false; return MAP_READY_ALL; }")
    s = sub(s, "; teeparty.fun/?maps tries it in one tab, ?nomaps ends that.", "; ?nomaps = painted, for that load.")
    wr('src/js/gm-flags.js', s)
s = rd('src/js/gm-course.js')
if T('nolaneaware') in s:
    s = sub(s, "const LANE_AWARE = " + T('nolaneaware') + " ? { ms: 120 } : null;", "const LANE_AWARE = { ms: 120 };")
    s = sub(s, "const TILE_KEEP = " + T('notilekeep') + " && typeof", "const TILE_KEEP = typeof")
    s = sub(s, "false (?notilekeep) = drawn", "false = drawn")
    s = sub(s, "const FLICK_FIX = /[?&]noflickfix\\b/.test(location.search) ? null : {", "const FLICK_FIX = {"); wr('src/js/gm-course.js', s)
s = rd('src/js/gm-scenery.js')
if 'nomapfirst' in s:
    s = sub(s, "const MR_FIRST = !!MAP_READY && " + T('nomapfirst') + ";", "const MR_FIRST = !!MAP_READY;"); s = sub(s, "?nomapfirst = as v2.94", "false = as v2.94")
    s = sub(s, "const MR_SWAP = !!MAP_READY && " + T('nomapswap') + ";", "const MR_SWAP = !!MAP_READY;"); s = sub(s, "?nomapswap = as v2.91", "false = as v2.91")
    s = sub(s, "(CARD_KEEP on; ?nocardkeep = off)", "(CARD_KEEP)"); wr('src/js/gm-scenery.js', s)
s = rd('src/js/gm-prof.js')
if 'noflickfix' in s:
    for a, b in [("(TILE_KEEP; ?notilekeep = off)", "(TILE_KEEP)"), ("(LANE_AWARE; ?nolaneaware = off)", "(LANE_AWARE)"), ("'on (?noswipekeep = off)'", "'on'"), ("(SHOT_WARM; ?noshotwarm = off)", "(SHOT_WARM)"), ("shot: off (?noshotwarm)'", "shot: off'"), ("(GRAIN_IN; ?nograinin = off)", "(GRAIN_IN)"), ("(TINT_FAST on; ?notintfast = off)", "(TINT_FAST)"), ("(FLICK_FIX; ?noflickfix = off)", "(FLICK_FIX)"), ("(FLICK_FIX): off (?noflickfix)'", "(FLICK_FIX): off'")]: s = sub(s, a, b)
    wr('src/js/gm-prof.js', s)
s = rd('CLAUDE.md')
if 'OLD_LINKS' not in s:
    s = sub(s, "(`?nosigall` = signed by the build, as v2.78)", "(`SIG_ALL = false` = signed by the build, as v2.78)"); s = sub(s, "`?nograinin` = the old full-screen pass", "`null` = the old full-screen pass"); s = sub(s, "(was by `?maps` only since v2.91)", "(was by link only since v2.91)")
    s = s.rstrip('\n') + "\n- OLD_LINKS (Neil 1 Jan, v4.24): an off link (`?no...`) for something live is kept about a week, then deleted (the constant stays). `?nomaps` stays for good. The 17 from 29 Dec - 1 Jan are due about 8 Jan.\n"; wr('CLAUDE.md', s)
