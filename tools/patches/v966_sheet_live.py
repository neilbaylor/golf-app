"""v966 (Neil 13 Dec): the full leaderboard's LIVE badge on the right of its header."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, """<div style="font-size:15px;display:flex;align-items:center;gap:6px">Day ${day} <span class="sea-dsp ss-live"><i></i>Live</span></div></div></div></div>""",
 """<div style="font-size:15px">Day ${day}</div></div><span class="sea-dsp ss-live" style="flex:none;font-size:12px;padding:4px 9px 2px"><i></i>Live</span></div></div>""")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v966'", h))
