# v0.28 (Neil 14 Dec 20:42): Chip's day-1 welcome and closer have a few lines per course, picked at random and never the
# same as that course's last visit (FLAVOR / CLOSER arrays; S.flv remembers the last pick). Neil: no "Burgundy flags".
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
P = 'src/js/season.js'
edit(P, "const FLAVOR = { hunt: 'Old trees, quick greens, and the wind off the hill', osler: 'Water on the left, water on the right, and a breeze off the bay', pinevalley: 'Burgundy flags, tall pines, and waste areas everywhere', riviera: 'Kikuyu rough, barrancas, and that ocean air', augusta: 'Azaleas, peach trees, and the biggest crowds of the year' };",
"""const FLAVOR = { /* BOOTH_LINES (v0.28, Neil 14 Dec): a few welcome lines per course (each is followed by a full stop) */
    hunt: ['Old trees, quick greens, and the wind off the hill', 'Nine holes, no breathing room. You\\'d better start fast here', 'The greens here are tiny, and they run like glass when it\\'s dry', 'Short course, big trouble. The trees eat anything left'],
    osler: ['Water on the left, water on the right, and a breeze off the bay', 'They call it a brook. It feels like an ocean when you\\'re over it', 'You can see the bay from the first tee. You\\'ll see the water a lot more after that', 'It gets breezy by the afternoon. The early groups love it'],
    pinevalley: ['Tall pines, sandy waste areas, and nowhere to hide', 'Islands of fairway in a sea of sand. Miss and you\\'re digging', 'The pines here are older than the tour. They don\\'t move for anybody', 'No easy holes. Not one. Just ask anyone who\\'s played it'],
    riviera: ['Kikuyu rough, barrancas, and that ocean air', 'That kikuyu grabs the club. Ask anyone who\\'s been in it', 'The barranca cuts right through the place. Bring your nerve', 'Sea breeze in the morning, firm greens by the afternoon'],
    augusta: ['Azaleas, towering pines, and the biggest crowds of the year', 'The only major on tour. You can feel it in the air', 'Fast greens, big slopes, and a back nine that decides everything', 'Every player dreams of a Peach. Only one goes home with it'] };
  const CLOSER = { hunt: ['Somebody always goes low here.', 'Nine holes goes quick. One bad swing and you\\'re chasing all day.'], osler: ['Somebody always goes low here.', 'Keep it dry and you\\'ll be fine. That\\'s the whole trick here.'], pinevalley: ['This is the hardest course of the year.', 'Par is a good score here. I mean that.'], riviera: ['Somebody always goes low here.', 'Miss the fairway and the rough decides your score.'], augusta: ['Somebody always goes low here.', 'Nobody wins The Peach on the front nine. Somebody loses it there, though.'] };
  const flv = (k, cid) => { const A = (k === 'w' ? FLAVOR : CLOSER)[cid]; if (!A) return ''; if (!Array.isArray(A)) return A; const m = S.flv || (S.flv = {}), key = k + cid, last = m[key]; let i = Math.floor(Math.random() * A.length); if (A.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (A.length - 1))) % A.length; m[key] = i; return A[i]; }; /* (BOOTH_LINES: never the same line twice running for a course) */""")
edit(P, "! ${FLAVOR[e.cid]}.` });", "! ${flv('w', e.cid)}.` });")
edit(P, "e.cid === 'pinevalley' ? 'This is the hardest course of the year.' : 'Somebody always goes low here.'}` });", "flv('c', e.cid)}` });")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.28'", s, count=1)
if s2 != s: f.write_text(s2)
