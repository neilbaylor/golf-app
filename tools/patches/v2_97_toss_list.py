#!/usr/bin/env python3
"""v2.97 (Neil 25 Dec 21:22: on his Android tablet the end-of-hole card can only be thrown away by its header; on iPhone from anywhere). The card's shot list (.sc) had touch-action: pan-y always, so Chrome on Android
took an up/down drag that began on it as a scroll (pointercancel) even when the list has nothing to scroll; Safari doesn't. Now the list allows the browser's pan only while it really overflows (class scr, set when
the card is shown and at each press: no :has()); else the drag is the card's, as on iPhone. The multiplayer end-of-hole card (#mpCard, overflow:auto) had the same fault over its whole face: fixed the same way."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/index.html', "#result.final .sc{touch-action:pan-y}", "#result.final .sc{touch-action:none}#result.final .sc.scr{touch-action:pan-y} /* v2.97: only a list that scrolls; else its drags throw the card (Android took them as a scroll). none said on the list itself: it is a scroll container, so the card's own none does not reach into it */")
edit('src/js/gm-home.js', "function holeCard(L) {", "function scFit() { /* v2.97: the end-of-hole card's shot list is marked while it overflows (its CSS lets the browser scroll it only then) */ try { for (const s of [document.querySelector('#result .sc'), document.getElementById('mpCard')]) if (s && s.offsetParent !== null) s.classList.toggle('scr', s.scrollHeight > s.clientHeight + 2); } catch (e) {} } /* (the multiplayer card too: it is its own scroll container) */\nfunction holeCard(L) {")
edit('src/js/gm-home.js', "const sc = e.target.closest && e.target.closest('.sc'); if (sc && sc.scrollHeight > sc.clientHeight + 2) return null; return rs; }, tossHole);", "scFit(); /* v2.97 (for the next press, if the list's size changed) */ const sc = e.target.closest && e.target.closest('.sc'); if (sc && sc.scrollHeight > sc.clientHeight + 2) return null; return rs; }, tossHole);")
edit('src/js/gm-shot.js', "cardPut($('#resCard'), holed ? holeCard(G.log) : '', 'card'); /* (CARD_PREBUILD: same as innerHTML =) */", "cardPut($('#resCard'), holed ? holeCard(G.log) : '', 'card'); /* (CARD_PREBUILD: same as innerHTML =) */ if (holed) setTimeout(scFit, 500); /* v2.97 */")
# the multiplayer end-of-hole card: itself a scroll container (overflow:auto), so the page-wide pan-x pan-y applied and Android took every drag on it
edit('src/index.html', "#mpCard{position:absolute;", "#mpCard{touch-action:none}#mpCard.scr{touch-action:pan-y} /* v2.97 (scFit) */\n#mpCard{position:absolute;")
edit('src/js/gm-mp.js', "REC.fling(C, () => (C.hidden || !nx() ? null : C),", "REC.fling(C, () => { if (typeof scFit === 'function') scFit(); /* v2.97 */ return C.hidden || !nx() ? null : C; },")
edit('src/js/gm-mp.js', "function show(R) { const done = R.phase === 'done',", "function show(R) { if (typeof scFit === 'function') setTimeout(scFit, 500); /* v2.97 */ const done = R.phase === 'done',")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.97: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.97'"))
print('TOSS_LIST applied')
