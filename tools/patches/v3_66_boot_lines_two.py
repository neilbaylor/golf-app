#!/usr/bin/env python3
r"""v3.66 (Neil 28 Dec 21:41: "On my phone it's so fast I only see the first two message"; 22:02: "If we only show two
is possible to show Walking to the first tee... / Asking the course record...").
The loader cannot know ahead how long this load will take, but the last one on this device is a good guide. Each load
now notes (localStorage tp_bl) when the physics warm-up, the other courses' builds and the end of loading came. The
next load works out from that whether the third line would have had 0.6 s on screen; if not it starts on
"Walking to the first tee..." and goes to "Asking the course record..." where the second line used to come (0.9 s
after the physics warm-up), so a fast device sees the last two lines, not the first two. A first visit (nothing
noted yet) and a slow device still get all three. Each line still stays at least 1.1 s, forward only.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
def sub(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
sub("ti = 0, want = 0, t1 = performance.now(), tt = 0, ",
    "ti = 0, want = 0, t1 = performance.now(), tt = 0, L0 = 0, tp = 0, tb = 0, /* v3.66 (tools/patches/v3_66_boot_lines_two.py): L0 = 1 when the last load on this device (tp_bl: physics warm, builds done, end; ms) was too quick for the third line to get .6 s: then the lines start at the second, so a fast load shows the last two */ ")
sub("empty = function (n) { tm = setTimeout(function () { if (!B.classList.contains('slow')) { put(0, 0, 'linear'); clearTimeout(tt); tt = 0; want = 0; say(0); }",
    "empty = function (n) { tm = setTimeout(function () { if (!B.classList.contains('slow')) { put(0, 0, 'linear'); clearTimeout(tt); tt = 0; want = L0; say(L0); }")
sub("if (p >= 100) { tgt = 100; put(100, .25, 'ease-out'); empty(0); return; }",
    "if (p >= 100) { tgt = 100; put(100, .25, 'ease-out'); empty(0); try { if (tp && tb) localStorage.setItem('tp_bl', JSON.stringify([Math.round(tp), Math.round(tb), Math.round(performance.now())])); } catch (e) {} return; }")
sub("if (k === 'physics warm') setTimeout(function () { if (tgt < 100 && want < 1) { want = 1; step(); } }, 900); else if (k === 'all builds done' && want < 2) { want = 2; step(); }",
    "if (k === 'physics warm') { tp = performance.now(); setTimeout(function () { if (tgt < 100 && want < 1 + L0) { want = 1 + L0; step(); } }, 900); } else if (k === 'all builds done') { tb = performance.now(); if (want < 2) { want = 2; step(); } }")
sub("window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (k === 'physics warm') { tp",
    "try { var r = JSON.parse(localStorage.getItem('tp_bl') || 'null'); if (r && r.length === 3) { var a2 = Math.max(r[0] + 900, 1100), a3 = Math.max(r[1], a2 + 1100); if (r[2] - a3 < 600) { L0 = 1; want = 1; say(1); } } } catch (e) {} window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (k === 'physics warm') { tp")
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.66: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.66'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
