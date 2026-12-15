# v0.72 (Neil 15 Dec 16:55: "start them each at 1.6s instead of 1.8s, so everything the same but they show up 200ms
# earlier"): in the fly-over, the course record tag (.recFly) and the tour's leaderboard card (.seaFly) start at 1.6 s
# (were 1.8 s); Chip's line in the tour card starts typing 200 ms earlier with it (FLY_IN_MS 2400 -> 2200).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/index.html', 'animation:recFly 6.3s ease-in-out 1.8s both', 'animation:recFly 6.3s ease-in-out 1.6s both')
SJ = R / 'src/js/season.js'
edit(SJ, '.seaFly{animation:seaFlyIn .76s ease-in-out 1.8s both', '.seaFly{animation:seaFlyIn .76s ease-in-out 1.6s both')
edit(SJ, 'const FLY_IN_MS = 2400;', 'const FLY_IN_MS = 2200; /* (v0.72: was 2400, with the card 200 ms earlier) */')
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.72'", h))
print('v0_72_fly_tags_earlier: ok')
