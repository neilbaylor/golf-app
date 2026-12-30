#!/usr/bin/env python3
r"""v3.90 (Neil 29 Dec 19:56-19:58). Idempotent.
1. ?sparse: INST_SPARSE (v913, off since v924) back as a test link, off without it, on every device (Neil: not sure it made the
   iPhone's Low Power Mode worse; test before deciding). Tablet v3.88 ?prof: ~200 KB in ~23 buffer sends a moving frame.
2. FLY_HOLD: the fly-over's clock waits for the new hole's first frames (the slow tablet's second frame after a hole change is
   45-67 ms, the third 22-56), so the camera starts from a standstill instead of a step ahead. Not on Play's own glide (PTX).
   ?noflyhold = as v3.88.
3. ?prab is out (tested on the tablet: .75 has fewer late frames, 4.4% against 7.2%; the scaler picks it by itself)."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(p, a, b, done):
    s = rd(p)
    if done in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:80]); wr(p, s.replace(a, b))
sub('js/gm-course.js', "const INST_SPARSE = null; /* v924", "const INST_SPARSE = /[?&]sparse\\b/.test(location.search) ? { gap: 32 } : null; /* v3.90: ?sparse = on, to be measured on Neil's tablet and iPhone */ /* v924", "const INST_SPARSE = /[?&]sparse")
sub('js/gm-scenery.js', "const FLY_SETTLE = true, FLY_SETTLE_MS = 1200;", "const FLY_HOLD = /[?&]noflyhold\\b/.test(location.search) ? 0 : 4; /* v3.90 FLY_HOLD: the fly-over's clock stands still for a new hole's first frames (its first draw is slow on a slow phone). 0 = off (?noflyhold) */\nconst FLY_SETTLE = true, FLY_SETTLE_MS = 1200;", "const FLY_HOLD =")
sub('js/gm-home.js', "    S.t += PLAY_TX ? dt * PTX.rate() : dt; const t = S.t, { C } = S;", "    if (S.fh > 0) { S.fh--; if (!(PLAY_TX && PTX.busy)) dt = 0; } /* FLY_HOLD */ S.t += PLAY_TX ? dt * PTX.rate() : dt; const t = S.t, { C } = S;", "/* FLY_HOLD */")
sub('js/gm-home.js', "    S = { t: 0, P, L, C, gy0, Ho,", "    S = { t: 0, fh: FLY_HOLD, P, L, C, gy0, Ho,", "fh: FLY_HOLD")
s = rd('js/gm-loop.js')
if 'PR_AB' in s:
    s, n = re.subn(r"const PR_AB = .*\n", "", s); assert n == 1
    i, j = s.index("function prabTick(now) {"), s.index("function scaler(now) {"); assert 0 < j - i < 1500; s = s[:i] + s[j:]
    a = "  if (PR_AB && !PR_FORCE) return prabTick(now); /* ?prab */\n"; assert s.count(a) == 1; s = s.replace(a, ""); assert 'PR_AB' not in s and 'prab' not in s; wr('js/gm-loop.js', s)
s = rd('js/gm-prof.js'); a = " + (PR_AB ? '; ?prab: ' + (PR_AB.n || 0) + ' swaps' : '') + "
if a in s: assert s.count(a) == 1; wr('js/gm-prof.js', s.replace(a, " + (INST_SPARSE ? '; ?sparse on' : '') + (FLY_HOLD ? '' : '; ?noflyhold') + "))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.90: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.90'", h, count=1))
