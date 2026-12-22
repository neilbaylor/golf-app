#!/usr/bin/env python3
"""SIX_ROW (Neil 22 Dec 10:24, on the row of six: "Let's just use that one but reduce padding top a bit (too much space above course crests)"): the four trial pickers (PICK6, v2_03_pick6.py) come out again, and
with six courses the card's top edge sits 13 px above the picked crest whatever the crests' size (it was made for bigger ones: 24 px at home, 32 in the lobby). Nothing under the crests moves; five courses as before. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(R, 'tools/patches/v2_03_pick6.py'), encoding='utf-8').read(); src = src[src.index("I = 'src/index.html'"):src.index('# the styles')]
def edit(f, a, b): # (v2.03's edits, backwards)
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if s.count(b) == 1: open(p, 'w', encoding='utf-8').write(s.replace(b, a))
exec(src)
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s = re.sub(r'<style id="pk6css">.*?</style>\n', '', s, flags=re.S)
s = re.sub(r'<style id="six6css">.*?</style>\n', '', s, flags=re.S)
CSS = '''<style id="six6css">/* SIX_ROW (Neil 22 Dec 10:24, "reduce padding top a bit"): --up: how far the card reaches up behind the row: 13 px over the picked crest */
html.csel6.cselCard #boot .courses.cs2 .cinfo.cinfo{--up:calc(12px + (clamp(37px,11.7vw,47px) + clamp(47px,14.8vw,59px)) / 2);margin-top:calc(-1 * var(--up));padding-top:calc(var(--up) + 28px);background-position:14px calc(var(--up) + 18px)}
html.csel6.cselCard #boot #mpLobby .courses.cs2 .cinfo.cinfo{--up:calc(22px + (clamp(35px,11vw,45px) + clamp(44px,14vw,57px)) / 2);padding-top:calc(var(--up) + 23px);background-position:12px calc(var(--up) + 12px)}
@media (max-height:720px){html.csel6.cselCard #boot #mpLobby .courses.cs2 .cinfo.cinfo{--up:calc(19px + (clamp(35px,11vw,45px) + clamp(44px,14vw,57px)) / 2);padding-top:calc(var(--up) + 18px);background-position:12px calc(var(--up) + 10px)}}
</style>
'''
i = s.rindex('</style>', 0, s.index('id="boot"')) + 9; s = s[:i] + CSS + s[i:]; s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.06'", s, count=1); open(p, 'w', encoding='utf-8').write(s)
for f in ('src/index.html', 'src/js/gm-home.js', 'src/js/gm-loop.js'): t = open(os.path.join(R, f), encoding='utf-8').read(); assert 'pick6' not in t.lower() and '__pk' not in t, f
print('SIX_ROW applied')
