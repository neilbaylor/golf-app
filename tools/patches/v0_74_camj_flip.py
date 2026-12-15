# v0.74 (patch v0_74_camj_flip; Neil 15 Dec: "i think the camera bug on the green is still happening on my iphone sometimes", confirmed on v0.71).
# PROF_CAMJ2: the ?prof "camera jumps" catcher (v0.30, PROF_CAMJ) also catches screen-orientation flips. v0.71's putt flip kept the camera's
# position and pitch smooth and only turned the picture (~170 deg in one frame), which the catcher (steps, rises, pitch turns, size changes) could
# not see. Now every drawn play frame, full-shot flights included (pin cam endings, chips onto the green), records how far the camera looks from
# straight down (dn) and how much the picture turned since the last frame (rt: the turn of camera.up as seen on screen). A turn of 40+ deg in one
# frame, or 90+ deg within 150 ms, is kept as a 'flip' with the frames around it (full-shot flight frames only when the camera looks within 30 deg
# of straight down). Rows also show view changes (<from), the last shot's mode, whether it was struck from the overhead view (top), and the lie.
# The old checks (step / rise / turn / size) see exactly the frames they saw before (full-shot flight frames are left out of them).
# Only with ?prof; without it nothing runs. PROF_CAMJ2 = false: as v0.72.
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

sub('src/js/gm-flags.js', [(
    "const PUTT_CAM_UP = ",
    "const PROF_CAMJ2 = true; /* v0.74 (Neil 15 Dec, the putt camera bug 'still happening on my iphone sometimes' on v0.71): ?prof's camera-jumps catcher also catches picture flips (the screen's up turning 40+ deg in a frame, or 90+ in 150 ms), in every play frame incl. full-shot flights, with the last shot's mode, overhead or not, and the lie. Only with ?prof. false = as v0.72 */\n"
    "const PUTT_CAM_UP = ")])

