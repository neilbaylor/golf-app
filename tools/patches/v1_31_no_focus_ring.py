# v1.31 NO_FOCUS_RING (Neil 17 Dec, desktop: "sometimes when using desktop i see a focus ring, can we get rid of all of those?"):
# the pink dashed button:focus-visible ring is gone, and no element draws a browser focus ring (outline) at all.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
H = 'src/index.html'
edit(H, "button:focus-visible{outline:3px dashed var(--pink);outline-offset:3px}",
        "*:focus,*:focus-visible{outline:none} /* v1.31 NO_FOCUS_RING (Neil 17 Dec: no focus rings anywhere; was button:focus-visible 3px dashed pink) */")
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.31'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
