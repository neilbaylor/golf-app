"""v993 (Neil 13 Dec): the golfer tile shows through the first hole's fly-over in single player too (it was hole 2 on only;
multiplayer already had it, MP_FLY_HUD1). FLY_HUD1 = false: as v992."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
HM = R / 'src/js/gm-home.js'; HL = R / 'src/js/gm-holes.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(HL, "const FLY_HUD = true;", "const FLY_HUD1 = true; /* v993 (Neil 13 Dec): the golfer tile on the first hole's fly-over too (single player). false = as v992 */\nconst FLY_HUD = true;")
edit(HM, "app.classList.toggle('flyHud', FLY_HUD && (HOLE_N !== NINE.first(CID) ||", "app.classList.toggle('flyHud', FLY_HUD && (FLY_HUD1 || HOLE_N !== NINE.first(CID) ||")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v993'", h))
# v993 (Neil 13 Dec, option A): the tour HUD's place badge carries a small caret, so it reads as "opens something"
P = R / 'src/js/season.js'
edit(P, ".seaMed.one{font-size:16px}", ".seaMed.one{font-size:16px}.seaMed{width:auto;min-width:30px;padding-left:7px;padding-right:6px;border-radius:15px;gap:3px}.seaMed::after{content:'';width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid var(--ink,#1d2a1a);margin-top:-2px;flex:none} /* v993: the badge's caret: tap for the leaderboard */")
