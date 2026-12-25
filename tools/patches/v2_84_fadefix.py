#!/usr/bin/env python3
"""Two things the hand-off work (v2.80) found and left alone. Neil, 25 Dec 11:01: "Fix them".

FACE_FADE (ON; ?nofacefade = as v2.81 for this tab). A VISIBLE change, approved.
  At the end of the titles' hand-off each flown face is meant to fade out over 0.2 s on top of its home tile. The code did
  `f.style.transition += ',opacity .2s linear'`: a face with no transition of its own on the element (every face whose tile is
  on the band: its transitions come from the stylesheet's `.fly` rule) got ",opacity .2s linear", which is not a valid list, so
  the browser dropped it and the face (and its name tag's twin box, which copies the face's transition) vanished in one frame.
  Only the faces heading off the band, which do carry their own list, got the fade.
  Now the list is built from what the face really has: its own list if it has one, else the list the stylesheet gives it (read
  for every face before any is written), plus `opacity .2s linear`. Nothing else about the face changes; its other
  transitions stay as they were. The picture after the fade (and before it) is the same as v2.81.
  The fade starts while the faces are still on the last few percent of their flight (560 ms + 2 frames into a 750 ms move),
  so each is already on its own layer: the fade is an opacity change on existing layers. What it does cost is that the faces
  go on being drawn for those last 0.2 s of the flight (corner and ring still changing), where before they had vanished.

CALM_PICK (ON; ?nocalmpick = as v2.81 for this tab). The same pictures, frame for frame.
  The home screen's 1.7 s hold after the hand-off (the picked golfer doesn't bob yet) was the class `calm` on #boot, and the
  rule `#boot.calm .face.sel svg.avHeadL`: putting the class on or taking it off made the browser work out the style of
  every golfer head under #boot again (37-54 of them), twice. Now the hold is a class (`calmP`) on the picked golfer's own
  heads (his copies round the row), set from the code: only those are restyled. The same rule otherwise (same weight, same
  place in the stylesheet). The class follows the pick: at a pick change, a rebuilt row and a spin cut short (called where the
  code changes `sel`), with a watcher on the row for the length of the hold as a backstop. The code that asked "is the hold
  on" by looking for the class asks CALM_ST instead.
  `calm` is toggled in one place only (the titles' end()); the tour and the lobbies never use it.

?prof: two notes on the end of the existing "hand-off (HAND_OFF ...)" line."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); n = 0
    for old, new, mark in pairs:
        if mark in s: continue
        assert s.count(old) == 1, (rel, s.count(old), old[:70])
        s = s.replace(old, new); n += 1
    open(p, 'w', encoding='utf-8').write(s); print(rel, n, 'edits')


# ---- src/index.html: the two switches, the rule
A = "if (HAND_OFF2) document.documentElement.classList.add('handOff2');"
C = "#boot.calm .face.sel svg.avHeadL{animation-play-state:paused}"
edit('src/index.html', [
    (A, A + " const FACE_FADE = !/[?&]nofacefade\\b/.test(location.search); /* FACE_FADE (v2.82, on; ?nofacefade = as v2.81 for this tab; Neil 25 Dec: fix it): at the end of the titles' hand-off every flown face fades out over 0.2 s as it was always meant to (the transition list was not a valid one for a face with none of its own, so most vanished in one frame) */ const CALM_PICK = !/[?&]nocalmpick\\b/.test(location.search); /* CALM_PICK (v2.82, on; ?nocalmpick = as v2.81 for this tab): the 1.7 s hold after the hand-off is a class on the picked golfer's own heads (calmP, set from the code), not on #boot, so only those are restyled and not every head under #boot, twice. The same pictures */",
     'const FACE_FADE = '),
    (C, C + "#boot .face.sel svg.avHeadL.calmP{animation-play-state:paused}", 'svg.avHeadL.calmP{'),
])

# ---- src/js/gm-home.js
H = "const HANDOFF_ST = { n: 0, at: 0, cur: '', tries: 0, og: 0 }; /* HAND_OFF: for ?prof */"
CALM = (" const CALM_ST = { on: false, S: [], mo: null, nOn: -1, nOff: -1, heads: -1, moved: 0 }; /* CALM_PICK: the hold's state (on), the heads holding the class, the row's watcher; for ?prof: heads touched going on / coming off, the heads under #boot, how often the class moved in between */"
        " function calmSync() { /* CALM_PICK: calmP on exactly the heads the old rule (#boot.calm .face.sel svg.avHeadL) would hold; returns how many it touched */ const W = CALM_ST.on ? [...document.querySelectorAll('#boot .face.sel svg.avHeadL')] : [], S = CALM_ST.S; let k = 0; for (const s of S) if (!W.includes(s)) { s.classList.remove('calmP'); k++; } for (const s of W) if (!S.includes(s)) { s.classList.add('calmP'); k++; } CALM_ST.S = W; return k; }"
        " function calmPick(on) { /* CALM_PICK: the hold goes on / comes off */ const bt = document.getElementById('boot'); CALM_ST.on = !!on; const k = calmSync(); try { CALM_ST.heads = bt.getElementsByClassName('avHeadL').length; } catch (e) {}"
        " if (on) { CALM_ST.nOn = k; CALM_ST.moved = 0; const b = document.getElementById('bunch'); if (b && !CALM_ST.mo && typeof MutationObserver !== 'undefined') { CALM_ST.mo = new MutationObserver(() => { if (CALM_ST.on && calmSync()) CALM_ST.moved++; }); CALM_ST.mo.observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); } /* (a backstop: the places that change the pick call calmSync themselves, before anything reads a style) */ }"
        " else { CALM_ST.nOff = k; if (CALM_ST.mo) { CALM_ST.mo.disconnect(); CALM_ST.mo = null; } } }")
F_OLD = "if (HANDOFF_BATCH) { pairs.forEach(([f]) => { f.style.transition += ',opacity .2s linear'; f.style.opacity = '0'; });"
F_NEW = ("if (FACE_FADE) { const TR = pairs.map(([f]) => f.style.transition || getComputedStyle(f).transition || ''); /* FACE_FADE: each face's own list, else the stylesheet's (.fly); every read before the first write */ let fd = 0; pairs.forEach(([f], i) => { const t = TR[i] && !/^(all|none) 0s ease 0s$/.test(TR[i]) ? TR[i] + ',opacity .2s linear' : 'opacity .2s linear'; f.style.transition = t; if (/opacity 0?\\.2s linear\\s*(0s)?\\s*$/.test(f.style.transition)) fd++; f.style.opacity = '0'; }); HANDOFF_ST.fd = fd; HANDOFF_ST.fm = pairs.length; tkSyncAll(pairs.map(p => p[0]).filter(f => f._tk)); } else "
         "if (HANDOFF_BATCH) { let fd = 0; pairs.forEach(([f]) => { f.style.transition += ',opacity .2s linear'; if (/opacity 0?\\.2s linear\\s*(0s)?\\s*$/.test(f.style.transition)) fd++; f.style.opacity = '0'; }); HANDOFF_ST.fd = fd; HANDOFF_ST.fm = pairs.length;")
edit('src/js/gm-home.js', [
    (H, H + CALM, 'const CALM_ST = '),
    ("bt.classList.add('calm');", "if (CALM_PICK) calmPick(true); else { bt.classList.add('calm'); CALM_ST.heads = bt.getElementsByClassName('avHeadL').length; } /* CALM_PICK */", 'calmPick(true)'),
    ("bt.classList.remove('calm');", "if (CALM_PICK) calmPick(false); else bt.classList.remove('calm'); /* CALM_PICK */", 'calmPick(false)'),
    ("INTRO.on || $('#boot').classList.contains('calm') ||", "INTRO.on || CALM_ST.on /* CALM_PICK */ || $('#boot').classList.contains('calm') ||", 'INTRO.on || CALM_ST.on'),
    (F_OLD, F_NEW, 'if (FACE_FADE) { const TR'),
    ("b.innerHTML = H.join('');", "b.innerHTML = H.join(''); if (CALM_ST.on) calmSync(); /* CALM_PICK: a row rebuilt during the hold */", 'a row rebuilt during the hold'),
    ("if (t.dataset.who === G.who) t.classList.add('sel'); });", "if (t.dataset.who === G.who) t.classList.add('sel'); }); if (CALM_ST.on) calmSync(); /* CALM_PICK */", "t.classList.add('sel'); }); if (CALM_ST.on)"),
])

# ---- src/js/gm-loop.js: the other place that asks if the hold is on; the pick change
edit('src/js/gm-loop.js', [
    ("if (!INTRO.on && !B.classList.contains('calm')) BOARD.park();", "if (!INTRO.on && !CALM_ST.on /* CALM_PICK */ && !B.classList.contains('calm')) BOARD.park();", '!INTRO.on && !CALM_ST.on'),
    ("() => board.querySelectorAll('.face').forEach(f => { const on = f.dataset.who === who; f.classList.toggle('sel', on); f.setAttribute('aria-checked', on); })", "() => { board.querySelectorAll('.face').forEach(f => { const on = f.dataset.who === who; f.classList.toggle('sel', on); f.setAttribute('aria-checked', on); }); if (CALM_ST.on) calmSync(); /* CALM_PICK: the pick changed during the hold */ }", 'the pick changed during the hold'),
])

# ---- src/js/gm-prof.js: the notes
edit('src/js/gm-prof.js', [
    ("or the switch is off)'}`", "or the switch is off)'}${typeof FACE_FADE !== 'undefined' ? ` · faces faded over 0.2 s (FACE_FADE ${FACE_FADE ? 'on' : 'off, ?nofacefade'}): ${HANDOFF_ST.fd === undefined ? '-' : HANDOFF_ST.fd} of ${HANDOFF_ST.fm === undefined ? '-' : HANDOFF_ST.fm} (all of them = it worked; fewer = the rest vanished in one frame)` : ''}${typeof CALM_PICK !== 'undefined' && typeof CALM_ST !== 'undefined' ? ` · calm restyle (CALM_PICK ${CALM_PICK ? 'on' : 'off, ?nocalmpick'}): ${CALM_PICK ? `heads touched ${CALM_ST.nOn} on / ${CALM_ST.nOff} off of ${CALM_ST.heads} under #boot${CALM_ST.moved ? `, moved with the pick ${CALM_ST.moved}x` : ''}` : `the class on #boot: all ${CALM_ST.heads} heads under it restyled, on and off`}` : ''}`", 'faces faded over 0.2 s (FACE_FADE'),
])
