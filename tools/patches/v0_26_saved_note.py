# v0.26 (Neil 14 Dec 19:41): the New Tour name note reads "Data saved on this device, no account required."
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/season.js'; s = f.read_text()
a, b = '<div class="sea-note">Saved on the device, no account.</div>', '<div class="sea-note">Data saved on this device, no account required.</div>'
if b not in s:
    assert s.count(a) == 1, s.count(a); f.write_text(s.replace(a, b))
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.26'", s, count=1)
if s2 != s: f.write_text(s2)
