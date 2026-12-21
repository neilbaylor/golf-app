#!/usr/bin/env python3
"""v1.63: Coniferous Club straw edges and marram (Neil 20 Dec 21:14, 'B with light A', from the 19:07 mocks in /home/claude/cf_mock):
1. CF_MARRAM (mock B): Course 6's marram tufts (the fescue cards, CD_FESC-sized) in Coniferous's waste beds, in a straw copy of the fescue texture
   (wheat-brown blades, every third rust, pale tips; a little rust by instance), sparse: clusters of 2-6 and singles within 100 yd of the hole's line,
   none on a fairway, bunker or path. One more instanced draw (4 triangles a tuft, culled past 102 yd); cosmetic (the lie stays the bed's).
2. CF_STRAW (light mock A): the bunkers' lip mops in straw / tan / wheat with a little olive and rust (CF_MOP_COL; spacing CF_STRAW_MOPS, a touch
   fuller than Coniferous's own), straw mops along the waste beds' edges within CF_WASTE_MOPS.near yd of the line (the same instanced mop draw: no new
   draws). No painted rim: the mock's (Course 6's bearded rim, in straw) smudged at ~6 px/yd in close-ups, and a faint one could not be seen while
   costing ~0.2-0.3 s of ground painting a hole; bunker and waste-bed ink outlines are untouched.
Mock C (scrub masses) is not in this patch. Every other course: unchanged (all of it is behind AUGD.course === 'pinevalley').
Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); CO = P('src', 'js', 'gm-course.js'); SC = P('src', 'js', 'gm-scenery.js')

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.63'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# ---- flags ----
edit(IDX, "const CD_BACK = true;", "const CF_MARRAM = true; /* v1.63 (Neil 20 Dec 21:14, mock B): Course 6's tall marram tufts (the fescue cards, CD_FESC-sized) poking out of Coniferous's waste beds, pale straw-brown with some rust, sparse and clustered, within 100 yd of the hole's line (CF_MARRAM_K); cosmetic (the lie is the bed's). One more instanced draw, 4 triangles a tuft. false = none, as v1.62 */\n"
     "const CF_STRAW = true; /* v1.63 (Neil 20 Dec 21:14, 'light A'): Coniferous's sand edges shaggier in straw: the bunkers' lip mops straw / tan (CF_MOP_COL, CF_STRAW_MOPS) and straw mops along the waste beds' edges near the line (CF_WASTE_MOPS), in the same instanced mop draw (no new draws). The painted rim of the mock (Course 6's bearded rim) is left out: at ~6 px/yd it smudged in close-ups, and a faint version could not be seen and cost ~0.2-0.3 s of ground painting a hole; the ink outlines stay as they are. false = the green lip mops of v1.62 */\n"
     "const CF_STRAW_MOPS = { gap: -.72, k0: 1.12, k1: .98, p1: .6, p2: .1, step: .32 }, CF_WASTE_MOPS = { gap: -.25, k: .95, step: .5, near: 50 }; /* CF_STRAW: the bunkers' mop rim (Coniferous's own: gap -.62, k0 1.05, k1 .9, p1 .55, p2 .06, step .34; Course 6's -.95, 1.55, 1.25, .8, .22, .26) and the waste beds' mops (sparser, long bare gaps; only edges within `near` yd of the hole's line) */\n"
     "const CD_BACK = true;")

# ---- straw mops: bunkers, then the waste beds' edges ----
edit(SC, "const LAB_PV_ISLANDS = true",
     "const CF_MOP_COL = ['#b8a46c', '#c6b07a', '#a8925e', '#d4c08c', '#9c8a58', '#bfa874', '#7f7d48', '#727244', '#a5784a']; /* CF_STRAW (v1.63): straw, tan and wheat lip mops, a little olive and rust */\n"
     "const CF_MARRAM_K = { cl: 70, single: 160, near: 100, max: 1600, w: 1.15, h: 1.55 }; /* CF_MARRAM (v1.63): sq yd of waste bed per cluster / per single, how far from the hole's line, the most per hole, the size (Course 6's CD_FESC is 1.3 x 1.95) */\n"
     "const LAB_PV_ISLANDS = true")
edit(SC, "const BL = Object.assign({}, AUGD.LAB.bunkerLip.mops, LV.gen || {}), Rl = rng(4407)",
     "const CFB = CF_STRAW && AUGD.course === 'pinevalley', BL = Object.assign({}, AUGD.LAB.bunkerLip.mops, LV.gen || {}, CFB ? CF_STRAW_MOPS : {}), Rl = rng(4407)")
edit(SC, "c: C(LIPC[Math.floor(Rl() * LIPC.length)]), r: s + .3 }); };",
     "c: C(CFB ? CF_MOP_COL[Math.floor(Rl() * CF_MOP_COL.length)] : LIPC[Math.floor(Rl() * LIPC.length)]), r: s + .3 }); }; /* (CF_STRAW: straw / tan mops) */")
edit(SC, "if (BUILD_TSLICE && bsDue()) yield; if (tufts.length) yield* cullInstG(Gm.blade, grass, tufts, { hideBeyond: 260 });",
     "if (CF_STRAW && PV_LIPS && AUGD && AUGD.course === 'pinevalley' && AUGD.PINE && AUGD.PINE.length) { const K = CF_WASTE_MOPS, Rw = rng(4419), GP = AUGD.GREEN.poly, TP = (AUGD.TEES || []).map(t => t[1]), FW = lipPolys(AUGD.FWY || []), CL = AUGD.CL && AUGD.CL.length > 1 ? AUGD.CL : [[0, 0], [0, 400]]; "
     "const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < CL.length; i++) m = Math.min(m, lipSegD(u, v, CL[i - 1], CL[i])); return m; }; "
     "const add = (u, v, ang, k) => { if (inPoly(u, v, GP) || TP.some(T => inPoly(u, v, T)) || lipNear(FW, u, v, .6) < .6) return; const p = W(u, v, groundHeight(u, v) - .03), s = (.42 + Rw() * .4) * k; e.set((Rw() - .5) * .25, Math.PI + ang + (Rw() - .5) * 1.1, (Rw() - .5) * .25); q.setFromEuler(e); q.premultiply(LQ.setFromAxisAngle(LA.set(Math.sin(ang), 0, Math.cos(ang)), LEAN * 1.2)); mops.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), new THREE.Vector3(s, s * (.85 + Rw() * .4), s)), c: C(CF_MOP_COL[Math.floor(Rw() * CF_MOP_COL.length)]), r: s + .3 }); }; "
     "for (const P of AUGD.PINE) { if (BUILD_TSLICE && bsDue()) yield; const n = P.length; if (n < 3) continue; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const ccw = A > 0, ph = [Rw() * 6.28, Rw() * 6.28], fr = [6.283 / (4 + Rw() * 4), 6.283 / (1.4 + Rw())]; let s0 = 0, carry = 0; "
     "for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = ccw ? tv : -tv, nv = ccw ? -tu : tu, ang = Math.atan2(nv, nu); let t = carry; "
     "while (t < L) { const S = s0 + t, u = a[0] + tu * t, v = a[1] + tv * t, nz = .65 * Math.sin(fr[0] * S + ph[0]) + .35 * Math.sin(fr[1] * S + ph[1]); if (nz > K.gap && dCL(u, v) < K.near) { const o = Rw() * .3; add(u + nu * o, v + nv * o, ang, K.k + .2 * nz + .25 * Rw()); if (Rw() < .35) { const o2 = -.15 - .6 * Rw(); add(u + nu * o2, v + nv * o2, ang, .75 + .25 * Rw()); } } t += K.step * (1 + .8 * Rw()); } carry = t - L; s0 += L; } } } "
     "/* CF_STRAW (v1.63): the waste beds' edges near the line get straw mops too, sparser, in runs with long bare gaps, now and then one down in the sand; into the same mop draw (none on a fairway, green or tee); its own seeded draws */ "
     "if (BUILD_TSLICE && bsDue()) yield; if (tufts.length) yield* cullInstG(Gm.blade, grass, tufts, { hideBeyond: 260 });")

# ---- the marram: a straw copy of the fescue texture, and the waste beds' tufts ----
s = open(CO, encoding='utf-8').read()
if 'function* strawG()' not in s:
    i = s.find("__SP.FESCUE_FX"); k = s.find("function material()", i); k2 = s.find("return mat; }", k) + len("return mat; }")
    assert i > 0 and k > i and k2 > k
    head, tex, mat, tail = s[:i], s[i:k], s[k:k2], s[k2:]
    def rep(t, a, b):
        assert t.count(a) == 1, a[:60]; return t.replace(a, b)
    tex = rep(tex, "let tex = null, mat = null;", "let tex = null, mat = null, stex = null, smat = null; /* (CF_MARRAM: stex / smat, the straw tufts' own) */")
    tex = rep(tex, "function texture() { if (tex) return tex;", "function texture(st) { if (st ? stex : tex) return st ? stex : tex;")
    for a, b in {"'#5c8a34'": "'#7a6c42'", "'#8fa246'": "'#a08c5a'", "'#d2b45e'": "'#c8b07a'", "'#f2dc9a'": "'#eedcae'", "'#4f7c2e'": "'#6e5434'", "'#7c9a40'": "'#946c40'", "'#c4a656'": "'#b98a52'", "'#e8cf88'": "'#e0bc84'", "'#4c7a2c'": "'#6a6038'", "'#7f9a40'": "'#8e7e50'", "'#bfa654'": "'#b49e6c'", "'#f7e8b4'": "'#f4e6c0'"}.items():
        tex = rep(tex, a, "(st ? %s : %s)" % (b, a))
    tex = rep(tex, "tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; SHARED.add(tex); return tex; }", "const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; SHARED.add(tx); if (st) stex = tx; else tex = tx; return tx; } /* (CF_MARRAM: st, the straw palette: wheat-brown blades, every third rust, pale tips) */")
    mat = rep(mat, "function material() { if (mat) return mat; mat = new THREE.MeshBasicMaterial({ map: texture(),", "function material(st) { if (st ? smat : mat) return st ? smat : mat; const mat0 = mat; mat = new THREE.MeshBasicMaterial({ map: texture(st),")
    assert mat.endswith("return mat; }"); mat = mat[:-len("return mat; }")] + "if (st) { smat = mat; mat = mat0; return smat; } return mat; }"
    s = head + tex + mat + tail
    a = "  return { buildG, atBall }; })());"; assert s.count(a) == 1
    s = s.replace(a, """  function* strawG() { /* CF_MARRAM (v1.63): Course 6's marram (these tufts, CD_FESC-sized) poking out of Coniferous's waste beds, in the straw texture (a little rust by instance), sparse: clusters of 2-6 a yd or two across (one per ~70 sq yd of bed) and singles (one per ~160), within 100 yd of the hole's line; none on a fairway, bunker or path; one instanced draw, faded and culled as the fescue (102 yd); its own seeded draws; the lie stays the bed's */
    const PB = AUGD && AUGD.PINE; if (!PB || !PB.length) return; const Rf = rng(2626), C = AUGD.CL && AUGD.CL.length > 1 ? AUGD.CL : [[0, 0], [0, 400]], FW = lipPolys(AUGD.FWY || []), BK = lipPolys(AUGD.BUNK || []), K = CF_MARRAM_K, pts = [];
    const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) m = Math.min(m, lipSegD(u, v, C[i - 1], C[i])); return m; }, SG = []; for (const p of AUGD.PATHS || []) for (let i = 1; i < p.length; i++) SG.push([p[i - 1], p[i]]);
    const ok = (P, u, v) => inPoly(u, v, P) && lipNear(FW, u, v, .8) > .7 && lipNear(BK, u, v, .5) > .4 && !SG.some(([A, B]) => lipSegD(u, v, A, B) < 1.4);
    for (const P of PB) { yield; const b = lipBox(P), A = (b[1] - b[0]) * (b[3] - b[2]);
      for (let i = 0, n = Math.round(A / K.cl); i < n; i++) { const cu = b[0] + Rf() * (b[1] - b[0]), cv = b[2] + Rf() * (b[3] - b[2]); if (!inPoly(cu, cv, P) || dCL(cu, cv) > K.near) continue; const m = 2 + Math.floor(Rf() * 5), ra = .6 + Rf() * 1.4; for (let j = 0; j < m; j++) { const a = Rf() * 6.283, r = ra * Math.sqrt(Rf()), u = cu + Math.cos(a) * r, v = cv + Math.sin(a) * r; if (ok(P, u, v)) pts.push([u, v, j ? .7 + Rf() * .35 : 1]); } }
      for (let i = 0, n = Math.round(A / K.single); i < n; i++) { const u = b[0] + Rf() * (b[1] - b[0]), v = b[2] + Rf() * (b[3] - b[2]); if (dCL(u, v) <= K.near && ok(P, u, v)) pts.push([u, v, .8 + Rf() * .3]); } }
    if (!pts.length) return; yield; const g0 = geo(), m0 = material(true), e = new THREE.Euler(), qq = new THREE.Quaternion(), L = [];
    for (let i = 0; i < Math.min(pts.length, K.max); i++) { if (i % 250 === 249) yield; const [u, v, f] = pts[i], w = (.7 + Rf() * .35) * K.w, h = (.6 + Rf() * .5) * K.h * f, p = W(u, v, groundHeight(u, v) - .05), rust = Rf() < .22, k = .9 + Rf() * .2;
      e.set((Rf() - .5) * .12, Rf() * 3.14, (Rf() - .5) * .12); qq.setFromEuler(e); L.push({ p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(w, h, w)), c: rust ? new THREE.Color(k, k * .8, k * .62) : new THREE.Color(k, k * .97, k * .9), r: Math.max(w, h) }); }
    cullInst(g0, m0, L, { ud: { tuft: true, fescue: true }, hideBeyond: 102 }); }
  return { buildG, atBall, strawG }; })());""")
    open(CO, 'w', encoding='utf-8').write(s)
edit(SC, "  if (FESCUE) yield* FESCUE_FX.buildG(); /* FESCUE: the hole's tall fescue tufts */",
     "  if (FESCUE) yield* FESCUE_FX.buildG(); /* FESCUE: the hole's tall fescue tufts */\n  if (CF_MARRAM && FESCUE && AUGD && AUGD.course === 'pinevalley') yield* FESCUE_FX.strawG(); /* CF_MARRAM (v1.63): straw marram in the waste beds */")
print('v1.63 applied')
