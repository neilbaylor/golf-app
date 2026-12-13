"""v945 (Neil 13 Dec 12:29): the 3x fast-forward badge (#ffwd) sits above the fly-over's cards (course record, pace, Season's
leaderboard card and Chip): its z-index goes from 8 to 13, one above #flyUI (12). Run from the repo root: python3 tools/patches/v945_ffwd_top.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src' / 'index.html'; s = f.read_text()
a = "#ffwd{position:absolute;z-index:8;left:50%;"; b = "#ffwd{position:absolute;z-index:13;left:50%;"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 945: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v945'")
f.write_text(s); print('v945: ffwd above the fly-over cards; BUILD v945')
