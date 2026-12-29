#!/usr/bin/env python3
r"""v3.88: the tutorial overlay's rehearsal (TUT_REH, v3.79 / v3.81) is taken out. It was built for the hitch as the first
spotlight comes in; the cause was the trees' fade copies (FADE_WARM, v3.82). Neil's M4 Max ?prof runs 29 Dec 17:44 / 17:46
(v3.87, nothing kept in the browser): the fly-over's worst gap 17 ms with the rehearsal, 25 ms without it (?notutreh, at the
hole swap, not at the spotlight), against 217 ms on v3.77; and he found it smooth. It held the welcome card back (0.2 s on
his desktop, up to 2 s on a slow device). dimWarm (v3.22) runs again, as before v3.79. The ?notutreh link goes. Idempotent."""
import re, os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = lambda c: json.dumps(c)[1:-1]
s = rd('js/gm-flags.js'); s2 = re.sub(r"const TUT_REH = .*\n", "", s, count=1)
if s2 != s: wr('js/gm-flags.js', s2)
s = rd('js/gm-prof.js'); s2 = re.sub(r"    if \(TUT_REH && window\.__tutReh\) \{.*/\* TUT_REH \*/\n", "", s, count=1)
if s2 != s: wr('js/gm-prof.js', s2)
t = rd('js/tut.js'); o = t
if 'TUT_REH' in t:
    i, j = t.index(E("  const RH = { st: 0 }; function rehearse(now) {")), t.index(E("  function card(html, wire) {")); assert 0 < i < j < i + 9000; t = t[:i] + t[j:]
    for a, b in [("  function dim(lit, reh) { undim();", "  function dim(lit) { undim();"),
                 ("w.style.opacity = reh || '1'; }); } /* TUT_SNAPPY: the spotlight eases in (reh: TUT_REH's opacity) */", "w.style.opacity = '1'; }); } /* TUT_SNAPPY: the spotlight eases in */"),
                 ("if (TUT_DIM_LEAN && !dimWarm.d && !(typeof TUT_REH !== 'undefined' && TUT_REH)) dimWarm();", "if (TUT_DIM_LEAN && !dimWarm.d) dimWarm();"),
                 ("if (typeof TUT_REH !== 'undefined' && TUT_REH && !tutW && !rehearse(now)) return; /* TUT_REH */ if (!tutW", "if (!tutW")]:
        assert t.count(E(a)) == 1, (t.count(E(a)), a[:70]); t = t.replace(E(a), E(b))
    for w in ('TUT_REH', 'rehearse(', 'rehOff', '__tutReh', 'RH.'): assert w not in t, w
    wr('js/tut.js', t)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.88: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.88'", h, count=1))
