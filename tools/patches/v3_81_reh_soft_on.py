#!/usr/bin/env python3
r"""v3.81: two test links on for everyone (Neil 29 Dec 14:07, "Tutreh feels good anecdotally. I think soft skip too. Turn them
both on"): TUT_REH (v3.79: the tutorial's first spotlight rehearsed, nearly invisible, before the welcome card; ?notutreh =
off) and TAP_SOFT (v3.80: a skipped camera glide takes longer the more there is left to turn or travel; ?nosoftskip = off).
The rehearsal runs once a page (Do it again comes straight up), and ?prof's line shows only when it ran. Idempotent."""
import re, os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = lambda c: json.dumps(c)[1:-1]
def sub(p, a, b):
    s = rd(p)
    if b in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:80]); wr(p, s.replace(a, b))
sub('js/gm-flags.js', "const TUT_REH = /[?&]tutreh\\b/.test(location.search) ? {", "const TUT_REH = !/[?&]notutreh\\b/.test(location.search) ? {")
sub('js/gm-flags.js', "/* ?tutreh test link (v3.79, Neil 29 Dec 13:21;", "/* on for everyone since v3.81 (Neil 29 Dec 14:07; ?notutreh = off) (v3.79, Neil 29 Dec 13:21;")
sub('js/gm-shot.js', "const TAP_SOFT = { on: /[?&]softskip\\b/.test(location.search),", "const TAP_SOFT = { on: !/[?&]nosoftskip\\b/.test(location.search),")
sub('js/gm-shot.js', "/* ?softskip test link (v3.80, Neil 29 Dec 13:29;", "/* on for everyone since v3.81 (Neil 29 Dec 14:07; ?nosoftskip = off) (v3.80, Neil 29 Dec 13:29;")
sub('js/tut.js', E("if (RH.st === 9) return true;"), E("if (RH.st === 9 || (!RH.st && window.__tutReh)) return true; /* (once a page) */"))
sub('js/gm-prof.js', "if (TUT_REH) { const q = window.__tutReh; L.push('');", "if (TUT_REH && window.__tutReh) { const q = window.__tutReh; L.push('');")
sub('js/gm-prof.js', "tutorial spotlight rehearsed (?tutreh): ", "tutorial spotlight rehearsed (TUT_REH; ?notutreh = off): ")
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.81: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.81'", h, count=1))
