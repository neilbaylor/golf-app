"""v940 (Neil 13 Dec 10:17, "Make fade 3.5s instead of 4s"): the music's fades to and from golf are 3.5 s (MUSIC.fadeGolf / fadeIn, were 4).
Run from the repo root: python3 tools/patches/v940_music_fade35.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src' / 'js' / 'gm-shot.js'; s = f.read_text(); a = "fadeGolf: 4, fadeIn: 4,"; b = "fadeGolf: 3.5, fadeIn: 3.5, /* (v940: 3.5 s, Neil 13 Dec) */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); f.write_text(s)
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 940: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v940'"); f.write_text(s)
print('v940: 3.5 s music fades; BUILD v940')
