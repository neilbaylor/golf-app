#!/usr/bin/env python3
"""v1.77 LBX_TAP (Neil 21 Dec 15:09: 'Closing the leaderboard modal with the x in tour hub opens the money list'): LBX_FAST (v1.46) takes the
board away on the X's pointerup, and the tap's own click, sent just after, then landed on whatever was under the X (the hub's Money List
button). The tour's click handler now ignores a click within LBX_TAP ms of the X closing the board. LBX_TAP = 0: as v1.76. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, SE, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'js', 'season.js'), P('src', 'index.html')
edit(FL, "const LBX_FAST = true;", "const LBX_TAP = 400; /* v1.77 (Neil 21 Dec 15:09: the board's X opened the money list): ms after the X closes the tour hub's board in which that tap's own click, now over the hub, does nothing. 0 = as v1.76 */\nconst LBX_FAST = true;")
edit(SE, "x.addEventListener('pointerup', ev => { ev.stopPropagation(); lbClose(true); });", "x.addEventListener('pointerup', ev => { ev.stopPropagation(); root._lbxAt = performance.now(); /* LBX_TAP */ lbClose(true); });")
edit(SE, "root.addEventListener('click', e => { const b = e.target.closest('[data-go]');", "root.addEventListener('click', e => { if (LBX_TAP && root._lbxAt && performance.now() - root._lbxAt < LBX_TAP) { root._lbxAt = 0; e.preventDefault(); return; } /* LBX_TAP: the X's own click, now over the hub */ const b = e.target.closest('[data-go]');")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.77'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.77 LBX_TAP applied')
