# v0.10 (Neil 14 Dec): the multiplayer WATCHING column lines up with the player HUD's left edge (12px, as #top's
# padding) instead of sitting 2-5px further left; on tablet/desktop (uiS) it follows the HUD's scale, 12px * --ui.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/index.html'; s = f.read_text()
a = "html.mpSideUp.mpSideLeft #mpSide{right:auto;left:max(10px,env(safe-area-inset-left,0px));align-items:flex-start}"
b = "html.mpSideUp.mpSideLeft #mpSide{right:auto;left:max(12px,env(safe-area-inset-left,0px));align-items:flex-start}html.uiS.mpSideUp.mpSideLeft #app #mpSide{left:calc(12px * var(--ui))} /* MP_SIDE_ALIGN (v0.10, Neil 14 Dec): in line with the player HUD */"
if b not in s:
    assert s.count(a) == 1, 'mpSideLeft rule'; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.10'", s, count=1)
f.write_text(s)
