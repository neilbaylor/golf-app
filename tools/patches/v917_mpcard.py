# v917 (Neil 12 Dec 17:27-17:28, multiplayer):
#  - MP_CARD_NOHUD ("in multiplayer we dont need to show the hud and swing controller when the post hole modal [that everyone shares] is up"): while the
#    shared Hole done card (#mpCard) is up, the HUD (#top: player tag, yardage; #tr: hole card) and the swing controls (#bottom) fade out; the chat
#    stays. They come back when the card goes. false = as v916.
#  - HOLE_MID off in a room ("the first post hole modal that shows in multiplayer (which is also post shot modal in multiplayer) is vertically centered,
#    lets just show it like other post shot modals (lower)"): a room's holed shot card sits where the other shot cards do (v904's centring stays solo only).
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:80], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)
sub(R / 'js/gm-mp.js', [
("    return { show, hide() { C.hidden = true; auto = 0; }, done: () => C.hidden || performance.now() - shownAt > 400, tick }; })();",
 "    if (MP_CARD_NOHUD) try { const f = () => app.classList.toggle('mpCardUp', !C.hidden); new MutationObserver(f).observe(C, { attributes: true, attributeFilter: ['hidden'] }); f(); } catch (e) {} /* MP_CARD_NOHUD (v917): the HUD and swing controls step aside while the shared card is up */\n"
 "    return { show, hide() { C.hidden = true; auto = 0; }, done: () => C.hidden || performance.now() - shownAt > 400, tick }; })();"),
("const MP_CHAT_LEFT = true;", "const MP_CARD_NOHUD = true; /* v917 (Neil 12 Dec 17:27): no HUD or swing controls behind the shared Hole done card. false = as v916 */\nconst MP_CHAT_LEFT = true;"),
])
sub(R / 'js/gm-home.js', [
("(HOLE_MID && R.classList.contains('final') && !R.classList.contains('round'))", "(HOLE_MID && R.classList.contains('final') && !R.classList.contains('round') && !app.classList.contains('mp'))"),
])
f = R / 'index.html'; s = f.read_text(); old = "#mpCard{"; assert s.count(old) == 1
s = s.replace(old, "#app.mpCardUp #top,#app.mpCardUp #tr,#app.mpCardUp #bottom{opacity:0!important;pointer-events:none!important;transition:opacity .25s} /* MP_CARD_NOHUD (v917) */\n" + old)
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
