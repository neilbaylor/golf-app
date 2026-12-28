#!/usr/bin/env python3
"""v3.39 (Neil 27 Dec: 'What does it take to get a perfect shot? I so rarely get them' ... 'I'd like more of them' ...
'Don't make the rest of the game easier just more perfect. Not way more'): PERFECT_MORE. Any swing but a putt is
called PERFECT (the proud golfer, the PERFECT sizzle on a long carry) when its tempo is in the perfect window and the
swipe is within 1.35x the pure window of straight (about 1.7 degrees where pure is 1.25), as well as when it is pure or
pin high as before. ONLY the verdict changes: the ball flies exactly as before (the pure window that straightens a
swipe, the power snap and the tempo windows are untouched; a near-pure swipe still curves by its own small amount and
gets no PURE stamp). PERFECT_MORE = null: as v3.38. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, a, b):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, a[:60]; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
sub('js/gm-holes.js', "const HARDER = { pure: .85, tempo: .93, cup: .85, cupOff: .022 };", "const PERFECT_MORE = { k: 1.35 }; /* v3.39 (Neil 27 Dec, 'more perfect, not way more, don't make the rest easier'): a swing with perfect tempo is called PERFECT when its swipe is within k x the pure window of straight; the verdict only, the flight is as before. null = as v3.38 */\nconst HARDER = { pure: .85, tempo: .93, cup: .85, cupOff: .022 };")
sub('js/gm-swing.js', "  G.mood = (tq === 'perfect' && (pure || pinHigh)) ? 'perfect'", "  G.mood = (tq === 'perfect' && (pure || pinHigh || (PERFECT_MORE && Math.abs(sw.curveDeg) < pureW * PERFECT_MORE.k))) /* PERFECT_MORE: the verdict only */ ? 'perfect'")
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.39: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.39'", h, count=1))
print('ok')
