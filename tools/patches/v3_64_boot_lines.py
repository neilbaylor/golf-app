#!/usr/bin/env python3
r"""v3.64 (Neil 28 Dec 21:23: "Do: Putting on Shoes / Walking to the first tee / Asking the course record", from the
brainstorm of what the loader could say other than "Warming up"; I had suggested changing the line as the bar fills).
BOOT_LINES: the loader's bar-label says, in turn, "Putting on shoes...", "Walking to the first tee...",
"Asking the course record...". The second comes 0.9 s after the physics warm-up (about 60% of the bar), the third when
the other courses' opening holes are built (86%); each line stays at least 1.1 s, and they only ever go forward. A
device that loads fast sees the first line only. The pill has one width for all three (min 200 px of words), so it
does not jump as the words change. Once the loader has gone the label goes back to the first line with the fill.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
def sub(a, b, n=1):
    global s
    if b in s: return
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
sub('<span class="bct">Warming up…</span><span class="bcf" aria-hidden="true"><span class="bct">Warming up…</span></span>',
    '<span class="bct">Putting on shoes…</span><span class="bcf" aria-hidden="true"><span class="bct">Putting on shoes…</span></span>')
sub("font-size:18px;padding:2px 24px 5px;min-width:150px;text-align:center;margin-top:0}", "font-size:18px;padding:2px 24px 5px;min-width:200px;white-space:nowrap;text-align:center;margin-top:0}")
sub("empty = function (n) { tm = setTimeout(function () { if (!B.classList.contains('slow')) put(0, 0, 'linear'); else if (n < 8) empty(n + 1); }, n ? 1000 : 3000); }, ",
    "T = ['Putting on shoes…', 'Walking to the first tee…', 'Asking the course record…'], ti = 0, want = 0, t1 = performance.now(), tt = 0, /* BOOT_LINES (v3.64, Neil 28 Dec 21:23; tools/patches/v3_64_boot_lines.py): the label's three lines, forward only, each at least 1.1 s */ "
    "say = function (i) { ti = i; t1 = performance.now(); var q = B.querySelectorAll('.bct'); for (var j = 0; j < q.length; j++) q[j].textContent = T[i]; }, "
    "step = function () { if (tt || ti >= want) return; tt = setTimeout(function () { tt = 0; say(ti + 1); step(); }, Math.max(0, 1100 - (performance.now() - t1))); }, "
    "empty = function (n) { tm = setTimeout(function () { if (!B.classList.contains('slow')) { put(0, 0, 'linear'); clearTimeout(tt); tt = 0; want = 0; say(0); } else if (n < 8) empty(n + 1); }, n ? 1000 : 3000); }, ")
sub("window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (M[k]) go(M[k]); } catch (e) {} }; ",
    "window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (k === 'physics warm') setTimeout(function () { if (tgt < 100 && want < 1) { want = 1; step(); } }, 900); else if (k === 'all builds done' && want < 2) { want = 2; step(); } if (M[k]) go(M[k]); } catch (e) {} }; ")
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.64: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.64'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
