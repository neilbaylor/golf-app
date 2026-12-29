#!/usr/bin/env python3
r"""v3.80: (1) PUTT_STEADY (v3.76) is on for everyone (Neil 29 Dec 13:28 "puttsteady seems good, lets turn it on for
everyone"; ?noputtsteady = off). (2) ?softskip test link (off by default), TAP_SOFT: a tap that skips the camera's glide
(Neil 13:29 "sometimes when i click to sort of skip the camera transitions, the camera moves really fast as it goes into
putting, and its a bit jarring - do you see why?"). TAP_FF played whatever was left of the glide in .25 s, however far or
however much of a turn, and the speed jumped on the tap. With the link the rest takes longer the more there is to turn or
travel (min to max s; a small move is as quick as before) and carries on from the speed the camera had. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
s = one(s, "const PUTT_STEADY = { on: /[?&]puttsteady\\b/.test(location.search) }; /* ?puttsteady test link (v3.76, Neil 29 Dec 12:25;", "const PUTT_STEADY = { on: !/[?&]noputtsteady\\b/.test(location.search) }; /* on for everyone since v3.80 (Neil 29 Dec 13:28; ?noputtsteady = off) (v3.76, Neil 29 Dec 12:25;")
a = "function camFF() { if (!TAP_FF || !G.camTween || G.camTween.t >= 1) return false; const T = G.camTween, left"
b = r"""const TAP_SOFT = { on: /[?&]softskip\b/.test(location.search), min: .25, max: .85, deg: 150, yd: 70 }; /* ?softskip test link (v3.80, Neil 29 Dec 13:29; tools/patches/v3_80_putt_steady_on.py): a skipped glide takes min..max s: what is left to turn at deg a second, or to travel at yd a second, whichever is longer */
function camSoft(T) { /* TAP_SOFT: the rest of the glide from the speed it has, eased to a stop */
  const left = (1 - T.t) * T.dur, k0 = T.k || 0, D = T.dst; if (T.ff || !D || left <= TAP_SOFT.min) return; const hd = (p, l) => Math.atan2(l.z - p.z, l.x - p.x); let tn = T.orb ? Math.abs(T.orb.d) * (1 - k0) : Math.abs(hd(D.p, D.l) - hd(camera.position, camLook)) % (2 * Math.PI); if (tn > Math.PI) tn = 2 * Math.PI - tn;
  const s = Math.min(left, clamp(Math.max(tn * 180 / Math.PI / TAP_SOFT.deg, camera.position.distanceTo(D.p) / TAP_SOFT.yd), TAP_SOFT.min, TAP_SOFT.max)); T.ff = { s, t: 0, k0, v: Math.min((T.kv || 0) * s, 2.5 * (1 - k0)), t0: T.t }; }
function camK(T, dt, ease) { /* the glide's place 0..1 this frame */
  const X = T.ff; let k; if (X) { X.t += dt; const q = Math.min(1, X.t / X.s), r = 1 - q; T.t = q >= 1 ? 1 : X.t0 + (1 - X.t0) * q; k = 1 - r * r * (1 - X.k0) * (1 + 2 * q) + X.v * q * r * r; k = Math.min(1, k); } else { T.t += dt / T.dur; k = ease(clamp(T.t, 0, 1)); }
  T.kv = dt > 0 ? (k - (T.k || 0)) / dt : 0; T.k = k; return k; }
function camFF() { if (!TAP_FF || !G.camTween || G.camTween.t >= 1) return false; if (TAP_SOFT.on) { camSoft(G.camTween); return true; } const T = G.camTween, left"""
s = one(s, a, b)
s = one(s, "  if (G.camTween && CAM_ORBIT && G.camTween.piv && !G.camTween.orb) camOrbitInit(G.camTween, pos, look); /* CAM_ORBIT */", "  if (G.camTween && CAM_ORBIT && G.camTween.piv && !G.camTween.orb && !G.camTween.ff) camOrbitInit(G.camTween, pos, look); /* CAM_ORBIT */ if (TAP_SOFT.on && G.camTween) { const D = G.camTween.dst || (G.camTween.dst = { p: new THREE.Vector3(), l: new THREE.Vector3() }); D.p.copy(pos); D.l.copy(look); } /* TAP_SOFT: where the glide is going */")
s = one(s, "const T = G.camTween; T.t += dt / T.dur; const k = smoother(clamp(T.t, 0, 1)); camOrbitAt(", "const T = G.camTween, k = camK(T, dt, smoother); camOrbitAt(")
s = one(s, "const T = G.camTween; T.t += dt / T.dur; const k = easeIO(clamp(T.t, 0, 1)); const hop =", "const T = G.camTween, k = camK(T, dt, easeIO); const hop =")
if s != o: wr('js/gm-shot.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.80: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.80'", h, count=1))
