"""v930 (Neil 13 Dec 08:12, "make hunt target -8"): the Canada Classic (Toronto Hunt, two 9-hole days) starts at Chip's -8
in Season 1 (was -6); the season drift on top is unchanged (half a stroke a season on Hunt, to Season 5).
Run from the repo root: python3 tools/patches/v930_hunt_target.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src' / 'js' / 'season.js'; s = f.read_text()
a = "base: -6, half: true, /* (Neil 12 Dec: -6 over its two 9-hole days) */"
b = "base: -8, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days; was -6) */"
if a in s: s = s.replace(a, b)
assert b in s; f.write_text(s)
f = R / 'src' / 'index.html'; s = f.read_text()
B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 930: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v930'"); f.write_text(s)
print('v930: Hunt target -8; BUILD v930')
