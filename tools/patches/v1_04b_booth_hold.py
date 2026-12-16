# v1.04b (Neil 15 Dec: "When chip and fern come on there is a delay. That's good but it's just a touch too long"):
# BOOTH_HOLD 1300 -> 1000 ms before Chip's first line.
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
p = R / 'src/js/season.js'; s = p.read_text()
a, b = "const BOOTH_HOLD = { ms: 1300 };", "const BOOTH_HOLD = { ms: 1000 }; /* (v1.04b: was 1300, 'a touch too long') */"
if b not in s:
    assert s.count(a) == 1; p.write_text(s.replace(a, b))
print('v1_04b_booth_hold: ok')
