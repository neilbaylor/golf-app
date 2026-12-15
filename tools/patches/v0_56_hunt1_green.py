# v0.56 H1_ORANGE_GREEN (Neil 15 Dec: "can we switch the orange trees on the left to green ones", Hunt 1): the orange
# crowns up Hunt 1's left side are the Hunt's accent trees (TREE_ACCENTS: 0-2 front-row broadleaf crowns a hole in
# gold, orange or lime, picked from their own seeded stream). Hunt 1's pick includes an orange one. With it on Hunt 1's
# orange accent stays green, the way ACCENT_KEEP_GREEN already keeps its gold one green (Neil 7 Dec): the picks are
# the same and the colour is all that changes (a crown's shape, place and hit-box come from the trees' own stream,
# which the accent colour never touches). Other holes' accents are unchanged. H1_ORANGE_GREEN = null: as v0.55.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO = 'src/js/gm-holes.js'
edit(HO, "const ACCENT_KEEP_GREEN = { hunt: { 1: ['gold'] } };",
 "const H1_ORANGE_GREEN = true; /* v0.56 (Neil 15 Dec: \"can we switch the orange trees on the left to green ones\", Hunt 1): Hunt 1's orange accent kept green too (ACCENT_KEEP_GREEN). null = as v0.55 */\n"
 "const ACCENT_KEEP_GREEN = { hunt: { 1: ['gold'].concat(H1_ORANGE_GREEN ? ['orange'] : []) } };")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.56'", s, count=1)
if s2 != s: f.write_text(s2)