sub('src/js/gm-prof.js', [
    # the catcher's state: the last frame's up, the shot it is watching
    ("s0: { on: false }, re: null }; /* PROF_CAMJ (v0.30",
     "s0: { on: false }, re: null, nf: 0, lf: -1e9, uok: false, u0: new THREE.Vector3(), uv: new THREE.Vector3(), fv: new THREE.Vector3(), sm: '', vprev: '' }; /* (PROF_CAMJ2: nf non-flight frames in a row, u0 the last frame's up, sm the last shot's mode) */ /* PROF_CAMJ (v0.30"),
    # rows: dn / rt / flight / view change / shot
    ("${r.nsz ? ' size ' + cjSz(r) : ''}`); }",
     "${r.nsz ? ' size ' + cjSz(r) : ''}${PROF_CAMJ2 ? ` dn ${(r.dn || 0).toFixed(1)} rt ${(r.rt || 0).toFixed(1)}${r.fs ? ' fs' : ''}${r.vc ? ' <' + r.vc : ''} shot ${r.sm || '-'}${r.top ? ' top' : ''}` : ''}`); }"),
    ("CAMJ.ev.push({ head: `@${((t0 - P.t0) / 1000).toFixed(1)}s ${q.why} · ${q.hole} stroke ${q.stroke} · size ${cjSz(cjAt(at))}`, rows });",
     "CAMJ.ev.push({ head: `@${((t0 - P.t0) / 1000).toFixed(1)}s ${q.why} · ${q.hole} stroke ${q.stroke} · size ${cjSz(cjAt(at))}${PROF_CAMJ2 ? ` · view ${cjAt(at).v} · last shot ${cjAt(at).sm || '-'}${cjAt(at).top ? ' (from the overhead view)' : ''} · lie ${cjAt(at).l}` : ''}`, rows });"),
    ("camera jumps (PROF_CAMJ: outside full-shot flights; * the frame; ms from it)",
     "camera jumps (PROF_CAMJ${PROF_CAMJ2 ? '2: all play frames, flips = the picture turning; dn deg from straight down, rt deg turned since the last frame, fs full-shot flight, <view before, shot = last shot mode, top = struck from the overhead view' : ': outside full-shot flights'}; * the frame; ms from it)"),
    # every play frame (full-shot flights too, flagged), the up vector and its turn
    ("function camTick(now) { let skip = true, hole = '';",
     "function camTick(now) { let skip = true, hole = '', fs = false;"),
    ("try { skip = MENU.on || FLY.on || INTRO.on || (G.view === 'flight' && !(G.shot && G.shot.putt)); hole = CID + ' ' + HOLE_N; } catch (e) {}",
     "try { fs = G.view === 'flight' && !(G.shot && G.shot.putt); skip = MENU.on || FLY.on || INTRO.on || (fs && !PROF_CAMJ2); hole = CID + ' ' + HOLE_N; } catch (e) {} /* PROF_CAMJ2: full-shot flights watched too (fs) */"),
    ("if (hole !== CAMJ.hole || skip) { CAMJ.len = 0; CAMJ.hole = hole; if (skip) return; }",
     "if (hole !== CAMJ.hole || skip) { CAMJ.len = 0; CAMJ.nf = 0; CAMJ.uok = false; CAMJ.hole = hole; if (skip) return; }"),
    ("r.as = c.aspect;",
     "r.as = c.aspect; r.fs = fs; CAMJ.nf = fs ? 0 : CAMJ.nf + 1;\n"
     "    if (PROF_CAMJ2) { const U = CAMJ.uv.set(0, 1, 0).applyQuaternion(c.quaternion), F = CAMJ.fv.set(0, 0, -1).applyQuaternion(c.quaternion); r.dn = Math.acos(clamp(-F.y, -1, 1)) * 57.2958; r.rt = 0; /* PROF_CAMJ2: how far from straight down, and how far the picture turned since the last frame (the last up, seen on this frame's screen) */\n"
     "      if (CAMJ.uok) { const Q = CAMJ.u0, d = Q.dot(F), px = Q.x - F.x * d, py = Q.y - F.y * d, pz = Q.z - F.z * d, pl = Math.hypot(px, py, pz); if (pl > 1e-4) { const cs = clamp((px * U.x + py * U.y + pz * U.z) / pl, -1, 1), sx = py * U.z - pz * U.y, sy = pz * U.x - px * U.z, sz = px * U.y - py * U.x; r.rt = Math.acos(cs) * 57.2958 * (sx * F.x + sy * F.y + sz * F.z < 0 ? 1 : -1); } }\n"
     "      CAMJ.u0.copy(U); CAMJ.uok = true; if (G.view === 'flight' && CAMJ.vprev !== 'flight') CAMJ.sm = G.mode; r.sm = CAMJ.sm; r.top = !!(G.shot && G.shot.fromTop); r.vc = CAMJ.vprev && CAMJ.vprev !== G.view ? CAMJ.vprev : ''; CAMJ.vprev = G.view; }"),
    # the flip check first; the old checks only on the frames they saw before
    ("const L = CAMJ.len; if (L < 6) return; const a = cjAt(1)",
     "if (PROF_CAMJ2 && CAMJ.len >= 2 && (!fs || r.dn < 30)) { let s = 0; for (let j = 0; j < CAMJ.len; j++) { const q = cjAt(j); if (now - q.t > 150) break; s += Math.abs(q.rt || 0); } /* PROF_CAMJ2: a flip */\n"
     "      if ((Math.abs(r.rt) >= 40 || s >= 90) && Math.abs(now - CAMJ.lf) > 500) { CAMJ.lf = now; /* (its own spacing: a step just before doesn't hide it) */ let st = 0; try { st = G.stroke; } catch (er) {} CAMJ.pend.push({ id: r.id, why: `flip ${r.rt.toFixed(0)} deg (${s.toFixed(0)} in 150 ms, ${r.dn.toFixed(1)} deg from straight down)`, hole, stroke: st, t0: now }); return; } }\n"
     "    const L = PROF_CAMJ2 ? Math.min(CAMJ.len, CAMJ.nf) : CAMJ.len; if (L < 6) return; const a = cjAt(1)"),
])

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.74'", s, count=1)
assert s2.count("BUILD = 'v0.74'") == 1
if s2 != s: f.write_text(s2)
print('v0.74 PROF_CAMJ2 applied')
