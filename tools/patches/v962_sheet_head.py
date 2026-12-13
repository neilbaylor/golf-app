"""v962 (Neil 13 Dec): the full leaderboard sheet's header in the event's colour, like the
small panel's (cream writing, the grab handle on it too)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, """<button type="button" class="ss-x" aria-label="Close the leaderboard"><span></span></button><div class="ss-h">""",
 """<div class="ss-top" style="background:${e.col}"><button type="button" class="ss-x" aria-label="Close the leaderboard"><span></span></button><div class="ss-h">""")
edit(P, """Day ${day} <span class="sea-dsp ss-live"><i></i>Live</span></div></div></div>""",
 """Day ${day} <span class="sea-dsp ss-live"><i></i>Live</span></div></div></div></div>""")
edit(P, "#seaSheet .ss-h{display:flex;align-items:center;gap:10px;padding:4px 14px 10px}",
 "#seaSheet .ss-h{display:flex;align-items:center;gap:10px;padding:4px 14px 10px}#seaSheet .ss-top{color:#fffaf0;border-bottom:2.5px solid #1d2a1a}#seaSheet .ss-top .ss-x span{background:#fffaf0;opacity:.6}#seaSheet .ss-top .ss-live{border:1.5px solid #fffaf0} /* v962: the header in the event's colour */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v962'", h))
# v962 (Neil 13 Dec): the Money List table says Player, not Golfer
edit(P, "<div class=\"sea-mr hd sea-dsp\"><span></span><span></span><span>Golfer</span>", "<div class=\"sea-mr hd sea-dsp\"><span></span><span></span><span>Player</span>")
# v962 (Neil 13 Dec): the End Career card can be thrown away (= Cancel). The pop-in's fill-mode "both" held its last
# transform over the drag's inline one; backwards, like the game's own .qcard
edit(P, "#season .sea-modal .qcard{animation:qIn .22s cubic-bezier(.3,1.3,.5,1) both}", "#season .sea-modal .qcard{animation:qIn .22s cubic-bezier(.3,1.3,.5,1) backwards} /* (v962: backwards, so a drag can move it: the toss works) */")
