# v918 (Neil 12 Dec 17:37-17:43):
#  - ROT_SCREEN option D Paper ("i dont like the frosted rotate, lets just have it be a solid background and lets put Tee Party in its font on there" /
#    "d paper"): the rotate screen is solid paper with the splash's Tee Party title (its yellow, ink outline and drop, tilted), and under it the turning
#    phone (ink, pink arrow) beside ROTATE TO PORTRAIT in ink.
#  - MP_CARD_NOHUD like gameplay ("Not sure if fade out is right. It should just be like gameplay"): behind the shared Hole done card the swing
#    controls slide down off the screen and the top HUD goes, the same way a result card / the fly-over moves them (no fade of v917's own).
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
def rep(old, new):
    global s
    assert s.count(old) == 1, (old[:80], s.count(old)); s = s.replace(old, new)
rep("html.rotOn #rotO{display:flex;position:fixed;inset:0;z-index:2147483600;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(18,28,16,.55);-webkit-backdrop-filter:blur(14px) saturate(.7);backdrop-filter:blur(14px) saturate(.7);touch-action:none;pointer-events:auto}",
    "html.rotOn #rotO{display:flex;position:fixed;inset:0;z-index:2147483600;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:var(--paper);touch-action:none;pointer-events:auto}")
rep("#rotO .ph{width:96px;height:96px;position:relative}", "#rotO .ph{width:64px;height:64px;position:relative;flex:none}\n#rotO .rt{display:flex;align-items:center;gap:14px}\n#rotO .tt{font:52px/1 var(--font-display);color:#ffd23f;letter-spacing:.02em;transform:rotate(-3deg);text-shadow:3px 0 0 var(--ink),-3px 0 0 var(--ink),0 3px 0 var(--ink),0 -3px 0 var(--ink),2.2px 2.2px 0 var(--ink),-2.2px -2.2px 0 var(--ink),2.2px -2.2px 0 var(--ink),-2.2px 2.2px 0 var(--ink),4px 6px 0 var(--ink)} /* (the splash title's look) */")
rep("#rotO b{font:22px/1 var(--font-display);color:var(--paper);letter-spacing:.08em;text-transform:uppercase}", "#rotO b{font:22px/1 var(--font-display);color:var(--ink);letter-spacing:.08em;text-transform:uppercase;padding-top:3px}")
old = s[s.index('<div id="rotO"'):s.index('<b>Rotate to portrait</b></div>') + len('<b>Rotate to portrait</b></div>')]
new = old.replace('<div class="ph">', '<div class="tt" aria-hidden="true">Tee Party</div><div class="rt"><div class="ph">').replace('stroke="#fffaf0"', 'stroke="#1d2a1a"').replace('fill="#fffaf0"', 'fill="#1d2a1a"').replace('stroke="#ffd23f"', 'stroke="#ff5fa2"').replace('<b>Rotate to portrait</b></div>', '<b>Rotate to portrait</b></div></div>')
rep(old, new)
rep("#app.mpCardUp #top,#app.mpCardUp #tr,#app.mpCardUp #bottom{opacity:0!important;pointer-events:none!important;transition:opacity .25s} /* MP_CARD_NOHUD (v917) */",
    "#app.mpCardUp #bottom{transform:translateY(135%);pointer-events:none}#app.mpCardUp #top,#app.mpCardUp #tr{opacity:0!important;pointer-events:none} /* MP_CARD_NOHUD (v917; v918: as gameplay moves them - the swing controls slide down, the top HUD goes as in the fly-over) */")
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
