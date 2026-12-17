# v1.34 TK_NOSELF (Neil 17 Dec: "I got a TPTV update about myself. That shouldn't happen"): the TPTV ticker no longer reports
# your own moves (you take / join the lead, the outright lead, you climb into the top 3). Lines about the others stay:
# someone passing you for the lead, a new outright leader. false = as v1.33.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
P = 'src/js/season.js'
edit(P, "let tkPend = null, tkHole = '', tkObs = null;",
        "let tkPend = null, tkHole = '', tkObs = null; const TK_NOSELF = true; /* v1.34 TK_NOSELF (Neil 17 Dec: \"I got a TPTV update about myself. That shouldn't happen\"): no ticker line about your own moves; lines about the others stay. false = as v1.33 */")
edit(P, "  if (me.pos === 1 && was.pos !== 1) msg = `${S.name}", "  if (!TK_NOSELF && me.pos === 1 && was.pos !== 1) msg = `${S.name}")
edit(P, "  else if (me.pos === 1 && was.pos === 1 && before.filter", "  else if (!TK_NOSELF && me.pos === 1 && was.pos === 1 && before.filter")
edit(P, "  else if (me.pos <= 3 && was.pos > 3) msg = `${S.name} climbs", "  else if (!TK_NOSELF && me.pos <= 3 && was.pos > 3) msg = `${S.name} climbs")
H = 'src/index.html'
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.34'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
