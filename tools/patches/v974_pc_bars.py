"""v974 (Neil 13 Dec: "bring the bars back"): the pin cam's cinema bars on again (PC_BARS true, as v890)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-shot.js'
s = P.read_text()
a = "const PC_BARS = false; /* PC_BARS (v891,"
b = "const PC_BARS = true; /* v974 (Neil 13 Dec: \"bring the bars back\") */ /* PC_BARS (v891,"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b); P.write_text(s)
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v974'", h))
