"""CD_MTN_H (Neil 21 Dec 18:08 'Mountains are a touch too big'): Course 6's mountains' height as a share of what v1.61 drew (it stretched them x1.7 upward).
Height only, from the range's own foot: every peak stays over the same place and the foot stays where it meets the land and the sea; the small clouds on the highest summit keep their place on its slope.
CD_MTN_FOOT: the mesh started 3.5 km out, where the lower slopes still stand 150-280 m high, so from the course its near edge hung over the land with a strip of sky under it (right of the hotel). The data now runs on down the real slopes to 2.15 km (build_cd.py MTN_NEAR); here those near rows are set just behind the shore's card, and the last row meets the shore. Same draw. Does nothing with the old data.
Measured from the DEM at the photos' own cameras (18, 16, 15, 9): 1 draws the skyline 1.42-1.54 x its true angle, .7 is the true height. 1 = as v1.86; .7 is Neil's pick (C, 21 Dec).
CD_MTN_COL (the same pick): the range grey-green as in his hole 18 photo: heather and tops #7a7a60, the conifer band #3e5a48, a softer and lighter shade; the far haze as before. false = CD_LOOK2's plum-brown. Runs on main by itself, or after v1_94_cd_back9."""
import re, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); VER = 'v1.94'; FOOT = 'true'; SHARE = sys.argv[1] if len(sys.argv) > 1 else '.7'
p = os.path.join(R, 'src/js/gm-scenery.js'); s = open(p, encoding='utf-8').read()
if 'CD_MTN_H' in s: s = re.sub(r'const CD_MTN_H = [0-9.]+;', 'const CD_MTN_H = ' + SHARE + ';', s, 1); print(VER, 'CD_MTN_H: share set to', SHARE)
else:
    def rep(a, b):
        global s
        assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    rep('function cdMtnDem() {', "const CD_MTN_H = " + SHARE + "; /* CD_MTN_H (Neil 21 Dec): the mountains' height, a share of v1.61's x1.7 stretch (1: as before; .7: their true height above the horizon from the course). Height only, from the foot up */\nfunction cdMtnDem() {")
    rep('function cdMtnDem() {', "const CD_MTN_FOOT = " + FOOT + "; /* CD_MTN_FOOT: the range runs on down to the shore (its near edge hung in the sky, inland side) */\nfunction cdMtnFoot(Q) { /* the mesh's near rim: vertices on an edge of one triangle only, under 4.2 km from the course; found once */\n  if (Q.ft) return Q.ft; const n = Q.v.length / 3, E = new Map(), F = Q.ft = new Uint8Array(n); if (!Q.near) return F; for (let i = 0; i < Q.t.length; i += 3) for (let k = 0; k < 3; k++) { const a = Q.t[i + k], b = Q.t[i + (k + 1) % 3], q = a < b ? a * n + b : b * n + a; E.set(q, (E.get(q) || 0) + 1); }\n  for (const [q, c] of E) if (c === 1) for (const i of [Math.floor(q / n), q % n]) if (Math.hypot(Q.v[i * 3], Q.v[i * 3 + 1]) < 420) F[i] = 1; return F; }\nfunction cdMtnDem() {")
    rep('Rr = clamp(1550 + (D - 4150) * .075, 1550, 2450)', 'Rr = FT && D < 4150 ? Math.max(1456, 1550 - (4150 - D) * .036) : clamp(1550 + (D - 4150) * .075, 1550, 2450)')
    rep('Q = CD_MTN, b = (M.brg || 0)', 'Q = CD_MTN, FT = CD_MTN_FOOT ? cdMtnFoot(Q) : null, b = (M.brg || 0)')
    rep('hm = Q.v[i * 3 + 2], u = (de * fn', 'hm = FT && FT[i] ? 0 : Q.v[i * 3 + 2], u = (de * fn')
    rep('const hm = Q.v[i * 3 + 2]; c.copy(FL)', 'const hm = FT && FT[i] ? Math.min(130, Q.v[i * 3 + 2]) : Q.v[i * 3 + 2]; c.copy(FL)')
    rep('function cdMtnDem() {', "const CD_MTN_COL = true; /* CD_MTN_COL (Neil 21 Dec, his pick C): the mountains grey-green as in his hole 18 photo; false: CD_LOOK2's plum-brown heather */\nfunction cdMtnDem() {")
    rep("FO = new THREE.Color(CD_LOOK2 ? '#294a3e'", "FO = new THREE.Color(CD_MTN_COL ? '#3e5a48' : CD_LOOK2 ? '#294a3e'")
    rep("MO = new THREE.Color(CD_LOOK2 ? '#5e3f3f'", "MO = new THREE.Color(CD_MTN_COL ? '#7a7a60' : CD_LOOK2 ? '#5e3f3f'")
    rep("TO = new THREE.Color(CD_LOOK2 ? '#68505a'", "TO = new THREE.Color(CD_MTN_COL ? '#7c7b68' : CD_LOOK2 ? '#68505a'")
    rep('c.multiplyScalar(CD_LOOK2 ? clamp(', 'c.multiplyScalar(CD_MTN_COL ? clamp(.72 + .52 * nv.dot(sd), .62, 1.16) : CD_LOOK2 ? clamp(')
    rep('/ .9144 * k * CD_DEM_VX;', '/ .9144 * k * CD_DEM_VX * CD_MTN_H;')
    rep('cx = px(pk[0]), cy = py(pk[1]) + 2;', 'cx = px(pk[0]), cy = py(pk[1] * CD_MTN_H) + 2;'); print(VER, 'CD_MTN_H: applied, share', SHARE)
open(p, 'w', encoding='utf-8').write(s)
q = os.path.join(R, 'src/index.html'); h = open(q, encoding='utf-8').read(); h, k = re.subn(r"BUILD = 'v[0-9.]+'", "BUILD = '" + VER + "'", h, 1); assert k == 1; open(q, 'w', encoding='utf-8').write(h)
