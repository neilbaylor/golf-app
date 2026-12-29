#!/usr/bin/env python3
r"""v3.63 (Neil 28 Dec 20:49: "I think the warming up loader went backwards, let's always have it going forwards if
anywhere. And can it move smoother? Is it already transitioning?").
What it did (v3.55-v3.57): each start-up stage moved the fill to its share in .3 s, then it crept 5 more over 7 s and
stopped; the five "hole built" stages all arrive together at the end of the builds, so through the builds (3 s on the
tablet, the longest stretch the loader is up) the bar sat still and then jumped; and once full it was emptied 700 ms
later if the loader had gone, which on a slow device could land while the loader was still fading: the step backwards.
Now:
  1 after each stage the fill keeps creeping towards the NEXT stage's share (1.5 short of it), over 4-14 s by the size
    of the gap, slowing as it nears: it moves the whole time and never arrives before the real stage does;
  2 the "hole built" stages are no longer steps of their own (the creep covers the builds; "all builds done" is 86);
  3 the fill is emptied (for a room rejoin's plain label) only 3 s after it filled and only with the loader switched
    off, checked again each second while it is still on: never while it can be seen;
  4 forward only, as before: a stage behind where the creep is heading changes nothing.
Still a CSS transition on two transforms (no per-frame script).
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
if 'BOOT_BAR v3.63' not in s:
    a = s.index("var g = f.firstChild, B = document.getElementById('boot'), tgt = 0, built = 0, tm = 0,"); b = s.index("go(4); } catch (e) {} })();", a)
    N = ("var g = f.firstChild, B = document.getElementById('boot'), tgt = 0, tm = 0, /* BOOT_BAR v3.63 (tools/patches/v3_63_boot_bar_smooth.py): creeps towards the next stage the whole time; emptied only with the loader off; forward only */ "
         "V = [4, 14, 18, 26, 30, 38, 42, 48, 54, 86, 90, 95, 100], M = { 'game script': 14, 'builds': 18, 'builds done': 26, 'first set-up': 30, 'first draw': 38, 'warm-up start': 42, 'dials baked': 48, 'physics warm': 54, 'all builds done': 86, 'practice swing': 90, 'settled, cover lifts': 95, 'rehearsed': 100, 'loader cap': 100 }, "
         "put = function (p, s, e) { f.style.transition = g.style.transition = 'transform ' + s + 's ' + e; f.style.transform = 'translateX(' + (p - 100) + '%)'; g.style.transform = 'translateX(' + (100 - p) + '%)'; /* the white words slide back as their box slides in, so they stay put */ }, "
         "nxt = function (p) { for (var i = 0; i < V.length; i++) if (V[i] > p) return V[i]; return 100; }, "
         "empty = function (n) { tm = setTimeout(function () { if (!B.classList.contains('slow')) put(0, 0, 'linear'); else if (n < 8) empty(n + 1); }, n ? 1000 : 3000); }, "
         "go = function (p) { if (!(p > tgt)) return; clearTimeout(tm); if (p >= 100) { tgt = 100; put(100, .25, 'ease-out'); empty(0); return; } var c = Math.max(p, nxt(p) - 1.5), d = Math.max(4, Math.min(14, (c - p) * .5)); tgt = c; put(p, .3, 'ease-out'); tm = setTimeout(function () { put(c, d, 'cubic-bezier(.2,.5,.4,1)'); }, 320); }; "
         "window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (M[k]) go(M[k]); } catch (e) {} }; ")
    s = s[:a] + N + s[b:]
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.63: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.63'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
