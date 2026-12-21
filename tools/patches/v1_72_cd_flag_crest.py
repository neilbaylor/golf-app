#!/usr/bin/env python3
"""v1.72 CD_FLAG_CREST (Clover Links, hidden: #countydown links only). Neil 21 Dec 09:17-10:31: his Clover Links crest, made oval like
Toronto Hunt's (option A: navy band, gold rings, 'CLOVER LINKS' / 'EST. 1889', the crown, clover and clubs a touch bigger and nudged up;
source tools/art/clover_links_crest.webp, 360x300 webp tools/countydown/clover_links_crest.webp); 10:24 '4 flag 2 sign', 10:32 a number too,
13:39 'Yes ship': its red flag carries the crest on a cream sticker oval (as the Hunt's flag) and the hole number, on the white pin; its tee
sign navy (#0e224e, white writing). CD_LOGO (countydown.js, and build_cd.py so a rebuild keeps it) is the crest.
CD_FLAG_CREST = false: as v1.71 (plain red flag, no number; slate sign). Idempotent."""
import base64, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
IDX, HO, SC, CD, BC = P('src', 'index.html'), P('src', 'js', 'gm-holes.js'), P('src', 'js', 'gm-scenery.js'), P('src', 'js', 'countydown.js'), P('tools', 'countydown', 'build_cd.py')
url = 'data:image/webp;base64,' + base64.b64encode(open(P('tools', 'countydown', 'clover_links_crest.webp'), 'rb').read()).decode()
edit(IDX, "const CD_SIGN = '#2f4a5c'; /* its tee sign's colour (stand-in: the placeholder crest's slate blue), white writing */",
     "const CD_FLAG_CREST = true; /* v1.72 (Neil 21 Dec 13:39 'Yes ship'): Clover Links' red flag carries its crest (CD_LOGO) on a cream sticker oval and the hole number, on the white pin; its tee sign navy. false = as v1.71 (a plain red flag, no number; the slate sign) */\nconst CD_SIGN = CD_FLAG_CREST ? '#0e224e' : '#2f4a5c'; /* its tee sign's colour (v1.72: navy, Neil's sign option 2; was the placeholder crest's slate blue), white writing */")
edit(IDX, "(CD_LOGO is a plain placeholder roundel)", "(CD_LOGO: Neil's Clover Links crest since v1.72)")
edit(HO, "return { img: im, w: 150, oval: false, white: false, col: CD_FLAG, plain: true }; }",
     "return CD_FLAG_CREST ? { img: im, w: 200, oval: true, white: false, col: CD_FLAG, plain: false, pinW: true } /* v1.72 CD_FLAG_CREST: the crest on a cream sticker oval + the number; pinW: the white pin */ : { img: im, w: 150, oval: false, white: false, col: CD_FLAG, plain: true }; }")
edit(SC, "const m = FLAG_ART && FLAG_ART.plain ? ptW :", "const m = FLAG_ART && (FLAG_ART.plain || FLAG_ART.pinW) ? ptW :")
s = open(CD, encoding='utf-8').read()
if url not in s:
    s2 = re.sub(r"const CD_LOGO = '[^']*'; /\*[^*]*\*/", lambda m: "const CD_LOGO = '" + url + "'; /* Neil's Clover Links crest (v1.72; tools/art/clover_links_crest.webp) */", s, count=1)
    assert s2 != s; open(CD, 'w', encoding='utf-8').write(s2)
edit(BC, "    crest = os.popen('python3 ' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crest_placeholder.py')).read().strip()",
     "    _cw = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clover_links_crest.webp')  # v1.72: Neil's Clover Links crest\n    crest = ('data:image/webp;base64,' + base64.b64encode(open(_cw, 'rb').read()).decode()) if os.path.exists(_cw) else os.popen('python3 ' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crest_placeholder.py')).read().strip()")
edit(BC, "/* a plain placeholder crest (tools/countydown/crest_placeholder.py) until Neil draws one */", "/* Neil's Clover Links crest (v1.72; tools/art/clover_links_crest.webp) */")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.72'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.72 CD_FLAG_CREST applied')
