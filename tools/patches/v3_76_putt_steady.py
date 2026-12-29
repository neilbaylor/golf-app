#!/usr/bin/env python3
r"""v3.76, ?puttsteady test link (off by default): the putt camera doesn't turn the picture on a breaking putt (Neil 29 Dec
12:25, "sometimes when i have a long putt that breaks a fair bit the putting camera isnt very smooth as it follows the ball
... Not a problem on straight putts"). The putt camera looks almost straight down, so the screen's up is the direction of the
short sideways gap from the camera to the look point. The look follows the ball quickly (rate 7), the camera slowly (rate 2):
while the ball rolls the look runs ahead of the camera along the ball's own direction, so when a putt breaks that direction
swings round with it, and the picture with it, and swings back as the ball slows. On a straight putt the gap keeps pointing
down the line. With this on, the camera keeps the heading it had at the strike: it stays level sideways with the look point
(so it follows the ball across the green as closely as the look does) and trails along that heading only. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:70]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
s = one(s, "function updateFlight(dt) {\n", """const PUTT_STEADY = { on: /[?&]puttsteady\\b/.test(location.search) }; /* ?puttsteady test link (v3.76, Neil 29 Dec 12:25; tools/patches/v3_76_putt_steady.py): on a putt the picture keeps the heading it had at the strike instead of turning with the break */
function puttHead(S, fd) { if (S.phd) return S.phd; const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), l = camera.getWorldDirection(new THREE.Vector3()); u.y = 0; l.y = 0; const v = u.lengthSq() > l.lengthSq() ? u : l; if (v.lengthSq() < 1e-6) v.copy(fd); return S.phd = v.normalize(); } /* PUTT_STEADY: the way up the screen, on the ground, at the strike */
function updateFlight(dt) {
""")
s = one(s, "if (S.putt) { chase.copy(pos).addScaledVector(fd, -.75);", "if (S.putt) { chase.copy(pos).addScaledVector(PUTT_STEADY.on ? puttHead(S, fd) : fd, -.75);")
s = one(s, "  if (PIN_CAM && S.pc) PC.cam(S, pos, dt); /* PIN_CAM: the low camera by the flag takes over */\n", "  if (PUTT_STEADY.on && S.putt) { const h = puttHead(S, fd), e = (lookFollow.x - camFollow.x) * -h.z + (lookFollow.z - camFollow.z) * h.x; camFollow.x -= h.z * e; camFollow.z += h.x * e; } /* PUTT_STEADY: level with the look sideways, so the picture can't turn */\n  if (PIN_CAM && S.pc) PC.cam(S, pos, dt); /* PIN_CAM: the low camera by the flag takes over */\n")
if s != o: wr('js/gm-shot.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.76: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.76'", h, count=1))
