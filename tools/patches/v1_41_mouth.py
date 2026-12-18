# v1.41: MOUTH_FB (Neil 17 Dec, a screenshot of his HUD badge saying "GET IN THE HOLE!" on his iPhone: "The inside of Neil's character mouth is often skin
# color but I'd expect it to be black or teethy with his mouth open. Other characters I don't think have this issue but check them too.")
# Every golfer's open mouths are one path filled with a vertical gradient (url(#avMo) talk / shock, url(#avGr) grin, url(#avTe) the resting teeth,
# Mae's url(#avLp)): teeth, the dark mouth #4a1b1b, the tongue. In Chromium every state of every golfer, in game and at home, draws that way. The phone's
# shot is a paint with no fill at all: the grin's outline over the skin and stubble of the face picture. In WebKit a fill of url() alone paints nothing
# when the gradient doesn't apply; a fill of url() plus a colour paints that colour instead.
# Now each such fill also names its gradient's main colour: url(#avMo) #4a1b1b, url(#avGr) #4a1b1b, url(#avTe) #fffaf0, url(#avLp) #ec8a98.
# Where the gradient paints (always, in Chromium) not a pixel changes; where Safari drops it, the mouth is dark (or the resting teeth white), never skin.
# Neil's table (gm-scenery MOUTH) and his art's avMouth (index.html) here; the crew's tables and art in crew.js by tools/crew_integrate.py (MOUTH_FB).
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
H = 'src/index.html'
FB = {'avMo': '#4a1b1b', 'avGr': '#4a1b1b', 'avTe': '#fffaf0'}
s = open(S).read(); i = s.index("  let MOUTH = {\n    rest: ['M40.2 66.4"); j = s.index('\n  };', i)
tab = s[i:j]; tab2 = re.sub(r"'url\(#(av(?:Mo|Gr|Te))\)'", lambda m: "'url(#%s) %s'" % (m.group(1), FB[m.group(1)]), tab)
if tab2 != tab:
    assert tab.count("'url(#") == 7, tab.count("'url(#")
    edit(S, tab, tab2)
edit(S, "  let MOUTH = {\n    rest: ['M40.2 66.4", "  /* v1.41 MOUTH_FB: each gradient fill also names a solid colour, which WebKit paints when it drops the gradient (it painted nothing: skin showed in the open mouth) */\n  let MOUTH = {\n    rest: ['M40.2 66.4")
edit(H, '<path id="avMouth" d="M40.2 66.4 Q50 69.4 59.8 66.4 Q57.6 73.6 50 73.8 Q42.4 73.6 40.2 66.4Z" fill="url(#avTe)"',
     '<path id="avMouth" d="M40.2 66.4 Q50 69.4 59.8 66.4 Q57.6 73.6 50 73.8 Q42.4 73.6 40.2 66.4Z" fill="url(#avTe) #fffaf0"')
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.41'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
