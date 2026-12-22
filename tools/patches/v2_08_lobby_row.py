#!/usr/bin/env python3
"""SIX_ROW lobby (Neil 22 Dec 10:58: "Course selector looks tight in multiplayer. It's touching the chat ... top padding could be reduced there"): v2.06's lobby rule never set the card's reach (the older rule won),
so the card ran up into the chat box. The card now starts at its row's own top, 10 px over the picked crest, with clear space under the chat on every phone. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read()
a = s.index('html.csel6.cselCard #boot #mpLobby', s.index('<style id="six6css">')); b = s.index('</style>', a)
s = s[:a] + '''html.csel6.cselCard #boot #mpLobby .courses.cs2{margin-top:4px}html.csel6.cselCard #boot #mpLobby .courses.cs2 .course{margin-top:16px}html.csel6.cselCard #boot #mpLobby .courses.cs2 .course.sel{margin-top:7px}
html.csel6.cselCard #boot #mpLobby .courses.cs2 .cinfo.cinfo{--up:calc(25px + clamp(35px,11vw,45px));margin-top:calc(-1 * var(--up));padding-top:calc(var(--up) + 23px);background-position:12px calc(var(--up) + 12px)}
@media (max-height:720px){html.csel6.cselCard #boot #mpLobby .courses.cs2 .course.sel{margin-top:9px}html.csel6.cselCard #boot #mpLobby .courses.cs2 .cinfo.cinfo{--up:calc(22px + clamp(35px,11vw,45px));padding-top:calc(var(--up) + 18px);background-position:12px calc(var(--up) + 10px)}} /* (Neil 22 Dec 10:58: clear of the chat box) */
''' + s[b:]
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.08'", s, count=1); open(p, 'w', encoding='utf-8').write(s); print('lobby row applied')
