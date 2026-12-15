# v0.38 hotfix (Neil 15 Dec 08:02, iPhone: "Tee for the hunt is now sand and water?"): v0.37's HAZ_EDGE repainted Hunt 1's
# tee and fairway as sand and water; switched off (null = as v0.36, no bluff stakes) until it's fixed and shown again.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-holes.js'; s = f.read_text()
a = 'const HAZ_EDGE = { deg: 30, max: 4, stakes: 14 };'
b = 'const HAZ_EDGE = null; /* v0.38 hotfix (Neil 15 Dec: Hunt 1 tee painted as sand and water under v0.37) - was { deg: 30, max: 4, stakes: 14 } */'
if b not in s:
    assert s.count(a) == 1, 'HAZ_EDGE line not found'
    s = s.replace(a, b); f.write_text(s)
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.38'", h))
print('v0_38_haz_edge_off: ok')
