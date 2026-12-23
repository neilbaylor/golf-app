#!/usr/bin/env python3
"""CARD_CPU (Neil's tablet log, 23 Dec 15:21: 70-110 ms frames in buildOuterG with getImageData on Clover Links 11-13): the farmland and mountain cards are painted a few strokes a step (CD_BACK_SLICE), each step ended by reading a pixel
back so the strokes are really drawn then (flushCv); with the canvas on the graphics chip that read waits for everything the game has queued there. They're painted in ordinary memory instead (willReadFrequently), 200 strokes a step (was 300).
The same picture. false = as v2.37. Idempotent."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
edit('src/js/gm-flags.js', "const CD_BACK_SLICE = 300;", "const CARD_CPU = true; /* CARD_CPU (Neil's tablet log, 23 Dec): the farmland and mountain cards painted in ordinary memory, so a step's end doesn't wait for the graphics chip. false = as v2.37 */\nconst CD_BACK_SLICE = 200;")
edit(S, "const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = 4177 + d.HOLE.n;", "const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 4177 + d.HOLE.n;")
edit(S, "c.width = ZW ? ZW.CW : W; c.height = H; const x = c.getContext('2d'); let sd = 977;", "c.width = ZW ? ZW.CW : W; c.height = H; const x = c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 977;")
print('CARD_CPU applied')
