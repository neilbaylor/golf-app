# v1.39 PAYDAY_STING (Neil 17 Dec: "I don't like the sting that plays on the payday screen. Let's just play the regular tour music there"):
# the payday screen asks for no sting, so the tour's own song (the hub's) carries on. true = as v1.38.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
P = 'src/js/season.js'
edit(P, "function scrPayday() { musSt = 'payday';",
        "const PAYDAY_STING = false; /* v1.39 (Neil 17 Dec): no sting on payday, the tour's music plays on. true = as v1.38 */\nfunction scrPayday() { musSt = PAYDAY_STING ? 'payday' : null;")
H = 'src/index.html'
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.39'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
