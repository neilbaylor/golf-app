"""home perf (13 Dec): TITLE_PIN_IW. TITLE_PIN's frame loop (an inline script, started before the game's own) read innerWidth first thing every
refresh, for the whole session (home and rounds). In Chrome reading innerWidth brings the page's style up to date, so every refresh paid a style
recalc before the game's frame had written anything, and a second one after it (traced: 'UpdateLayoutTree <- tick' once a refresh in a round;
Neil's v950 tablet ?prof: tick:1421 the 2nd most sampled function). The width is now noted on 'resize' (which the browser fires before that
frame's callbacks), so the loop compares with the noted width and reads no layout unless it pins the title (home, as before). Same checks,
same values, the same frame. Nothing on screen changes.
Usage: python3 title_pin_iw.py [repo root]"""
import pathlib, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "var y0 = null, off = 0, w0 = innerWidth, H0 = document.documentElement, lob = null,",
 "var TITLE_PIN_IW = true; /* TITLE_PIN_IW (home perf, 13 Dec): the window's width noted on resize (fired before that frame's callbacks), so the loop's rotation check reads no layout: reading innerWidth made the style recalc every refresh, in rounds too. false = as v985 */ var iw = innerWidth; if (TITLE_PIN_IW) addEventListener('resize', function () { iw = innerWidth; });\n"
 "    var y0 = null, off = 0, w0 = innerWidth, H0 = document.documentElement, lob = null,")
edit(P, "tick = function () { try { if (innerWidth !== w0) { w0 = innerWidth; y0 = null;",
 "tick = function () { try { var W = TITLE_PIN_IW ? iw : innerWidth; /* TITLE_PIN_IW */ if (W !== w0) { w0 = W; y0 = null;")
