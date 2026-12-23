#!/usr/bin/env python3
"""NO_SIGNAL (Neil 23 Dec 08:04: 'we need to handle this edge case of hole not downloaded yet but it should almost never show'): the between-holes pill says 'No signal' in place of the hole's par and yards while the hole it
waits for has its data still to come (LATER_DATA) and there's no signal, or the download has failed; back to par and yards, and the hole in by itself, when it's through. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
H, L = 'src/js/gm-holes.js', 'src/js/gm-loop.js'
edit(H, "function ltrWait(cid, n) {", "const ltrOut = (cid, n) => { if (ltrHas(cid, n)) return false; const S = LTR.st[cid]; return navigator.onLine === false || !!(S && S.n); }; /* NO_SIGNAL: hole n waits for data that can't come now (offline, or its last try failed) */\nfunction ltrWait(cid, n) {")
edit(L, "bar = el.querySelector('s'), hp = el.querySelector('.hpl'); let to = 0;", "bar = el.querySelector('s'), hp = el.querySelector('.hpl'), sub = el.querySelector('.hr span'); let to = 0, was = null; /* was: the line 'No signal' stands in for */")
edit(L, "return { show(home, h) { el.classList.toggle('home', !!home); if (h) {", "return { net(out) { if (out === (was !== null)) return; if (out) { was = sub.textContent; sub.textContent = 'No signal'; } else { sub.textContent = was; was = null; } }, /* NO_SIGNAL */ show(home, h) { was = null; el.classList.toggle('home', !!home); if (h) {")
edit(L, "    if (want && want.HD.ready && now >= (want.at || 0)", "    if (want && want.pill) PILL.net(!want.HD.ready && ltrOut(want.HD.cid, want.HD.i)); /* NO_SIGNAL */\n    if (want && want.HD.ready && now >= (want.at || 0)")
edit(H, "Math.min(30000, 750 * Math.pow(2, S.n))", "Math.min(LTR.need === cid ? 6000 : 30000, 750 * Math.pow(2, S.n)) /* NO_SIGNAL: a hole someone may be waiting for: every 6 s at most */")
edit(H, "if (ltrHas(cid, n)) return false; LTR.need = cid; ltrLoad(cid); return true; }", "if (ltrHas(cid, n)) return false; if (LTR.need !== cid) { LTR.need = cid; if (LTR.st[cid]) LTR.st[cid].next = 0; } ltrLoad(cid); return true; }")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.29'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('NO_SIGNAL applied')
