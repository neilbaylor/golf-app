# v1.25: less room under the shot card's lie-cost line (Neil 16 Dec: "a bit too much padding under lie cost subtitle"): 12px -> 8px
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
H = 'src/index.html'
edit(H, "margin:-4px 0 12px} /* (v1.19: more room below, was 4px) */", "margin:-4px 0 8px} /* (v1.19: more room below, was 4px; v1.25: 12 -> 8px) */")
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.25'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
