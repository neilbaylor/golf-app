# v0.71 (patch v0_68; Neil 14-15 Dec): "after putting the camera jumps up and then jumps back down into putt view very quickly" ...
# "i can recreate the putting 'camera jump' in the tutorial, it seems to happen every time on my desktop".
# Cause: a putt struck from the overhead putt view leaves it with the flight camera's follow: the camera eases from above
# the middle of the putt down to just behind the ball (2/s) while its look point eases back onto the ball much faster (7/s).
# The overhead view stands beyond the ball, so the look point passes right under the camera while it is still ~35 yd up:
# for a moment it looks exactly straight down, and lookAt (world up) takes the screen's "up" from a tiny sideways offset.
# That offset reverses, so the picture spins ~180 deg in one frame, stays upside down for ~170 ms, and spins back as the
# camera passes back over the ball (tutorial putt at 1440x900: +200 ms and +383 ms into the roll). Phone framing on the
# same putt passes 1.4 deg from straight down and doesn't flip; other putts can (Neil's "sometimes" on his phone).
# PUTT_CAM_UP: while a shot struck from the overhead view looks within a few degrees of straight down, the screen's up is
# held where it was instead of being taken from that offset; once the look is clearly off vertical (r = sideways / drop
# >= hi) it is exactly v0.69's lookAt again. Normal putt framing is unchanged (both ends of the putt's camera are outside the
# band, and a held up that matches the look direction gives the same picture). null = as v0.69.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def sub(f, pairs):
    p = R / f; s = p.read_text(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, a[:80], s.count(a))
        s = s.replace(a, b)
        assert s.count(b) == 1, (f, b[:80])
    if s != s0: p.write_text(s)

# 1. the flag
sub('src/js/gm-flags.js', [(
    "const TUT_SHOT_CARD = true;",
    "const PUTT_CAM_UP = { lo: .015, hi: .06 }; /* v0.71 (Neil 14-15 Dec, \"after putting the camera jumps up and then jumps back down into putt view very quickly\", every time on the tutorial's putt on his desktop): a putt struck from the overhead view eases its camera down behind the ball while the look point runs back under it, so for a moment the camera looks straight down and lookAt flipped the picture upside down for ~170 ms and back. While a shot from the overhead view looks within a few degrees of straight down (sideways / drop below hi), the screen's up is held where it was (fully below lo); clear of that it is the plain lookAt. null = as v0.69 */\n"
    "const TUT_SHOT_CARD = true;")])

# 2. the flight camera's last step: the held up instead of world up near vertical
sub('src/js/gm-shot.js', [
    ("  camera.position.copy(camFollow); camLook.copy(lookFollow); camera.lookAt(camLook);\n",
     "  camera.position.copy(camFollow); camLook.copy(lookFollow); if (PUTT_CAM_UP && S.fromTop) puttCamLook(S, dt); else camera.lookAt(camLook);\n"),
    ("function updateFlight(dt) {\n",
     "function puttCamLook(S, dt) { /* PUTT_CAM_UP: the screen's up held while the camera looks (nearly) straight down; the plain lookAt once it is clear of vertical */\n"
     "  const P = camera.position, dx = camLook.x - P.x, dz = camLook.z - P.z, dy = P.y - camLook.y, hh = Math.hypot(dx, dz), r = dy > 1e-6 ? hh / dy : 1;\n"
     "  if (!S.cup) { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); u.y = 0; if (u.lengthSq() < 1e-8) u.set(dx, 0, dz); if (u.lengthSq() < 1e-8) u.set(0, 0, -1); S.cup = u.normalize(); } /* the overhead view's own screen-up (last frame's picture), flattened */\n"
     "  const w = clamp((r - PUTT_CAM_UP.lo) / (PUTT_CAM_UP.hi - PUTT_CAM_UP.lo), 0, 1), k = w * w * (3 - 2 * w), U = S.cup;\n"
     "  if (k >= 1 && hh > 1e-6) { U.set(dx / hh, 0, dz / hh); camera.lookAt(camLook); return; } /* clear of vertical: exactly the plain lookAt (its up is this direction) */\n"
     "  if (k > 0 && hh > 1e-6) { const a = 1 - Math.pow(1 - k, Math.max(0, dt) * 60); U.x += (dx / hh - U.x) * a; U.z += (dz / hh - U.z) * a; const l = Math.hypot(U.x, U.z); if (l > 1e-6) { U.x /= l; U.z /= l; } else U.set(dx / hh, 0, dz / hh); } /* easing over to the look's own direction, at the same rate at any frame rate */\n"
     "  camera.up.copy(U); camera.lookAt(camLook); camera.up.set(0, 1, 0); }\n"
     "function updateFlight(dt) {\n"),
])

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.71'", s, count=1)
assert s2.count("BUILD = 'v0.71'") == 1
if s2 != s: f.write_text(s2)
print('v0.71 PUTT_CAM_UP applied')
