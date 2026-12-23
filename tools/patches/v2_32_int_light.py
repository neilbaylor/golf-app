#!/usr/bin/env python3
"""INT_LIGHT (Neil 23 Dec 09:27, 'Do 1/2'): the TPTV wipe into Fern's interview does less work: Fern's and the player's idle moves (head, blink, brow, mic, fringe), which repainted them every frame while they were still
unseen behind the wipe, start once they've popped in (or on a tap that skips the wipe). As TVI_LIGHT did for Chip and Fern's booth. Same look. false = as v2.31. Idempotent."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); p = os.path.join(R, 'src/js/season.js'); s = open(p, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
edit("const INT_CUT = { wipe: 430, pop: 320, gap: 90 };", "const INT_LIGHT = true; /* INT_LIGHT (Neil 23 Dec): Fern's and the player's idle moves wait till they've popped in after the wipe. false = as v2.31 */\nconst INT_CUT = { wipe: 430, pop: 320, gap: 90 };")
edit("if (cut) { I.cutting = true; const W = INT_CUT.wipe,", "if (cut) { I.cutting = true; if (INT_LIGHT) sc.classList.add('intp'); const W = INT_CUT.wipe,")
edit("I.started = true; I.cutting = false; clearTimeout(intTO); fernPose(f, 'self', true);", "I.started = true; I.cutting = false; sc.classList.remove('intp'); /* INT_LIGHT */ clearTimeout(intTO); fernPose(f, 'self', true);")
edit("setTimeout(() => { if (root._int === I) intTail(sc, sc.querySelector('.sea-qb'), 'fern'); }, W - 80", "setTimeout(() => { sc.classList.remove('intp'); if (root._int === I) intTail(sc, sc.querySelector('.sea-qb'), 'fern'); }, W - 80")
edit("#season .int-cut{position:absolute;inset:0;", "#season .sea-int.intp .int-pop *{animation-play-state:paused!important}#season .int-cut{position:absolute;inset:0;")
open(p, 'w', encoding='utf-8').write(s); print('INT_LIGHT applied')
