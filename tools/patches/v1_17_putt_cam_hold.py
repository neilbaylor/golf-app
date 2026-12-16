# v1.17 PUTT_CAM_UP.hold (Neil 16 Dec, desktop ?prof log on v1.16: "i think the camera flip happened twice", two 180°
# flips on Peach National 1, each at the first frames of a putt struck from the overhead view, 1799x911 at 30 Hz):
# v0.71's puttCamLook holds the overhead view's screen-up while the camera looks nearly straight down, then eases it to
# the look's own direction. But when the overhead camera sits a touch past its look point (it looks slightly back,
# toward the ball, as the wide desktop framing does), the look's direction is the opposite of the screen-up, and that
# ease turned the picture 180° in a frame or two. Now, while the look points against the held screen-up, the screen-up
# is held as it is; the ease (and the plain lookAt once clear of vertical) only resumes when the look comes round to
# the same side, as the chase camera moves behind the ball. hold: false = as v1.16.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/js/gm-flags.js', "const PUTT_CAM_UP = { lo: .015, hi: .06 };", "const PUTT_CAM_UP = { lo: .015, hi: .06, hold: true }; /* (v1.17 hold: while the look points against the held screen-up, keep it: no 180° turn when the overhead camera looked slightly back) */")
edit(R / 'src/js/gm-shot.js', "  const w = clamp((r - PUTT_CAM_UP.lo) / (PUTT_CAM_UP.hi - PUTT_CAM_UP.lo), 0, 1), k = w * w * (3 - 2 * w), U = S.cup;\n",
 "  const w = clamp((r - PUTT_CAM_UP.lo) / (PUTT_CAM_UP.hi - PUTT_CAM_UP.lo), 0, 1), k = w * w * (3 - 2 * w), U = S.cup;\n"
 "  if (PUTT_CAM_UP.hold && hh > 1e-6 && U.x * dx + U.z * dz < 0) { camera.up.copy(U); camera.lookAt(camLook); camera.up.set(0, 1, 0); return; } /* v1.17 hold: the look points back against the screen-up: keep the picture as it is until it comes round */\n")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.17'", H.read_text()))
print('v1_17_putt_cam_hold: ok')
