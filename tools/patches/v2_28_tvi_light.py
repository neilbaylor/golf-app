#!/usr/bin/env python3
"""TVI_LIGHT (Neil 22 Dec 23:25: the TPTV intro into Chip and Fern 'is good ... but we can improve its perf'): the same pictures, less work. Traced at 4x CPU: the studio (hidden behind the intro for 1.6 s) was drawn whole on
the intro's first frame, and Chip and Fern's idle moves (heads, brows, lids, the mic: SVG parts, redrawn on the page's thread) ran every frame behind it and while they rise. Now the studio is drawn once the bar and
the logo are in (show ms: nothing moves then), their idle starts when they've sat down, and the two halves that split are plain tilted panels (a solid colour, no clip path and no full-screen picture each).
null = as v2.27. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/season.js'
edit(S, "function tviLand(sc, tv) {", "const TVI_LIGHT = { show: 800 }; /* TVI_LIGHT (Neil 22 Dec): the studio behind the TPTV intro drawn show ms in (when nothing moves), Chip and Fern's idle from when they've sat down, the split's halves as plain panels. null = as v2.27 */\nfunction tviLand(sc, tv) {")
edit(S, "  const half = up => { const q = document.createElement('div'), m = g", "  const half = TVI_LIGHT ? up => { const q = document.createElement('div'), w = W * 1.5, h = H * .75, y = up ? H / 2 - h : H / 2 - 1; q.style.cssText = `position:absolute;left:${(W - w) / 2}px;width:${w}px;top:${y}px;height:${h}px;background:#1d2a1a;will-change:transform;transform-origin:50% ${up ? '100%' : '1px'}`; tv.insertBefore(q, tv.firstChild); /* (the same slanted edge: 4 degrees through the middle) */\n    q.animate([{ transform: 'rotate(-4deg)' }, { transform: `translate(${(up ? .05 : -.05) * 1.24 * W}px,${(up ? -.62 : .62) * 1.12 * H}px) rotate(-4deg)` }], { duration: TVI_LAND.split, delay: 90, easing: ez, fill: 'both' }); } : up => { const q = document.createElement('div'), m = g")
edit(S, "const tv = root.querySelector('.sea-booth .sea-tvi'), done = () => { clearTimeout(tvTO);", "const tv = root.querySelector('.sea-booth .sea-tvi'), sc = tv && tv.closest('.sea-booth'), lite = c => { if (sc) sc.classList.remove(...c); }; if (TVI_LIGHT) { setTimeout(lite, TVI_LIGHT.show, ['tvw']); setTimeout(lite, SEA_TVI.ms + (TVI_LAND ? TVI_LAND.ms : 420) + 80, ['tvw', 'tvp']); } const done = () => { clearTimeout(tvTO); if (TVI_LIGHT) { lite(['tvw']); setTimeout(lite, (TVI_LAND ? TVI_LAND.ms : 420) + 60, ['tvp']); } /* TVI_LIGHT */")
edit(S, "  return `<div class=\"sea-scr sea-booth\">${SEA_TVI && !matchMedia('(prefers-reduced-motion: reduce)').matches ?", "  return `<div class=\"sea-scr sea-booth${TVI_LIGHT && SEA_TVI && !matchMedia('(prefers-reduced-motion: reduce)').matches ? ' tvw tvp' : ''}\">${SEA_TVI && !matchMedia('(prefers-reduced-motion: reduce)').matches ?")
edit(S, "#season .sea-tvi.out{clip-path:inset(0 0 100% 0)}", "#season .sea-tvi.out{clip-path:inset(0 0 100% 0)}#season .sea-booth.tvw>:not(.sea-tvi){visibility:hidden}#season .sea-booth.tvp .sea-room *{animation-play-state:paused!important} /* TVI_LIGHT */")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.28'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('TVI_LIGHT applied')
