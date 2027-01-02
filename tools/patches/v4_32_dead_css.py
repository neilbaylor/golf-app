"""hc_03 DEAD_CSS (home / CSS perf agent, 2 Jan): style rules that can't match anything any more, and nothing else.

index.html : .tlab, @keyframes logoBounce, the unread colour --grass-dk.
season.js  : the tour's old fly-over chip (#flyUI .seaChip and its parts: season.js only ever removes one, nothing makes one since v950),
             .sea-mlink, .sea-you, .sea-champ, .sea-cb, .sea-endb, and .sf-c of the fly-over's leaderboard.
Why safe: none of these names is made anywhere (page markup, every script file, the code kept as text in tut.js and osler.js, server.js, sw.js;
no class is built from pieces that could give one), and none of them matched in 511 noted states of the whole game at six window sizes.
What it gains: 2 KB of page and script, nothing measurable per frame: unmatched rules cost next to nothing. It is tidying, kept apart on purpose.
Left alone: rules tied to a switch (the old course cards .courses.two / .clw / .clogo / .nineBtns, #app.notrans, .coachNote,
.sea-int.int-A/B/C): the switch clean-up's job.
Undo: revert this patch. Run from the repo root: python3 tools/patches/hc_03_dead_css.py
"""
from pathlib import Path
import re, sys
R = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
n = 0
def cut(s, pat, name):
    global n
    r, k = re.subn(pat, '', s); assert k <= 1, (name, k); n += k; return r
def whole(sel): return r'(?m)^' + re.escape(sel) + r'\{[^{}]*\}(?: /\*[^*]*\*/)?\n'
f = R / 'src/index.html'; s = a = f.read_text()
s = cut(s, whole('.tlab'), 'tlab'); s = cut(s, r'(?m)^@keyframes logoBounce\{(?:[^{}]*\{[^{}]*\})+\}\n', 'logoBounce'); s = cut(s, r'(?m)^  --grass-dk:#[0-9a-f]+;\n', 'grass-dk')
if s != a: f.write_text(s)
f = R / 'src/js/season.js'; s = a = f.read_text()
for q in ('#season .sea-mlink', '#season .sea-you', '#season .sea-champ', '#season .sea-champ img', '#season .sea-cb', '#season .sea-cb .sea-pill', '#season .sea-endb', '#flyUI .seaChip', '#flyUI .seaChip .sc-f',
          '#flyUI .seaChip .sc-b', '#flyUI .seaChip .tail', '#flyUI .seaChip .sc-bob', '#flyUI .seaChip .tp-live .hd,#flyUI .seaChip .tp-live .br'): s = cut(s, whole(q), q)
s = cut(s, r'#flyUI \.seaFly \.sf-c\{[^{}]*\}', 'sf-c')
if s != a: f.write_text(s)
print('hc_03:', n, 'rules out' if n else '(already in)')
