# v1.15 (Neil 16 Dec: "The yellow button below chip and fern to tee off doesn't actually press (just feel like a flat
# div)"): the booth's Tee Off fades in as .sea-go.sea-wait.in, whose transform:none outranked .sea-go:active's push, and
# its .45s transform transition would have slowed it anyway. Now it pushes in like the other big buttons (and the final
# board's button, whose bigger shadow also outranked the pressed one, shrinks its shadow too).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "#season .sea-go.sea-wait.in{opacity:1;pointer-events:auto;transform:none}",
 "#season .sea-go.sea-wait.in{opacity:1;pointer-events:auto;transform:none}#season .sea-go.sea-wait.in:active,#season .sea-fin .sea-go:active{transform:translate(0,3px) rotate(-.6deg);box-shadow:2px 3px 0 #1d2a1a;transition:none} /* v1.15: it presses */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.15'", H.read_text()))
print('v1_15_booth_go_press: ok')
