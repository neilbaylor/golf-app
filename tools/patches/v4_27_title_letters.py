#!/usr/bin/env python3
r"""v4.27 TITLE_LETTERS (Neil 1 Jan 22:20 "In the loading screen can we load the font first ... it would be cool to get tee party
title on the screen sooner. Sometimes now it's a bit delayed. I don't want to make loading slower"). The title waits, hidden, for
Luckiest Guy (17 KB), and that file was asked for 70 KB into the page, behind every game script. Now the title's own letters
(T e P a r t y) are in the page as a tiny cut of the same font, used by the splash title only, so there is nothing to download.
The two scripts that kept it hidden until the font was in (TITLE_FONT_WAIT, fontOk) are gone: their answers queued behind the
game's start-up, which was most of the delay. font-display: block = never a fallback face.
Same outlines and line metrics as the full font, so nothing moves. The cut is made here from fonts/ (fonttools). Idempotent."""
import re, os, io, glob, base64
from fontTools import subset
from fontTools.ttLib import TTFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
p = os.path.join(R, 'src', 'index.html'); s = o = open(p, encoding='utf-8').read()
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:90]); return s.replace(a, b)
if "'TP Title'" not in s:
    src = glob.glob(os.path.join(R, 'fonts', 'luckiest-guy-latin.*.woff2')); assert len(src) == 1
    f = TTFont(src[0]); op = subset.Options(); op.layout_features = []; op.hinting = False; op.name_IDs = []; op.notdef_outline = False; op.flavor = 'woff2'
    sb = subset.Subsetter(op); sb.populate(text='TePary t'); sb.subset(f); f.flavor = 'woff2'; f.recalcTimestamp = False; b = io.BytesIO(); f.save(b); d = base64.b64encode(b.getvalue()).decode(); print('title letters:', len(b.getvalue()), 'bytes')
    i = s.index("@font-face{font-family:'Luckiest Guy'"); s = s[:i] + "@font-face{font-family:'TP Title';font-weight:400;font-display:block;src:url(data:font/woff2;base64," + d + ") format('woff2')} /* TITLE_LETTERS (v4.27): the splash title's seven letters, cut from Luckiest Guy (tools/patches/v4_27_title_letters.py) */\n" + s[i:]
    s = one(s, "#boot .bt{position:relative;font:clamp(48px,15.5vw,62px)/1 var(--font-display);", "#boot .bt{position:relative;font:clamp(48px,15.5vw,62px)/1 'TP Title',var(--font-display);")
    # nothing to wait for any more: both holds on the title go (and the class each one set)
    i = s.index("  (function () { var TITLE_FONT_WAIT = true;"); j = s.index("})();\n", i) + 6; s = s[:i] + s[j:]
    for x, y in (("#boot .bt{transition:opacity .18s ease-out}html.btWait #boot .bt{opacity:0;transition:none}", ""), ("if (b.classList.contains('fontOk') && !b.classList.contains('done') && !cov())", "if (!b.classList.contains('done') && !cov())"),
                 ("if (b.classList.contains('fontOk') && !b.classList.contains('done') && y0 !== null", "if (!b.classList.contains('done') && y0 !== null"), ("if (EV.on || rest || !b.classList.contains('fontOk') || b.classList.contains('done')", "if (EV.on || rest || b.classList.contains('done')"),
                 ("while the title moves, is covered or waits for its font)", "while the title moves or is covered)")):
        assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
    s = s.replace("html.bcWait #boot .bct{visibility:hidden} /* TITLE_FONT_WAIT */", "html.bcWait #boot .bct{visibility:hidden} /* CAP_FONT_WAIT */")
    i = s.index("  <script>(function () { var b = document.getElementById('boot'), t = document.getElementById('bootTitle'), ok = function () { b.classList.add('fontOk'); };"); j = s.index("</script>\n", i) + 10; s = s[:i] + s[j:]
    s, n = re.subn(r"#boot:not\(\.fontOk\) \.bt\{visibility:hidden\}\n?", "", s); assert n == 1
    assert 'btWait' not in s, [s[m.start()-60:m.start()+60] for m in re.finditer('btWait', s)]; assert 'fontOk' not in s, [s[m.start()-60:m.start()+60] for m in re.finditer('fontOk', s)]
if s != o: open(p, 'w', encoding='utf-8').write(s)
h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 4.27: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v4.27'", h, count=1))
