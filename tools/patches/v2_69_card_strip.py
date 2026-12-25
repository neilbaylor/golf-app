#!/usr/bin/env python3
"""CARD_STRIP test switch (Neil's v2.61 iPhone log, 24 Dec: its three worst frames outside loading are 177 ms on a Clover Links green, 196 ms mid-swing and 211 ms on the home screen, each tagged
'build:upload small textures,tex+1,...,gl tex N 3.2MB' with the frame's own script at 168-193 ms). Clover Links' mountain card (cdMourne: 2048x320, stretched to about 2500-2730 wide on holes that
see the clubhouse and hotel, CD_BLD9) is a MEM_SHARE texture, so upload() leaves it out of its list (SHARED), and with the worker off (CARD_HERE) nothing else sends it: three sends the whole
canvas in one call inside the prebuilt hole's hidden warm-up draw, in the middle of a frame. The farmland card beside it (cdNorth, not shared) already goes up in bands (TEX_STRIP).
?cardstrip marks the mountain card as CLUB_SHARE marks the clubhouse atlas (__upOnce: a SHARED texture's first upload goes with the first hole that has it), so upload() sends it in TEX_STRIP's
bands, a band a build step, the same texels and mipmaps. Nothing changes without ?cardstrip: no worker, no new kind of GPU work (the farmland card's path)."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def patch(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (rel, s.count(a), a[:90]); s = s.replace(a, b)
    if s != s0: open(p, 'w', encoding='utf-8').write(s)
patch('src/js/gm-flags.js', [(
    "const CARD_WORKER = /[?&]cardworker\\b/.test(location.search);",
    "const CARD_STRIP = /[?&]cardstrip\\b/.test(location.search); /* CARD_STRIP (v2.69, a test switch, OFF without ?cardstrip): Clover Links' mountain card goes to the GPU in TEX_STRIP's bands with its hole's upload (as the farmland card does), not in one call inside the hidden warm-up draw (Neil's v2.61 iPhone log: 177-211 ms frames tagged 'upload small textures,tex+1,gl tex N 3.2MB') */\nconst CARD_WORKER = /[?&]cardworker\\b/.test(location.search);")])
patch('src/js/gm-scenery.js', [(
    "if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(MK, { t: tex }); } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */",
    "if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(MK, { t: tex }); if (CARD_STRIP) tex.__upOnce = true; /* CARD_STRIP: its first upload with this hole's (upload()'s bands) */ } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */")])
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.69: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.69'"))
print('CARD_STRIP applied')
