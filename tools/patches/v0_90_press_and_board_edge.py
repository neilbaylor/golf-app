# v0.90 (Neil 15 Dec)
# 1. HUB_BOARD edge: "Pink is cut off and border looks not sharp around the scores". The table clipped its rows to its
#    rounded corners (overflow:hidden), which cut the corners off your pink-ringed row when it's the last one, and inside
#    the tilted modal card that clip mask made the table's border look soft on iPhone. Now the last row (and in the modal
#    the header row) has the table's inner corner radius itself, so the pink ring follows the corner, and the modal's
#    table drops the clip. The board screen keeps its clip (it isn't tilted) but gets the same last-row corner.
# 2. PRESS_SMALL: "our smaller ones at the top of the page don't get [an active effect], they should push in when you
#    press them": Multiplayer and Tour (their tilt overrode the press), the tour's pills (Home, Money List, Trophy Room,
#    Tour, Skip ...: none had one), and sound / full screen / add to home screen (1px, too small to see) now push down
#    2px with their shadow shrinking, the way the big yellow buttons do, keeping their tilt.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
H = R / 'src/index.html'; SJ = R / 'src/js/season.js'

edit(H, "#boot .appBtn:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink)}",
        "#boot .appBtn:active{transform:translate(0,2px);box-shadow:1px 1px 0 var(--ink)}")
edit(H, "#boot .appBtn.mpBtn.offline{background:var(--paper-2);color:var(--ink);text-shadow:none;opacity:.85}",
        "#boot .appBtn.mpBtn.offline{background:var(--paper-2);color:var(--ink);text-shadow:none;opacity:.85}\n"
        "#boot .appBtn.mpBtn:active{transform:translate(0,2px) rotate(-2deg);box-shadow:1px 1px 0 var(--ink)} /* v0.90 PRESS_SMALL */")
edit(SJ, "#season .sea-lbn{font-size:14px;line-height:1.15;opacity:.85;text-align:center}",
         "#season .sea-lbn{font-size:14px;line-height:1.15;opacity:.85;text-align:center}\n"
         "#season .sea-tab>.sea-lb:last-child,#season .sea-tab>.sea-mr:last-child{border-radius:0 0 14.5px 14.5px} /* v0.90: the pink ring follows the table's corner */\n"
         "#season .sea-lbm .sea-tab{overflow:visible}#season .sea-lbm .sea-tab>.sea-lb.hd{border-radius:11px 11px 0 0}#season .sea-lbm .sea-tab>.sea-lb:last-child{border-radius:0 0 11px 11px} /* v0.90: no clip mask in the tilted card (soft edge on iPhone) */\n"
         "#season .sea-pill:active{transform:translate(0,2px);box-shadow:1px 1px 0 #1d2a1a} /* v0.90 PRESS_SMALL */\n"
         "#boot .appBtn.mpBtn.seaBtn:active,.appBtn.mpBtn.seaBtn:active{transform:translate(0,2px) rotate(2deg);box-shadow:1px 1px 0 var(--ink,#1d2a1a)}")

h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.90'", h))
assert H.read_text().count('<style>') == H.read_text().count('</style>')
print('v0_90_press_and_board_edge: ok')
