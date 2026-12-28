#!/usr/bin/env python3
r"""v3.55 (Neil 28 Dec 14:54 "Could we add a percentage or some kind of loading circle or bar to the warming up page";
15:10 "I like B but it could be a bit thicker probably": option B, a bar under the label).
BOOT_BAR: a paper bar with a yellow fill under "Warming up...", 164 x 19 px. It follows the start-up's own stages (the
BOOT_MARKS: game script, builds, first draw, warm-up, each other course's opening hole, practice swing, settled,
rehearsed), and creeps a little between them so it never sits dead still. Only ever moves forward. Moved by a CSS
transition on a transform (two style writes a stage, no per-frame script). Hidden once full (a room rejoin's loader
shows no stale full bar). BOOT_BAR = false in the page = no bar, as v3.54.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def edit(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
JS = ("  (function () { var BOOT_BAR = true; /* BOOT_BAR (v3.55, Neil 28 Dec: option B, \"a bit thicker\"; tools/patches/v3_55_boot_bar.py): the loader's progress bar. window.__bp(stage) is called by BMARK (gm-course) with each start-up stage; the fill goes to that stage's share in .3 s, then creeps 5 more over 7 s; forward only. false = no bar */"
      " try { var b = document.querySelector('#boot .bbar'); if (!b) return; if (!BOOT_BAR) { b.style.display = 'none'; return; } var f = b.firstChild, tgt = 0, built = 0, tm = 0,"
      " M = { 'game script': 14, 'builds': 18, 'builds done': 26, 'first set-up': 30, 'first draw': 38, 'warm-up start': 42, 'dials baked': 48, 'physics warm': 54, 'all builds done': 86, 'practice swing': 90, 'settled, cover lifts': 95, 'rehearsed': 100, 'loader cap': 100 },"
      " put = function (p, s, e) { f.style.transition = 'transform ' + s + 's ' + e; f.style.transform = 'translateX(' + (p - 100) + '%)'; },"
      " go = function (p) { if (!(p > tgt)) return; clearTimeout(tm); if (p >= 100) { tgt = 100; put(100, .25, 'ease-out'); tm = setTimeout(function () { b.classList.add('full'); }, 700); return; } tgt = Math.min(99, p + 5); put(p, .3, 'ease-out'); tm = setTimeout(function () { put(tgt, 7, 'cubic-bezier(.1,.6,.3,1)'); }, 320); };"
      " window.__bp = function (k) { try { if (typeof k === 'number') return go(k); if (/ built\b/.test(k)) return go(Math.min(84, 54 + 6 * ++built)); if (M[k]) go(M[k]); } catch (e) {} }; go(4); } catch (e) {} })();\n")
CSS = "#boot .bbar{width:164px;height:19px;margin-top:6px;background:var(--paper);border:2.5px solid var(--ink);border-radius:11px 9px 11px 8px;box-shadow:2px 2px 0 var(--ink);overflow:hidden;box-sizing:border-box}#boot .bbar i{display:block;width:100%;height:100%;background:var(--sun);border-right:2.5px solid var(--ink);box-sizing:border-box;transform:translateX(-100%)}#boot .bbar.full{visibility:hidden} /* BOOT_BAR (v3.55) */\n"
edit('index.html', [
    ('<div class="bcap">Warming up…</div></div>', '<div class="bcap">Warming up…</div><div class="bbar" aria-hidden="true"><i></i></div></div>'),
    ("#boot .bcap{font:17px/1 var(--font-hand);", CSS + "#boot .bcap{font:17px/1 var(--font-hand);"),
    ("  (function () { var WARM_FIRST = true;", JS + "  (function () { var WARM_FIRST = true;"),
])
edit('js/gm-course.js', [("const BMARK = k => { try { (window.__BM || (window.__BM = [])).push([k, Math.round(performance.now())]); } catch (e) {} };",
    "const BMARK = k => { try { (window.__BM || (window.__BM = [])).push([k, Math.round(performance.now())]); if (window.__bp) window.__bp(k); /* BOOT_BAR (v3.55): the loader's bar follows the stages */ } catch (e) {} };")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.55: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.55'", h, count=1))
print('ok')
