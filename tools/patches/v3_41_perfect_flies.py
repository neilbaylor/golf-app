#!/usr/bin/env python3
"""v3.41 (Neil 27 Dec 20:24: 'if it says perfect I want it to fly perfect as well (or close). It's ok if that makes the
game slightly easier. I just meant don't make non perfect shots better with this change'): PERFECT_MORE now widens the
pure window itself, only for a swing with perfect tempo: a swipe within k (1.2: Neil 20:31, 'only a touch easier') x the pure window flies dead straight
and is PURE (stamp, verdict, flight). Every other swing is as v3.38: tempo not perfect keeps the old pure window, and a
swipe past k x the window curves by exactly what it did before. The v3.39 verdict-only clause goes. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, a, b):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, a[:60]; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
sub('js/gm-swing.js', "(pure || pinHigh || (PERFECT_MORE && Math.abs(sw.curveDeg) < pureW * PERFECT_MORE.k))) /* PERFECT_MORE: the verdict only */ ? 'perfect'", "(pure || pinHigh)) ? 'perfect'")
sub('js/gm-swing.js', "const pureW = pureWin(tight), pure = Math.abs(th) < pureW;", "const pureW = pureWin(tight), pure = Math.abs(th) < pureW || !!(PERFECT_MORE && tq === 'perfect' && Math.abs(th) < pureW * PERFECT_MORE.k) /* PERFECT_MORE (v3.41): with perfect tempo the pure window is k x wider, and the shot flies pure; any other swing as before */;")
p = os.path.join(R, 'js', 'gm-holes.js'); s = open(p, encoding='utf-8').read()
s2 = re.sub(r"const PERFECT_MORE = \{ k: [0-9.]+ \}; /\*.*?\*/", "const PERFECT_MORE = { k: 1.2 }; /* v3.41 (Neil 27 Dec, 'more perfect, not way more'; 'if it says perfect I want it to fly perfect'; 'don't make non perfect shots better'; 20:31 'only a touch easier to get perfect than before', so k 1.35 -> 1.2): with perfect tempo, a swipe within k x the pure window is PURE and flies straight. Other swings unchanged. null = as v3.38 */", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.41: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.41'", h, count=1))
print('ok')
