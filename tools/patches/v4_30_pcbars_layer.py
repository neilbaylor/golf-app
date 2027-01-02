"""hc_01 PCBARS_LAYER (home / CSS perf agent, 2 Jan): the pin cam's cinema bars cost a full-screen layer all round.

What: #pcBars covers the screen and holds two bars (its ::before / ::after) that are folded to zero height except on a close shot's landing.
Folded, they draw nothing, but Safari (WebKit 2.52's own layer list, read through its inspector) gives the element a full-screen picture of its
own over the 3D from the fly-over to the hole card.
Now: #pcBars is visibility:hidden while it isn't .on, from just after its fold-out ends (the fold-out's own time + .1 s), so there is no picture
to keep; and while .on the two bars keep the layers they already get for their fold (will-change), so the full-screen picture isn't made in the
middle of a shot either. Same bars, same times, same easing.
Numbers and proof: see hc_work/STATUS.md (hc_01).
CSS only (src/index.html). Undo: take the two PCBARS_LAYER bits back out.
Run from the repo root: python3 tools/patches/hc_01_pcbars_layer.py
"""
from pathlib import Path
import sys
R = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
f = R / 'src/index.html'; s = f.read_text()
if 'PCBARS_LAYER' in s: print('hc_01: already in'); sys.exit(0)
A = '#pcBars.on:before,#pcBars.on:after{transform:scaleY(1)}\n'
B = '#pcBars.on:before,#pcBars.on:after{transform:scaleY(1);will-change:transform}\n#pcBars:not(.on){visibility:hidden;transition:visibility 0s calc(var(--pcOut,.5s) + .1s)} /* PCBARS_LAYER (hc_01): folded away they draw nothing, but Safari kept a full-screen layer for them all round (~11 MB on a 3x iPhone); hidden once the fold-out is over */\n'
assert s.count(A) == 1, 'hc_01: anchor'
f.write_text(s.replace(A, B)); print('hc_01: in')
