# v916 (Neil 12 Dec 17:21 / 17:29, "if someone has their device rotated landscape, can we give them a screen telling them to rotate it back ... D is good"):
# ROT_SCREEN - a phone held sideways (touch screen, landscape, under 600 px tall: tablets and desktops are left alone) gets mockup D over the game:
# the game frosted behind (blur + dark tint), a phone outline turning upright with a yellow turn arrow, and ROTATE TO PORTRAIT. It's pure CSS (a media
# query), so it shows and hides the moment the phone turns; it takes every touch while it's up. Reduced motion: the phone holds still, mid-turn.
# false = none, as v915.
from pathlib import Path
import re
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = "const MP_EMO_TIGHT = true;"; assert s.count(old) == 1
s = s.replace(old, "const ROT_SCREEN = true; if (ROT_SCREEN) document.documentElement.classList.add('rotOn'); /* ROT_SCREEN (v916, Neil 12 Dec, option D): a phone on its side gets the frosted Rotate to portrait screen (#rotO, CSS media query). false = none */\n" + old)
old = "#ptx[hidden]{display:none}"; assert s.count(old) == 1
s = s.replace(old, old + """
#rotO{display:none} /* ROT_SCREEN (v916) */
@media (orientation:landscape) and (max-height:599px) and (pointer:coarse){html.rotOn #rotO{display:flex;position:fixed;inset:0;z-index:2147483600;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(18,28,16,.55);-webkit-backdrop-filter:blur(14px) saturate(.7);backdrop-filter:blur(14px) saturate(.7);touch-action:none;pointer-events:auto}}
#rotO .ph{width:96px;height:96px;position:relative}
#rotO .ph svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#rotO .pg{animation:rotPh 2.6s cubic-bezier(.5,0,.3,1) infinite}
@keyframes rotPh{0%,12%{transform:rotate(-90deg)}52%,86%{transform:rotate(0deg)}100%{transform:rotate(-90deg)}}
#rotO .ar{animation:rotAr 2.6s ease-in-out infinite}
@keyframes rotAr{0%,12%{opacity:1}40%,86%{opacity:0}100%{opacity:1}}
#rotO b{font:22px/1 var(--font-display);color:var(--paper);letter-spacing:.08em;text-transform:uppercase}
@media (prefers-reduced-motion:reduce){#rotO .pg{animation:none;transform:rotate(-55deg)}#rotO .ar{animation:none}}""")
old = '<div id="app" data-nosnippet>'; assert s.count(old) == 1
s = s.replace(old, '<div id="rotO" role="status" aria-label="Rotate to portrait"><div class="ph"><svg viewBox="-50 -50 100 100" aria-hidden="true"><g class="pg"><rect x="-19" y="-34" width="38" height="68" rx="8" fill="none" stroke="#fffaf0" stroke-width="5"/><rect x="-7" y="-28" width="14" height="3.5" rx="1.75" fill="#fffaf0"/><circle cx="0" cy="24" r="3" fill="#fffaf0"/></g><g class="ar" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M 30 -32 A 44 44 0 0 1 40 20"/><path d="M 30 12 L 40 22 L 48 10"/></g></svg></div><b>Rotate to portrait</b></div>\n' + old)
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s)
print('v' + str(int(B) + 1))
