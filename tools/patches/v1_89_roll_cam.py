#!/usr/bin/env python3
"""ROLL_CAM (Neil 21 Dec 18:17: balls that land on a big uphill and come back, "the camera struggled to follow it"; 19:00 "Yes build your camera fix").
The flight camera picked its spot from where the ball LANDS, so one that rolled back toward the player ran at the camera (which glided 4-5 yd
in after the landing, then had to back up: Coniferous 10, a pitch) or off the side of the picture (Coniferous 14, a lob wedge: the miss
camera's look, pulled toward the flag, never turned enough). The whole roll is known at the strike, so for a ball that comes back at least
min yd toward the player, and whose view is the one from behind the ball, the camera's spot comes from where the ball FINISHES: near yd short of
the finish, or, for a long way back (over keep yd), starting at most near + keep yd short of the furthest point and easing back only as the ball
itself does; high enough to see the whole roll over the ground and clear of the trees, one move, no turning round; the look stays on the ball.
Balls that run on, putts, the pin cam and the views from beyond the green (the landing cut, the tower) are untouched.
ROLL_CAM = null: exactly as before. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, SH, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'js', 'gm-shot.js'), P('src', 'index.html')
FLAG = ("const ROLL_CAM = { min: 2.5, near: 13, keep: 14, h: 4, ups: [0, 2, 4, 7, 10], side: 2.5 }; /* ROLL_CAM (Neil 21 Dec, balls that come back down a slope at the camera): yd it must come back; the camera "
        "near yd short of where it finishes (at most near + keep yd short of the furthest point, then easing back with the ball); h yd over the ground, more (ups) until the whole roll is in sight. null = as before (the spot from the landing) */\n")
s = open(FL, encoding='utf-8').read()
if 'const ROLL_CAM =' not in s: open(FL, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + FLAG)
edit(SH, "function camTake(S, pos, fd, rgt, L, E, chase, cx0, cy0, cz0, tau, hb, tree, ws) {",
"""function rollCamPlan(S, fd, rgt, L, TR) { /* ROLL_CAM: once a shot: null unless the ball comes back toward the player by min yd; else the camera's two spots (C0 as it lands, C1 as it stops) and how far along the roll goes */
  const Q = ROLL_CAM, gp = S.gnd && S.gnd.pts; if (!Q || !gp || gp.length < 4) return null; const al = p => (p.x - L.x) * fd.x + (p.z - L.z) * fd.z, la = p => (p.x - L.x) * rgt.x + (p.z - L.z) * rgt.z, e = gp[gp.length - 1]; let mx = 0, im = 0; for (let i = 0; i < gp.length; i++) { const a = al(gp[i]); if (a > mx) { mx = a; im = i; } }
  const ae = al(e), back = mx - ae; if (back < Q.min) return null; const le = la(e), a1 = ae - Q.near, a0 = Math.max(a1, mx - Q.near - Q.keep), see = [im, .25, .5, .75, 1].map(k => gp[k === im ? im : Math.round(im + (gp.length - 1 - im) * k)]);
  const spot = (a, l, pts) => { for (const up of Q.ups) for (const s of S.carry > 60 ? [S.landSide || 1, -(S.landSide || 1), 0] : [0, 1, -1]) { const C = new THREE.Vector3(L.x + fd.x * a + rgt.x * (l + s * Q.side), 0, L.z + fd.z * a + rgt.z * (l + s * Q.side)); C.y = groundHW(C.x, C.z) + Q.h + up; if (C.y < e.y + 2.5 || !ctkFree(C, TR)) continue;
      let ok = true; for (const p of pts) { for (let k = .15; k < .95 && ok; k += .1) { const x = C.x + (p.x - C.x) * k, z = C.z + (p.z - C.z) * k; if (C.y + (p.y + .1 - C.y) * k < groundHW(x, z) + .05) ok = false; } if (!ok) break; } if (ok) return C; } return null; };
  const C1 = spot(a1, le * .6, a0 > a1 ? see.slice(2) : see), C0 = a0 > a1 + .5 ? spot(a0, 0, see.slice(0, 3)) : C1; return C0 && C1 ? { C0, C1, mx, back, al, tm: gp[im].t, f: 0 } : null; }
function rollCam(S, pos, chase, tau, tree) { /* ROLL_CAM: over the flight the camera comes to C0, there before the ball lands; from the ball's furthest point on it only ever backs, as far along as the ball has come */
  const T = S.rcm; if (S.phase === 'air') { const w = smoother(clamp((tau - .2) / .65, 0, 1)); chase.lerp(T.C0, w); } else { if (S.rollT >= T.tm) T.f = Math.max(T.f, clamp((T.mx - T.al(pos)) / T.back, 0, 1)); chase.copy(T.C0).lerp(T.C1, T.f); }
  chase.y = Math.max(chase.y, groundHW(chase.x, chase.z) + 2.5); }
function camTake(S, pos, fd, rgt, L, E, chase, cx0, cy0, cz0, tau, hb, tree, ws) {""")
edit(SH, "  const T = S.ctk, air = S.phase === 'air'; if (!T || T.k === 'today') return;\n",
"""  if (ROLL_CAM && S.rcm === undefined && S.ctk) S.rcm = S.pc || tree || S.putt || !(S.ctk.k === 'on' || (S.ctk.k === 'today' && /no swing|looks on/.test(S.ctk.why))) ? null : rollCamPlan(S, fd, rgt, L, ctkTrees(S, L)); if (S.rcm) { chase.set(cx0, cy0, cz0); return rollCam(S, pos, chase, tau, tree); } /* ROLL_CAM */
  const T = S.ctk, air = S.phase === 'air'; if (!T || T.k === 'today') return;
""")
edit(SH, "  if (CAM_SMART && S.lcam && ws > 0) { const k = (1 - Math.exp(-dt * 7))", "  if (CAM_SMART && S.lcam && !S.rcm && ws > 0) { const k = (1 - Math.exp(-dt * 7))")
edit(SH, "const k1 = (1 - Math.exp(-dt * (S.phase === 'air' ? 2.6 + ws * 1.5 : tree ? .6 : 2))) * ein;", "const k1 = (1 - Math.exp(-dt * (S.phase === 'air' ? (S.rcm ? 5 : 2.6 + ws * 1.5) : tree ? .6 : S.rcm ? 4 : 2))) * ein;")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.89'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('ROLL_CAM applied')
