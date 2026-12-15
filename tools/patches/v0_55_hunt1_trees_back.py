# v0.55 (Neil 15 Dec 13:14: "actually those trees are there, bring them back"): Hunt 1's four lidar trees left of the tee
# are back (H1_TEE_TREES = null, as v0.53). The removal list is kept in the comment if it's ever wanted again.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-holes.js'; s = f.read_text()
a = 'const H1_TEE_TREES = [[-28.6, 3.3], [-32.1, 11.6], [-22.4, 17.2], [-24.2, 29.1]];'
b = 'const H1_TEE_TREES = null; /* v0.55 (Neil 15 Dec: "those trees are there, bring them back"); v0.54 took out [[-28.6, 3.3], [-32.1, 11.6], [-22.4, 17.2], [-24.2, 29.1]] */'
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.55'", h))
print('v0_55_hunt1_trees_back: ok')
