# v0.17 (Neil 14 Dec 18:23/18:24):
# SEA_DESK_BOX: on a desktop-shaped window the career (Season) screens sit in the same letterboxed phone column as the
#   home screen (html.dbox, --boxW), with the same ink edge and shadow, instead of filling the whole window. The full
#   leaderboard sheet keeps to that column too. In a round (dfull) nothing changes.
# The tour player picker's names are a touch bigger (14px -> 16px).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
SH = "#seaSheet{position:fixed;inset:0;z-index:2147482990;background:rgba(29,42,26,.45);font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a}"
edit('src/js/season.js', SH, SH + "html.dbox #season,html.dbox #seaSheet{left:calc(50% - var(--boxW) / 2);right:auto;width:var(--boxW)}html.dbox #season{box-shadow:0 0 0 3px #1d2a1a,0 0 60px rgba(0,0,0,.45)} /* SEA_DESK_BOX (v0.17, Neil 14 Dec): the home screen's desktop letterbox */")
edit('src/js/season.js',
     "#season .sea-g span{font-size:14px;line-height:1;",
     "#season .sea-g span{font-size:min(16px,4vw);line-height:1;")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.17'", s, count=1)
if s2 != s: f.write_text(s2)
