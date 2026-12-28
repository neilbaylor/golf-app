#!/usr/bin/env python3
r"""v3.57 (Neil 28 Dec 15:21 "maybe warming up is just written inside the bar? And it fills and changes the font color as
it grows"; 15:32 "Let's try 3": pink fill, white words).
The loader's label IS the bar now (v3.55's separate bar under it is gone): a bigger paper pill, "Warming up..." in
dark ink; a pink (#ff5fa2) fill grows across it from the left with a dark edge, and the words under the fill show
white. Two layers of the same words: the top one (white on pink) sits in a clip box that slides in, with its words
slid back by the same amount so they stay put (two transforms on the same transition: no per-frame script, no layout).
Progress as v3.55 (the start-up's stages, a slow creep between them, forward only). Once full and the loader is gone
the fill is emptied, so a room rejoin's loader shows the plain label. CAP_FONT_WAIT (v3.54) now hides only the words.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
def sub(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
sub('<div class="bcap">Warming up…</div><div class="bbar" aria-hidden="true"><i></i></div></div>',
    '<div class="bcap"><span class="bct">Warming up…</span><span class="bcf" aria-hidden="true"><span class="bct">Warming up…</span></span></div></div>')
a0 = s.find('#boot .bbar{'); 
if a0 >= 0:
    a1 = s.index('/* BOOT_BAR (v3.55) */\n', a0) + len('/* BOOT_BAR (v3.55) */\n')
    s = s[:a0] + "#boot .ldr .bcap{position:relative;overflow:hidden;font-size:20px;padding:6px 24px 9px;min-width:150px;text-align:center;margin-top:2px}#boot .bcf{position:absolute;inset:0;overflow:hidden;background:#ff5fa2;color:#fff;transform:translateX(-100%)}#boot .bcf::after{content:\"\";position:absolute;top:0;bottom:0;right:0;width:2.5px;background:var(--ink)}#boot .bcf .bct{position:absolute;inset:0;padding:6px 24px 9px;text-align:center;transform:translateX(100%)} /* BOOT_BAR (v3.57: the label is the bar; pink fill, white words) */\n" + s[a1:]
sub("html.bcWait #boot .bcap{visibility:hidden}", "html.bcWait #boot .bct{visibility:hidden}")
sub("var b = document.querySelector('#boot .bbar'); if (!b) return; if (!BOOT_BAR) { b.style.display = 'none'; return; } var f = b.firstChild, tgt",
    "var f = document.querySelector('#boot .bcf'); if (!f) return; if (!BOOT_BAR) { f.style.display = 'none'; return; } var g = f.firstChild, B = document.getElementById('boot'), tgt")
sub("put = function (p, s, e) { f.style.transition = 'transform ' + s + 's ' + e; f.style.transform = 'translateX(' + (p - 100) + '%)'; }",
    "put = function (p, s, e) { f.style.transition = g.style.transition = 'transform ' + s + 's ' + e; f.style.transform = 'translateX(' + (p - 100) + '%)'; g.style.transform = 'translateX(' + (100 - p) + '%)'; /* v3.57: the white words slide back as their box slides in, so they stay put */ }")
sub("tm = setTimeout(function () { b.classList.add('full'); }, 700);", "tm = setTimeout(function () { if (!B.classList.contains('slow')) put(0, 0, 'linear'); /* v3.57: emptied once the loader is gone (a room rejoin shows the plain label) */ }, 700);")
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.57: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.57'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
