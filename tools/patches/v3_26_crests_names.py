#!/usr/bin/env python3
"""v3.26 (Neil 27 Dec, his picks from the crest sheets):
 crests: Clover Links = 'Clover 2' (bolder, green clover); the Hunt course = his Fox Nine crest, the playful one ('Fox 9
 lets use playful c'); Coniferous Club = 'Coniferous 2'; Palisade = the round pine-and-pin badge with the name on its ring ('8r-b with the writing from 6R'); Peach National = 'Peach 11'
 (his crest traced and tidied, a pale green fill in the peach). Turtle Bay (id `osler`) = turtle F ('F is good for turtle bay'): a new
 two-tone turtle of our own, in place of the old crest. Each is drawn from tools/art/<name>.svg
 and stored as tools/art/<name>.webp.b64 at the old crest's pixel size (the turtle a little smaller and higher in its
 square, so its shell sits in the middle of the selector's circle), so the picker, home, flags and tee signs follow.
 names ('Let's update all copy in the game to The Fox Nine (live from the fox club when we say that) And turtle bay for
 osler'): the course with id `hunt` is shown as The Fox Nine ("all live from the Fox Club" on the intro card), the course
 with id `osler` as Turtle Bay. Ids, data, links and records keep `hunt` / `osler`. The tour's event names stay.
 server.js: the rooms' course names follow (and augusta's reads Peach National there too).
Undo: git revert. Idempotent."""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(H, '..', '..'); R = os.path.join(T, 'src')
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def crest(path, const, art):
    new = rd(os.path.join(H, '..', 'art', art + '.webp.b64')).strip(); assert new.startswith('data:image/webp;base64,')
    s = rd(path); m = re.findall(r"const " + const + r" = '(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)'", s); assert len(m) == 1, (const, len(m))
    if m[0] != new: wr(path, s.replace(m[0], new))
crest(os.path.join(R, 'js', 'gm-cdat.js'), 'CD_LOGO', 'clover_links_crest_v2')
crest(os.path.join(R, 'js', 'crew.js'), 'HUNT_LOGO', 'fox_nine_crest')
crest(os.path.join(R, 'js', 'gm-cdat.js'), 'PV_LOGO', 'coniferous_crest_v2')
crest(os.path.join(R, 'js', 'gm-holes.js'), 'PAL_LOGO', 'palisade_crest_v2')
crest(os.path.join(R, 'js', 'gm-cdat.js'), 'OSLER_LOGO', 'turtle_bay_crest')
crest(os.path.join(R, 'js', 'crew.js'), 'AUG_LOGO', 'peach_national_crest_v2')
def names(path, pairs):
    s = rd(path); o = s
    for a, b, n in pairs:
        if b in s: continue
        assert s.count(a) == n, (path, a, s.count(a)); s = s.replace(a, b)
    if s != o: wr(path, s)
J = os.path.join(R, 'js')
names(os.path.join(J, 'gm-holes.js'), [("c.thin ? 85 : 82, /* (Neil 16:58", "c.id === 'hunt' ? 96 : /* (v3.26, Neil 27 Dec 'maybe fox 9 could be bigger in course selector': its oval nearly edge to edge) */ c.thin ? 85 : 82, /* (Neil 16:58", 1), ("id: 'hunt', name: 'Toronto Hunt'", "id: 'hunt', name: 'The Fox Nine'", 1), ("id: 'osler', name: 'OslerBrook'", "id: 'osler', name: 'Turtle Bay'", 1)])
names(os.path.join(J, 'gm-home.js'), [("|| COURSE_NAME || 'Toronto Hunt')", "|| COURSE_NAME || 'The Fox Nine')", 1), ("<small>all live from the</small>Toronto Hunt</div>", "<small>all live from the</small>Fox Club</div>", 1), ("<small>all live from</small>OslerBrook</div>", "<small>all live from</small>Turtle Bay</div>", 1)])
names(os.path.join(J, 'gm-prof.js'), [("id: 'hunt', name: 'Toronto Hunt'", "id: 'hunt', name: 'The Fox Nine'", 1), ("id: 'osler', name: 'OslerBrook'", "id: 'osler', name: 'Turtle Bay'", 1), ("hunt: 'Hunt', osler: 'OslerBrook'", "hunt: 'Fox Nine', osler: 'Turtle Bay'", 1)])
names(os.path.join(J, 'gm-shot.js'), [("COURSE_NAME : 'Toronto Hunt')", "COURSE_NAME : 'The Fox Nine')", 2)])
names(os.path.join(J, 'season.js'), [("club: 'Toronto Hunt'", "club: 'The Fox Nine'", 1), ("club: 'Osler Brook'", "club: 'Turtle Bay'", 1)])
names(os.path.join(R, 'index.html'), [('<span class="fc">Toronto Hunt</span>', '<span class="fc">The Fox Nine</span>', 1)])
names(os.path.join(T, 'server.js'), [("hunt: 'Toronto Hunt', augusta: 'Augusta National', osler: 'OslerBrook'", "hunt: 'The Fox Nine', augusta: 'Peach National', osler: 'Turtle Bay'", 1)])
p = os.path.join(R, 'index.html'); h = rd(p); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.26: wr(p, re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.26'", h, count=1))
print('ok')
