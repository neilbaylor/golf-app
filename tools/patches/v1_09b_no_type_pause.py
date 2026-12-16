# v1.09b (Neil 15 Dec: "I actually don't like the pause between punctuation when chip and fern are talking. Go back to
# the old way"): TYPE_PAUSE off (null): typed lines run straight through again, the mouth moving all the way, as v1.03.
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
p = R / 'src/js/season.js'; s = p.read_text()
a = "const TYPE_PAUSE = { ms: 500, mouth: true };"
b = "const TYPE_PAUSE = null; /* (v1.09b, Neil: 'go back to the old way'; was { ms: 500, mouth: true }) */"
if b not in s:
    assert s.count(a) == 1; p.write_text(s.replace(a, b))
print('v1_09b_no_type_pause: ok')
