# v1.24: the TPTV ticker sinks 10px as it fades out (was a 10px rise), and comes in 150 ms later (800 -> 950 ms after the card)
import re
P = 'src/js/season.js'
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
edit(P, ".seaTk.out{opacity:0;transform:translateY(-10px)} /* v1.12: out the same way: a fade and a small rise */",
        ".seaTk.out{opacity:0;transform:translateY(10px)} /* v1.24: out with a fade and a small drop (v1.12 rose) */")
edit(P, "}, 800); } /* (v1.14b: 650 -> 800) */", "}, 950); } /* (v1.14b: 650 -> 800; v1.24: 950) */")
H = 'src/index.html'
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.24'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
