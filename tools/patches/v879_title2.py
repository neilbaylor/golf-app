# v879 (Neil 12 Dec 00:06: "why would those things affect the title? maybe just position absolute it"): the splash title sits in #boot's flex
# column, which stretches to fill the screen, so any height change below it (the course card, the safe areas arriving, vh spacing) moved it.
# TITLE_PIN: once the title is first shown, it is held where it appeared (a translate cancels any later shift from the layout under it);
# only a change of screen width (rotation) lets it settle again. The flex layout itself is unchanged. false = as v878
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = "  <script>(function () { var b = document.getElementById('boot'), t = document.getElementById('bootTitle'), ok = function () { b.classList.add('fontOk'); };"
assert s.count(old) == 1
pin = ("  <script>(function () { var TITLE_PIN = true; if (!TITLE_PIN) return; /* TITLE_PIN (v879) */ var b = document.getElementById('boot'), t = document.getElementById('bootTitle'); if (!b || !t || !window.requestAnimationFrame) return;\n"
       "    var y0 = null, off = 0, w0 = innerWidth, tick = function () { try { if (innerWidth !== w0) { w0 = innerWidth; y0 = null; off = 0; t.style.translate = ''; } /* rotated: settle again */\n"
       "      if (b.classList.contains('fontOk') && !b.classList.contains('done')) { var y = t.getBoundingClientRect().top - off; if (y0 === null) y0 = y; var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} requestAnimationFrame(tick); };\n"
       "    requestAnimationFrame(tick); if (window.ResizeObserver) { var fix = function () { try { if (b.classList.contains('fontOk') && !b.classList.contains('done') && y0 !== null && innerWidth === w0) { var y = t.getBoundingClientRect().top - off, d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} }, ro = new ResizeObserver(fix); ro.observe(b); [].forEach.call(b.children, function (k) { ro.observe(k); }); new MutationObserver(function () { [].forEach.call(b.children, function (k) { ro.observe(k); }); fix(); }).observe(b, { childList: true, attributes: true, attributeFilter: ['class'] }); } /* (a layout change under it is cancelled before that frame is drawn) */ })();</script>\n")
s = s.replace(old, pin + old)
if "BUILD = 'v878'" in s: s = s.replace("BUILD = 'v878'", "BUILD = 'v879'")
f.write_text(s)
print('title pin in')
# CO_SKEL fix (Neil 12 Dec 00:09: the stand-in card's name, holes line and chips showed on the splash in a fresh private tab): visibility:hidden on the
# stand-in is overridden by the card's own "visibility:visible" on its current course; it's transparent instead (opacity 0, which nothing inside can undo)
f = R / 'index.html'; s = f.read_text()
old = "var hv = ' aria-hidden=\"true\" style=\"visibility:hidden\"'"
assert s.count(old) == 1, s.count(old)
f.write_text(s.replace(old, "var hv = ' aria-hidden=\"true\" style=\"visibility:hidden;opacity:0;pointer-events:none\"'"))
