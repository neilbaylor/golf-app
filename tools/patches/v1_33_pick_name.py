# v1.33 (Neil 17 Dec: "The name in the player card should always match what's in the text box"): on New Tour, picking a golfer
# drew the card with the box's OLD name and only then swapped a golfer's name in the box (Marsh in the box, PIGGY on the card).
# The box is updated first now, then the card is drawn from it.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
P = 'src/js/season.js'
edit(P, "const pc = root.querySelector('.sea-pc'), nmi = root.querySelector('#seaNm'); if (pc) pcSet(pc, w, nmi && nmi.value); /* (v0.02; v0.27: pcSet) */ const i = root.querySelector('#seaNm'); if (i && (!i.value.trim() || roster().some(x => cname(x) === i.value.trim()))) i.value = cname(w); },",
        "const i = root.querySelector('#seaNm'); if (i && (!i.value.trim() || roster().some(x => cname(x) === i.value.trim()))) i.value = cname(w); const pc = root.querySelector('.sea-pc'); if (pc) pcSet(pc, w, i && i.value); /* (v0.02; v0.27: pcSet; v1.33: the box first, then the card from it) */ },")
H = 'src/index.html'
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.33'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
