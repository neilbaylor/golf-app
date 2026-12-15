# v0.29 (Neil 14 Dec 20:44-20:45): Osler Brook's booth lines are about driving it well (no bay view, no "water on the left,
# water on the right"); its closers too. v0.28's commit message claimed this already; this is the change itself.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
P = 'src/js/season.js'
edit(P, r"""osler: ['Water on the left, water on the right, and a breeze off the bay', 'They call it a brook. It feels like an ocean when you\'re over it', 'You can see the bay from the first tee. You\'ll see the water a lot more after that', 'It gets breezy by the afternoon. The early groups love it']""",
        r"""osler: ['It\'s a driver\'s course. Miss the fairway here and you\'re scrambling all day', 'You have to drive it well here. The fairways are tighter than they look', 'They call it a brook. It feels like an ocean when you\'re over it', 'It gets breezy by the afternoon. The early groups love it']""")
edit(P, r"""osler: ['Somebody always goes low here.', 'Keep it dry and you\'ll be fine. That\'s the whole trick here.']""",
        r"""osler: ['Hit fairways and you\'ll have chances. Miss them and you won\'t.', 'Whoever drives it best this week wins it.']""")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.29'", s, count=1)
if s2 != s: f.write_text(s2)
