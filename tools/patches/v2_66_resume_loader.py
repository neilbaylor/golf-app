#!/usr/bin/env python3
"""TOUR_RESUME's Continue shows the normal hole loader (Neil 24 Dec 19:49: '"Teeing off" cover? lets just show the normal hole loader'): once the event's course is the one on the home screen, the big
hole card (HOLELOAD.show: crest, Hole N, par and yards) goes up, the tour's screens close under it, the saved hole is built (it is never the home screen's own hole 1) and the card lifts as it starts."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/js/season.js'); s = open(P, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
edit("document.documentElement.classList.add('seaRound'); hidePanel(); nav = null; musNext = null; showScr(teeing(day));\n  const card = document.querySelector(`#courses .course[data-id=\"${cid}\"]`); try { if (card) card.click(); } catch (er) { console.error(er); }\n  const tq = Date.now(), begin = () => { try { BOOT.on = false;",
     "document.documentElement.classList.add('seaRound'); hidePanel(); nav = null; musNext = null; let ldr = false; /* (v2.66: no Teeing off cover: the hub stays till the hole card is up) */\n  const card = document.querySelector(`#courses .course[data-id=\"${cid}\"]`); try { if (card) card.click(); } catch (er) { console.error(er); }\n  const tq = Date.now(), begin = () => { try { if (ldr) HOLELOAD.hide(); BOOT.on = false;")
edit("if (HOLESYS.busy && Date.now() - tq < 20000) return setTimeout(go, 80); HOLESYS.go(cid, v.i, v.holes.slice(), begin, { pill: true }); }",
     "if ((HOLESYS.busy || CID !== cid) && Date.now() - tq < 20000) return setTimeout(go, 80); try { const h = CID === cid && HOLES[v.i - 1]; if (h) { HOLELOAD.show(h); ldr = true; seaMus(); close(); } else showScr(teeing(day)); } catch (er) { console.error(er); } /* v2.66 (Neil: 'lets just show the normal hole loader'): the big hole card, the tour's screens closed under it */ HOLESYS.go(cid, v.i, v.holes.slice(), begin, { pill: !ldr }); }")
edit("else { endLive(false); resume(); toast('The round didn\\'t start. Try again'); } try { hudPar(); } catch (er) {} } }, 150); }\nfunction finishDay() {",
     "else { try { if (ldr) HOLELOAD.hide(); } catch (er) {} endLive(false); resume(); toast('The round didn\\'t start. Try again'); } try { hudPar(); } catch (er) {} } }, 150); }\nfunction finishDay() {")
open(P, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.66: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.66'"))
print('RESUME_LOADER applied')
