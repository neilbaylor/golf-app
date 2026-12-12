# v903 (Neil 12 Dec 14:36-14:39):
#  - AIM_PIN_SNAP 0 ("In the aim view when you drag near the pin it snaps on it. I don't like that"): dragging the aim ring near the pin
#    leaves it where the finger is (it jumped onto the pin within 4.5 yd on full shots; short shots and putts already had no snap). 4.5 = as v902.
#  - TUT_AIM2_FREE ("In the tutorial second shot if the user goes in to ball view after going to aim view don't show the spotlight in ball view"):
#    once the 2nd shot's aim view has been up, the ball view has no spotlight or dimming (the "Now swing it!" line stays) and anything can be touched.
#  - TUT_PUTT_FT 30 ("Let's make the tutorial putt about 30 feet (it's maybe 23 now)"): the set putt moved back along the same line from the hole
#    (same uphill read, breaking right), 23 -> 30 ft. null = as v902.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'

def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:90], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)

sub(R / 'js/gm-shot.js', [
("function dragTarget(e) {\n", "const AIM_PIN_SNAP = 0; /* v903 (Neil 12 Dec: \"when you drag near the pin it snaps on it. I don't like that\"): the aim ring stays under the finger near the pin. 4.5 (yd, full shots) = as v902 */\nfunction dragTarget(e) {\n"),
("const snap = ['putt', 'pitch', 'flop', 'sand'].includes(G.mode) ? 0 : 4.5;", "const snap = ['putt', 'pitch', 'flop', 'sand'].includes(G.mode) ? 0 : AIM_PIN_SNAP;"),
])
sub(R / 'js/gm-flags.js', [
("const TUT_FREE = true;", "const TUT_AIM2_FREE = true; /* v903 (Neil 12 Dec 14:39): on the tutorial's 2nd shot, once the aim view has been up, back in the ball view there's no spotlight (no dimming, no rings; anything can be touched). false = as v902 */\nconst TUT_PUTT_FT = 30; /* v903 (Neil 12 Dec 14:39, \"about 30 feet (it's maybe 23 now)\"): the tutorial's set putt, moved back along the same line from the hole. null = as v902 (~23 ft) */\nconst TUT_FREE = true;"),
])
sub(R / 'js/tut.js', [
("(G.aimGoal === 1 || G.lie === 'green' || G.mode === 'putt' || done.has('pick2')); /* TUT_FREE",
 "(G.aimGoal === 1 || G.lie === 'green' || G.mode === 'putt' || done.has('pick2') || (TUT_AIM2_FREE && aim2 && G.stroke === 2)); let aim2 = false; /* TUT_AIM2_FREE (v903): the 2nd shot after its aim view */ /* TUT_FREE"),
("function tick(now) {\\n    if (fin) return;", "function tick(now) {\\n    if (fin) return; if (G.stroke === 2 && G.aimGoal === 1) aim2 = true; /* TUT_AIM2_FREE */"),
("4: TUT_PUTT_BREAK ? [-7, 377.5, 'green'] : [-4, 379, 'green'] }",
 "4: TUT_PUTT_BREAK ? (TUT_PUTT_FT ? [-9 + 2 / Math.hypot(2, 7.5) * TUT_PUTT_FT / 3, 385 - 7.5 / Math.hypot(2, 7.5) * TUT_PUTT_FT / 3, 'green'] : [-7, 377.5, 'green']) : [-4, 379, 'green'] } /* TUT_PUTT_FT (v903): from the pin (-9, 385) out along the old spot's line */"),
])
s = (R / 'index.html').read_text(); assert "BUILD = 'v902'" in s; (R / 'index.html').write_text(s.replace("BUILD = 'v902'", "BUILD = 'v903'"))
print('v903')
