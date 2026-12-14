"""v991 (Neil 13 Dec): the big distance number sits a little lower (.12em, ~8 px on a phone) so its top lines up with the
golfer's photo and the shot card beside it; drawn lower only (transform), so the YARDS line under it doesn't move."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
a = "#distNum{padding:.16em .1em 0;margin:-.16em -.1em 0}"
b = "#distNum{padding:.16em .1em 0;margin:-.16em -.1em 0}#distNum{translate:0 .12em} /* v991 (Neil 13 Dec): its top in line with the photo and the shot card */"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v991'", s); H.write_text(s)
