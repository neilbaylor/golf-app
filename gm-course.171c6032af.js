'use strict'; /* Tee Party: game code, part 'course' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
__SP.PHYS = () => ((() => {
  const YD = .9144, M = .04593, R = .021335, AREA = Math.PI * R * R, RHO = 1.2, GR = 9.81, K = .5 * RHO * AREA / M;
  const RPM = 2 * Math.PI / 60;
  const LIE = {
    tee: { e: .32, fric: .2, bite: .55, decel: 2.6, grip: .45 }, fairway: { e: .32, fric: .2, bite: .55, decel: 2.6, grip: .45 },
    fringe: { e: .28, fric: .19, bite: .62, decel: 1.4, grip: .6 }, green: { e: .27, fric: .16, bite: .78, decel: .45, grip: .85 },
    rough: { e: .15, fric: .45, bite: .3, decel: 6, grip: .15 }, deep: { e: .09, fric: .6, bite: .18, decel: 9.5, grip: .08 }, pine: { e: .1, fric: .55, bite: .22, decel: 8.5, grip: .1 } /* pine straw: a dead little hop and it nestles in */, sand: { e: .03, fric: .9, bite: 1.6, decel: 25, grip: 0 }, water: null
  };
  if (FESCUE) LIE.fescue = { e: .04, fric: .82, bite: .1, decel: 18, grip: .04, k0: 0 }; /* FESCUE: no hop, it stops dead where it lands (k0: never kicks back off the first bounce) */
  // flight: start p (yards, world), yaw (radians, 0 = -z downrange), speed m/s, launch deg, spin rpm, tilt deg (+ = curves right), wind m/s {x,z}
  function groundTop() { const H = typeof AUGD !== 'undefined' && AUGD && AUGD.H; if (!H || !H.a) return 9; if (H.top == null) { let m = -1e9; for (let i = 0; i < H.a.length; i++) if (H.a[i] > m) m = H.a[i]; H.top = Math.max(9, m + 1); } return H.top; } /* yards: no ground on this hole is higher (Augusta 17 and 18 climb past 9) */
  function fly(o, groundH, dt = 1 / 240) {
    const fx = Math.sin(o.yaw), fz = -Math.cos(o.yaw);        // forward on the ground
    const rx = -fz, rz = fx;                                  // right
    const la = o.launch * Math.PI / 180, ta = o.tilt * Math.PI / 180;
    let x = o.p.x * YD, y = o.p.y * YD, z = o.p.z * YD;
    let vx = fx * Math.cos(la) * o.speed, vy = Math.sin(la) * o.speed, vz = fz * Math.cos(la) * o.speed;
    // backspin axis = right; tilt it (down for right-curve) so lift leans sideways
    const ax = rx * Math.cos(ta), ay = -Math.sin(ta), az = rz * Math.cos(ta);
    let w = o.spin * RPM; const wx = o.wind ? o.wind.x : 0, wz = o.wind ? o.wind.z : 0;
    const out = [{ t: 0, x: x / YD, y: y / YD, z: z / YD }]; let t = 0, apex = y; const gTop = groundH === groundHW ? groundTop() * YD : Infinity; /* the hole's highest ground (the Hunt: 9, its max is 7.6 yd) */
    const windy = wx !== 0 || wz !== 0, spinDecay = Math.exp(-dt / 25), H3 = F3.hyp ? hyp3 : Math.hypot, py = o.p.y * YD; /* CADDIE_FAST3: the same numbers, a faster hypot */
    for (let i = 0; i < 4000; i++) {
      const wk = windy ? Math.min(1.35, Math.pow(Math.max(.5, y - py) / 10, 1 / 7)) : 0, ux = vx - wx * wk, uy = vy, uz = vz - wz * wk, sp = H3(ux, uy, uz) || 1e-6;
      const S = R * w / sp, CL = .37 * (1 - Math.exp(-8 * S)), CD = Math.min(.42, .22 + .3 * S);
      // lift direction = axis × velocity (normalised)
      let lx = ay * uz - az * uy, ly = az * ux - ax * uz, lz = ax * uy - ay * ux; const ll = H3(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
      const kd = K * CD * sp, kl = K * CL * sp * sp;
      vx += (-kd * ux + kl * lx) * dt; vy += (-kd * uy + kl * ly - GR) * dt; vz += (-kd * uz + kl * lz) * dt;
      x += vx * dt; y += vy * dt; z += vz * dt; t += dt; w *= spinDecay; if (y > apex) apex = y;
      if (i % 4 === 3) out.push({ t, x: x / YD, y: y / YD, z: z / YD });
      if (vy < 0 && y <= gTop) { const gh = groundH(x / YD, z / YD) * YD; if (y <= gh) { out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); break; } } /* ground can't be above gTop */
    }
    return { pts: out, t, v: { x: vx, y: vy, z: vz }, spin: w / RPM, apex: apex / YD, axis: { x: ax, y: ay, z: az } };
  }
  // ground: bounces + roll. lieAt(u,v) and grad(u,v) work in yards (u = x, v = -z)
  function ground(...a) { const g = groundG(...a); let r; while (!(r = g.next()).done); return r.value; } /* CADDIE_FAST3: the roll below, run straight through (the caddie's look-aheads run it with pauses) */
  function* groundG(f, lieAt, groundH, grad, dt = 1 / 120, cup = false, lastOnly = false) { /* lastOnly (CADDIE_FAST, the caddie's look-ahead): pts holds just the final point */
    const last = f.pts[f.pts.length - 1];
    let x = last.x * YD, z = last.z * YD, y = last.y * YD, vx = f.v.x, vy = f.v.y, vz = f.v.z, spin = f.spin;
    const SS = SAND_SPIN && f.sand; /* SAND_SPIN: out of a bunker it checks harder where it lands (Neil, 14 Nov) */
    const hv = Math.hypot(vx, vz) || 1, bx = -vx / hv, bz = -vz / hv; // backspin pulls back along the landing line
    // side spin: a tilted spin axis (draw/fade) grips the turf as the ball digs in and kicks it the way it was curving.
    // Direction = the sideways lift from the axis tilt at landing; size grows with spin and axis tilt, and with how grippy the surface is
    let kx = 0, kz = 0; const tilt = f.axis ? Math.abs(f.axis.y) : 0;
    if (tilt > .02) { const sg = Math.sign(f.axis.y); kx = sg * vz / hv; kz = -sg * vx / hv; } // (vertical part of the axis) × velocity: the sideways push that curved it
    const out = lastOnly ? { a: [], push(...q) { if (q.length) this.a[0] = q[q.length - 1]; } } : [], events = []; let t = 0, air = false, first = true, lie = CADDIE_FAST ? null : lieAt(x / YD, -z / YD), rolling = false, holed = false; const cst = { inCup: false }; /* CADDIE_FAST: the loop reads the lie first thing anyway */
    let hX = NaN, hZ = NaN, hY = 0; const gH = (a, b) => { if (Object.is(a, hX) && Object.is(b, hZ)) return hY; hX = a; hZ = b; return hY = groundH(a, b); }; /* CADDIE_FAST: the height at the spot it just stopped on is the height at the top of the next step */
    for (let i = 0; i < 2400; i++) {
      if (F3.slice && (i & (TEE_FINISH ? 31 : 255)) === (TEE_FINISH ? 31 : 255)) yield; /* CADDIE_FAST3: a pause point every 256 steps (the numbers don't change) (TEE_FINISH: every 32: the tee check's roll of a long drive's run-out was one 17-27 ms slice at 4x) */
      lie = lieAt(x / YD, -z / YD);
      if (lie === 'water' && !(WATER_HOP && air)) { events.push({ t, type: 'water' }); break; }
      const L = LIE[lie] || LIE.rough, gu0 = x / YD, gv0 = -z / YD; let g = CADDIE_FAST ? null : grad(gu0, gv0); // dh/du, dh/dv (unitless)
      const gh = (CADDIE_FAST ? gH(x / YD, z / YD) : groundH(x / YD, z / YD)) * YD;
      if (!rolling) {
        if (air) { vy -= GR * dt; x += vx * dt; y += vy * dt; z += vz * dt; if (cup && hoSw()) { const da = Math.hypot(x / YD - PIN.u, -z / YD - PIN.v); if (da < CUP.R * HOLE_OUT.air && y - gh < HOLE_OUT.airH * YD && Math.hypot(vx, vz) / YD < HOLE_OUT.airV) { holed = true; t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, Math.hypot(vx, vz) / YD)); break; } } /* HOLE_OUT: down onto the flagstick */ if (y <= gh && vy < 0) { air = false; if (WATER_HOP && lieAt(x / YD, -z / YD) === 'water') { t += dt; out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); events.push({ t, type: 'water' }); break; } } else { t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); continue; } } /* WATER_HOP: it comes down in the water */
        if (!g) g = grad(gu0, gv0); /* CADDIE_FAST: (the step's own spot, from before the move) */
        // impact
        const hs = Math.hypot(vx, vz), vn = Math.abs(vy), th = Math.atan2(vn, hs);
        const B = first ? L.bite * Math.pow(Math.max(0, SS ? spin * SAND_SPIN_K : spin) / 9000, 1.1) * (.25 + Math.sin(th)) : 0;
        const slopeT = hs > .01 ? (g.u * vx / hs + g.v * -vz / hs) : 0; // + = landing into an upslope
        const k = Math.max(L.k0 ?? -.35, 1 - L.fric - Math.sin(th) * (.5 + .9 * B) - slopeT * 2.2); // lots of spin + steep landing = it checks (or zips back)
        vx *= k; vz *= k; vy = vn * L.e;
        if (first && tilt > .02) { const kick = L.grip * tilt * Math.min(1.2, Math.max(0, spin) / 9000) * hs * .12; vx += kx * kick; vz += kz * kick; } // first bite: a sideways hop the way it curved
        spin *= first ? (lie === 'green' || lie === 'fringe' ? .86 : .7) : .95; first = false; y = gh; // a receptive green keeps most of the spin
        events.push({ t, type: 'bounce', lie });
        if (cup) { const dcb = Math.hypot(x / YD - PIN.u, -z / YD - PIN.v), hsb = Math.hypot(vx, vz) / YD;
          if (CUP_OFF ? (dcb < CUP.R * CUP_SHOT.land && hsb < CUP_SHOT.landV) || (hoSw() && ((dcb < CUP.R * HOLE_OUT.land && hsb < HOLE_OUT.landV) || (dcb < CUP.R * HOLE_OUT.stick && hsb < HOLE_OUT.stickV))) : dcb < CUP.R && hsb < 4) { /* (HOLE_OUT: the lip, the flagstick) */ holed = true; events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, hsb)); break; } /* straight in on the bounce */
          if (CUP_OFF && dcb < CUP.R && vy >= .7 && lie !== 'sand') events.push({ t, type: 'lip' }); } /* landed in the hole too firm or on the edge: it pops back out */
        if (vy < .7 || lie === 'sand') { rolling = true; vy = 0; } else air = true;
        t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); continue;
      }
      // rolling: friction opposes motion, backspin tugs back along the landing line (fading), slope pulls downhill
      if (!g) g = grad(gu0, gv0);
      const sp = (F3.hyp ? hyp2 : Math.hypot)(vx, vz), pull = L.grip * Math.pow(Math.max(0, spin - 4600) / 3500, 1.1) * 6.5;
      let sx = -GR * g.u, sz = GR * g.v;   // downhill acceleration (world z = -v)
      if (SS && sx * vx + sz * vz > 0) { sx *= SAND_DOWNHILL; sz *= SAND_DOWNHILL; } /* SAND_SPIN: and it runs out less down a slope */
      const side = tilt > .02 ? L.grip * Math.pow(Math.max(0, spin) / 3500, 1.1) * 6.5 * tilt * .36 : 0; // side spin keeps tugging sideways while it lasts
      let axx = pull * bx + sx + kx * side, azz = pull * bz + sz + kz * side;
      if (sp > 1e-3) { axx -= L.decel * vx / sp; azz -= L.decel * vz / sp; }
      else if (Math.hypot(axx, azz) < L.decel * 1.1) { out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); break; } // static friction holds
      const nvx = vx + axx * dt, nvz = vz + azz * dt;
      if (sp > 1e-3 && nvx * vx + nvz * vz < 0 && Math.hypot(pull * bx + sx + kx * side, pull * bz + sz + kz * side) < L.decel) { vx = 0; vz = 0; } else { vx = nvx; vz = nvz; }
      x += vx * dt; z += vz * dt; spin *= Math.exp(-dt / 1.8); t += dt;
      if (cup && lie === 'green') { cst.vu = vx / YD; cst.vv = -vz / YD; const r = cupStep(x / YD, -z / YD, vx / YD, -vz / YD, cst);
        if (r === 'holed') { holed = true; events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, Math.hypot(vx, vz) / YD)); break; }
        if (r) { events.push({ t, type: r }); vx = cst.vu * YD; vz = -cst.vv * YD; } }
      out.push({ t, x: x / YD, y: CADDIE_FAST ? gH(x / YD, z / YD) : groundH(x / YD, z / YD), z: z / YD });
      if (lie === 'sand' && sp < .05) break;
    }
    return { pts: lastOnly ? out.a : out, t, events, lie: holed ? 'green' : lieAt(x / YD, -z / YD), holed };
  }
  // speed that gives a target carry (yards) for these launch conditions
  function speedFor(carry, o, groundH) {
    let lo = 12, hi = 95;
    for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2; const f = fly({ ...o, speed: mid, wind: null }, groundH, 1 / 120); const L = f.pts[f.pts.length - 1]; const d = Math.hypot(L.x - o.p.x, L.z - o.p.z); if (d < carry) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  // speed→carry lookup: 14 coarse flights once, then any carry is an interpolation (no per-frame bisection)
  function carryTable(o, groundH) {
    const tbl = [];
    if (SHORT_TBL) for (const sp of [4, 7]) { const f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60); const L = f.pts[f.pts.length - 1]; tbl.push([sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]); }
    for (let sp = 10; sp <= 96; sp += 6.6) { const f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60); const L = f.pts[f.pts.length - 1]; tbl.push([sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]); }
    return tbl;
  }
  function carryTableL(o, groundH) { /* CADDIE_FAST3: carryTable's rows flown only when speedFromTable reaches them (its scan stops at the first row that carries far enough): each row the very flight carryTable flies */
    const sps = []; if (SHORT_TBL) sps.push(4, 7); for (let sp = 10; sp <= 96; sp += 6.6) sps.push(sp);
    const r = new Array(sps.length); return { lz: true, n: sps.length, has(i) { return !!r[i]; }, at(i) { let e = r[i]; if (!e) { const sp = sps[i], f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60), L = f.pts[f.pts.length - 1]; e = r[i] = [sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]; } return e; } }; }
  function speedFromTable(tbl, carry) {
    if (tbl.lz) { const e0 = tbl.at(0); if (carry <= e0[1]) return e0[0] * carry / Math.max(1, e0[1]); /* CADDIE_FAST3: the same scan and sums on the lazy table */
      for (let i = 1; i < tbl.n; i++) { const b = tbl.at(i); if (carry <= b[1]) { const a = tbl.at(i - 1); return a[0] + (b[0] - a[0]) * (carry - a[1]) / (b[1] - a[1] || 1); } }
      return tbl.at(tbl.n - 1)[0]; }
    if (carry <= tbl[0][1]) return tbl[0][0] * carry / Math.max(1, tbl[0][1]);
    for (let i = 1; i < tbl.length; i++) if (carry <= tbl[i][1]) { const a = tbl[i - 1], b = tbl[i]; return a[0] + (b[0] - a[0]) * (carry - a[1]) / (b[1] - a[1] || 1); }
    return tbl[tbl.length - 1][0];
  }
  // spin model: range per loft, perfect strike sits at the low end for driver and the high end for wedges
  function spinFor(loft, q, h) {
    const lo = 2000 + (loft - 10.5) * 132, hi = 4000 + (loft - 10.5) * 132;
    const s = clamp01((loft - 16) / 28), pos = s * q + (1 - s) * (1 - q);
    const base = lo + (hi - lo) * pos;
    const extra = h > 0 ? h * (900 + loft * 12) : h * 500;   // bottom of the ball adds spin, top takes it off
    return Math.max(lo, Math.min(hi + 900, base + extra));
  }
  function launchFor(loft, h) { const s = clamp01((loft - 10) / 20); return loft * (.5 + .6 * (1 - s * s * (3 - 2 * s))) + wedgeLift(loft) + 3 * h; }
  function wedgeLift(loft) { const d = Math.max(0, loft - 42); return d * .15 + d * d * .035; } // full wedges climb to ~90 ft like the long clubs
  const clamp01 = v => Math.max(0, Math.min(1, v));
  return { fly, ground, groundG, groundTop, speedFor, carryTable, carryTableL, speedFromTable, spinFor, launchFor, YD };
})());
/* ---- green contours: raised, rising toward the back with a small tier, shedding off the edges ---- */
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function fringeD(u, v) { const e = FRINGE, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); }
// the green: about a third of the way on it tips downhill toward the back right, so balls in the middle run back-right;
// the back is flatter and breaks less to the right, least of all on the back-left
function greenH(u, v) { /* the green's own shape on top of the real ground: a faint crown, and the fringe beside the deep bunker falling away into it. The tilt (and how putts break) is the real green's, from the lidar */
  if (AUGD) return 0; /* Augusta: the greens' real slopes are in the lidar ground */
  if (Math.abs(u - FRINGE.c[0]) > 34 || Math.abs(v - FRINGE.c[1]) > 34) return 0;
  const d = fringeD(u, v); if (d > 1.45) return 0;
  const m = 1 - smooth(.92, 1.45, d), crown = .04 * (1 - Math.min(1, d / .95) ** 2);
  const toSand = d > .74 ? .4 * (COLLAR.on ? smooth(.95, 1.2, d) : smooth(.76, 1.08, d)) * (1 - smooth(1.9, 3.0, bunkerD(u, v, BUNKERS[0]))) : 0;
  return m * (crown - toSand);
}
/* Toronto Hunt #1's real ground: Ontario lidar (bare earth), 2-yd grid in yards above the tee, lined up on the OpenStreetMap hole. Smoothed (3 yd; 6 yd on the green); the deep bunker filled (the game digs its own) and the clifftop held level (the game draws its own bluff) */
function realH(u, v) { const G = REAL_H, x = clamp((u - G.u0) / G.d, 0, G.nu - 1.001), y = clamp((v - G.v0) / G.d, 0, G.nv - 1.001), i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, k = j * G.nu + i, h = H1_TRUE && G.h1 ? G.h1 : G.h; /* (H1_TRUE) */
  return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fy) + (h[k + G.nu] * (1 - fx) + h[k + G.nu + 1] * fx) * fy; }
const TERRAIN_BASE = 2.6, TERRAIN_AMP = .72;
function waterD(u, v) { const e = WATER, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); }
const BLUFF_D = -66; // yards below the course
const BUNKER_PRUNE = true; /* perf836: bunkerD's distance to a traced outline (Hunt 1's deep bunker: 166 edges, ~120 times a frame while a putt is aimed by it) measures its edges 8 at a time, the group nearest first, and skips a group whose box (grown by 1e-6 yd) is farther than the best edge so far: none of its edges can be the smallest, so the distance is the same number. false = as v836 */
function bkGroups(P) { /* BUNKER_PRUNE: per group of 8 edges (edge i runs from P[i - 1], P[n - 1] for i = 0, to P[i]), its box */ const n = P.length, K = 8, nc = Math.ceil(n / K), B = new Float64Array(nc * 4), E6 = 1e-6;
  for (let c = 0; c < nc; c++) { let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (let i = c * K, e = Math.min(n, c * K + K); i < e; i++) { const a = P[i === 0 ? n - 1 : i - 1], b = P[i]; u0 = Math.min(u0, a[0], b[0]); u1 = Math.max(u1, a[0], b[0]); v0 = Math.min(v0, a[1], b[1]); v1 = Math.max(v1, a[1], b[1]); } B[c * 4] = u0 - E6; B[c * 4 + 1] = u1 + E6; B[c * 4 + 2] = v0 - E6; B[c * 4 + 3] = v1 + E6; }
  return { P, n, K, nc, B, lb: new Float64Array(nc) }; }
function bkMin(u, v, P, i0, i1, d2) { /* BUNKER_PRUNE: bunkerD's own edge loop over edges i0..i1-1 */ const n = P.length; for (let i = i0; i < i1; i++) { const j = i === 0 ? n - 1 : i - 1, ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); } return d2; }
function bkDist2(u, v, P, e) { /* BUNKER_PRUNE: the smallest edge value, as the full loop */ let C = e._bkg; if (!C || C.P !== P || C.n !== P.length) C = e._bkg = bkGroups(P); const B = C.B, L = C.lb, K = C.K, n = C.n; let best = 0, bl = Infinity;
  for (let c = 0; c < C.nc; c++) { const q = c * 4, dx = Math.max(B[q] - u, 0, u - B[q + 1]), dy = Math.max(B[q + 2] - v, 0, v - B[q + 3]), l = dx * dx + dy * dy; L[c] = l; if (l < bl) { bl = l; best = c; } }
  let d2 = bkMin(u, v, P, best * K, Math.min(n, best * K + K), 1e9); for (let c = 0; c < C.nc; c++) { if (c === best || L[c] > d2) continue; d2 = bkMin(u, v, P, c * K, Math.min(n, c * K + K), d2); } return d2; }
function bunkerD(u, v, e) { if (e.sm) { if (u < e.box[0] - 6 || u > e.box[1] + 6 || v < e.box[2] - 6 || v > e.box[3] + 6) return 9; let d2 = 1e9; const P = e.sm; if (BUNKER_PRUNE && P.length >= 32 && u === u && v === v) d2 = bkDist2(u, v, P, e); else /* BUNKER_PRUNE */ for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); }
  const d = Math.sqrt(d2) / 6; return inPoly(u, v, P) ? 1 - d : 1 + d; } /* traced shape: 1 at the edge, 0.83 two yards in, 1.17 one yard out */ const du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shR(Math.atan2(y, x), e); }
function pvPotDip(P, u, v) { let t = 0; for (const [pu, pv, r, dep] of P) { const du = u - pu, dv = v - pv; if (du > r || du < -r || dv > r || dv < -r) continue; const d = Math.hypot(du, dv); if (d >= r) continue; const x = Math.min(1, (r - d) / .5); t = Math.max(t, dep * x * x * (3 - 2 * x) + .15 * (1 - (d / r) * (d / r))); } return t; } /* PV_POT: how far the ground is dug at u, v */
function pvPotDrop(hgt, NU, NV, du, dv) { for (const [pu, pv, r, dep] of AUGD.LAB.pots) { const R = r + .8, i0 = Math.max(0, Math.floor((pu - R - MAP.U0) / du)), i1 = Math.min(NU, Math.ceil((pu + R - MAP.U0) / du)), j0 = Math.max(0, Math.floor((pv - R - MAP.V0) / dv)), j1 = Math.min(NV, Math.ceil((pv + R - MAP.V0) / dv)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(MAP.U0 + i * du - pu, MAP.V0 + j * dv - pv) < R) hgt[j * (NU + 1) + i] -= dep + .5; } } /* PV_POT: the drawn ground grid under the pot's fine mesh, out of sight (its triangles reach at most ~2.2 yd past R, inside the mesh) */
function pvPotMesh(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0; for (const [pu, pv, r] of AUGD.LAB.pots) { const rad = [0, r * .35, r * .7]; for (let x = r - .62; x < r + .2; x += .06) rad.push(x); for (let x = r + .3; x < r + 3.3; x += .3) rad.push(x); const S = 40, P = [], U = [], HC = [], I = []; for (const q of rad) for (let k = 0; k < S; k++) { const a = k / S * 6.283185, u = pu + Math.cos(a) * q, v = pv + Math.sin(a) * q, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let m = 0; m + 1 < rad.length; m++) for (let k = 0; k < S; k++) { const a = m * S + k, b = m * S + (k + 1) % S, c = a + S, d = b + S; I.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvPot = true; HS.add(m); } } /* PV_POT: the pot's rim, walls and floor, and 3 yd of ground round it, in the ground's own material and texture, laid out as a ground tile is (u, v, height; turned flat; its morph height hc its own) */
function pvDigG(A) { return A._pvDig || (A._pvDig = A.LAB.dig.map(g => { const raw = atob(g.b64), a = new Float32Array(g.nu * g.nv); for (let i = 0; i < a.length; i++) { const x = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8; a[i] = (x & 0x8000 ? x - 0x10000 : x) / 100; } return { u0: g.u0, v0: g.v0, d: g.d, nu: g.nu, nv: g.nv, mx: g.max, a, u1: g.u0 + (g.nu - 1) * g.d, v1: g.v0 + (g.nv - 1) * g.d }; })); } /* PV_DIG: the hole's dig grids, decoded once */
function pvDigAt(A, u, v) { let t = 0; for (const g of pvDigG(A)) { if (u <= g.u0 || u >= g.u1 || v <= g.v0 || v >= g.v1) continue; const x = (u - g.u0) / g.d, y = (v - g.v0) / g.d, i = Math.min(g.nu - 2, x | 0), j = Math.min(g.nv - 2, y | 0), fx = x - i, fy = y - j, k = j * g.nu + i, a = g.a, h = (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + g.nu] * (1 - fx) + a[k + g.nu + 1] * fx) * fy; if (h > t) t = h; } return t; } /* PV_DIG: how far the ground is dug at u, v */
function pvDigDrop(hgt, NU, NV, du, dv) { for (const g of pvDigG(AUGD)) { const i0 = Math.max(0, Math.floor((g.u0 - .8 - MAP.U0) / du)), i1 = Math.min(NU, Math.ceil((g.u1 + .8 - MAP.U0) / du)), j0 = Math.max(0, Math.floor((g.v0 - .8 - MAP.V0) / dv)), j1 = Math.min(NV, Math.ceil((g.v1 + .8 - MAP.V0) / dv)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = MAP.U0 + i * du, v = MAP.V0 + j * dv; if (pvDigAt(AUGD, u, v) > .02 || pvDigAt(AUGD, u + .8, v) > .02 || pvDigAt(AUGD, u - .8, v) > .02 || pvDigAt(AUGD, u, v + .8) > .02 || pvDigAt(AUGD, u, v - .8) > .02) hgt[j * (NU + 1) + i] -= g.mx + .5; } } } /* PV_DIG: the drawn ground grid under the fine mesh, out of sight */
function pvDigMesh(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0, s = .4; for (const g of pvDigG(AUGD)) { const ua = g.u0 - 3.2, va = g.v0 - 3.2, nx = Math.ceil((g.u1 - g.u0 + 6.4) / s) + 1, ny = Math.ceil((g.v1 - g.v0 + 6.4) / s) + 1, P = [], U = [], HC = [], I = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const u = ua + x * s, v = va + y * s, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let y = 0; y + 1 < ny; y++) for (let x = 0; x + 1 < nx; x++) { const a = y * nx + x, b = a + 1, c = a + nx, d = c + 1; I.push(a, b, c, b, d, c); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); geo.setIndex(I); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvDig = true; HS.add(m); } } /* PV_DIG: the dug faces and floor, and 3 yd of ground round them, laid out as a ground tile */
const PV_DIG1 = true; /* perf-coniferous: PV_DIG's dig grids (Coniferous 18 has two) built into one mesh: the same vertices and triangles in the same order, one draw. false = as v868 (a mesh per grid) */
function pvDigMeshOne(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0, s = .4, P = [], U = [], HC = [], I = []; for (const g of pvDigG(AUGD)) { const o = P.length / 3, ua = g.u0 - 3.2, va = g.v0 - 3.2, nx = Math.ceil((g.u1 - g.u0 + 6.4) / s) + 1, ny = Math.ceil((g.v1 - g.v0 + 6.4) / s) + 1; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const u = ua + x * s, v = va + y * s, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let y = 0; y + 1 < ny; y++) for (let x = 0; x + 1 < nx; x++) { const a = o + y * nx + x, b = a + 1, c = a + nx, d = c + 1; I.push(a, b, c, b, d, c); } } if (!I.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); geo.setIndex(I); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvDig = true; HS.add(m); } /* PV_DIG1: pvDigMesh's grids in one geometry */
function terrainH(u, v) {
  if (AUGD) { let h = AUGD.relief(u, v, AUGD.hAt(u, v)); if (AUGD.LIP) h -= lipDip(AUGD, u, v); /* LIP_OSL / LIP_HUNT: the sand stepped down under the lip (the Hunt's mounded lip) */ if (PV_POT && AUGD.LAB && AUGD.LAB.pots) h -= pvPotDip(AUGD.LAB.pots, u, v); /* PV_POT */ if (PV_DIG && AUGD.LAB && AUGD.LAB.dig) h -= pvDigAt(AUGD, u, v); /* PV_DIG */ const w = AUGD.wAt(u, v); const LB = LAB_SAW_BULKHEAD && AUGD.LAB && AUGD.LAB.bulkhead, sI = !!(LB && LAB_SAW_ISLET && w > 0 && AUGD.LAB.islet && inPoly(u, v, AUGD.LAB.islet.poly)); if (w > -1.4 && !sI && !(LB && w <= 0)) h += AUGD.dig(w); /* the creek bed */ if (LB && w > 0 && !sI) h = Math.min(h, LB.wl + AUGD.dig(w)); /* LAB bulkhead: the turf flat to the wall (no soft bank), the water at its own level behind it; the tree island kept up */
    return h; } /* bunkers: no dig here (Neil's call) - their depth is the real lidar hollows */
  const edge = (1 - smooth(128, 148, -u)) * smooth(-38, -18, v) * (1 - smooth(368, 388, v));
  let h = edge * (TERRAIN_BASE + realH(u, v)); /* the real ground: flat off the tee, then up ~6 ft to the green; the bank right of the green is in it too */
  const bu = bluffU(v); if (u > bu) { const t = clamp((u - bu) / 16, 0, 1), k = 1 - (1 - t) * (1 - t) * (1 - .35 * t); h = h * (1 - k) + BLUFF_D * k; if (u > bu + 22) h = BLUFF_D - 3 * smooth(bu + 22, bu + 26, u); } // the bluff: a sheer drop of ~200 ft to a strip of beach, then the lake
  for (const b of BUNKERS) if (b.deep) { const d = bunkerD(u, v, b); if (d < 1.6) h += (-.9 * (1 - smooth(.7, 1.0, d)) + .45 * Math.exp(-(((d - 1.14) / .13) ** 2))) * smooth(1.0, 1.25, fringeD(u, v)); } /* never digs into the green */ // dug in, with a raised lip
  return h;
}
/* GREEN COLLAR (Neil, 13 Nov): the fringe putts like a slightly slower green, carrying on the green's own slope out to its outer edge,
   and the bank round the green starts there instead of inside the fringe (it's squeezed into the next few yards, never past a bunker or water).
   ROLLBACK: set COLLAR.on = false -> the ground is exactly terrainH + greenH again, as before. */
__SP.COLLAR = () => ({ on: true, band: 4, tabs: new Map() });
const groundRaw = (u, v) => terrainH(u, v) + greenH(u, v);
__SP.$5891704a = () => { if (PINS.late.on) { PINS.late.on = false; PIN = PINS.pick(); holeUI(); }
}; /* the page's first hole (Hunt 1): its pin picked again now its ground exists (nothing has used PIN yet) */
const CADDIE_GROUND_FAST = true; /* ROLLBACK: false -> as v850. caddie_perf: groundHeight (every roll step's slope looks, the flights' landing checks, the tracer lift) looked up the green's collar table in a Map and took a hypot on every call, its busiest line. Now the last green's table is kept (a table, once made, is never replaced), and a point more than the collar's reach away along u or v goes straight to the plain ground (its hypot would be at least that: the same branch). The same heights, bit for bit. */
let _ctG = {}, _ctT = null; /* CADDIE_GROUND_FAST: the last green and its collar table */
function collarTab() { if (CADDIE_GROUND_FAST && _ctG === GREEN && _ctT) return _ctT; const T = COLLAR.tabs.get(GREEN); if (T) { if (CADDIE_GROUND_FAST) { _ctG = GREEN; _ctT = T; } return T; } const g = collarTabG(); let r; while (!(r = g.next()).done); return r.value; } /* (CADDIE_FAST3: the build below as a generator, so a hole's warm-up can pause in it) */
function* collarTabG() { /* per green: along 72 rays from its middle, where the green ends, where the fringe ends, and how much room before sand or water */
  const key = GREEN; let T = COLLAR.tabs.get(key); if (T) return T;
  const N = 72, cu = GREEN.c ? GREEN.c[0] : PIN.u, cv = GREEN.c ? GREEN.c[1] : PIN.v, sg = new Float32Array(N), sf = new Float32Array(N), lb = new Float32Array(N); let rmax = 0;
  const hz = L => L === 'sand' || L === 'water';
  for (let k = 0; k < N; k++) { const a = k / N * 6.283185, du = Math.cos(a), dv = Math.sin(a); let g = -1, f = -1, h = 1e9;
    for (let s = .1; s < 90; s += .2) { const L = lieAt(cu + du * s, cv + dv * s);
      if (g < 0) { if (L !== 'green') { g = s; if (L !== 'fringe') { f = s; if (hz(L)) h = s; break; } } continue; }
      if (f < 0) { if (L !== 'fringe') { f = s; if (hz(L)) { h = s; break; } } continue; }
      if (hz(L)) { h = s; break; } if (s > f + COLLAR.band + 1) break; }
    if (g < 0) g = 90; if (f < 0) f = g;
    sg[k] = g; sf[k] = f; lb[k] = clamp(h - f - .3, 0, COLLAR.band); rmax = Math.max(rmax, f + lb[k] + .5); if (k % 9 === 8) yield; }
  T = { N, cu, cv, sg, sf, lb, rmax }; COLLAR.tabs.set(key, T); return T; }
function* caddieWarmG() { /* CADDIE_FAST3: the lookups the caddie's first setup on a hole used to build (the green collar's table, the big outlines' row index, the tree grid, each tree's ground height and reach, the hole's top height), built with the hole by the background builder, a little at a time: the same tables, made earlier */
  if (GREEN) { try { yield* collarTabG(); } catch (e) {} } yield;
  try { PHYS.groundTop(); } catch (e) {}
  const P = [], add = L => { if (L) for (const q of L) { const pp = q && (q.P || q.sm || q); if (Array.isArray(pp) && pp.length > 24 && Array.isArray(pp[0])) P.push(pp); } };
  try { if (AUGD) for (const k of ['water', 'ob', 'own', 'fwy', 'pine', 'tees', 'og', 'fescue']) add(AUGD[k]); add(BUNKERS); add([GREEN, FRINGE, PRACTICE, FW]); } catch (e) {}
  for (let i = 0; i < P.length; i++) { for (let n = 0; n < 8 && !polyIdx(P[i]); n++); if (i % 6 === 5) yield; } yield;
  try { treeGrid(); treesNearWet(); } catch (e) {} yield;
  for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; if (t.gy == null) t.gy = groundHeight(t.u, t.v); treeExt(t); if (i % 40 === 39) yield; } }
function groundHeight(u, v) {
  if (!COLLAR.on) return groundRaw(u, v);
  const T = collarTab(), du = u - T.cu, dv = v - T.cv; if (CADDIE_GROUND_FAST && (du > T.rmax || du < -T.rmax || dv > T.rmax || dv < -T.rmax)) return groundRaw(u, v); /* CADDIE_GROUND_FAST: past the collar's reach along u or v */ const r = Math.hypot(du, dv); if (r > T.rmax || r < 1) return groundRaw(u, v);
  let x = Math.atan2(dv, du) / 6.283185 * T.N; if (x < 0) x += T.N; const i = Math.floor(x) % T.N, j = (i + 1) % T.N, f = x - Math.floor(x);
  const sg = T.sg[i] + (T.sg[j] - T.sg[i]) * f, g = r - sg; if (g <= 0) return groundRaw(u, v);
  const fw = T.sf[i] + (T.sf[j] - T.sf[i]) * f - sg, lb = T.lb[i] + (T.lb[j] - T.lb[i]) * f, B = fw + lb; if (fw <= 0 || g >= B) return groundRaw(u, v);
  const w = fw * smooth(.8, 2, lb); if (w <= .01) return groundRaw(u, v); /* no room before a hazard: leave it as it is */
  const nu = du / r, nv = dv / r, qu = T.cu + nu * sg, qv = T.cv + nv * sg, hq = groundRaw(qu, qv), s = clamp((hq - groundRaw(qu - nu * 1.5, qv - nv * 1.5)) / 1.5, -.05, .05);
  if (g <= w) return hq + s * g; /* the fringe: the green's edge height, carried on at the green's own slope */
  const t = (g - w) / (B - w), gs = t * B; return groundRaw(T.cu + nu * (sg + gs), T.cv + nv * (sg + gs)) + s * w * (1 - t); /* the bank: the real one, squeezed in just past the fringe */
}
const groundHW = (x, z) => groundHeight(x, -z);
function gradUV(u, v) { const e = .25; return { u: (groundHeight(u + e, v) - groundHeight(u - e, v)) / (2 * e), v: (groundHeight(u, v + e) - groundHeight(u, v - e)) / (2 * e) }; }
// the lie under the ball, relative to the aim line: + up = uphill, + side = ground rises to the right
function lieSlope(u, v, d) { const g = gradUV(u, v), r = { u: d.v, v: -d.u }; return { up: Math.atan(g.u * d.u + g.v * d.v) * 57.2958, side: Math.atan(g.u * r.u + g.v * r.v) * 57.2958 }; }
function sampleAt(pts, t) { // pts sorted by t
  if (t <= pts[0].t) return pts[0]; const n = pts.length; if (t >= pts[n - 1].t) return pts[n - 1];
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].t <= t) lo = m; else hi = m; }
  const a = pts[lo], b = pts[hi], k = (t - a.t) / (b.t - a.t || 1); return { t, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
}
/* ================= RENDERER ================= */
__SP.canvas = () => ($('#gl'));
const RECT = { app: null, canvas: null, dialTop: 0 };
__SP.renderer = () => (new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
const INST_SPARSE = null; /* v924 (Neil 12 Dec 18:46, Low Power Mode still slower): rolled back; was { gap: 32 } */ /* INST_SPARSE (perf2 agent, Neil's v876 tablet log: fly-over frames uploading 0.4-0.5 MB of buffers): a culled group's instance buffers (matrices, colours) upload only the slots fsPass rewrote, not the whole range from the first to the last (fly-over, Peach National 1: 142 KB a frame for ~90 changed slots). Runs of changed slots closer than gap slots go up as one call. The GPU buffers hold exactly what they did before. WebGL2 only. null = as before */
const ISP = new WeakMap(); /* INST_SPARSE: instance array -> { st: floats a slot, mk: a mark per slot written since its last upload } */
function ispMk(a, st) { let r = ISP.get(a); if (!r) { r = { st, mk: new Uint8Array((a.length / st) | 0) }; ISP.set(a, r); } return r.mk; } /* INST_SPARSE */
const GL_DEDUPE = true; /* perf-coniferous (Coniferous 7's tee: 157 of 229 vertexAttribPointer calls a frame re-set what the bound VAO already holds; three r128 re-points every attribute of every instanced mesh on every draw): the context skips a pointer its VAO already has and binds ARRAY_BUFFER only when something reads that binding. The GPU state at each draw is unchanged: the same pixels. WebGL2 only. false = as v868 */
__SP.$f5884f4f = () => { if (GL_DEDUPE) try { const gl = renderer.getContext(); if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) { const AB = 34962, oBB = gl.bindBuffer, oVP = gl.vertexAttribPointer, oVIP = gl.vertexAttribIPointer, oBV = gl.bindVertexArray, oDV = gl.deleteVertexArray, oDB = gl.deleteBuffer, oBD = gl.bufferData, oBS = gl.bufferSubData, oGBP = gl.getBufferParameter, oGBS = gl.getBufferSubData, oCBS = gl.copyBufferSubData, oGP = gl.getParameter;
  let want = null, have = null, vao = null, dflt = [], rec = dflt, vs = new WeakMap(); const flush = () => { if (want !== have) { oBB.call(gl, AB, want); have = want; } }; /* want: the ARRAY_BUFFER binding asked for; have: the one the context holds; rec: the bound VAO's pointers (per slot: buffer, size, type, normalized, stride, offset) */
  gl.bindBuffer = function (t, b) { if (t === AB) { want = b; return; } return oBB.call(this, t, b); };
  gl.vertexAttribPointer = function (i, sz, ty, nm, st, of) { const r = rec[i]; if (r !== undefined && r[0] === want && r[1] === sz && r[2] === ty && r[3] === nm && r[4] === st && r[5] === of) return; flush(); oVP.call(this, i, sz, ty, nm, st, of); rec[i] = [want, sz, ty, nm, st, of]; };
  if (oVIP) gl.vertexAttribIPointer = function (i, sz, ty, st, of) { flush(); rec[i] = undefined; return oVIP.call(this, i, sz, ty, st, of); };
  gl.bindVertexArray = function (v) { vao = v; if (v) { rec = vs.get(v); if (!rec) vs.set(v, rec = []); } else rec = dflt; return oBV.call(this, v); };
  gl.deleteVertexArray = function (v) { if (v && v === vao) { vao = null; rec = dflt; } if (v) vs.delete(v); return oDV.call(this, v); }; /* (deleting the bound one reverts to the default) */
  gl.deleteBuffer = function (b) { if (b) { if (want === b) want = null; if (have === b) { have = null; } } return oDB.call(this, b); }; /* (a deleted buffer is never passed again, so no slot can match it) */
  gl.bufferData = function (t) { if (t === AB) flush(); return oBD.apply(this, arguments); }; gl.bufferSubData = function (t) { if (t === AB) flush(); return oBS.apply(this, arguments); }; gl.getBufferParameter = function (t) { if (t === AB) flush(); return oGBP.apply(this, arguments); };
  if (oGBS) gl.getBufferSubData = function (t) { if (t === AB) flush(); return oGBS.apply(this, arguments); }; if (oCBS) gl.copyBufferSubData = function (a, b) { if (a === AB || b === AB) flush(); return oCBS.apply(this, arguments); }; gl.getParameter = function (p) { if (p === 34964) flush(); return oGP.apply(this, arguments); };
  canvas.addEventListener('webglcontextlost', () => { want = have = vao = null; dflt = []; rec = dflt; vs = new WeakMap(); }); } } catch (e) { console.error('GL_DEDUPE', e); }
  if (INST_SPARSE) try { const gl = renderer.getContext(); if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) { const oBS = gl.bufferSubData, oBD = gl.bufferData, G = INST_SPARSE.gap; /* INST_SPARSE: three's ranged upload of a marked array goes as the runs of marked slots; a whole upload clears its marks */
    gl.bufferSubData = function (t, dst, src, so, len) { const r = src && src.BYTES_PER_ELEMENT ? ISP.get(src) : undefined; if (r === undefined) return oBS.apply(this, arguments);
      const st = r.st, mk = r.mk; if (arguments.length < 5) { mk.fill(0); return oBS.apply(this, arguments); } if (so % st || len % st || dst !== so * src.BYTES_PER_ELEMENT) return oBS.apply(this, arguments); /* (anything else: the whole range, as before) */
      const s1 = (so + len) / st, B = src.BYTES_PER_ELEMENT * st; for (let s = so / st; s < s1; s++) { if (!mk[s]) continue; let e = s; mk[s] = 0; for (let k = s + 1; k < s1 && k - e <= G; k++) if (mk[k]) { e = k; mk[k] = 0; } oBS.call(this, t, s * B, src, s * st, (e - s + 1) * st); s = e; } };
    gl.bufferData = function (t, src) { if (src && src.BYTES_PER_ELEMENT) { const r = ISP.get(src); if (r !== undefined) r.mk.fill(0); } return oBD.apply(this, arguments); }; } } catch (e) { console.error('INST_SPARSE', e); }
};
__SP.PR = () => (Math.min(window.devicePixelRatio || 1, 2));
/* TABLET_PX_CAP (Neil, 11-16): the 3D canvas never draws more than GL_PX_MAX device pixels: the v352 phone column on a 12.9" iPad (520x1366 CSS px at 2x, 2.84 MP), so no tablet costs more to fill than it did before TABLET_FILL.
   Phones (a 430x932 Pro Max at 2x is 1.6 MP) are far under it and unchanged; only the WebGL canvas is capped (never below 1x), the DOM and the 2D overlays (PR) stay at full sharpness.
   false = the 3D canvas at PR on every screen (v353). GLMAX is the ceiling the frame-time scaler and the menu work under. */
const TABLET_PX_CAP = true;
const GL_PX_MAX = 520 * 1366 * 4;
const glMax = () => { const a = (innerWidth || 1) * (innerHeight || 1); return !TABLET_PX_CAP || a * PR * PR <= GL_PX_MAX ? PR : Math.max(Math.min(PR, 1), Math.floor(Math.sqrt(GL_PX_MAX / a) * 100) / 100); };
__SP.GLMAX = () => (glMax());
__SP.PR_FORCE = () => (+((/[?&]pr=([\d.]+)/.exec(location.search) || [])[1] || 0));
/* Neil 11-29: a test link, e.g. /?prof&pr=.75: the 3D view held at that resolution all session (no auto step up or down) */ const PR_REMEMBER = true;
/* Neil 11-29: the play resolution the auto step-down settled on is saved, and the next visit starts there (it still steps up after ~8 s smooth). false = every visit starts at full, as v665 */ __SP.PR_SAVED = () => ((() => { try { return PR_REMEMBER ? +localStorage.getItem('tp_pr') || 0 : 0; } catch (e) { return 0; } })());
__SP.glPR = () => (PR_FORCE ? Math.min(GLMAX, Math.max(.5, PR_FORCE)) : PR_SAVED ? Math.min(GLMAX, Math.max(.75, PR_SAVED)) : GLMAX);
__SP.$d8ce37c9 = () => { renderer.setPixelRatio(glPR);
};
__SP.$2044f116 = () => { renderer.info.autoReset = false;
};
__SP.$a7096baa = () => { renderer.debug.checkShaderErrors = /[?&]shaders\b/.test(location.search);
}; /* (?shaders turns three's shader error logging back on, for debugging) */ /* SHADER_ASYNC: no info-log query right after each link, so the browser compiles shaders in the background until first use (the query made every compile synchronous) */
__SP.$caf346c5 = () => { if (TABLET_PX_CAP) addEventListener('resize', () => { const o = GLMAX; GLMAX = glMax(); if (GLMAX === o) return; if (MENU.pr) MENU.pr = Math.min(GLMAX, MENU.pr >= o ? GLMAX : MENU.pr); if (MENU.on) { if (glPR > GLMAX) SC.pending = GLMAX; } else if (glPR > GLMAX || glPR >= o) SC.pending = GLMAX; });
}; /* a window resized across the line: the new ceiling at the next frame's start */
__SP.scene = () => (new THREE.Scene());
__SP.camera = () => (new THREE.PerspectiveCamera(52, 1, 0.3, 2600));
__SP.$752796da = () => { scene.fog = new THREE.Fog(0xece9dc, 240, 1050);
};
const W = (u, v, y = 0) => new THREE.Vector3(u, y, -v);
__SP.maxAniso = () => (renderer.capabilities.getMaxAnisotropy());
const ANISO_CAP = 4; /* Neil 11-22 (perf516: the ground map's 16x sharpening was ~17% of a Hunt tee frame): the course ground map at 4x (Neil: 6x, then back to 4x), as the green art already is (0 = the device's max, v520) */
__SP.SHARED = () => (new WeakSet()); /* materials and textures every hole uses: never disposed with a hole (HOLESYS) */
// sky
__SP.SKY = () => ((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const draw = st => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, st[0]); gr.addColorStop(.5, st[1]); gr.addColorStop(.85, st[2]); gr.addColorStop(1, st[3]); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }; draw(['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb']); const tex = new THREE.CanvasTexture(c); scene.background = tex; return { draw(st) { draw(st); tex.needsUpdate = true; } }; })()); /* (COURSE_TINT redraws it per course) */
__SP.gradMap = () => (new THREE.DataTexture(new Uint8Array([95, 95, 95, 175, 175, 175, 255, 255, 255]), 3, 1, THREE.RGBFormat));
__SP.$9a2fc745 = () => { gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter;
};
__SP.$8fbb327a = () => { gradMap.generateMipmaps = false;
};
__SP.$9a480f06 = () => { gradMap.needsUpdate = true;
};
__SP.$5b15046e = () => { SHARED.add(gradMap);
};
const toon = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: gradMap }, o));
__SP.inkMat = () => (new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
__SP.$c1294888 = () => { SHARED.add(inkMat);
};
const INK_INST = true; /* pf591 (Neil: "let's look into" the material re-keyed every frame): the one ink material was drawn both by instanced meshes (tree, bush and hill hulls) and by plain meshes (the ball, the flagpole, bridges), and three r128 keeps one current shader per material, so every frame it switched twice (instanced <-> plain), each time rebuilding the shader's parameter list and cache key (getParameters + getProgramCacheKey) and a fresh uniform list. The instanced hulls now get their own twin of it (same colour, same side, same everything), so each material keeps one shader: the same two shaders as before, no new shader, same draw order, same pixels. false = as v591 */
__SP.inkMatI = () => (INK_INST ? new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }) : inkMat);
__SP.$099e6f0e = () => { SHARED.add(inkMatI);
};
const inkFor = (mat, inst) => inst && mat === inkMat ? inkMatI : mat; /* INK_INST: the instanced twin */
/* HOME_FPS (Neil 30 Nov 10:12-10:15, after trying the test switches: "let's try hpr=1.5&hfps=30", "we can get rid of all the params on the flyover, we'll use those ones for now"):
   the home fly-over is drawn at most 30 times a second (every 4th refresh on a 120 Hz screen, every 3rd at 90, every 2nd at 60; a skipped refresh keeps the last picture), and at
   1.25 resolution (HOME_PR). Less graphics work than v706: 1/4 the triangles per second, ~70% of the pixels per second. The menus and the game run at the screen's full rate.
   0 = every refresh, as v706. */
const HOME_FPS = 30;
const hfpsOK = now => { if (!HOME_FPS) return true; if (now - hfpsOK.t < 1000 / HOME_FPS - 2) return false; hfpsOK.t = now; return true; };
__SP.$a72d3ddb = () => { hfpsOK.t = -1e9;
}; /* HOME_FPS */
const INK_MIN = { px: 1 }; /* (Neil 11-29 23:06 'a touch thick on homescreen now': 1 device pixel, was 1.6 in v683-v684) */ /* Neil 11-29 22:45 ("just the ink looks bad on homescreen flyover"): the ink outlines are back-face shells a fixed size in the world, so from the home fly-over's high, distant camera they thin to a pixel or less and break up and shimmer at 1x. On the home screen the shells are pushed out by px more screen pixels (in the vertex shader, along the shell's normals, scaled by distance), so the lines stay solid at any range. In play nothing changes (0). Costs a few vertex-shader operations. null = as v682 */
/* INK_FADE (Neil 30 Nov 09:41-09:51, "a weird shimmering on the home fly-over, most obvious on the Hunt and the rocks above the Osler water ... I think it's figuring out when to draw
   the ink outlines, and it bounces back and forth"): since v683 (INK_MIN) every home outline is pushed out a device pixel, near or far. Far away that turned each small thing (distant
   tree tops, the rocks, trunks) into a dark speck a pixel or two wide that crawls as the camera moves, and outlines that the far-detail switch drops at 120 yd (trunks) and 200 yd
   (azaleas) now popped on and off visibly. The push now fades out with distance: full up to near yd, nothing by far yd (before the 120-yd switch), so far outlines are as thin as
   before v683 and the switch can't be seen. null = as v702. */
const INK_FADE = { near: 45, far: 105 };
__SP.INKU = () => ({ uInkFar: { value: new THREE.Vector2(INK_FADE ? INK_FADE.near : 1e6, INK_FADE ? INK_FADE.far : 2e6) }, uInkMin: { value: 0 }, uPxView: { value: 0 } });
__SP.$5d99a5da = () => { if (INK_MIN) for (const m of [inkMat, inkMatI]) { m.onBeforeCompile = sh => { sh.uniforms.uInkMin = INKU.uInkMin; sh.uniforms.uPxView = INKU.uPxView; sh.uniforms.uInkFar = INKU.uInkFar; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uInkMin; uniform float uPxView; uniform vec2 uInkFar;').replace('#include <project_vertex>', '#include <project_vertex>\n  if (uInkMin > 0.0) { vec3 nO = normal;\n  #ifdef USE_INSTANCING\n  nO = mat3(instanceMatrix) * nO;\n  #endif\n  vec3 nV = normalize(normalMatrix * nO); mvPosition.xyz += nV * (uInkMin * uPxView * -mvPosition.z * (1.0 - smoothstep(uInkFar.x, uInkFar.y, -mvPosition.z))); gl_Position = projectionMatrix * mvPosition; }'); }; m.customProgramCacheKey = () => 'inkMin'; }
};
const GRASS_SOFT = 'mid'; /* GRASS_SOFT (look sample for Neil, 14 Dec; r187's alpha test on r128): the cut-out grass (tufts, fescue, lab tufts, reeds) fades its edge over one pixel past the alpha cut-off (alpha to coverage on the MSAA canvas) instead of a hard cut. 'r187' = r187's ramp from the cut-off out, 'mid' = centred on it (as the critters), false = as v0.18. Only with MSAA on WebGL2; else as v0.18 */
const GRASS_AT = { s: null }; /* GRASS_SOFT: the chunk, chosen once (the first grass shader) */
function grassAT() { /* GRASS_SOFT: the grass materials' alpha test, in place of three's '#include <alphatest_fragment>' */
  if (GRASS_AT.s !== null) return GRASS_AT.s; let ok = false; try { const gl = renderer.getContext(); ok = !!GRASS_SOFT && !!renderer.capabilities.isWebGL2 && gl.getContextAttributes().antialias === true && (gl.getParameter(gl.FRAMEBUFFER_BINDING) !== null || gl.getParameter(gl.SAMPLES) > 1); } catch (e) {} /* (the canvas's own samples; a target bound just now: the context's word for it) */
  return GRASS_AT.s = !ok ? '#include <alphatest_fragment>' : GRASS_SOFT === 'mid' ? '#ifdef ALPHATEST\n\tdiffuseColor.a = clamp( ( diffuseColor.a - ALPHATEST ) / max( fwidth( diffuseColor.a ), 1e-4 ) + 0.5, 0.0, 1.0 );\n\tif ( diffuseColor.a == 0.0 ) discard;\n#endif'
    : '#ifdef ALPHATEST\n\tdiffuseColor.a = smoothstep( ALPHATEST, ALPHATEST + max( fwidth( diffuseColor.a ), 1e-4 ), diffuseColor.a );\n\tif ( diffuseColor.a == 0.0 ) discard;\n#endif'; } /* (r187's chunk; the 1e-4: no 0-wide smoothstep where the alpha is flat) */
// grass tufts: anti-aliased cut-out edges and a fade with distance, so far-off ink strokes don't sparkle
function tuftMat(map) {
  const m = new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTD;').replace('#include <project_vertex>', '#include <project_vertex>\nvTD = -mvPosition.z;');
    sh.uniforms.uFadeK = FADE_K; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFadeK;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(85.0, 45.0, vTD / uFadeK);\n' + grassAT()); /* GRASS_SOFT */
  };
  return m;
}
/* FESCUE: tall fescue tufts. One shared texture and material (never disposed with a hole). The material is the tufts' (cut-out, fades with distance)
   plus a lean and a sway in the wind: the top of each tuft is pushed downwind (more in a stronger wind), breathing on a slow wave that rolls across the field.
   Two uniforms, set once a frame (FESCUE_U); no per-frame allocation */
__SP.FESCUE_U = () => ({ t: { value: 0 }, w: { value: new THREE.Vector2() }, b: { value: new THREE.Vector4(0, 0, 0, 1) } }); /* b (FESCUE_THICK): the resting ball (x, z) and the camera (x, z) */
__SP.FESCUE_FX = () => ((() => { let tex = null, mat = null;
  function texture() { if (tex) return tex; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), Rn = rng(55); g.lineCap = 'round';
    const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, '#5c8a34'); gr.addColorStop(.3, '#8fa246'); gr.addColorStop(.55, '#d2b45e'); gr.addColorStop(1, '#f2dc9a');
    const gr2 = g.createLinearGradient(0, 128, 0, 0); gr2.addColorStop(0, '#4f7c2e'); gr2.addColorStop(.4, '#7c9a40'); gr2.addColorStop(.75, '#c4a656'); gr2.addColorStop(1, '#e8cf88');
    const NBL = FESCUE_THICK ? 17 : 10, B = []; for (let i = 0; i < NBL; i++) { const x0 = 32 + (i / (NBL - 1) - .5) * (FESCUE_THICK ? 28 : 24) + (Rn() - .5) * 4, top = 5 + Rn() * 36, lean = (x0 - 32) * (FESCUE_THICK ? .85 : 1.05) + (Rn() - .4) * 12, bow = (Rn() - .5) * 8; /* a clump: blades fanning out from a narrow base */ B.push({ x0, top, lean, bow, head: Rn() < (FESCUE_THICK ? .42 : .7), g: i % 3 === 1 ? gr2 : gr }); }
    if (FESCUE_THICK) { const gb = g.createLinearGradient(0, 128, 0, 30); gb.addColorStop(0, '#4c7a2c'); gb.addColorStop(.5, '#7f9a40'); gb.addColorStop(1, '#bfa654'); /* FESCUE_THICK: a lower, greener layer behind, filling the clump's base */
      for (let i = 0; i < 12; i++) { const x0 = 32 + (i / 11 - .5) * 34 + (Rn() - .5) * 5, top = 34 + Rn() * 40, lean = (x0 - 32) * .7 + (Rn() - .5) * 10, bow = (Rn() - .5) * 8; B.unshift({ x0, top, lean, bow, head: false, g: gb }); } }
    const curve = b => { g.beginPath(); g.moveTo(b.x0, 127); g.quadraticCurveTo(b.x0 + b.bow, 64, b.x0 + b.lean, b.top); };
    for (const b of B) { curve(b); g.lineWidth = 3.3; g.strokeStyle = INK; g.stroke(); }
    for (const b of B) { curve(b); g.lineWidth = FESCUE_THICK ? 2.2 : 1.9; g.strokeStyle = b.g; g.stroke(); }
    for (const b of B) if (b.head) { const ex = b.x0 + b.lean, ey = b.top, dx = b.lean - b.bow, dy = b.top - 64, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; /* seed heads: spikelets hanging off the last stretch of the blade */
      for (let k = 0; k < 3; k++) { const px = ex - ux * k * 6, py = ey - uy * k * 6, sd = k % 2 ? 1 : -1, an = Math.atan2(uy, ux) + sd * .55; g.save(); g.translate(px + Math.cos(an) * 2.5, py + Math.sin(an) * 2.5); g.rotate(an + 1.57); g.beginPath(); g.ellipse(0, 0, 2, 3.8, 0, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, 0, 1.35, 3.1, 0, 0, 7); g.fillStyle = '#f7e8b4'; g.fill(); g.restore(); } }
    tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; SHARED.add(tex); return tex; }
  function material() { if (mat) return mat; mat = new THREE.MeshBasicMaterial({ map: texture(), alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true }); SHARED.add(mat);
    mat.onBeforeCompile = sh => { sh.uniforms.uFT = FESCUE_U.t; sh.uniforms.uFW = FESCUE_U.w; sh.uniforms.uFB = FESCUE_U.b;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFT;\nuniform vec2 uFW;\nuniform vec4 uFB;').replace('#include <project_vertex>', [
        'vec4 mvPosition = vec4(transformed, 1.0);', 'float fPh = 0.0, fS = 1.0;', '#ifdef USE_INSTANCING', 'mvPosition = instanceMatrix * mvPosition;', 'fPh = instanceMatrix[3].x * .21 + instanceMatrix[3].z * .17; fS = instanceMatrix[1].y;', ...(FESCUE_THICK ? [ /* a tuft within ~2 yds of the resting ball, on the camera's side of it, lies down: the stand is thick, but the ball stays in sight */
          'vec2 fB = instanceMatrix[3].xz - uFB.xy, fC = uFB.zw - uFB.xy; float fHd = (1.0 - smoothstep(1.2, 2.3, length(fB))) * smoothstep(-.35, .35, dot(fB, fC) / max(length(fC), .001));',
          'mvPosition.y = instanceMatrix[3].y + (mvPosition.y - instanceMatrix[3].y) * (1.0 - .85 * fHd); fS *= 1.0 - fHd;'] : []), '#endif',
        'float fK = position.y * position.y * fS;', 'mvPosition.xz += uFW * fK * (.6 + .3 * sin(uFT * 1.7 - fPh) + .1 * sin(uFT * 4.1 + fPh * 2.3));', 'mvPosition = modelViewMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition;', 'vTD = -mvPosition.z;'].join('\n'));
      sh.uniforms.uFadeK = FADE_K; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFadeK;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(100.0, 55.0, vTD / uFadeK);\n' + grassAT()); }; /* GRASS_SOFT */
    return mat; }
  const geo = () => { const tg = new THREE.BufferGeometry(); /* two crossed quads, 1 wide, 1 tall, standing on the ground */
    tg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, 0, 0, -.5, 0, 0, .5, 0, 1, .5, 0, 1, -.5], 3));
    tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); tg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); return tg; };
  const DEN = FESCUE_THICK ? FESCUE_DENSITY : 1, MAX = Math.round(4200 * DEN); /* tufts per hole at most: the edge rows first, then the fill (FESCUE_THICK: x FESCUE_DENSITY; the distance fade is unchanged) */
  function* buildG() { /* the hole's fescue tufts (buildSceneryG, into HS; yields every few hundred samples so a background build has no long frame): a tall row along every edge (the crisp edge against the mown grass) and a fill inside, only within 80 yds of the hole's line (further out the painted ground carries it) */
    const F = AUGD && AUGD.fescue; if (!F || !F.length) return; const Rf = rng(26), C = AUGD.CL, edge = [], fill = [];
    const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) { const A = C[i - 1], B = C[i], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - A[0] - bx * t, v - A[1] - by * t)); } return m; };
    let nOk = 0; const ok = (u, v) => { nOk++; return dCL(u, v) < 80 && (l => l === 'fescue' || (LAB_BARRANCA && l === 'water' && !!AUGD.BARR))(lieAt(u, v)) && !(LAB_BARRANCA && AUGD.WASH && labNearWash(u, v)) && !(LAB_BARRANCA && AUGD.BARR && BUNKERS.some(b => inEl(u, v, b))); }; /* (LAB_BARRANCA: the barranca's tufts too, none on its wash or its sand) */
    for (const q of F) { const P = q.P; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (b[1] - a[1]) / (L || 1), nv = -(b[0] - a[0]) / (L || 1);
        for (let d = Rf() * .5; d < L; d += (.6 + Rf() * .4) / Math.sqrt(DEN)) { const t = d / L, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, k = .25 + Rf() * .55; let s = 1;
          if (!ok(u + nu * k, v + nv * k)) { s = -1; if (!ok(u - nu * k, v - nv * k)) continue; } edge.push([u + nu * k * s, v + nv * k * s, 1]); if (Rf() < Math.min(.9, .3 * Math.sqrt(DEN))) { const k2 = 1 + Rf() * 1.3; if (ok(u + nu * k2 * s, v + nv * k2 * s)) edge.push([u + nu * k2 * s, v + nv * k2 * s, 1]); } if (DEN > 1 && Rf() < .4) { const k3 = 2.2 + Rf() * 1.4; if (ok(u + nu * k3 * s, v + nv * k3 * s)) edge.push([u + nu * k3 * s, v + nv * k3 * s, 1]); } if (nOk > 400) { nOk = 0; yield; } } } }
    let area = 0; for (const q of F) area += (q.b[1] - q.b[0]) * (q.b[3] - q.b[2]);
    const room = Math.max(0, MAX - Math.min(edge.length, MAX * .45)), E = edge.length > MAX * .45 ? edge.filter(() => Rf() < MAX * .45 / edge.length) : edge;
    for (const q of F) { const [u0, u1, v0, v1] = q.b, want = Math.min(Math.round(room * (u1 - u0) * (v1 - v0) / (area || 1)), Math.round((u1 - u0) * (v1 - v0) * .42 * DEN)); let got = 0; /* about one tuft per 2.4 sq yds (FESCUE_THICK: x FESCUE_DENSITY) */
      for (let i = 0; i < want; i++) { const u = u0 + Rf() * (u1 - u0), v = v0 + Rf() * (v1 - v0); if (!inPoly(u, v, q.P) || !ok(u, v)) continue; fill.push([u, v, 0]); got++; if (nOk > 400) { nOk = 0; yield; } } }
    const all = E.concat(fill).slice(0, MAX), e = new THREE.Euler(), qq = new THREE.Quaternion();
    if (all.length) { const g0 = geo(), m0 = material(), mk = ([u, v, ed]) => { /* (FESC_SLICE: the map's callback, as it was) */ const w = FESCUE_THICK ? .85 + Rf() * .4 : .7 + Rf() * .35, h = ed ? .85 + Rf() * .35 : FESCUE_THICK ? .62 + Rf() * .45 : .55 + Rf() * .45, p = W(u, v, groundHeight(u, v) - .04), wave = .5 + .25 * Math.sin(u * .09 + v * .05) + .25 * Math.sin(u * .041 - v * .073 + 1.3), k = .86 + .22 * wave;
      e.set(0, Rf() * 3.14, 0); qq.setFromEuler(e); return { p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(w, h, w)), c: new THREE.Color(k, k * .97 + .03, k * .9 + .08), r: Math.max(w, h) }; }; const L = []; for (let i = 0; i < all.length; i++) { if (FESC_SLICE && i % 250 === 249) yield; L.push(mk(all[i])); } if (FESC_SLICE) yield; cullInst(g0, m0, L, { ud: { tuft: true, fescue: true }, hideBeyond: 102 }); } }
  let near = null; const NB = FESCUE_THICK ? 16 : 9, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function atBall() { /* a ball in the fescue sits down among a few blades: a small clump round it (to the sides and beyond, never between the ball and the swing camera) */
    if (G.lie !== 'fescue') { if (near) near.visible = false; return; }
    if (!near) { near = new THREE.InstancedMesh(geo(), material(), NB); near.frustumCulled = false; near.userData.tuft = true; near.userData.fescue = true; const wc = new THREE.Color(1, 1, 1); for (let i = 0; i < NB; i++) near.setColorAt(i, wc); scene.add(near); } /* (white instance colours: the shared material is built for the field's coloured instances) */
    const Rn = rng(Math.floor(G.ball.u * 97 + G.ball.v * 131)), fa = Math.atan2(G.dir.u, G.dir.v);
    for (let i = 0; i < NB; i++) { const a = fa + (i / (NB - 1) - .5) * (FESCUE_THICK ? 4.5 : 4.2) + (Rn() - .5) * .3, d = FESCUE_THICK ? .24 + Rn() * .5 : .28 + Rn() * .38, u = G.ball.u + Math.sin(a) * d, v = G.ball.v + Math.cos(a) * d, w = FESCUE_THICK ? .55 + Rn() * .3 : .45 + Rn() * .25, h = FESCUE_THICK ? .45 + Rn() * .35 : .32 + Rn() * .3; /* (FESCUE_THICK: more blades round it, and taller) */
      _e.set(0, Rn() * 3.14, 0); _q.setFromEuler(_e); _p.set(u, groundHeight(u, v) - .03, -v); near.setMatrixAt(i, _m.compose(_p, _q, _s.set(w, h, w))); }
    near.instanceMatrix.needsUpdate = true; near.visible = true; }
  return { buildG, atBall }; })());
function fescueAtBall() { FESCUE_FX.atBall(); } /* FESCUE (placeBall) */
__SP.hemiL = () => (new THREE.HemisphereLight(0xfff3dc, 0x4f7d35, 0.55));
__SP.$9609c1c8 = () => { scene.add(hemiL);
}; /* (hemiL: HOME_LOOK) */
__SP.sun = () => (new THREE.DirectionalLight(0xffe4b8, 1.0));
__SP.$641f9b13 = () => { sun.position.set(-55, 110, -60);
};
__SP.$73688011 = () => { scene.add(sun);
};
/* ---- painted course texture ---- */
function holeMap() { /* the painted map's frame (per hole) */
  MAP = AUGD ? Object.assign({}, AUGD.MAP) : { U0: -150, U1: 90, V0: -40, V1: 390, W: 1536 };
  MAP.ppy = MAP.W / (MAP.U1 - MAP.U0); MAP.H = Math.round((MAP.V1 - MAP.V0) * MAP.ppy); }
const NEEDLE_SLICE = true; /* perf573 (pass 3): the pine-needle tile (51,000 needles in 7 colours, painted once per session on the first hole with pine straw: on a Hunt start that's Augusta 1, built behind the intro / home screen) was one build step of 1.05-1.2 s at 4x CPU (h/buildt2.js, hunt start). In a sliced build it's now painted a colour at a time (its needles, then its path, then its stroke, each in a slice of its own) (the same strokes in the same order, so the same tile: pixel-identical maps); the page's own first hole (built straight through) is unchanged. With BUSH_SLICE, Augusta 1's longest build step on a Hunt start went 1.0-1.06 s -> 0.25-0.34 s at 4x (3 runs; its total build work about the same). false = as v574 */
const NEEDLES = {}; /* the needle tile is the same on every hole (its own seed): painted once per session and kind, not on every hole's build */
function needleTile(g) { /* a 384-px square of pine needles that repeats without seams (strokes crossing an edge are drawn on the far side too) */
  const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); NEEDLES.t = { c, x }; needleDraw(x, T, rng(90)); /* (TILE_WORKER: its drawing, shared with the worker) */
  return g.createPattern(c, 'repeat'); }
function needleDraw(x, T, Rn) { /* TILE_WORKER: needleTile's drawing, unchanged (also run by the map worker) */ const n = T * T / 4.2; x.lineCap = 'round';
  const set = (m, cols, l0, l1, lw) => { const by = cols.map(() => []); for (let i = 0; i < m; i++) { const px = Rn() * T, py = Rn() * T, a = Rn() * Math.PI * 2, l = l0 + Rn() * (l1 - l0); by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]); }
    by.forEach((L, k) => { x.beginPath(); for (const [a, b, e, d] of L) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (Math.max(a, e) + ox < -2 || Math.min(a, e) + ox > T + 2 || Math.max(b, d) + oy < -2 || Math.min(b, d) + oy > T + 2) continue; x.moveTo(a + ox, b + oy); x.lineTo(e + ox, d + oy); } x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke(); }); };
  set(n * .5, ['#7a4a24', '#6c4120'], 4, 9, 1.4);
  set(n * .6, ['#b5723a', '#c8884a', '#a8672f'], 4, 10, 1.15);
  set(n * .35, ['#e6a865', '#f0bf80'], 4, 9, 1); }
function* needleTileG(g) { /* NEEDLE_SLICE: needleTile with a pause after each colour's strokes (each painted in its own slice): the same random numbers, paths and strokes in the same order; the tile is kept only once it's whole */
  if (TILE_WORKER) { const t = yield* tileW('needle', NEEDLES); if (t) return g.createPattern(t.c, 'repeat'); } /* TILE_WORKER: the worker's tile (one, for every build waiting) */
  const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }), Rn = rng(90), n = T * T / 4.2; x.lineCap = 'round';
  const set = function* (m, cols, l0, l1, lw) { const by = cols.map(() => []); for (let i = 0; i < m; i++) { const px = Rn() * T, py = Rn() * T, a = Rn() * Math.PI * 2, l = l0 + Rn() * (l1 - l0); by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]); } yield;
    for (let k = 0; k < by.length; k++) { const L = by[k]; x.beginPath(); for (const [a, b, e, d] of L) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (Math.max(a, e) + ox < -2 || Math.min(a, e) + ox > T + 2 || Math.max(b, d) + oy < -2 || Math.min(b, d) + oy > T + 2) continue; x.moveTo(a + ox, b + oy); x.lineTo(e + ox, d + oy); } yield; x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke(); yield flushCv(c); } }; /* (a pause between a colour's path and its stroke: the path stays the tile's own) */
  yield* set(n * .5, ['#7a4a24', '#6c4120'], 4, 9, 1.4);
  yield* set(n * .6, ['#b5723a', '#c8884a', '#a8672f'], 4, 10, 1.15);
  yield* set(n * .35, ['#e6a865', '#f0bf80'], 4, 9, 1);
  NEEDLES.t = { c, x }; return g.createPattern(c, 'repeat'); }
/* BUILD_CHUNK2 (perf2, Neil: 'sure as long as it works!'): the next hole's background build ran some steps of tens to hundreds of ms on a phone. The biggest hid in the 2D canvas:
   Chrome records the map's drawing and rasterizes it all at the first use (the mini map's drawImage, the texture upload), one long step. true: the map is rasterized at each
   of its painting steps (a 1-px draw of it into a scratch canvas), so the work lands where it was drawn, a slice at a time; and the heavy loops of the other build steps yield
   more often. Same drawing calls in the same order: the same pixels, geometry and lie grid (proven per hole on both courses). false = v364's steps. */
const BUILD_CHUNK2 = true;
/* BUILD_CHUNK3 (perf2): the rest of the build's long steps, sliced the same way: the green's own texture is painted as a generator and rasterized a slice at a time (it used to raster
   all at once inside its texture upload), and the mini map is shrunk in 4 bands plus the trees in batches (it was one long draw). Same draws in the same order: the same pixels.
   (The texture uploads were already one texture per step.) false = v370's steps. */
const BUILD_CHUNK3 = true;
const COURSE_CPU = true; /* Neil's ?prof logs (v461, 11-18 22:09-22:11): the big freezes (87-862 ms, game code 3-5 ms) followed the background build's map painting (courseSteps; greenTexG too). Safari hands canvas drawing to the same background process that draws the 3D view and does it later, so a slice of painting that took our script a few ms held up the next frames for hundreds. The hole's course map and green texture are now painted on the CPU (a canvas the browser keeps in memory: willReadFrequently), inside the build's own per-frame time budget, so it's spread out instead of piling up. Same pictures. false = as v461 */
const FLUSH_SYNC = true; /* v463's log (Neil 22:22): the map-painting step still came with freezes our script didn't see (445 ms at a hole-out, 165 ms aiming). Safari still runs canvas drawing in its background process even on the CPU, so a slice's painting can pile up there. Each painting slice now ends by reading back one pixel of the canvas, which makes the script wait until that slice is really painted: the cost lands inside the build's time budget, spread across frames, instead of as one stall later. false = the 1-px copy as before */
const BUILD_FIT = true; /* Neil 11-28 13:21 (his v624 ?prof at 120 Hz: one 89 ms tee hitch, 'build:holeAUGDg+courseGeom+holeMap+greenTexG' = 15 ms of build in one frame): the next hole's background build began another step whenever any of its allowance was left, and a step can take 7-10 ms; and the calm-frame floor (4.5 ms) was over half a 120 Hz frame. Now it starts another step only if one as long as the last still fits, and the calm floor is at most ~45% of the screen's frame. Waited builds under the loader unchanged. false = as v625 */
const BG_BUDGET = 4.5; /* Neil (11-18 22:19, v462): "a touch more loading bar": with the map now painted on the CPU inside the background build's budget, the next hole often wasn't finished by the hole-out. The background build gets 4.5 ms of a calm frame (was 2.5; the game's own frame code is ~2-3 ms of 16.7) and starts 1.5 s into a hole (AHEAD_DELAY, was 4 s). 0 = 2.5 ms, as v462 */
const AHEAD_DELAY = { ms: 1500, at: -1e9 }; /* the same logs: the 733-894 ms freeze on a new hole's first frames came with the NEXT hole's build starting in the same moment. The background build now waits 4 s after a hole swaps in (it only ever runs on calm frames anyway). null = straight away, as v461 */
let WARM_N = 0;
/* (?prof: warm-up draws so far) */ let SWAPP = null;
/* PROF_SWAP (Neil 11-21): ?prof's hook into hole swaps (null without ?prof) */ const WARM_SPLIT = 1.5e6;
const WARM_FIT = { on: true, ms: 9, rate: 0 }; /* WARM_FIT (Neil 2 Dec, slow Android tablet ?prof: a 61 ms frame at the start of a fly-over, one 1.8 MB piece of the next hole's warm-up draw): each piece is now sized from how long the pieces before it took on this device, aiming at about 9 ms (never more than WARM_SPLIT, never under 0.15 MB). A fast phone keeps 1.5 MB pieces; a slow one gets smaller pieces over more frames (the same uploads). on: false = as v778 */ /* Neil's ?prof logs (11-18 21:4x, iPhone): the big freezes (100-700 ms) came while the result card was up or a new hole was coming, with the game's own frame code at 2-18 ms: Safari / the GPU busy, not our script. That's when the next hole is built in the background, and its last step drew the whole hole once (a hidden 1-pixel draw) so every mesh and texture is on the GPU before it's shown: all of it in one frame. Now that warm-up draw goes in pieces of about 1.5 MB of mesh data, one piece a frame (the same uploads, spread out). 0 = in one go, as v459 */
const WARM_KEEP = { key: 'tp_warmrate', first: 2.5e5, at: -1e9 }; /* WARM_KEEP (Neil's v783 slow tablet log: a 100 ms home frame, 'warm', 61 ms of script: the first warm-up piece of every visit was a fixed 0.5 MB, before WARM_FIT knew this device's speed). The speed it measures (ms per byte) is now kept on the device (localStorage, at most every 2 s) and the next visit starts from it; a device with none yet starts with a first piece of first bytes (0.25 MB: still big enough to measure). Same uploads, sized to the device from the first piece. null = as v786 */
__SP.$cc534b32 = () => { if (WARM_KEEP) try { const r = +localStorage.getItem(WARM_KEEP.key); if (r > 0 && r < .01) WARM_FIT.rate = r; } catch (e) {}
}; /* WARM_KEEP: last visit's speed */
__SP.CPU_CV = () => (new WeakSet()); /* CANVAS_WRF: the canvases made with willReadFrequently that MAP_STRIPS may read back */
__SP.FLUSH1 = () => (document.createElement('canvas'));
__SP.$e90b115b = () => { FLUSH1.width = FLUSH1.height = 1;
};
__SP.FLUSH1X = () => (FLUSH1.getContext('2d'));
/* FLUSH_DROP (hatch, with HATCH_LEAN): the 1-px canvas kept the snapshot of the last canvas flushed into it, so the next drawing on that canvas had to copy the whole canvas first
   (copy-on-write: a map-sized copy, 25 MB and ~45-115 ms on this box for Augusta's map, after every flush that is followed by more drawing). true: the 1-px canvas is reset
   right after the flush (the flush's work, rasterizing what was drawn so far, is already done by then), so the snapshot goes at once. Nothing drawn changes. false = v384. */
const FLUSH_DROP = true;
const flushCv = cv => { if (cv && cv.__rec) return; /* (MAP_WORKER: a recording: nothing drawn here) */ if (FLUSH_SYNC) { try { cv.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) {} return; } /* FLUSH_SYNC */ try { FLUSH1X.drawImage(cv, 0, 0, 1, 1, 0, 0, 1, 1); if (FLUSH_DROP) FLUSH1.width = 1; } catch (e) {} }; /* needs the canvas's pixels: rasterizes what has been drawn so far */
/* HATCH_ASYNC (hatch, Neil 16 Nov 'Sure, check hatching'): the map's two pencil-hatch layers (about 35k short strokes on Augusta, two single stroke() calls) were the build's longest
   step left, ~100-300 ms on the main thread. true: in a background build the strokes are worked out here as before (same random numbers, same order), then a snapshot of the map
   goes to a small worker that draws it on an OffscreenCanvas, strokes both layers on top and hands the bitmap back; the build waits a few frames for it (yielding HATCH_WAIT, which
   ends HOLESYS's slice for that frame) and copies it back over the map in one drawImage. The same two strokes on the same pixels: the same map (proven pixel-identical per hole).
   A build driven straight through (the boot), no OffscreenCanvas/worker (older Safari), a worker error or no answer in 8 s: the strokes are drawn here, as before.
   false = v378's steps. */
const HATCH_ASYNC = true;
const HATCH_WAIT = { wait: 1 }; /* (yielded by a build step that waits on the worker) */
/* HATCH_LEAN (hatch, Neil: trim the hatch's memory): HATCH_ASYNC held two extra map-sized copies at once (~52 MB on Augusta): the snapshot and the worker's canvas it's drawn on.
   true: the map goes through the worker in HATCH_TILES horizontal bands, one after another, each with HATCH_PAD rows of margin above and below: a snapshot of the band, the band's
   strokes on it (only the strokes that reach it, in the band's own frame: translated by whole rows), and only the band's own rows copied back (the margin rows, where strokes are cut
   at the canvas edge, are thrown away). At most about half a map's worth of extra pixels at any time. Each pixel gets the same strokes as before: the same map (proven per hole).
   false = HATCH_ASYNC's whole-map job (v382). */
const HATCH_LEAN = true;
const HATCH_TILES = 4, HATCH_PAD = 16; /* PAD: more than a stroke's reach (10 px long, 1.2 px wide) */
function hatchTile(g, L, y, h) { /* HATCH_LEAN: L's strokes on g, a canvas holding the map's rows y .. y+h (only the strokes that reach them). The worker's code too (its source is sent) */
  g.translate(0, -y); for (const l of L) { const s = l.s, m = l.lw / 2 + 2; g.beginPath(); for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3]; if ((a > b ? a : b) + m < y || (a < b ? a : b) - m > y + h) continue; g.moveTo(s[i], a); g.lineTo(s[i + 2], b); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); } }
const HATCH_BG = false; /* perf555 (proposal 2, Neil 11-23 'try all 3 and measure them'): the background build's biggest single steps left were three hatchings that are each one stroke() of thousands of short lines inside a clip: the Hunt's deep rough (9,000 lines, ~110 ms at 4x CPU), the grey hatching of an out-of-bounds area (~65 ms) and Augusta's fairway cut marks (~60 ms). In a background build (S4_BG) the lines (the same random numbers in the same order) now go to the hatch worker, which draws them unclipped on a snapshot of the map's rows (in bands; each band's snapshot holds every line it draws whole, so none is cut short), and the map takes each band back through its own clip in one copy. Not byte-identical, and nothing can be here: a worker's canvas clips differently and cutting the work into bands moves line edges, so pixels on the clip's edge and on some of the faint lines themselves come out 1-2 levels (of 255) apart (0.01-0.4% of a map's pixels; perf555 measured all 9 sample holes). A build being waited for, the boot, or no worker: drawn here in one stroke as before. Measured (4x CPU): the hatch steps' longest 128->76 ms (Hunt 1), 91->43 (Hunt 2), 86->44 (Augusta 13); a background prebuild takes 8-18% longer to be ready and 1-19% more main-thread time. Off until Neil decides (not byte-identical, costs build time). false = as v555 */
const HATCH_BG_PX = 1 << 19; /* (HATCH_BG: a band is at most about this many pixels) */
function bandHatch(g, d) { /* HATCH_BG: on g, a canvas holding the map's rows d.y .. d.y + d.h (full width): the line sets that reach rows d.fa .. d.fb, whole, with the map's line state, inside only the clip's whole-pixel box d.cb (where the map's own clip cuts lines off). The worker's code too (its source is sent) */
  const st = d.st; g.translate(0, -d.y); g.beginPath(); g.rect(d.cb[0], d.cb[1], d.cb[2] - d.cb[0], d.cb[3] - d.cb[1]); g.clip(); g.lineCap = st.cap; g.lineJoin = st.join; g.miterLimit = st.ml; g.globalAlpha = st.ga; g.globalCompositeOperation = st.gco; g.setLineDash(st.dash); g.lineDashOffset = st.doff;
  for (const l of d.L) { const s = l.s, m = l.lw / 2 + 2; g.beginPath(); for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3]; if ((a > b ? a : b) + m < d.fa || (a < b ? a : b) - m > d.fb) continue; g.moveTo(s[i], a); g.lineTo(s[i + 2], b); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); } }
/* ROUGH_WORKER (wk579, Neil: move the main-thread canvas painting off the main thread, identical pixels): a background hole build (the next hole while you play, a course's
   first hole rebuilt behind the home screen, the tutorial's hole) paints the map's opening layers (its base green, ~900 soft blobs, both pencil hatchings, the little v marks
   and the flower dots; 280-420 ms of main-thread work per map at 4x CPU, ~10% of a background build) as the first thing on a blank map, with no clip. Now the worker paints them:
   their random numbers are drawn here as the build starts (rng(7)'s first draws, in the same order, so the painting goes on from the same point), the worker draws the same calls
   on a canvas of the map's size (the hatching in HATCH_LEAN's bands, as a background build draws it: that is not quite the same as one whole-map stroke), and the map takes its rows back in HATCH_TILES copies (opaque: the same pixels). In Chrome every unclipped canvas call rasterizes identically on a
   worker's canvas (wk579 h/rp.js: 24 kinds of call; only clip() differs, and nothing here is clipped). Proven byte-identical (map, green and mini map) on all 36 holes built in
   the background, on the worker and on the main-thread fallback, and in the real flow (single file and split build). Measured (4x CPU, 4 alternating rounds): those layers' main-thread
   ms per map Augusta 13 563->89, Augusta 1 334->82, Hunt 2 336->55, OslerBrook 1 299->64, plus 17-39 ms to draw the numbers as the build starts; their longest step on Augusta 13
   156->59 ms. The worker holds one map-sized canvas while it paints (up to ~25 MB on Augusta 13). Safari's worker canvas is NOT proven here, so this is off until Neil checks it on
   the iPhone. The boot's own builds (driven straight through), no worker or OffscreenCanvas (Safari before 16.4), or no answer in 8 s: painted here as before.
   false = as v579 */
__SP.ROUGH_WORKER = () => (!/[?&]rw=0/.test(location.search)); /* ON (Neil 24 Nov on his iPhone with ?rw=1: "feels very smooth"). ?rw=0 turns it off for a session; ROLLBACK: false -> as v579 */
let BUILD_SYNC = false; /* (ROUGH_WORKER: true while HOLESYS.boot drives builds straight through: no worker job then, its answer could never come in) */
function roughDraw(g, P) { /* ROUGH_WORKER: the map's opening layers from P (see ROUGH.kick), as paintCourseSteps draws them. The worker's code too (its source is sent) */
  g.fillStyle = '#5c9c3a'; if (P.B > 1) for (let k = 0; k < P.B; k++) { const y0 = Math.floor(P.H * k / P.B), y1 = Math.floor(P.H * (k + 1) / P.B); g.fillRect(0, y0, P.W, y1 - y0); } else g.fillRect(0, 0, P.W, P.H);
  for (let i = 0; i < P.bs.length; i++) { g.fillStyle = P.bs[i]; g.beginPath(); g.arc(P.bx[i * 3], P.bx[i * 3 + 1], P.bx[i * 3 + 2], 0, 7); g.fill(); }
  if (P.lean) { const W = g.canvas.width, H = g.canvas.height; /* HATCH_LEAN's bands, as a background build hatches: each band's rows (with HATCH_PAD rows of margin) copied out, its strokes drawn on them in the band's own frame, its own rows copied back */
    for (let k = 0; k < P.K; k++) { const y0 = Math.floor(H * k / P.K), y1 = Math.floor(H * (k + 1) / P.K), t0 = Math.max(0, y0 - P.PAD), t1 = Math.min(H, y1 + P.PAD), bc = new OffscreenCanvas(W, t1 - t0), bg = bc.getContext('2d', { willReadFrequently: true });
      bg.drawImage(g.canvas, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(bg, P.L, t0, t1 - t0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(bc, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); } }
  else for (const l of P.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); }
  g.beginPath(); for (let i = 0; i < P.v.length; i += 2) { const x = P.v[i], y = P.v[i + 1]; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke();
  for (let i = 0; i < P.ds.length; i++) { g.fillStyle = P.ds[i]; g.beginPath(); g.arc(P.dx[i * 3], P.dx[i * 3 + 1], P.dx[i * 3 + 2], 0, 7); g.fill(); } }
function* roughDrawG(g, P, cv) { /* ROUGH_WORKER: roughDraw here, a slice at a time (the worker failed after the job was set up): the same calls in the same order */
  g.fillStyle = '#5c9c3a'; if (P.B > 1) for (let k = 0; k < P.B; k++) { const y0 = Math.floor(P.H * k / P.B), y1 = Math.floor(P.H * (k + 1) / P.B); g.fillRect(0, y0, P.W, y1 - y0); yield flushCv(cv); } else g.fillRect(0, 0, P.W, P.H);
  for (let i = 0; i < P.bs.length; i++) { g.fillStyle = P.bs[i]; g.beginPath(); g.arc(P.bx[i * 3], P.bx[i * 3 + 1], P.bx[i * 3 + 2], 0, 7); g.fill(); if (i % 50 === 49) yield flushCv(cv); }
  if (P.lean) { const W = cv.width, H = cv.height; for (let k = 0; k < P.K; k++) { const y0 = Math.floor(H * k / P.K), y1 = Math.floor(H * (k + 1) / P.K), t0 = Math.max(0, y0 - P.PAD), t1 = Math.min(H, y1 + P.PAD), bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; /* as the hatch's own fallback draws a band */
      const tg = bm.getContext('2d'); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(tg, P.L, t0, t1 - t0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(bm, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); bm.width = bm.height = 0; yield flushCv(cv); } }
  else for (const l of P.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); yield flushCv(cv); }
  g.beginPath(); for (let i = 0; i < P.v.length; i += 2) { const x = P.v[i], y = P.v[i + 1]; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke();
  for (let i = 0; i < P.ds.length; i++) { g.fillStyle = P.ds[i]; g.beginPath(); g.arc(P.dx[i * 3], P.dx[i * 3 + 1], P.dx[i * 3 + 2], 0, 7); g.fill(); } }
__SP.HATCHW = () => ((() => { let w = null, bad = !HATCH_ASYNC, seq = 0; const jobs = new Map();
  const SRC = `const hatchTile = ${hatchTile}; const bandHatch = ${bandHatch}; ${ROUGH_WORKER ? 'const roughDraw = ' + roughDraw + ';' : ''} onmessage = e => { const d = e.data; let bm; try { ${ROUGH_WORKER ? 'if (d.rough) { const rc = new OffscreenCanvas(d.w, d.h), rg = rc.getContext("2d", { willReadFrequently: true }); roughDraw(rg, d.P); bm = rc.transferToImageBitmap(); postMessage({ id: d.id, bm }, [bm]); return; }' : ''} const oc = new OffscreenCanvas(d.w, d.h), g = oc.getContext('2d', { willReadFrequently: true }); g.drawImage(d.im, 0, 0); d.im.close();
    if (d.ch) bandHatch(g, d); else if (d.lean) hatchTile(g, d.L, d.y, d.h); else for (const l of d.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); }
    bm = oc.transferToImageBitmap(); } catch (err) { postMessage({ id: d.id, err: String(err) }); return; } postMessage({ id: d.id, bm }, [bm]); };`;
  function fail() { bad = true; for (const j of jobs.values()) j.state = 2; jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; } /* (never tried again: the strokes are drawn here) */
  function get() { if (bad) return null; if (w) return w;
    try { if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function' || typeof Worker === 'undefined') throw 0; w = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' })));
      w.onmessage = e => { const d = e.data, j = jobs.get(d.id); if (d.err) { fail(); return; } jobs.delete(d.id); if (!j || j.state !== 0) { try { d.bm.close(); } catch (er) {} return; } j.bm = d.bm; j.state = 1; };
      w.onerror = () => fail(); } catch (e) { bad = true; w = null; } return w; }
  function run(cv, L, band) { /* a job: cv's pixels now (it must be opaque: copied back with 'copy') with L's strokes on top. state 0: waiting, 1: done (bm), 2: draw them here instead. band (HATCH_LEAN): { y, h }, only those rows */
    const j = { state: 0, bm: null, turned: false, t0: performance.now() }, wk = get(); if (!wk) { j.state = 2; return j; }
    const id = ++seq; jobs.set(id, j); queueMicrotask(() => { j.turned = true; }); /* turned: the event loop has run since (a build driven straight through never lets the answer in) */
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); } if (j.bm) { try { j.bm.close(); } catch (e) {} j.bm = null; } };
    (band ? createImageBitmap(cv, 0, band.y, cv.width, band.h) : createImageBitmap(cv)).then(im => { if (j.state !== 0) { im.close(); return; } try { wk.postMessage(band && band.ch ? Object.assign({ id, im, w: cv.width }, band) : band ? { id, w: cv.width, h: band.h, y: band.y, lean: 1, im, L } : { id, w: cv.width, h: cv.height, im, L }, [im]); } catch (e) { im.close(); fail(); } }, () => j.drop());
    return j; } /* (HATCH_BG: band.ch, a band job: { ch: 1, y, h, fa, fb, L, st }, see bandHatch) */
  function rough(P, w, h) { /* ROUGH_WORKER: a job: a w x h canvas with roughDraw(P) on it. state 0: waiting, 1: done (bm), 2: draw it here instead */
    const j = { state: 0, bm: null, turned: false, t0: performance.now() }, wk = get(); if (!wk) { j.state = 2; j.drop = () => {}; return j; }
    const id = ++seq; jobs.set(id, j); queueMicrotask(() => { j.turned = true; });
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); } if (j.bm) { try { j.bm.close(); } catch (e) {} j.bm = null; } };
    try { wk.postMessage({ id, rough: 1, w, h, P }); } catch (e) { fail(); } return j; }
  return { run, rough, avail: () => !!get(), get ok() { return !bad; } }; })());
__SP.ROUGH = () => ((() => { const M = new WeakMap(); /* ROUGH_WORKER: per map (the hole's MAP object): { R, P, j } */
  function kick() { const it = kickG(false); while (!it.next().done); } /* all at once */
  function* kickG(sl) { /* as a background build sets up its map (MAP known): its opening layers' numbers, and the worker job that paints them. SLICE_MORE (sl): a pause between its runs of random numbers (the same numbers in the same order) */
    if (!ROUGH_WORKER || BUILD_SYNC || !HATCH_ASYNC || !HATCHW.ok || M.has(MAP) || !HATCHW.avail()) return; /* (avail: the worker made, or never: no OffscreenCanvas / Worker / createImageBitmap) */
    const R = rng(7), AK = AUGD ? MAP.W * MAP.H / (1536 * 2752) : 1, bs = [], bx = [], v = [], ds = [], dx = []; /* the same draws, in the same order, as paintCourseSteps' rough */
    for (let i = 0; i < 900 * AK; i++) { bs.push(R() < .5 ? `rgba(40,110,40,${.05 + R() * .07})` : `rgba(150,200,80,${.04 + R() * .06})`); bx.push(R() * MAP.W, R() * MAP.H, 10 + R() * 60); }
    const segs = n => { const s = new Float64Array(Math.ceil(n) * 4); for (let i = 0, k = 0; i < n; i++, k += 4) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } return s; };
    if (sl) yield; const s1 = segs(16000 * AK); if (sl) yield; const s2 = segs(6000 * AK); if (sl) yield;
    const L = [{ s: s1, col: 'rgba(25,75,25,.25)', lw: 1.2 }, { s: s2, col: 'rgba(180,225,110,.2)', lw: 1 }];
    for (let i = 0; i < 1800 * AK; i++) v.push(R() * MAP.W, R() * MAP.H);
    for (let i = 0; i < 380 * AK; i++) { ds.push(R() < .5 ? 'rgba(255,250,240,.85)' : 'rgba(255,214,70,.9)'); dx.push(R() * MAP.W, R() * MAP.H, 1.3 + R()); }
    if (sl) yield; const P = { W: MAP.W, H: MAP.H, B: MAP_FILL_BANDS > 1 ? MAP_FILL_BANDS : 1, lean: HATCH_LEAN, K: HATCH_TILES, PAD: HATCH_PAD, bs, bx: Float64Array.from(bx), L, v: Float64Array.from(v), ds, dx: Float64Array.from(dx) };
    M.set(MAP, { R, P, j: HATCHW.rough(P, Math.floor(MAP.W), Math.floor(MAP.H)) }); }
  function end(g, P) { /* the context's state as the rough's own drawing leaves it */
    g.fillStyle = P.ds.length ? P.ds[P.ds.length - 1] : P.bs.length ? P.bs[P.bs.length - 1] : '#5c9c3a'; g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.beginPath(); if (P.ds.length) { const i = (P.ds.length - 1) * 3; g.arc(P.dx[i], P.dx[i + 1], P.dx[i + 2], 0, 7); } }
  return { kick, kickG, end, get: m => M.get(m) || null, free: m => { const e = M.get(m); if (e) { M.delete(m); e.j.drop(); } } }; })());
const FESCUE_TILE = {}; /* FESCUE: the fescue tile is the same on every hole (its own seed): painted once per session and kind */
function fescueTile(g) { /* FESCUE: a 384-px square of fescue that repeats without seams: green showing low down, golden-straw wisps all leaning one way, pale seed heads, a few inked blades */
  const had = FESCUE_TILE.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); FESCUE_TILE.t = { c, x }; fescueDraw(x, T, rng(96), FESCUE_THICK); /* (TILE_WORKER: its drawing, shared with the worker) */
  return g.createPattern(c, 'repeat'); }
function fescueDraw(x, T, Rn, FESCUE_THICK) { /* TILE_WORKER: fescueTile's drawing, unchanged (also run by the map worker; FESCUE_THICK passed in) */ const LEAN = -1.2; x.lineCap = 'round';
  x.fillStyle = '#b2a253'; x.fillRect(0, 0, T, T);
  const wrap = (px, py, r, fn) => { for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (px + ox + r < 0 || px + ox - r > T || py + oy + r < 0 || py + oy - r > T) continue; fn(px + ox, py + oy); } };
  const blob = (n, cols, r0, r1) => { for (let i = 0; i < n; i++) { const px = Rn() * T, py = Rn() * T, r = r0 + Rn() * (r1 - r0); x.fillStyle = cols[Math.floor(Rn() * cols.length)]; wrap(px, py, r * 1.7, (a, b) => { x.beginPath(); x.ellipse(a, b, r * 1.7, r, LEAN + 1.57, 0, 7); x.fill(); }); } };
  const TK = FESCUE_THICK ? 1.9 : 1; /* FESCUE_THICK: a denser mat of straw, less green showing through */
  blob(FESCUE_THICK ? 30 : 46, ['rgba(92,128,52,.3)', 'rgba(110,140,60,.24)'], 10, 30); blob(34, ['rgba(238,216,142,.32)'], 9, 26);
  const wisps = (n, cols, l0, l1, lw, heads) => { const by = cols.map(() => []); for (let i = 0; i < n; i++) { const px = Rn() * T, py = Rn() * T, a = LEAN + (Rn() - .5) * .55, l = l0 + Rn() * (l1 - l0), b = (Rn() - .5) * l * .4;
      by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l * .5 - Math.sin(a) * b, py + Math.sin(a) * l * .5 + Math.cos(a) * b, px + Math.cos(a) * l, py + Math.sin(a) * l, a]); }
    by.forEach((L, k) => { x.beginPath(); for (const [a, b, cx, cy, e, d] of L) wrap(a, b, l1 + 2, (pa, pb) => { x.moveTo(pa, pb); x.quadraticCurveTo(cx + pa - a, cy + pb - b, e + pa - a, d + pb - b); }); x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke();
      if (heads) { x.fillStyle = '#f3e1a4'; for (const [a, b, , , e, d, an] of L) if (Rn() < heads) wrap(e, d, 4, (pe, pd) => { x.beginPath(); x.ellipse(pe, pd, 1.1, 2.6, an + 1.57, 0, 7); x.fill(); }); } }); };
  wisps(T * T / 95 * TK, ['#56712e', '#617c34', '#4b6428'], 6, 12, 1.6, 0);
  wisps(T * T / 420 * TK, ['rgba(29,42,26,.4)'], 7, 14, 1.05, 0);
  wisps(T * T / 70 * TK, ['#c4a456', '#b8984a', '#d2b465', '#a88d43'], 7, 15, 1.25, 0);
  wisps(T * T / 150 * TK, ['#ead08a', '#f2e0a8'], 6, 12, .95, .35); }
const PREWARM_SKIP = true; /* sd626 (Neil's v626 medium tablet ?prof: a 116 ms home frame with 109 ms of our own work after the first home swap; here, with drawing stubbed, the home screen's longest frames were whole-hole warm-up draws): HOLE_PREWARM drew every held hole once, everything in it, in one frame, even a hole the background build had already put on the GPU piece by piece (its upload step: every texture, the shader set-up and WARM_SPLIT's warm-up draws, a piece a frame). Such a hole now counts as warmed; holes built straight through (the boot's, which BOOT_ALL warms under the boot cover) are prewarmed as before. false = as v626 */
let MAPFB = null; /* PROF_MAPW: ?prof's hook, told the reason whenever a course map is painted here and not in MAP_WORKER's worker (null without ?prof) */
let S4_BG = true; /* BUILD_SLICE4: set by HOLESYS before each build step: true unless the hole is being waited for (under the pill or loader, where nobody sees a long step and fewer pauses finish sooner) */
const BUILD_SLICE4 = true; /* perf548 (Neil 11-22, Puffy lessons: one-off work in slices under ~a frame): the background hole build (next hole while you line up a shot, other courses' first holes behind the home screen) still had single steps of 30-125 ms at 4x CPU (one OB area's hatching plus all the roads, a green's whole texture, the land round the map, a fescue patch, an Augusta fairway, the pine-straw mottling). Those runs of separate draws now pause between draws, so each frame's slice stays near the build's budget. Each painting decides as it starts: only a build in the background pauses more (one being waited for runs as before, so loads don't get longer). The same draws in the same order with the same random numbers: the same pictures. false = as v548 */
const SLICE_MORE = true; /* sd626 (Neil's v625/v626 tablet ?prof logs: single build steps of 18-30 ms: buildBridges 24-30, the first green-texture slice after courseGeom + holeMap 18-26 on a swing frame): pauses (yields) at points that only split pure work, nothing drawn differently: after holeMap, through the rough worker's job set-up (ROUGH.kick: ~200,000 random numbers, now in 4 runs, the same numbers in the same order), the ground tiles' vertex runs (2048 a slice, was 4096), the green-reading grid's rows and contour columns in parts of 36 and 30 points, between the bridges, the lake and the fountain, and inside each bridge (before it, after its profile, every 4 rows of a rubble face, before its mesh, between its meshes and through its reflection's water mask). The same numbers make the same hole. false = as v626 */
const PAINT_BAND = { px: 160000 }; /* sd626 (Neil 11-28: 'Could do both?', small anti-aliasing differences at band edges allowed): the longest single steps left in a background build's map painting are single draws: a pine bed's spill stroke and fill (up to 64 ms at 4x CPU), its mottling under the bed's clip (each flush re-rasterizes that clip over the whole map, 8-37 ms however little is drawn) and the needle tile's fill, and an Augusta fairway's cut marks (2,600 lines per 240x195 yds in one stroke, up to 65 ms). In a background build those are now drawn band by band (rows, about px pixels of the box each): the band's rectangle clipped first, then any outline clip, so each slice rasterizes only its band; the same draws in the same order with the same random numbers (lines only where they reach the band). Pixels on anti-aliased edges near a band's top or bottom row can come out a few levels apart (measured per hole against v626: count, worst delta, where); nothing else changes. Every sliced build bands (background, and waited ones: WAIT_SLICE); the boot's straight-through build paints as before. null = as v626 */
const PAINT_PAUSE = { trees: 10, ripples: 80 }; /* sd626 (the build-step profiler, Augusta 10-18 at 4x CPU): two more long runs of separate draws in a background build's map painting now pause between draws: the tree shadows (every tree's hatched shadow under its own clip, all in one step: up to 39 ms at 4x, 40 a slice still ~42) every trees trees, and a pond's ripples (up to 500 strokes under the water's clip: up to 60 ms with the rest of Rae's Creek) every ripples ripples. Only where the slices end changes: the same draws in the same order. null = as v626 */
const PINE_SLICE = { nc: 24, nk: 50 }; /* sd626 (Neil's v625 tablet ?prof: courseSteps slices up to 26 ms; the build-step profiler (every yield timed, Augusta 10-18 at 4x CPU) put 200 of its 396 steps over 16 ms in the pine-straw beds): in a background build each bed's spill and its fill are now flushed in slices of their own (each is one big draw; together they were up to 88 ms at 4x), the needle tile's fill gets its own slice too, and the mottling (under the bed's clip, which every flush re-rasterizes: ~8 ms at 4x on Augusta's beds, however little is drawn) pauses every nc dabs (was 40) and the cones every nk (was 150). Only where the slices end changes: the same draws in the same order (hashed per hole against v626). A band-by-band clip would cut the clip cost but changes anti-aliased pixels at the band edges (measured), so it isn't used. null = as v626 */
const MAP_FILL_BANDS = 4; /* perf508: the map's first paint (its base green over the whole canvas, 2-7 million pixels) was one ~13-18 ms fill inside the build's first map slice (?prof 'courseSteps (1st slice)': 46 ms on OslerBrook 2, 24 on Augusta 12 on this desktop). Now the same fill in this many bands of whole rows, a slice each: the same pixels. 1 = in one go, as v508 */
const ROUGH_SPLIT = true;
/* bg579: Hunt 1's deep rough (two band fills, then 9,000 lines in one stroke inside the band) was one step (hunt:1 rebuilt behind the home screen: 133-185 ms at 4x CPU; now the stroke alone, 82-112, is its longest slice: the build's longest step, median of 3, 169 -> 111). In a background build the band fills are flushed first, the lines' path is built (the same random numbers, as a Path2D: the same segments) in the next slice and stroked in the one after: the same draws. false = as v579 */ const FWY_SPLIT = true;
/* bg579: an Augusta / data-hole fairway (its stripes, 2,600 cut marks per 240x195 yds in one stroke, its inked edge) was one step (Augusta 10: 75-96 ms at 4x CPU; the stroke alone now 58-61). In a background build: stripes | the marks' path built (Path2D, the same numbers) | the stroke | the edge, each in its own slice. false = as v579 */ const CHECKER_RESET = true;
/* bg579: a green's turned checkerboard (784 squares under one rotation: 52-121 ms at 4x CPU; its slices now 30-45) gets the pauses CHECKER_PAUSE tried, but each pause drops the rotation first (identity, flush, then the same translate + rotate again), so every square is drawn under the very same matrix. Background builds only. false = as v579 */ const ZIG_SPLIT = true; /* bg579: the rough's ink ticks (1,800 little Vs per 1536x2752 map, one stroke) and its 380 flowers were one step with the path's building (Augusta 4: 26-140 ms at 4x CPU; its slices now 12-22; with ROUGH_WORKER these layers are the worker's, so this only runs where it can't paint them: the boot, ?rw=0, no OffscreenCanvas). In a background build the ticks' path is built (Path2D, the same random numbers: the same segments) in one slice, stroked in the next, and the flowers follow 128 a slice: the same draws in the same order. false = as v579 */
/* TILE_WORKER (perfaudit 11-30, Neil's v736 iPhone logs of a reload onto Hunt 7: frames of 359-365 and 141-148 ms of script in the hole's opening fly-over, 'build:courseSteps+paintCourseSteps'
   each with one getImageData, and one of ~90 ms without): the pine-needle and fescue tiles are painted once a session, by the first build that needs them. On a normal start that's behind
   the intro (BOOT_ALL builds every course's first hole there); after a reload onto a later hole it's the first background builds (the next hole, Augusta 1, OslerBrook 1) during the
   fly-over, on the main thread: the needle tile's 7 colour strokes of 6,000-9,000 round-capped needles, each forced to finish by FLUSH_SYNC's 1-px read (204-327 ms each at 4x CPU), every
   concurrent build starting its own; the fescue tile drawn in one go and rasterized by its first createImageBitmap (187 ms at 4x). Now the map worker draws both (the very same drawing
   functions, needleDraw / fescueDraw, run there on an OffscreenCanvas), asked for right after the boot; every build that needs one waits for it (its slice ends while it waits) and
   copies the bitmap 1:1 into the same 384-px canvas. The same tile bytes (compared in the same browser against the tiles drawn here). No worker, an error or 8 s: drawn here as before.
   false = as v736 */
const BMARK = k => { try { (window.__BM || (window.__BM = [])).push([k, Math.round(performance.now())]); } catch (e) {} };
__SP.$8cf92e82 = () => { BMARK('game script');
}; /* BOOT_MARKS (Neil 1 Dec 07:24, "it's still kinda slow overall, what do we do in that initial startup before it says warming up"): the start-up's stages, timed from the page's start, listed at the top of ?prof's map-worker section */
const TILE_WORKER = true;
const TILE_SYNC_HERE = true; /* TILE_SYNC_HERE (v898): a build driven straight through (the boot's) asked the map worker for its pine-straw / fescue tile, spun 40 ms waiting (TILE_NOSPIN: no answer can come in), then drew it here anyway, while the worker drew one nobody used. Now it's drawn here at once and the worker isn't asked: the same tile, the same state after (S.st 2). false = as v897 */
const TILE_NOSPIN = true; /* TILE_NOSPIN (Neil 1 Dec 07:14, "loading the app online is extremely slow all of a sudden ... hangs for like 10 seconds before saying warming up"; v737's TILE_WORKER): the boot builds run straight through (no event-loop turns), so a build waiting for the worker's pine-straw or fescue tile could never receive it and spun the full 8 s timeout, once per tile (headless: the cover lifted after ~24 s, was ~8-13 s). Now a wait gives up at once when the page isn't turning (a 0 ms timer set when the tile was asked for hasn't fired 40 ms later): the tile is drawn here, as before v737, under the cover; and any wait is capped at 3 s. Background builds (sliced, the reload case) still get the worker's tile. */
function tileAsk(k, S) { if (!TILE_WORKER || S.t || S.st != null) return S.st === 0; try { if (!MAPW.ok()) { S.st = 2; return false; } S.st = 0; S.t0 = performance.now(); S.turn = 0; setTimeout(() => { S.turn = 1; }, 0); MAPW.post({ t: 'tile', k, ft: k === 'fescue' ? !!FESCUE_THICK : null }); return true; } catch (e) { S.st = 2; return false; } }
function tileGot(d) { const S = d.k === 'fescue' ? FESCUE_TILE : NEEDLES; if (S.st !== 0) { try { if (d.bm) d.bm.close(); } catch (e) {} return; } if (d.err || !d.bm) { S.st = 2; return; }
  try { const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(d.bm, 0, 0); d.bm.close(); if (!S.t) S.t = { c, x }; S.st = 1; } catch (e) { S.st = 2; } } /* (the bitmap 1:1 onto a fresh canvas: the same pixels) */
function* tileW(k, S) { if (TILE_SYNC_HERE && BUILD_SYNC && !S.t && S.st == null) S.st = 2; /* TILE_SYNC_HERE */ if (!S.t && tileAsk(k, S)) while (S.st === 0 && !S.t) { const el = performance.now() - S.t0; if (MAPW.bad || el > (TILE_NOSPIN ? 3000 : 8000) || (TILE_NOSPIN && !S.turn && el > 40)) { S.st = 2; break; } yield HATCH_WAIT; } /* TILE_NOSPIN */ const t = S.t; return t && !(t.x.isContextLost && t.x.isContextLost()) ? t : null; } /* TILE_WORKER: the tile, once the worker's is in (null: draw it here) */
function* fescueTileG(g) { const t = yield* tileW('fescue', FESCUE_TILE); return t ? g.createPattern(t.c, 'repeat') : fescueTile(g); } /* TILE_WORKER */
/* HATCH_REC (perfaudit 11-30, the map-paint slice profiler, Augusta 2-4 at 4x CPU): with MAP_WORKER the rough's two hatching layers (16,000 and 6,000 short strokes per 1536x2752 map, one path
   each: 25,500 segments on Augusta 2) were written down for the worker in one slice and shipped as one message: 58-83 ms on the main thread, the map painting's longest slices. In a background
   build that's recorded for the worker the path is now written down in parts of n segments, a slice each (its parts shipped as they're made), and stroked once at the end: the worker gets the
   same operations in the same order (its path stays open between messages), so the same pixels (map bytes compared). Painted here (no worker), nothing changes. null = as v736 */
const HATCH_REC = { n: 4000 };
const MAP_CACHE = { mb: 256, ms: 2500 }; /* MAP_CACHE (v897): the map worker keeps a course's first-hole paintings on the device (IndexedDB), keyed by a hash of the whole drawing request; mb: the most it keeps, ms: how long it waits on the store before painting anyway. null = as v896 */
const MAPC_PRE = true; /* MAPC_PRE (v898): a course whose pins are dealt at random (the Hunt, OslerBrook) keeps its first hole's map as it stands before the cup, which is painted on top of the kept pixels. false = as v897 (never kept: every painting new) */
const MAPC_SYNC = true; /* MAPC_SYNC (v898): the boot's own first hole (painted on the main thread) is written down and hashed first; if the device kept that very painting, its pixels are used, else it's painted as before and kept. false = always painted, as v897 */
const MAPW_IMG_WAIT = true; /* MAPW_IMG_WAIT (v898): a build waits for a pattern image another build is still sending to the map worker (the race that switched the worker off). false = as v897 */
const MAP_WORKER = true; /* sd626 phase 2 (Neil 11-28: 'move the hole's map painting into a worker'): the biggest single steps of a hole build left after v632 are single canvas draws on the main thread (a big bed's fill, the clip re-raster under a pine bed, the hatching strokes, the map's first fill), each atomic. In a sliced build (background or waited) the hole's painted map is now drawn by a worker: paintCourseSteps runs as before, but against a recording context (the same draws in the same order, with the same random numbers, written down as numbers instead of drawn), its record is streamed to the worker a slice at a time, the worker draws it on an OffscreenCanvas of the same size (the same 2D rasterizer), and the finished pixels come back and are put into the map canvas a band of rows per slice (the map is opaque everywhere, so the pixels are exact). The texture upload, the mini map, TEX_FREE and HOMESNAP see the same canvas as before. The rough's and the hatching's own workers aren't used then (their layers are in the record). Falls back to painting here, from the start, where there's no worker OffscreenCanvas 2D (older Safari), on any worker error or after 20 s, and always for a build driven straight through (the boot). false = as v632 */
function mapcKeyOf(ns, W, H, M, Q, S, imgH) { /* MAP_CACHE v2 (v898): a recorded painting's key (Q: its batches of opcodes, S: its strings, imgH(k): a pattern image's own hash). A pattern image's number is replaced by its order in this painting; the batches are one stream. With a valid mark (op 60, MAPC_PRE) only what comes before it is hashed (pre): the rest must be plain fills at the default state. null: no key */
  const OL = new Int8Array(64).fill(-1), OPL = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 10: 0, 11: 1, 12: 0, 13: 1, 14: 0, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 60: 1 }; for (const k in OPL) OL[k] = 1 + OPL[k]; /* (each op's length, itself included) */
  const len = (n, i) => { const op = n[i]; return op === 20 ? 2 + n[i + 1] : op >= 0 && op < 64 && op === (op | 0) ? OL[op] : -1; };
  let mq = -1, mi = -1, nS = 0, pre = false, depth = 0, dirty = false, styled = true, after = false;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], L = n.length; let i = 0;
    while (i < L) { const op = n[i], l = len(n, i); if (l < 0) return null;
      if (!after) { if (op === 60) { after = true; mq = q; mi = i; nS = n[i + 1]; pre = depth === 0 && !dirty; styled = false; } else if (op === 0) depth++; else if (op === 1) depth--; else if (depth === 0 && (op === 14 || op === 15 || op === 17 || op === 18 || op === 19 || op === 38 || op === 39)) dirty = true; }
      else if (op === 30) styled = true; else if (op === 10 || op === 16) { if (!styled) pre = false; } else if (!(op >= 2 && op <= 9) && op !== 21) pre = false;
      i += l; }
    if (i !== L) return null; }
  let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; /* (two 32-bit hashes, mixed inline: the hot loop keeps them in locals) */
  const hd = [W, H]; if (!pre) hd.push(M ? M.w : -1, M ? M.h : -1, M ? M.nb : -1);
  for (const v of hd) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
  const IK = new Map(), IL = []; let tot = 0;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], u = new Uint32Array(n.buffer, n.byteOffset, n.length * 2), L = pre && q === mq ? mi : n.length; let i = 0;
    while (i < L) { const op = n[i], l = op === 20 ? 2 + n[i + 1] : OL[op];
      if (op === 53) { const k = n[i + 2]; let c = IK.get(k); if (c === undefined) { c = IL.length; IK.set(k, c); IL.push(k); } for (const v of [53, u[2 * i + 2], u[2 * i + 3], c, u[2 * i + 6], u[2 * i + 7]]) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } } /* (the image as its order here) */
      else if (op !== 60) for (let x = 2 * i, e = 2 * (i + l); x < e; x++) { const v = u[x]; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
      i += l; }
    tot += L; if (pre && q === mq) break; }
  const ns2 = pre ? nS : S.length, T = [String(tot), String(ns2)]; for (let t = 0; t < ns2; t++) T.push(String(S[t])); for (const k of IL) { const v = imgH(k); if (v == null) return null; T.push(v); }
  for (const t of T) { let v = t.length; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; for (let i = 0; i < t.length; i++) { v = t.charCodeAt(i); a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } }
  return { key: ns + (pre ? 'p.' : 'f.') + (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36), pre, mq, mi }; }
function mapwWorker() { /* MAP_WORKER: the worker's side: replays a recorded painting on an OffscreenCanvas (the opcodes are RecCtx's below) */
  const J = new Map(), IMG = new Map();
  const MC = { db: null, bad: typeof MAPC_CFG === 'undefined' || !MAPC_CFG || typeof indexedDB === 'undefined', IH: new Map(), ver: 0, w: [] }; /* MAP_CACHE (v897; v2 v898) */
  const mcFlush = () => { const L = MC.w; MC.w = []; for (const f of L) f(); }, mcWhen = fn => { if (MC.db || MC.bad) { fn(); return; } let done = false; const go = () => { if (!done) { done = true; fn(); } }; MC.w.push(go); setTimeout(go, MAPC_CFG.ms); }; /* (v898: what comes before the store is open waits for it, at most MAPC_CFG.ms) */
  const mcH = () => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; return { m(x) { a = Math.imul(a ^ x, 16777619); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; }, s(t) { this.m(t.length); for (let i = 0; i < t.length; i++) this.m(t.charCodeAt(i)); }, k() { return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); } }; };
  if (!MC.bad) try { const h = mcH(); h.s(String(run)); h.s(String(mapcKeyOf)); h.s(String(navigator.userAgent || '')); MC.ver = h.k();
    const rq = indexedDB.open('tp-mapc', 1); rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('m')) db.createObjectStore('m'); if (!db.objectStoreNames.contains('i')) db.createObjectStore('i'); };
    rq.onsuccess = () => { MC.db = rq.result; mcFlush(); }; rq.onerror = rq.onblocked = () => { MC.bad = true; mcFlush(); }; } catch (err) { MC.bad = true; }
  function mcImgH(k) { if (MC.IH.has(k)) return MC.IH.get(k); const bm = IMG.get(k); if (!bm) return null; const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const px = x.getImageData(0, 0, bm.width, bm.height).data, u = new Uint32Array(px.buffer, 0, px.length >> 2), h = mcH(); h.m(bm.width); h.m(bm.height); for (let i = 0; i < u.length; i++) h.m(u[i]); const v = h.k(); MC.IH.set(k, v); return v; }
  const mcOpaque = buf => { const u = new Uint8Array(buf); for (let i = 3; i < u.length; i += 4) if (u[i] !== 255) return false; return true; }; /* (MAPC_PRE / MAPC_SYNC: only an opaque map is kept: put back exactly) */
  function mcPut(key, buf, mini, w, h, pre) { const db = MC.db; if (!db) return; try { const size = buf.byteLength + (mini ? mini.byteLength : 0), t = db.transaction(['m', 'i'], 'readwrite'); t.objectStore('m').put({ buf, mini, w, h, pre: pre ? 1 : 0 }, key); t.objectStore('i').put({ t: Date.now(), size }, key); t.oncomplete = () => mcTrim(); t.onerror = t.onabort = () => {}; } catch (err) {} } /* (put copies the pixels now: they can be handed back after) */
  function mcTouch(key, size) { const db = MC.db; if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size }, key); } catch (err) {} }
  function mcTrim() { const db = MC.db; if (!db) return; try { const t = db.transaction(['i', 'm'], 'readwrite'), I = t.objectStore('i'), L = [], c = I.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { L.push([q.key, q.value.t || 0, q.value.size || 0]); q.continue(); return; } let tot = 0; for (const x of L) { if (/^v1\./.test(x[0])) { I.delete(x[0]); t.objectStore('m').delete(x[0]); x[2] = -1; } else tot += x[2]; } L.sort((p, r) => p[1] - r[1]); for (const [k, , sz] of L) { if (tot <= MAPC_CFG.mb * 1e6) break; if (sz < 0) continue; I.delete(k); t.objectStore('m').delete(k); tot -= sz; } }; } catch (err) {} } /* (oldest used first out; v897's keys always) */
  function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } let done = false; const to = setTimeout(() => { if (!done) { done = true; cb(null); } }, MAPC_CFG.ms);
    try { const r = db.transaction(['m'], 'readonly').objectStore('m').get(key); r.onsuccess = () => { if (!done) { done = true; clearTimeout(to); cb(r.result || null); } }; r.onerror = () => { if (!done) { done = true; clearTimeout(to); cb(null); } }; } catch (err) { if (!done) { done = true; clearTimeout(to); cb(null); } } }
  function endJob(j, d, key, hit) { const im = j.g.getImageData(0, 0, j.cv.width, j.cv.height); let mini = null; if (d.mini) { const M = d.mini, mb = new OffscreenCanvas(M.w, M.h), mg = mb.getContext('2d', { willReadFrequently: true }); for (let k = 0; k < M.nb; k++) { const y0 = Math.floor(M.h * k / M.nb), y1 = Math.floor(M.h * (k + 1) / M.nb); mg.save(); mg.beginPath(); mg.rect(0, y0, M.w, y1 - y0); mg.clip(); mg.drawImage(j.cv, 0, 0, M.w, M.h); mg.restore(); } mini = mg.getImageData(0, 0, M.w, M.h).data.buffer; mb.width = mb.height = 1; }
    if (key) mcPut(key, im.data.buffer, mini, j.cv.width, j.cv.height, 0); /* MAP_CACHE */
    j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: im.data.buffer, mini, hit }, mini ? [im.data.buffer, mini] : [im.data.buffer]); } /* (as the 'end' message below did, MAP_CACHE's put first) */
  function endCached(j, d) { /* MAP_CACHE: the whole request is in: its key, then the store, or paint it */
    let r = null; try { r = mapcKeyOf('v2.' + MC.ver + '.', j.cv.width, j.cv.height, d.mini, j.Q, j.S, mcImgH); } catch (err) { r = null; } const key = r && r.key, W = j.cv.width, H = j.cv.height;
    const runPre = () => { for (let q = 0; q < r.mq; q++) run(j, j.Q[q]); run(j, j.Q[r.mq].subarray(0, r.mi)); }, runSuf = () => { run(j, j.Q[r.mq].subarray(r.mi + 2)); for (let q = r.mq + 1; q < j.Q.length; q++) run(j, j.Q[q]); }; /* (MAPC_PRE: before the mark, after it) */
    const paint = () => { if (J.get(d.id) !== j) return; try { if (r && r.pre) { runPre(); const im = j.g.getImageData(0, 0, W, H); if (mcOpaque(im.data.buffer)) mcPut(key, im.data.buffer, null, W, H, 1); runSuf(); j.Q = null; j.ck = false; endJob(j, d, null); return; } /* MAPC_PRE: kept as it stands at the mark */
        for (const n of j.Q) run(j, n); j.Q = null; j.ck = false; endJob(j, d, key); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
    if (!key || MC.bad) { paint(); return; }
    mcWhen(() => mcGet(key, v => { if (J.get(d.id) !== j) return; const M = d.mini;
      if (r.pre) { if (v && v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4) { try { j.g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); runSuf(); j.Q = null; j.ck = false; mcTouch(key, v.buf.byteLength); endJob(j, d, null, 2); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } return; } paint(); return; } /* MAPC_PRE: the kept map, then the cup on top */
      if (v && !v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === v.w * v.h * 4 && (!M || (v.mini && v.mini.byteLength === M.w * M.h * 4))) { const mini = M ? v.mini : null; mcTouch(key, v.buf.byteLength + (v.mini ? v.mini.byteLength : 0)); j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: v.buf, mini, hit: 1 }, mini ? [v.buf, mini] : [v.buf]); return; }
      paint(); })); }
  function mcSyncPut(d) { const bm = d.bm; try { if (!MC.db || !bm || bm.width !== d.w || bm.height !== d.h) return; const c = new OffscreenCanvas(d.w, d.h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const buf = x.getImageData(0, 0, d.w, d.h).data.buffer; c.width = c.height = 1; if (mcOpaque(buf)) mcPut(d.key, buf, null, d.w, d.h, d.pre); } catch (err) {} finally { try { bm.close(); } catch (err) {} } } /* MAPC_SYNC: the page's own painting (a copy of its canvas, 1:1), read back and kept here, off the page's thread */
  onmessage = e => { const d = e.data; if (d.t === 'tile') { try { const T = 384, c = new OffscreenCanvas(T, T), x = c.getContext('2d', { willReadFrequently: true }); if (d.k === 'fescue') fescueDraw(x, T, rng(96), d.ft); else needleDraw(x, T, rng(90)); const bm = c.transferToImageBitmap(); postMessage({ t: 'tile', k: d.k, bm }, [bm]); } catch (err) { postMessage({ t: 'tile', k: d.k, err: String(err && err.message || err) }); } return; } /* TILE_WORKER */ try {
    if (d.t === 'img') { IMG.set(d.k, d.bm); return; }
    if (d.t === 'put') { mcWhen(() => mcSyncPut(d)); return; } if (d.t === 'touch') { mcWhen(() => mcTouch(d.key, d.size)); return; } /* MAPC_SYNC */
    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('no 2d'); J.set(d.id, { cv, g, S: [], O: new Map(), ck: !!d.ck && !MC.bad, Q: [] }); return; } /* (ck: MAP_CACHE, the ops are kept till the end, not drawn as they come) */
    const j = J.get(d.id); if (!j) return;
    if (d.t === 'ops') { for (const x of d.s) j.S.push(x); if (j.ck) { j.Q.push(d.n); return; } run(j, d.n); return; }
    if (d.t === 'end') { if (j.ck) { endCached(j, d); return; } endJob(j, d, null); return; } /* (MAP_CACHE: endJob is the old end) */
    if (d.t === 'drop') { if (j.cv) j.cv.width = j.cv.height = 1; J.delete(d.id); return; }
  } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
  function run(j, n) { const g = j.g, S = j.S, O = j.O, L = n.length; let i = 0;
    while (i < L) { const op = n[i++];
      switch (op) {
        case 0: g.save(); break; case 1: g.restore(); break; case 2: g.beginPath(); break; case 3: g.closePath(); break;
        case 4: g.moveTo(n[i], n[i + 1]); i += 2; break; case 5: g.lineTo(n[i], n[i + 1]); i += 2; break;
        case 6: g.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
        case 7: g.arc(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], !!n[i + 5]); i += 6; break;
        case 8: g.ellipse(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6], !!n[i + 7]); i += 8; break;
        case 9: g.rect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
        case 10: g.fill(); break; case 11: g.fill(O.get(n[i++])); break; case 12: g.stroke(); break; case 13: g.stroke(O.get(n[i++])); break;
        case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break;
        case 16: g.fillRect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
        case 17: g.translate(n[i], n[i + 1]); i += 2; break; case 18: g.rotate(n[i++]); break;
        case 19: g.setTransform(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]); i += 6; break;
        case 20: { const k = n[i++], a = []; for (let q = 0; q < k; q++) a.push(n[i++]); g.setLineDash(a); break; }
        case 21: g.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]); i += 6; break;
        case 30: g.fillStyle = S[n[i++]]; break; case 31: g.fillStyle = O.get(n[i++]); break;
        case 32: g.strokeStyle = S[n[i++]]; break; case 33: g.strokeStyle = O.get(n[i++]); break;
        case 34: g.lineWidth = n[i++]; break; case 35: g.lineCap = S[n[i++]]; break; case 36: g.lineJoin = S[n[i++]]; break; case 37: g.miterLimit = n[i++]; break;
        case 38: g.globalAlpha = n[i++]; break; case 39: g.globalCompositeOperation = S[n[i++]]; break; case 40: g.imageSmoothingEnabled = !!n[i++]; break; case 41: g.lineDashOffset = n[i++]; break;
        case 50: O.set(n[i], g.createRadialGradient(n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6])); i += 7; break;
        case 51: O.set(n[i], g.createLinearGradient(n[i + 1], n[i + 2], n[i + 3], n[i + 4])); i += 5; break;
        case 52: O.get(n[i]).addColorStop(n[i + 1], S[n[i + 2]]); i += 3; break;
        case 53: O.set(n[i], g.createPattern(IMG.get(n[i + 1]), S[n[i + 2]])); i += 3; break;
        case 54: O.set(n[i++], new Path2D()); break;
        case 55: O.get(n[i]).moveTo(n[i + 1], n[i + 2]); i += 3; break; case 56: O.get(n[i]).lineTo(n[i + 1], n[i + 2]); i += 3; break; case 57: O.get(n[i++]).closePath(); break;
        case 60: i++; break; /* MAPC_PRE: the mark (nothing drawn) */
        default: throw new Error('op ' + op); } } }
}
class RecPath { /* MAP_WORKER: a Path2D written down (moveTo, lineTo, closePath: all the painting uses) */
  constructor(rc) { this.rc = rc; this.id = rc.oid++; rc.n.push(54, this.id); }
  moveTo(x, y) { this.rc.n.push(55, this.id, x, y); } lineTo(x, y) { this.rc.n.push(56, this.id, x, y); } closePath() { this.rc.n.push(57, this.id); } }
class RecCtx { /* MAP_WORKER: a 2D context that writes its draws down for the worker (only what the painting uses; anything else marks the record bad and the painting is done here instead). Its state is kept too, so reads give what was set */
  constructor(job) { this.job = job; this.n = []; this.S = []; this.SI = new Map(); this.sent = 0; this.oid = 1; this.bad = null; this.stack = [];
    this.st = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, globalAlpha: 1, globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, lineDashOffset: 0, dash: [] };
    const rc = this; this.Path = function () { return new RecPath(rc); }; }
  fail(w) { if (!this.bad) this.bad = w; }
  s(x) { x = String(x); let k = this.SI.get(x); if (k === undefined) { k = this.S.length; this.S.push(x); this.SI.set(x, k); } return k; }
  save() { this.n.push(0); this.stack.push(Object.assign({}, this.st, { dash: this.st.dash.slice() })); }
  restore() { this.n.push(1); if (this.stack.length) this.st = this.stack.pop(); }
  beginPath() { this.n.push(2); } closePath() { this.n.push(3); }
  moveTo(x, y) { this.n.push(4, x, y); } lineTo(x, y) { this.n.push(5, x, y); }
  quadraticCurveTo(a, b, c, d) { this.n.push(6, a, b, c, d); } bezierCurveTo(a, b, c, d, e, f) { this.n.push(21, a, b, c, d, e, f); }
  arc(x, y, r, a0, a1, ccw) { this.n.push(7, x, y, r, a0, a1, ccw ? 1 : 0); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) { this.n.push(8, x, y, rx, ry, rot, a0, a1, ccw ? 1 : 0); }
  rect(x, y, w, h) { this.n.push(9, x, y, w, h); }
  fill(p) { if (p === undefined) this.n.push(10); else if (p instanceof RecPath) this.n.push(11, p.id); else this.fail('fill'); }
  stroke(p) { if (p === undefined) this.n.push(12); else if (p instanceof RecPath) this.n.push(13, p.id); else this.fail('stroke'); }
  clip(p) { if (p === undefined) this.n.push(14); else if (p instanceof RecPath) this.n.push(15, p.id); else this.fail('clip'); }
  fillRect(x, y, w, h) { this.n.push(16, x, y, w, h); }
  translate(x, y) { this.n.push(17, x, y); } rotate(a) { this.n.push(18, a); } setTransform(a, b, c, d, e, f) { if (typeof a !== 'number') { this.fail('setTransform'); return; } this.n.push(19, a, b, c, d, e, f); }
  setLineDash(a) { const v = [...a].map(Number); this.st.dash = v; this.n.push(20, v.length, ...v); } getLineDash() { return this.st.dash.slice(); }
  sty(k, v, cs, co) { this.st[k] = v; if (typeof v === 'string') this.n.push(cs, this.s(v)); else if (v && v.__rid) this.n.push(co, v.__rid); else this.fail(k); }
  set fillStyle(v) { this.sty('fillStyle', v, 30, 31); } get fillStyle() { return this.st.fillStyle; }
  set strokeStyle(v) { this.sty('strokeStyle', v, 32, 33); } get strokeStyle() { return this.st.strokeStyle; }
  set lineWidth(v) { this.st.lineWidth = v; this.n.push(34, +v); } get lineWidth() { return this.st.lineWidth; }
  set lineCap(v) { this.st.lineCap = v; this.n.push(35, this.s(v)); } get lineCap() { return this.st.lineCap; }
  set lineJoin(v) { this.st.lineJoin = v; this.n.push(36, this.s(v)); } get lineJoin() { return this.st.lineJoin; }
  set miterLimit(v) { this.st.miterLimit = v; this.n.push(37, +v); } get miterLimit() { return this.st.miterLimit; }
  set globalAlpha(v) { this.st.globalAlpha = v; this.n.push(38, +v); } get globalAlpha() { return this.st.globalAlpha; }
  set globalCompositeOperation(v) { this.st.globalCompositeOperation = v; this.n.push(39, this.s(v)); } get globalCompositeOperation() { return this.st.globalCompositeOperation; }
  set imageSmoothingEnabled(v) { this.st.imageSmoothingEnabled = !!v; this.n.push(40, v ? 1 : 0); } get imageSmoothingEnabled() { return this.st.imageSmoothingEnabled; }
  set lineDashOffset(v) { this.st.lineDashOffset = v; this.n.push(41, +v); } get lineDashOffset() { return this.st.lineDashOffset; }
  createRadialGradient(a, b, c, d, e, f) { const id = this.oid++, rc = this; this.n.push(50, id, a, b, c, d, e, f); return { __rid: id, addColorStop(o, col) { rc.n.push(52, id, +o, rc.s(col)); } }; }
  createLinearGradient(a, b, c, d) { const id = this.oid++, rc = this; this.n.push(51, id, a, b, c, d); return { __rid: id, addColorStop(o, col) { rc.n.push(52, id, +o, rc.s(col)); } }; }
  createPattern(img, rep) { const k = this.job.img(img); if (k == null) { this.fail('pattern'); return null; } const id = this.oid++; this.n.push(53, id, k, this.s(rep == null ? 'repeat' : rep)); return { __rid: id }; }
  getImageData() { return { data: new Uint8ClampedArray(4), width: 1, height: 1 }; } /* (flushCv's 1-px read: nothing to wait for here) */
  mark() { this.n.push(60, this.S.length); } /* MAPC_PRE: the kept map ends here (with how many strings it uses) */
  drawImage() { this.fail('drawImage'); } putImageData() { this.fail('putImageData'); } }
__SP.MAPW = () => ((() => { /* MAP_WORKER: the worker and its jobs */
  let w = null, bad = !MAP_WORKER, seq = 0; const jobs = new Map(), IMK = new WeakMap(), IMW = new Map(); let imk = 0; /* (IMW: MAPW_IMG_WAIT, the jobs waiting on an image still on its way) */
  function fail(why) { if (!bad) { console.warn('MAP_WORKER off:', why); ST.off = String(why).slice(0, 60); } bad = true; /* (PROF_MAPW: the reason, for ?prof) */ for (const j of jobs.values()) { j.state = 2; } jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; }
  function get() { if (bad) return null; if (w) return w;
    try { if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined' || typeof createImageBitmap !== 'function' || typeof OffscreenCanvas.prototype.getContext !== 'function') throw 0;
      w = new Worker(URL.createObjectURL(new Blob([(TILE_WORKER ? `${rng}\n${needleDraw}\n${fescueDraw}\n` : '') + `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\n${mapcKeyOf}\n` + `(${mapwWorker})();` /* (MAP_CACHE: its settings) */], { /* (TILE_WORKER: the tiles' drawing and their random numbers) */ type: 'text/javascript' })));
      w.onmessage = e => { const d = e.data; if (d && d.t === 'tile') { tileGot(d); return; } /* TILE_WORKER */ const j = jobs.get(d.id); if (d.err) { if (j) j.state = 2; fail(d.err); return; } if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; if (d.hit) ST.hit = (ST.hit || 0) + 1; if (d.hit === 2) ST.phit = (ST.phit || 0) + 1; }; /* (MAP_CACHE: hits counted; MAPC_PRE's too) */ /* (MAP_CACHE: hits counted) */
      w.onerror = e => fail('error ' + (e && e.message)); } catch (e) { bad = true; w = null; ST.off = e === 0 ? 'not supported here' : 'no start: ' + String(e && e.message || e).slice(0, 50); } return w; } /* (PROF_MAPW: the reason, for ?prof) */
  function open(W, H) { const wk = get(); if (!wk) return null; const id = ++seq;
    const j = { id, state: 0, buf: null, pending: 0, ended: false };
    j.rc = new RecCtx(j); j.cv = { width: W, height: H, __rec: true, getContext: () => j.rc };
    j.img = img => { if (!img || !(img instanceof HTMLCanvasElement || img instanceof OffscreenCanvas)) return null; let k = IMK.get(img); if (k != null) { const wl = MAPW_IMG_WAIT && IMW.get(k); if (wl) { j.pending++; wl.push(j); } return k; } k = ++imk; IMK.set(img, k); j.pending++; IMW.set(k, []); /* MAPW_IMG_WAIT: another job's image not yet sent: wait for it too */
      const rel = bad1 => { const wl = IMW.get(k) || []; IMW.delete(k); for (const o of wl) { o.pending--; if (bad1) o.rc.fail('bitmap'); } };
      createImageBitmap(img).then(bm => { j.pending--; try { if (w) w.postMessage({ t: 'img', k, bm }, [bm]); else IMK.delete(img); } catch (e) { fail('img'); } rel(false); }, () => { j.pending--; IMK.delete(img); j.rc.fail('bitmap'); rel(true); }); return k; };
    j.ship = () => { const rc = j.rc; if (!rc.n.length || !w) return; const n = SHIP_BATCH ? new Float64Array(rc.n) : Float64Array.from(rc.n); /* (SHIP_BATCH: the same numbers) */ rc.n = []; const s = rc.S.slice(rc.sent); rc.sent = rc.S.length; try { w.postMessage({ t: 'ops', id, n, s }, [n.buffer]); } catch (e) { fail('post'); } };
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); try { if (w) w.postMessage({ t: 'drop', id }); } catch (e) {} } j.buf = null; };
    let ck = false; if (MAP_CACHE) try { ck = CID === 'tut' || HOLE_N === NINE.first(CID); } catch (e) {} /* MAP_CACHE: a course's first hole (and the practice hole) */
    jobs.set(id, j); try { wk.postMessage({ t: 'open', id, w: W, h: H, ck }); } catch (e) { fail('open'); return null; } return j; }
  const ST = { done: 0, fell: 0, why: '' }; /* (counts: test hook) */
  function* paint(make, W, H, chunk, po) { if (po && po.direct && !(MAP_DIRECT && renderer.capabilities.isWebGL2 && MAP_STRIPS)) return null; /* (GREEN_WORKER: po.direct: only with the direct upload; po.noMini: no mini map) */ /* make(chunk, cv, g): the painting generator, drawn by the worker. The finished map canvas, or null (draw it here instead) */ W = Math.floor(W); H = Math.floor(H); /* (whole pixels, as a canvas takes them) */
    const j = open(W, H); if (!j) return null; let done = false;
    try { const it = make(chunk, j.cv, j.rc);
      for (;;) { let r; try { r = it.next(); } catch (e) { j.rc.fail('throw ' + e); break; } if (j.rc.bad || j.state === 2) break; while (j.pending) yield HATCH_WAIT; if (!SHIP_BATCH || r.done || j.rc.n.length >= SHIP_BATCH.n) j.ship(); /* SHIP_BATCH: a post per batch, not per slice */ if (r.done) break; yield r.value; }
      if (j.rc.bad || j.state === 2) { if (j.rc.bad) console.warn('MAP_WORKER: painted here (' + j.rc.bad + ')'); return null; }
      const direct = MAP_DIRECT && renderer.capabilities.isWebGL2 && !!MAP_STRIPS, mw = 384, mh = Math.round(H * (384 / W)); /* MAP_DIRECT (MINI.makeG's base: 384 wide, its 4 bands) */
      while (j.pending) yield HATCH_WAIT; j.ship(); try { w.postMessage({ t: 'end', id: j.id, mini: direct && !(po && po.noMini) ? { w: mw, h: mh, nb: 4 } : null }); } catch (e) { fail('end'); return null; }
      const t0 = performance.now(); while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && performance.now() - t0 > 20000) { fail('timeout'); return null; } } if (j.state !== 1) return null;
      if (direct) { const ph = { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: j.mini ? { buf: new Uint8ClampedArray(j.mini), w: mw, h: mh } : null } }; j.buf = j.mini = null; done = true; ST.done++; ST.direct = (ST.direct || 0) + 1; return ph; } /* MAP_DIRECT: no canvas here; the texture's rows go up straight from the worker's pixels (mapStripsD) */
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }), im = new ImageData(new Uint8ClampedArray(j.buf), W, H); j.buf = null; CPU_CV.add(cv); /* (CANVAS_WRF: a CPU canvas, MAP_STRIPS may read it) */
      const B = Math.max(16, Math.floor(131072 / W)); for (let y = 0; y < H; y += B) { g.putImageData(im, 0, 0, 0, y, W, Math.min(B, H - y)); if (y + B < H) yield flushCv(cv); } /* a band of rows a slice (opaque pixels: put back exactly as the worker drew them) */
      done = true; ST.done++; return cv; }
    finally { if (!done) { j.drop(); ST.fell++; ST.why = j.rc.bad || (bad ? 'worker off' : 'dropped'); } } }
  return { paint, ok: () => !!get(), get bad() { return bad; }, st: ST, post(m, tr) { const wk = get(); if (!wk) throw new Error('no worker'); wk.postMessage(m, tr || []); } }; })()); /* (MAPC_SYNC: tr, what it hands over) */
__SP.$5c356d13 = () => { try { window.__MAPW = MAPW; } catch (e) {}
}; /* (test hook) */ /* (post: TILE_WORKER's requests) */
const MAP_DIRECT = true; /* sd626 phase 2 v2 (Neil 11-28: 'go on v2'): with MAP_WORKER, the worker's finished pixels were put into a new main-thread map canvas (25 MB, a band of rows a slice; its first band paid for the new canvas: 47-64 ms at 4x CPU) and MAP_STRIPS then read that canvas back in bands to upload it. Now (WebGL2) the map texture is made from a placeholder holding the worker's pixel buffer, upload() sends its rows straight from that buffer (mapStripsD: the same rows, bands and flip as MAP_STRIPS) and drops it, and the worker also draws the mini map's shrunk base (MINI.makeG's own banded draw) and sends it back, so no main-thread map canvas exists at all. The same texture bytes and the same mini map. WebGL1, no worker or any fallback: as MAP_WORKER (v1). false = as v635 */
const MAP_OFFSCREEN = true; /* sd626 phase 2 (Neil 11-28, option (a)): an OffscreenCanvas anti-aliases the edges of clipped draws a little differently from a page canvas (fills, strokes, arcs are identical; measured), so the map painted here (the boot's first hole, or any fallback from the worker) is painted on a main-thread OffscreenCanvas too, where there is one: every way of painting a map gives the same pixels as the worker's. Old Safari (no OffscreenCanvas 2D) keeps the page canvas. false = a page canvas here, as v634 */
__SP.offMapOK = () => ((() => { let ok = null; return () => { if (ok === null) { ok = false; try { ok = MAP_OFFSCREEN && typeof OffscreenCanvas === 'function' && !!new OffscreenCanvas(1, 1).getContext('2d'); } catch (e) { ok = false; } } return ok; }; })()); /* MAP_OFFSCREEN: (asked once) */
const mapwOn = () => MAP_WORKER && S4_BG && !BUILD_SYNC && MAPW.ok(); /* MAP_WORKER: this build's map goes to the worker (a sliced build; not the boot's straight-through one) */
function* paintCourseSteps(chunk = false) { if (chunk && mapwOn()) { const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk); const cv = yield* it; if (cv) return cv; } /* MAP_WORKER (null: painted here instead) */ let pc = null; if (mapcSyncOn(chunk)) { try { pc = mapcSync(chunk); } catch (e) { pc = null; } if (pc && pc.cv) return pc.cv; if (pc && pc.st) { if (pc.st.pre) MAPC_SNAP = c => mapcKeep(pc.st, c); try { const cv = yield* paintCourseSteps1(chunk); if (!pc.st.pre) mapcKeep(pc.st, cv); return cv; } finally { MAPC_SNAP = null; } } } /* MAPC_SYNC: the kept painting, or painted and kept */ return yield* paintCourseSteps1(chunk); }
function* paintCourseSteps1(chunk) { const it0 = paintCourseSteps0(chunk); if (MAPFB) return yield* mapFbTag(it0, !chunk ? 'unsliced' : !MAP_WORKER ? 'off' : !S4_BG ? 'waited' : BUILD_SYNC ? 'boot' : MAPW.bad ? 'worker off: ' + (MAPW.st.off || '?') : (MAPW.st.why || 'here')); return yield* it0; } /* (BUSY_LITE: marked as painting) */ /* PROF_MAPW: with ?prof, each slice of a map painted here names why */
function* mapFbTag(it, why) { let v; try { for (;;) { try { MAPFB(why); } catch (e) {} const r = it.next(v); if (r.done) return r.value; v = yield r.value; } } finally { try { it.return(); } catch (e) {} } } /* PROF_MAPW (?prof only): the painting's own steps, passed through */
function* paintCourseSteps0(chunk = false, wcv = null, wg = null) { /* (MAP_WORKER: wcv / wg, the worker's canvas stand-in and recording context) */ const P2D = wg ? wg.Path : Path2D; let brkN = 0; const brk = n => chunk && ++brkN % n === 0, S4 = BUILD_SLICE4 && chunk && S4_BG; /* (BUILD_SLICE4) */ /* BUILD_CHUNK2: a slice point inside a long run of separate draws */ /* yields between passes: HOLESYS paints a prebuilt hole's map over several frames */
  let needleP = null; /* one tile per painting */
  const cv = wcv || (offMapOK() ? new OffscreenCanvas(MAP.W, MAP.H) : document.createElement('canvas')); if (!wcv) { cv.width = MAP.W; cv.height = MAP.H; } /* (MAP_OFFSCREEN) */ const g = wg || cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); /* COURSE_CPU */ if (COURSE_CPU && !wcv) CPU_CV.add(cv); /* (CANVAS_WRF) */
  const RJ = ROUGH_WORKER && chunk && !wg ? ROUGH.get(MAP) : null; /* ROUGH_WORKER */ const R = RJ ? RJ.R : rng(7), ppy = MAP.ppy; const X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy;
  const path = (pts, close = true) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (close) g.closePath(); };
  const sketch = (pts, lw = 2.6, a = .85) => {
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath(); const j = pass ? 1.6 : .5;
      pts.forEach((p, i) => { const x = X(p[0]) + (R() - .5) * j, y = Y(p[1]) + (R() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.closePath(); g.lineWidth = pass ? lw * .55 : lw; g.strokeStyle = `rgba(29,42,26,${pass ? a * .45 : a})`; g.lineJoin = 'round'; g.stroke();
    }
  };
  const pxs = pts => { const a = new Float64Array(pts.length * 2); pts.forEach((p, i) => { a[i * 2] = X(p[0]); a[i * 2 + 1] = Y(p[1]); }); return a; }; /* HATCH_BG: a polygon as path() draws it */
  const hb = () => HATCH_BG && async && S4_BG && HATCHW.ok && !wg; /* HATCH_BG: this hatching through the worker? (decided as it starts): only in a painting HOLESYS runs a slice per frame (async: HATCH_ASYNC's check, so the boot's build loops, which drive it straight through, draw as before) and not being waited for (S4_BG) */
  const lineSt = () => ({ cap: g.lineCap, join: g.lineJoin, ml: g.miterLimit, ga: g.globalAlpha, gco: g.globalCompositeOperation, dash: g.getLineDash(), doff: g.lineDashOffset });
  function* clipJob(clips, L, st) { /* HATCH_BG: the strokes L inside all of clips, on the map (with no clip or transform of its own set): drawn band by band by the worker, taken back through the clips */
    let x0 = 0, y0 = 0, x1 = cv.width, y1 = cv.height, hl = 0; const cb = [0, 0, cv.width, cv.height];
    for (const c of clips) { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const p of c) for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; } x0 = Math.max(x0, a); y0 = Math.max(y0, b); x1 = Math.min(x1, e); y1 = Math.min(y1, f); cb[0] = Math.max(cb[0], Math.floor(a)); cb[1] = Math.max(cb[1], Math.floor(b)); cb[2] = Math.min(cb[2], Math.ceil(e)); cb[3] = Math.min(cb[3], Math.ceil(f)); } /* cb: the clips' whole-pixel box: the map's own clip cuts lines off there, so the worker does too */
    { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const l of L) { const s = l.s, m = l.lw / 2 + 2; for (let i = 0; i < s.length; i += 2) { const x = s[i], y = s[i + 1]; if (x - m < a) a = x - m; if (x + m > e) e = x + m; if (y - m < b) b = y - m; if (y + m > f) f = y + m; } for (let i = 0; i < s.length; i += 4) hl = Math.max(hl, Math.abs(s[i + 3] - s[i + 1]) + 2 * m); } x0 = Math.max(x0, a); y0 = Math.max(y0, b); x1 = Math.min(x1, e); y1 = Math.min(y1, f); }
    x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(cv.width, Math.ceil(x1) + 2); y1 = Math.min(cv.height, Math.ceil(y1) + 2); if (x1 <= x0 || y1 <= y0) return; /* the box anything can change in: the clips' and the strokes' (a stroke's reach) */
    const W = cv.width, K = Math.max(1, Math.min(Math.ceil(W * (y1 - y0) / HATCH_BG_PX), Math.floor((y1 - y0) / (4 * hl + 1)))); /* bands at least 4 lines tall (long lines: one band) */
    yield flushCv(cv); /* what was drawn just before (the deep rough's bands, a fairway's stripes, an OB area's grey) is rasterized in its own slice, not in the band snapshot's */
    for (let k = 0; k < K; k++) { const ya = y0 + Math.floor((y1 - y0) * k / K), yb = y0 + Math.floor((y1 - y0) * (k + 1) / K); let t0 = ya, t1 = yb;
      for (const l of L) { const s = l.s, m = l.lw / 2 + 2; for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3], lo = a < b ? a : b, hi = a > b ? a : b; if (hi + m < ya || lo - m > yb) continue; if (lo - m < t0) t0 = lo - m; if (hi + m > t1) t1 = hi + m; } } /* the snapshot's rows hold every line drawn in it whole: none is cut short (that would move its edge), but where the map itself ends */
      t0 = Math.max(0, Math.floor(t0) - 2); t1 = Math.min(cv.height, Math.ceil(t1) + 2); const d = { ch: 1, y: t0, h: t1 - t0, fa: ya, fb: yb, cb, L, st };
      const j = HATCHW.ok ? HATCHW.run(cv, null, d) : { state: 2 };
      try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
      let bm = j.bm; if (j.state !== 1) { bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; const tg = bm.getContext('2d', { willReadFrequently: true }); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); bandHatch(tg, d); } /* (the worker couldn't: the same drawing here) */
      g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; for (const c of clips) { g.beginPath(); for (const p of c) { for (let i = 0; i < p.length; i += 2) if (i) g.lineTo(p[i], p[i + 1]); else g.moveTo(p[i], p[i + 1]); g.closePath(); } g.clip(); }
      g.drawImage(bm, x0, ya - t0, x1 - x0, yb - ya, x0, ya, x1 - x0, yb - ya); g.restore(); if (j.state === 1) j.drop(); else bm.width = bm.height = 0; /* the band's rows of the box, through the clips (opaque: inside the clip the pixels are replaced) */
      if (k < K - 1) yield flushCv(cv); } }
  // rough
  const AK = AUGD ? MAP.W * MAP.H / (1536 * 2752) : 1; /* Augusta's maps are bigger: the same density of marks */
  let RJD = false, async = false; if (RJ) { /* ROUGH_WORKER: the opening layers from the worker (RJ.P: R's first draws), copied in by bands; the same drawing here if it couldn't */
    const j = RJ.j; let turned = false; queueMicrotask(() => { turned = true; }); yield HATCH_WAIT;
    async = turned; if (turned) { try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); } } else j.drop();
    if (j.state === 1) { const W = cv.width, H = cv.height, K = HATCH_TILES; g.save(); g.imageSmoothingEnabled = false; g.drawImage(j.bm, 0, 0, 1, 1, 0, 0, 1, 1); g.restore(); yield flushCv(cv); /* (a 1-px draw first, its own slice: the first draw of a worker's bitmap on this canvas carries a one-off cost, ~30-50 ms at 4x CPU; band 0 covers the pixel) */ for (let k = 0; k < K; k++) { const y0 = Math.floor(H * k / K), y1 = Math.floor(H * (k + 1) / K); g.save(); g.imageSmoothingEnabled = false; g.drawImage(j.bm, 0, y0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); if (k < K - 1) yield flushCv(cv); } }
    else yield* roughDrawG(g, RJ.P, cv);
    ROUGH.free(MAP); ROUGH.end(g, RJ.P); brkN += RJ.P.bs.length; RJD = true; } /* (brkN: the blobs' slice count, as their loop leaves it) */
  if (!RJD) {
  g.fillStyle = '#5c9c3a'; if (chunk && MAP_FILL_BANDS > 1) for (let k = 0; k < MAP_FILL_BANDS; k++) { const y0 = Math.floor(MAP.H * k / MAP_FILL_BANDS), y1 = Math.floor(MAP.H * (k + 1) / MAP_FILL_BANDS); g.fillRect(0, y0, MAP.W, y1 - y0); yield flushCv(cv); } else g.fillRect(0, 0, MAP.W, MAP.H); /* MAP_FILL_BANDS */
  for (let i = 0; i < 900 * AK; i++) { g.fillStyle = R() < .5 ? `rgba(40,110,40,${.05 + R() * .07})` : `rgba(150,200,80,${.04 + R() * .06})`; g.beginPath(); g.arc(R() * MAP.W, R() * MAP.H, 10 + R() * 60, 0, 7); g.fill(); if (brk(S4 ? 50 : 150)) yield flushCv(cv); }
  const hatchG = function* (n, col, lw) { g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); if ((i + 1) % HATCH_REC.n === 0 && i + 1 < n) yield; } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }; /* HATCH_REC: hatch's very path, with pauses */
  const hatch = (n, col, lw) => { g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  async = false; /* (ROUGH_WORKER: declared above) */ if (chunk && HATCH_ASYNC && HATCHW.ok && !wg) { flushCv(cv); let turned = false; queueMicrotask(() => { turned = true; }); yield HATCH_WAIT; async = turned; } /* HATCH_ASYNC: in a build run a slice per frame (not straight through)? */
  else yield (chunk && flushCv(cv));
  if (async) { /* HATCH_ASYNC: the same strokes (the same random numbers in the same order), drawn by the worker */
    const segs = n => { const s = new Float64Array(Math.ceil(n) * 4); for (let i = 0, k = 0; i < n; i++, k += 4) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } return s; };
    const L = [{ s: segs(16000 * AK), col: 'rgba(25,75,25,.25)', lw: 1.2 }, { s: segs(6000 * AK), col: 'rgba(180,225,110,.2)', lw: 1 }]; if (S4) yield; /* BUILD_SLICE4 */
    if (HATCH_LEAN) { const W = cv.width, H = cv.height, K = HATCH_TILES; /* band by band, one at a time; one the worker can't do is done here the same way */
      for (let k = 0; k < K; k++) { const y0 = Math.floor(H * k / K), y1 = Math.floor(H * (k + 1) / K), t0 = Math.max(0, y0 - HATCH_PAD), t1 = Math.min(H, y1 + HATCH_PAD), j = HATCHW.ok ? HATCHW.run(cv, L, { y: t0, h: t1 - t0 }) : { state: 2 };
        try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
        let bm = j.bm; if (j.state !== 1) { bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; const tg = bm.getContext('2d'); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(tg, L, t0, t1 - t0); }
        g.save(); g.imageSmoothingEnabled = false; g.drawImage(bm, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); if (j.state === 1) j.drop(); else bm.width = bm.height = 0; /* opaque over the map: its rows replaced */
        if (k < K - 1) yield flushCv(cv); } }
    else { const j = HATCHW.run(cv, L);
    try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
    if (j.state === 1) { g.save(); g.globalCompositeOperation = 'copy'; g.drawImage(j.bm, 0, 0); g.restore(); j.drop(); }
    else for (let k = 0; k < 2; k++) { const s = L[k].s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = L[k].col; g.lineWidth = L[k].lw; g.stroke(); if (!k) yield flushCv(cv); } } }
  else if (HATCH_REC && wg && S4) { yield* hatchG(16000 * AK, 'rgba(25,75,25,.25)', 1.2); yield (chunk && flushCv(cv)); yield* hatchG(6000 * AK, 'rgba(180,225,110,.2)', 1); } /* HATCH_REC */
  else { hatch(16000 * AK, 'rgba(25,75,25,.25)', 1.2); yield (chunk && flushCv(cv)); hatch(6000 * AK, 'rgba(180,225,110,.2)', 1); }
  yield (chunk && flushCv(cv)); if (ZIG_SPLIT && S4) { const p2 = new P2D(); for (let i = 0; i < 1800 * AK; i++) { const x = R() * MAP.W, y = R() * MAP.H; p2.moveTo(x - 2.5, y - 3); p2.lineTo(x, y + 1); p2.lineTo(x + 2.5, y - 3); } yield; g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke(p2); yield flushCv(cv); } /* ZIG_SPLIT */ else { g.beginPath(); for (let i = 0; i < 1800 * AK; i++) { const x = R() * MAP.W, y = R() * MAP.H; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke(); }
  for (let i = 0; i < 380 * AK; i++) { g.fillStyle = R() < .5 ? 'rgba(255,250,240,.85)' : 'rgba(255,214,70,.9)'; g.beginPath(); g.arc(R() * MAP.W, R() * MAP.H, 1.3 + R(), 0, 7); g.fill(); if (ZIG_SPLIT && S4 && i % 128 === 127) yield flushCv(cv); } /* (ZIG_SPLIT) */
  } /* (ROUGH_WORKER: !RJD) */
  yield (chunk && flushCv(cv));
  // deep rough: darker, longer grass well off the fairway (the Hunt's; Augusta's second cut is short)
  if (!AUGD) { const HB = hb(); let DR = null; /* HATCH_BG */ g.save(); { const pts = []; for (let v = -40; v <= 390; v += 4) pts.push([pathU(v), v]); for (let v = 390; v >= -40; v -= 4) pts.push([bluffU(v), v]); path(pts); g.clip(); if (HB) DR = { c1: [pxs(pts)], c2: [] }; }
  { const band = (inset, col) => { for (const sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + inset), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); path(pts); g.fillStyle = col; g.fill(); } };
    band(0, 'rgba(30,95,30,.28)'); band(1.6, 'rgba(30,95,30,.24)'); if (ROUGH_SPLIT && S4 && !HB) yield flushCv(cv); /* ROUGH_SPLIT */
    { g.save(); band(1.6, 'rgba(0,0,0,0)'); g.beginPath(); for (let sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + 1.6), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); } g.clip();
      if (HB) { for (let sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + 1.6), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); DR.c2.push(pxs(pts)); } /* HATCH_BG: the same lines, drawn below */
        const s = new Float64Array(9000 * 4); for (let i = 0, k = 0; i < 9000; i++, k += 4) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } DR.L = [{ s, col: 'rgba(20,60,20,.3)', lw: 1.3 }]; DR.st = lineSt(); }
      else if (ROUGH_SPLIT && S4) { yield flushCv(cv); const p2 = new P2D(); for (let i = 0; i < 9000; i++) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; p2.moveTo(x, y); p2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } yield; g.strokeStyle = 'rgba(20,60,20,.3)'; g.lineWidth = 1.3; g.stroke(p2); } /* ROUGH_SPLIT: the same lines, stroked in a slice of their own */
      else { g.beginPath(); for (let i = 0; i < 9000; i++) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(20,60,20,.3)'; g.lineWidth = 1.3; g.stroke(); } g.restore(); } } g.restore(); if (DR) yield* clipJob([DR.c1, DR.c2], DR.L, DR.st); }
  yield (chunk && flushCv(cv));
  if (LAB_DRY && AUGD && AUGD.LAB && AUGD.LAB.dry) labDryPaint(g, X, Y, ppy); /* LAB_DRY */
  // FESCUE: tall fescue: golden-straw over green, broad wind-wave swaths across it, its tall edge's shadow on the mown grass and a hairy, inked rim
  if (FESCUE && AUGD && AUGD.fescue) { const Rf = rng(4041), tile = TILE_WORKER && chunk ? (yield* fescueTileG(g)) : fescueTile(g), lx = Math.cos(-1.2), ly = Math.sin(-1.2); /* (lx, ly): the way the grass leans on the map; the waves run across it */
    for (const q of AUGD.fescue) { const P = q.P; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(([u, v]) => { x0 = Math.min(x0, X(u)); x1 = Math.max(x1, X(u)); y0 = Math.min(y0, Y(v)); y1 = Math.max(y1, Y(v)); });
      g.save(); g.lineJoin = 'round'; path(P); g.lineWidth = 2.2 * ppy; g.strokeStyle = 'rgba(22,62,22,.34)'; g.stroke(); g.restore(); /* the shadow of the tall edge */
      g.save(); path(P); g.clip(); { const ox = Rf() * 384, oy = Rf() * 384; g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); } if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
      { const n = Math.ceil((x1 - x0) * (y1 - y0) / (ppy * ppy * (FESCUE_THICK ? 130 : 220))), SW = FESCUE_THICK ? 1.5 : 1; g.lineCap = 'round'; /* (FESCUE_THICK: more swaths, and stronger) */ /* wind waves: long, soft, gently wavy swaths, lighter gold and darker olive, across the lean */
        for (let i = 0; i < n; i++) { const cx = x0 + Rf() * (x1 - x0), cy = y0 + Rf() * (y1 - y0), L = (14 + Rf() * 26) * ppy, w = (2.5 + Rf() * 4.5) * ppy, ph = Rf() * 6.28, lt = Rf() < .55; g.beginPath();
          for (let k = 0; k <= 12; k++) { const s = (k / 12 - .5) * L, o = Math.sin(k / 12 * 6.28 + ph) * w * .5, px = cx + ly * -s + lx * o, py = cy + lx * s + ly * o; k ? g.lineTo(px, py) : g.moveTo(px, py); }
          g.strokeStyle = lt ? `rgba(246,226,156,${.26 * SW})` : `rgba(84,108,44,${.22 * SW})`; g.lineWidth = w; g.stroke(); if (S4 && brk(40)) yield flushCv(cv); } }
      g.restore(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
      { /* the rim: a fringe of inked blades along the outline, leaning with the rest, standing over the mown grass */
        const ink = [], col = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += .55 * ppy) { const t = d / L, px = X(a[0]) + (X(b[0]) - X(a[0])) * t + (Rf() - .5) * .5 * ppy, py = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (Rf() - .5) * .5 * ppy, an = -1.2 + (Rf() - .5) * .6, l = (.8 + Rf() * .9) * ppy, bl = [px, py, px + Math.cos(an) * l, py + Math.sin(an) * l]; ink.push(bl); col.push(bl); } }
        const st = (L, c, w) => { g.beginPath(); L.forEach(([a, b, e, d]) => { g.moveTo(a, b); g.lineTo(e, d); }); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
        st(ink, 'rgba(29,42,26,.7)', 2.4); st(col.filter((_, i) => i % 2), '#e2c67d', 1.2); st(col.filter((_, i) => !(i % 2)), '#a99246', 1.2); }
      sketch(P, 2.2, .5); yield (chunk && flushCv(cv)); } }
  function* labWaste(P, x0, x1, y0, y1, area) { /* LAB_WASTE: one PINE bed painted as a native sand area (Neil's photos): cream sand with broad paler / duskier mottles, raised sandy hummocks (the lidar's), grey-green and brown scrub patches, orange-brown pine straw under the crowns, needle litter, the wiregrass tussocks' base shadows and spiky tops (the same as the 3D ones), turf fingers off the fairway's first cut, a soft rim. Its own random stream */
    const K = labWasteCfg(AUGD), Rw = rng(1801 + Math.round(x0 * 7 + y0 * 3)), yd = ppy, A = area / (yd * yd), mot = K.mottle && K.mottle.length ? K.mottle : LAB_WASTE_DEF.mottle;
    const U = x => MAP.U0 + x / yd, V = y => MAP.V1 - y / yd, rx = () => x0 + Rw() * (x1 - x0), ry = () => y0 + Rw() * (y1 - y0);
    path(P); g.fillStyle = K.sand; g.fill(); if (S4) yield flushCv(cv);
    g.save(); path(P); g.clip();
    for (let i = 0, n = A / 30; i < n; i++) { const r = (1.5 + Rw() * 4.5) * yd; g.fillStyle = labHexA(mot[(Rw() * mot.length) | 0], .28 + Rw() * .2); g.beginPath(); g.ellipse(rx(), ry(), r, r * (.55 + Rw() * .45), Rw() * 3, 0, 7); g.fill(); if (brk(120)) yield flushCv(cv); }
    for (const Q of K.hummocks || []) { let hx = 1e9, hy = 1e9; for (const [u, v] of Q) { hx = Math.min(hx, X(u)); hy = Math.min(hy, Y(v)); } if (hx > x1 || hy > y1) continue;
      path(Q); g.fillStyle = labHexA(mot[0], .9); g.fill(); g.lineWidth = .5 * yd; g.strokeStyle = 'rgba(150,128,90,.3)'; g.stroke(); g.save(); g.translate(-.25 * yd, -.3 * yd); path(Q); g.lineWidth = .3 * yd; g.strokeStyle = 'rgba(255,255,250,.5)'; g.stroke(); g.restore(); }
    if (S4) yield flushCv(cv);
    if (+K.dabs > 0) for (let i = 0, n = A / 100 * K.dabs; i < n; i++) { const cx = rx(), cy = ry(), m = 4 + (Rw() * 12 | 0), sp = (1 + Rw() * 2.5) * yd, brown = Rw() < .35;
      g.fillStyle = brown ? 'rgba(124,94,60,.48)' : labHexA(K.scrub, .58); g.beginPath(); for (let j = 0; j < m; j++) { const a = Rw() * 6.283, d = sp * Math.sqrt(Rw()), r = (.3 + Rw() * .8) * yd, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
      g.fillStyle = 'rgba(52,58,36,.45)'; g.beginPath(); for (let j = 0; j < m; j++) { const a = Rw() * 6.283, d = sp * Math.sqrt(Rw()), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.moveTo(x + .16 * yd, y); g.arc(x, y, .16 * yd, 0, 7); } g.fill(); if (brk(60)) yield flushCv(cv); }
    if (S4) yield flushCv(cv);
    for (const t of AUGD.TREE || []) { if (t[7] === 'bk' || t[7] === 9) continue; const x = X(t[0]), y = Y(t[1]), r = Math.max(2.2, t[2] * .85) * yd; if (x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1) continue; /* the straw under the crown */
      const gr = g.createRadialGradient(x, y, r * .15, x, y, r); gr.addColorStop(0, labHexA(K.straw, .78)); gr.addColorStop(.6, labHexA(K.straw, .5)); gr.addColorStop(1, labHexA(K.straw, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.beginPath(); for (let j = 0, n = (r / yd) * (r / yd) * 5; j < n; j++) { const a = Rw() * 6.283, d = r * .85 * Math.sqrt(Rw()), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = Rw() * 6.283, l = (.25 + Rw() * .35) * yd; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); } g.strokeStyle = 'rgba(112,58,22,.5)'; g.lineWidth = 1; g.stroke(); if (brk(30)) yield flushCv(cv); }
    if (S4) yield flushCv(cv);
    g.beginPath(); for (let i = 0, n = A * .9 * (LAB_PV_LOOK && K.litter != null ? +K.litter : 1); i < n; i++) { const x = rx(), y = ry(), b = Rw() * 6.283, l = (.2 + Rw() * .35) * yd; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); } g.strokeStyle = 'rgba(122,88,52,.45)'; g.lineWidth = 1; g.stroke(); /* needle litter */
    if (S4) yield flushCv(cv);
    const tc = K.tuftCol && K.tuftCol.length ? K.tuftCol : LAB_WASTE_DEF.tuftCol, TP = labWastePts(AUGD).filter(([u, v]) => { const x = X(u), y = Y(v); return x > x0 - 9 && x < x1 + 9 && y > y0 - 9 && y < y1 + 9; });
    for (let i = 0, n = A / 18 * (+K.tufts || 0); i < n; i++) TP.push([U(rx()), V(ry()), .5 + Rw() * .35, Rw() < .7 ? 0 : 1]); /* paint-only tussocks: further out the painted ground carries it */
    g.fillStyle = 'rgba(66,58,36,.36)'; g.beginPath(); for (const [u, v, s] of TP) { const x = X(u) + .14 * yd, y = Y(v) + .12 * yd, r = .48 * s * yd; g.moveTo(x + r, y); g.ellipse(x, y, r, r * .72, 0, 0, 7); } g.fill();
    for (let k = 0; k < tc.length; k++) { g.beginPath(); for (const [u, v, s, tn] of TP) { if (tn % tc.length !== k) continue; const x = X(u), y = Y(v); for (let j = 0; j < 9; j++) { const a = j * .698 + u, l = (.3 + (j % 3) * .1) * s * yd; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } }
      g.strokeStyle = tc[k]; g.lineWidth = 1.2; g.stroke(); if (S4) yield flushCv(cv); }
    if (+K.edge > 0) { /* turf fingers: the fairway's first cut poking into the sand, where the bed meets a fairway */
      const FW = (AUGD.FWY || []), inF = (u, v) => FW.some(Q => inPoly(u, v, Q)), E = clamp(+K.edge, 0, 1); g.beginPath();
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .2) continue; let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; if (inPoly(mu + nx * .4, mv + ny * .4, P)) { nx = -nx; ny = -ny; }
        for (let s = Rw() * 1.5; s < L; s += 1.6 - E + Rw() * 1.4) { const t = s / L, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; if (!inF(u + nx * .9, v + ny * .9)) continue;
          const l = 1.7 + (.3 + Rw() * 1.9) * E, w = .18 + Rw() * .22, tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, bend = (Rw() - .5) * .8, tipU = u - nx * l + tu * bend, tipV = v - ny * l + tv * bend;
          g.moveTo(X(u - tu * w), Y(v - tv * w)); g.lineTo(X(tipU), Y(tipV)); g.lineTo(X(u + tu * w), Y(v + tv * w)); g.closePath(); } }
      g.fillStyle = '#7dbd55'; g.fill(); g.strokeStyle = 'rgba(70,120,45,.45)'; g.lineWidth = 1; g.stroke(); }
    if (LAB_PV_LOOK && AUGD.LAB.sandTex) { const T = AUGD.LAB.sandTex, n = A * (+T.pits || 0); g.fillStyle = T.col; g.beginPath(); const H2 = []; for (let i = 0; i < n; i++) { const x = rx(), y = ry(), r = (.16 + Rw() * .2) * yd, an = Rw() * 3.14; g.moveTo(x + r, y); g.ellipse(x, y, r, r * .62, an, 0, 7); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); } g.fill(); g.fillStyle = T.hi; g.beginPath(); for (let i = 0; i < H2.length; i += 4) { g.moveTo(H2[i] + H2[i + 2], H2[i + 1]); g.ellipse(H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3], 0, 7); } g.fill(); if (S4) yield flushCv(cv); } /* LAB_PV_LOOK: Hell's Half Acre's unraked, footprint-pitted sand (a shadowed dimple and its lit rim) */
    if (LAB_PV_TERRACE && AUGD.LAB.terraces) { const TR = AUGD.LAB.terraces, w = (TR.w || 1.5) * yd; for (const F of TR.faces) { let fx0 = 1e9, fx1 = -1e9, fy0 = 1e9, fy1 = -1e9; for (const [u, v] of F) { fx0 = Math.min(fx0, X(u)); fx1 = Math.max(fx1, X(u)); fy0 = Math.min(fy0, Y(v)); fy1 = Math.max(fy1, Y(v)); } if (fx0 > x1 + w || fx1 < x0 - w || fy0 > y1 + w || fy1 < y0 - w) continue; /* one riser: its top edge F (downhill on the right) */
      const off = o => { const Q = []; for (let i = 0; i < F.length; i++) { const a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)], du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1; Q.push([X(F[i][0] + dv / l * o), Y(F[i][1] - du / l * o)]); } return Q; }, line = (Q, col, lw) => { g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
      line(off(TR.w * .62), TR.face, w * .7); line(off((TR.shadeW || .55) * .5 + .3), TR.shade, (TR.shadeW || .55) * yd); line(off(.05), TR.lip, (TR.lipW || .38) * yd); g.fillStyle = TR.lip; g.beginPath(); for (const [x, y] of off(.05)) for (let k = 0; k < 2; k++) { const px = x + (Rw() - .5) * .9 * yd, py = y + (Rw() - .5) * .9 * yd, r = (.12 + Rw() * .2) * (TR.lipW ? TR.lipW / .5 : 1) * yd; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); }
      if (S4) yield flushCv(cv); } /* LAB_PV_TERRACE: each riser painted (the ground is unlit): the pale sand face below, the shadow under the lip, the shaggy turf lip on top */
    g.restore(); sketch(P, 1.4, .2); yield (chunk && flushCv(cv)); }
  // pine straw beds: a warm mat of needles under the pines, spilling a little onto the grass at the edge, mottled shade, cones, a soft sketched rim
  const bandRows = (xa, xb, ya, yb) => { xa = Math.max(0, Math.floor(xa) - 3); xb = Math.min(cv.width, Math.ceil(xb) + 3); ya = Math.max(0, Math.floor(ya) - 3); yb = Math.min(cv.height, Math.ceil(yb) + 3); const B = []; if (xb <= xa || yb <= ya) return B; const bh = Math.max(16, Math.floor(PAINT_BAND.px / (xb - xa))); for (let t = ya; t < yb; t += bh) B.push([xa, t, xb, Math.min(yb, t + bh)]); return B; }; /* PAINT_BAND: whole-pixel bands of rows over a box */
  const bandClip = b => { g.save(); g.beginPath(); g.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.clip(); }; /* PAINT_BAND: the band's rectangle first (then any outline clip inside it) */
  const segsIn = (L, ta, tb, m) => { g.beginPath(); for (const [a, b, e, d] of L) { if ((b > d ? b : d) + m < ta || (b < d ? b : d) - m > tb) continue; g.moveTo(a, b); g.lineTo(e, d); } }; /* PAINT_BAND: the line segments that reach the band */
  function* pineBand(P, x0, x1, y0, y1, area) { /* PAINT_BAND: one bed, band by band: the loop below's draws, its random numbers drawn first in its order */
    const spill = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += 2.2) { const t = d / L, x = X(a[0]) + (X(b[0]) - X(a[0])) * t + (R() - .5) * 1.6 * ppy, y = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (R() - .5) * 1.6 * ppy, an = R() * 6.283, l = 3 + R() * 4; spill.push([x, y, x + Math.cos(an) * l, y + Math.sin(an) * l]); } }
    const dab = []; for (let i = 0; i < area / 900; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 10 + R() * 26; dab.push([x, y, r, R() < .55]); brkN++; }
    const tile = needleP || (needleP = NEEDLE_SLICE && chunk ? yield* needleTileG(g) : needleTile(g)), ox = R() * 384, oy = R() * 384;
    const cone = []; for (let i = 0; i < area / 2500; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); cone.push([x, y, R() * 6.28]); brkN++; }
    let xa = x0, xb = x1, ya = y0, yb = y1; for (const [a, b, e, d] of spill) { xa = Math.min(xa, a, e); xb = Math.max(xb, a, e); ya = Math.min(ya, b, d); yb = Math.max(yb, b, d); }
    const nc = PINE_SLICE ? PINE_SLICE.nc : 40, nk = PINE_SLICE ? PINE_SLICE.nk : 150;
    for (const B of bandRows(xa, xb, ya, yb)) { const ta = B[1], tb = B[3]; bandClip(B);
      segsIn(spill, ta, tb, 3); g.strokeStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.stroke(); yield flushCv(cv);
      path(P); g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; g.fill(); yield flushCv(cv);
      g.save(); path(P); g.clip(); let n = 0;
      for (const [x, y, r, c] of dab) { if (y + r + 2 < ta || y - r - 2 > tb) continue; g.fillStyle = c ? 'rgba(110,60,25,.16)' : 'rgba(242,192,115,.16)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (++n % nc === 0) yield flushCv(cv); }
      if (n % nc) yield flushCv(cv);
      g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); if (AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta')) { g.fillStyle = 'rgba(165,40,22,.45)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); } /* AUG_STRAW_RED: the warm wash */ yield flushCv(cv); n = 0;
      for (const [x, y, a] of cone) { if (y + 5 < ta || y - 5 > tb) continue; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6e3f1d'; g.beginPath(); g.ellipse(0, 0, 1.7, 2.7, 0, 0, 7); g.fill(); { g.strokeStyle = 'rgba(29,42,26,.8)'; g.lineWidth = .8; g.stroke(); } g.restore(); if (++n % nk === 0) yield flushCv(cv); }
      g.restore(); g.restore(); yield flushCv(cv); }
    g.strokeStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; } /* (what the loop leaves set outside its save) */
  for (const P of PINE) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(([u, v]) => { x0 = Math.min(x0, X(u)); x1 = Math.max(x1, X(u)); y0 = Math.min(y0, Y(v)); y1 = Math.max(y1, Y(v)); });
    const area = (x1 - x0) * (y1 - y0), strokeSet = (list, col, lw) => { g.beginPath(); list.forEach(([a, b, e, d]) => { g.moveTo(a, b); g.lineTo(e, d); }); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); };
    if (LAB_WASTE && AUGD && AUGD.LAB && AUGD.LAB.waste) { yield* labWaste(P, x0, x1, y0, y1, area); continue; } /* LAB_WASTE */
    if (PAINT_BAND && S4) { yield* pineBand(P, x0, x1, y0, y1, area); sketch(P, 2, .45); yield (chunk && flushCv(cv)); continue; } /* PAINT_BAND */
    { const spill = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += 2.2) { const t = d / L, x = X(a[0]) + (X(b[0]) - X(a[0])) * t + (R() - .5) * 1.6 * ppy, y = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (R() - .5) * 1.6 * ppy, an = R() * 6.283, l = 3 + R() * 4; spill.push([x, y, x + Math.cos(an) * l, y + Math.sin(an) * l]); } }
      strokeSet(spill, AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)', 1.1); } if (PINE_SLICE && S4) yield flushCv(cv); /* PINE_SLICE */
    path(P); g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; g.fill(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
    g.save(); path(P); g.clip();
    for (let i = 0; i < area / 900; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 10 + R() * 26; g.fillStyle = R() < .55 ? 'rgba(110,60,25,.16)' : 'rgba(242,192,115,.16)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (brk(S4 ? (PINE_SLICE ? PINE_SLICE.nc : 40) : 120)) yield flushCv(cv); } if (PINE_SLICE && S4) yield flushCv(cv); /* PINE_SLICE */
    /* the needles: the same strokes, density and colours, painted once into a seamless tile and laid over each bed from a random offset
       (Augusta's beds run to 40,000 sq yds: stroked one by one that was millions of strokes and seconds of load) */
    const tile = needleP || (needleP = NEEDLE_SLICE && chunk ? yield* needleTileG(g) : needleTile(g)), ox = R() * 384, oy = R() * 384; g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); if (AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta')) { g.fillStyle = 'rgba(165,40,22,.45)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); } /* AUG_STRAW_RED: the warm wash */ if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
    for (let i = 0; i < area / 2500; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.save(); g.translate(x, y); g.rotate(R() * 6.28); g.fillStyle = '#6e3f1d'; g.beginPath(); g.ellipse(0, 0, 1.7, 2.7, 0, 0, 7); g.fill(); { g.strokeStyle = 'rgba(29,42,26,.8)'; g.lineWidth = .8; g.stroke(); } g.restore(); if (brk(PINE_SLICE && S4 ? PINE_SLICE.nk : 150)) yield flushCv(cv); }
    g.restore(); sketch(P, 2, .45); yield (chunk && flushCv(cv)); }
  yield (chunk && flushCv(cv));
  if (AUG_AZ_ISLANDS && AUG_AZ_ISLANDS.paint && (AUGD && AUGD.course === 'augusta') && !(AUG_FMAP && AUGD.HOLE && AUG_FMAP[AUGD.HOLE.n]) && !(AUG_AZ_ISLANDS.skip || []).includes(AUGD.HOLE && AUGD.HOLE.n)) { /* AUG_AZ_ISLANDS paint: the island beds' bloom painted into the map under the 3D mounds, so a bed reads as solid colour from any distance (no cost per frame); its own random stream */
    const K = AUG_AZ_ISLANDS, Rp = rng(7171), FL = { pink: '#ff6fae', magenta: '#e83a8c', white: '#fff6fa', coral: '#ff7d6e', blush: '#ffb6d2', crimson: '#d3203f', purple: '#a24fc4', rose: '#f2509a' }, MIX = ['#e83a8c', '#ff6fae', '#ff7d6e', '#fff6fa', '#e83a8c', '#d3203f', '#f2509a', '#a24fc4'], AZ = (AUGD.BUSHES || []).filter(b => !b.nl && FL[b.c]);
    const segD = (u, v, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1); return Math.hypot(u - a[0] - ex * t, v - a[1] - ey * t); };
    for (const P of PINE) { const inB = AZ.filter(b => inPoly(b.u, b.v, P)); if (inB.length < 3) continue; let ar = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(ar / 2) > K.isle) continue;
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of P) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } g.save(); path(P); g.clip(); let n = 0;
      for (let v = v0 + .6; v < v1; v += 1.15) for (let u = u0 + .6; u < u1; u += 1.15) { const ju = u + (Rp() - .5) * .7, jv = v + (Rp() - .5) * .7; if (!inPoly(ju, jv, P)) continue; let e = 1e9; for (let i = 0; i < P.length; i++) e = Math.min(e, segD(ju, jv, P[i], P[(i + 1) % P.length])); if (e < K.rim * .8) continue; let nb = null, nd = 1e9; for (const b of inB) { const d = Math.hypot(b.u - ju, b.v - jv); if (d < nd) { nd = d; nb = b; } } if (nd > K.nearIsle) continue;
        const x = X(ju), y = Y(jv), r = (.75 + Rp() * .45) * ppy; g.fillStyle = Rp() < .45 ? FL[nb.c] : MIX[(Rp() * MIX.length) | 0]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(40,80,30,.45)'; g.beginPath(); g.arc(x + r * .45, y + r * .4, r * .32, 0, 7); g.fill(); if (++n % 400 === 0) yield (chunk && flushCv(cv)); }
      g.restore(); yield (chunk && flushCv(cv)); } }
  if (AUG_STRAW_RING && (AUGD && AUGD.course === 'augusta')) { /* AUG_STRAW_RING: a ring of straw at the foot of each lone loblolly on open turf; its own random stream */
    const Rr = rng(5151), inB = (u, v) => PINE.some(P => inPoly(u, v, P)) || AUGD.fwy.some(q => inPB(u, v, q)) || AUGD.tees.some(q => inPB(u, v, q)) || BUNKERS.some(b => b.poly && inPoly(u, v, b.poly)) || inPoly(u, v, GREEN.sm || []);
    for (const t of TREES) { if (!t.lob || t.bk || t.u < MAP.U0 || t.u > MAP.U1 || t.v < MAP.V0 || t.v > MAP.V1) continue; const rr = 1.5 + Math.min(1.2, t.r * .22); let open = !inB(t.u, t.v); for (let k = 0; k < 6 && open; k++) { const a = k * 1.047; if (inB(t.u + Math.cos(a) * (rr + .6), t.v + Math.sin(a) * (rr + .6))) open = false; } if (!open) continue;
      const x = X(t.u), y = Y(t.v), r = rr * ppy; g.save(); g.beginPath(); for (let k = 0; k <= 20; k++) { const a = k / 20 * 6.283, q = r * (1 + (Rr() - .5) * .12); k ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .96) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .96); } g.closePath(); g.fillStyle = '#a9542a'; g.fill(); g.clip();
      g.lineCap = 'round'; for (const [col, m] of [['rgba(120,52,22,.7)', 1.6], ['rgba(214,128,70,.75)', 1.2]]) { g.beginPath(); for (let i = 0, n = Math.ceil(rr * rr * 5 * m); i < n; i++) { const a = Rr() * 6.283, d = r * Math.sqrt(Rr()), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = Rr() * 6.283, l = (.25 + Rr() * .35) * ppy; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); } g.strokeStyle = col; g.lineWidth = 1; g.stroke(); }
      g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 1.1; g.strokeStyle = 'rgba(29,42,26,.3)'; g.stroke(); }
    yield (chunk && flushCv(cv)); }
  // Hunt 9's ravine (H9_RAVINE): scrub over the straw below the lip, short of the fairway: dark leafy undergrowth in overlapping dabs with lighter leaf flecks, a few patches of straw left showing
  if (AUGD && AUGD.rav) { const at = AUGD.rav, st = 1.25, cl = (u, v) => Math.sin(u * .23 + 2.1) * Math.cos(v * .19 + .3) + .7 * Math.sin((u - v) * .13 + 1.1) + .5 * Math.sin(u * .061 - v * .047), dk = ['#2f5e26', '#376a2b', '#2a5523', '#3f7430'], lf = [];
    const V1 = H9_BUSH.v1 + 3; for (let v = 3; v < V1; v += st) { if (v > 3 && brk(2)) yield flushCv(cv); for (let u = MAP.U0; u < MAP.U1; u += st) { const z = at(u, v), zl = at.ref(v) - 1.9 /* the lip line: the playable ground beside it, less 1.9 yd */; if (z > zl || AUGD.fwy.some(q => inPB(u, v, q))) continue; const f = Math.min(1, (zl - z) / 1.6) * Math.min(1, Math.max(0, (V1 - v) / 10));
      if (cl(u, v) + R() * .7 < -1.15 + (1 - f) * 2.6 || (H9_BARE && h9Bare(u, v) + R() * .2 < H9_BUSH.bare + .08)) continue; const x = X(u + (R() - .5) * st), y = Y(v + (R() - .5) * st), r = st * ppy * (.75 + R() * .45);
      g.fillStyle = dk[Math.floor(R() * dk.length)]; g.beginPath(); g.ellipse(x, y, r, r * (.75 + R() * .3), R() * 3, 0, 7); g.fill(); if (R() < .7) lf.push(x + (R() - .5) * r, y + (R() - .5) * r); } }
    g.fillStyle = 'rgba(120,175,70,.55)'; for (let i = 0; i < lf.length; i += 2) { g.beginPath(); g.ellipse(lf[i], lf[i + 1], 2.4, 1.2, R() * 3, 0, 7); g.fill(); if (brk(600)) { yield flushCv(cv); g.fillStyle = 'rgba(120,175,70,.55)'; } }
    g.fillStyle = 'rgba(15,35,12,.35)'; for (let i = 0; i < lf.length; i += 4) { g.beginPath(); g.arc(lf[i] + 3, lf[i + 1] + 2, 1.6, 0, 7); g.fill(); if (brk(600)) { yield flushCv(cv); g.fillStyle = 'rgba(15,35,12,.35)'; } }
    yield (chunk && flushCv(cv)); }
  // water
  if (!AUGD) {
  const wp = elPts(WATER, 96);
  path(elPts(WATER, 96, 1.08)); g.fillStyle = '#9fd36a'; g.fill();
  path(wp); const wg = g.createRadialGradient(X(WATER.c[0]), Y(WATER.c[1]), 5, X(WATER.c[0]), Y(WATER.c[1]), WATER.ry * ppy); wg.addColorStop(0, '#3fb2e0'); wg.addColorStop(1, '#73d3f2'); g.fillStyle = wg; g.fill();
  g.save(); path(wp); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 22; i++) { const x = X(WATER.c[0] + (R() - .5) * 34), y = Y(WATER.c[1] + (R() - .5) * 56); g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x - 6, y - 5, x, y); g.quadraticCurveTo(x + 6, y + 5, x + 12, y); g.stroke(); }
  g.restore(); sketch(wp, 3, .9);
  }
  else { /* Augusta: the other holes' greens, then Rae's Creek: a grassy bank, deep blue in the middle and lighter at the edges, ripples, an inked rim */
    if (LAB_BARRANCA && AUGD.WASH) labWashPaint(g, X, Y, ppy); /* LAB_BARRANCA: the wash */
    for (const q of AUGD.og) { g.save(); g.lineJoin = 'round'; path(q.P); g.lineWidth = 5.2 * ppy; g.strokeStyle = '#8fd255'; g.stroke(); path(q.P); g.fillStyle = '#a9ea6d'; g.fill(); g.restore(); sketch(q.P, 2, .55); } if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
    for (const q of AUGD.water) { if (LAB_BARRANCA && AUGD.BARR && AUGD.BARR.includes(AUGD.water.indexOf(q))) continue; /* LAB_BARRANCA: no water paint (it is painted as the golden native grass) */ const P = q.P; if (!(LAB_SAW_BULKHEAD && AUGD.LAB && AUGD.LAB.bulkhead)) { g.save(); g.lineJoin = 'round'; path(P); g.lineWidth = 2.6 * ppy; g.strokeStyle = '#9fd36a'; g.stroke(); g.restore(); } /* LAB bulkhead: the turf to the wall */
      const OSW = (OSLER_DEV && AUGD.course === 'osler') || !!(LAB_WATER && AUGD.LAB && AUGD.LAB.darkWater), /* LAB_WATER */ MSH = !!(OSL_MARSH && AUGD.MARSH && AUGD.MARSH.includes(AUGD.water.indexOf(q))); path(P); g.fillStyle = MSH ? '#56703c' : ((LAB_SAW_WCOL && AUGD.LAB && AUGD.LAB.waterCol) || (OSW ? '#1d4566' : '#3fb2e0')); g.fill(); /* OSL_MARSH: an olive reed bed */ g.save(); path(P); g.clip(); g.lineJoin = 'round';
      path(P); g.lineWidth = 3.6 * ppy; g.strokeStyle = OSW ? 'rgba(52,104,140,.8)' : 'rgba(115,211,242,.8)'; g.stroke(); path(P); g.lineWidth = 1.6 * ppy; g.strokeStyle = OSW ? '#3f7aa3' : '#73d3f2'; g.stroke();
      g.strokeStyle = MSH ? 'rgba(28,48,20,.55)' : OSW ? 'rgba(200,225,240,.35)' : 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.lineCap = 'round';
      let area = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) area += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); area = Math.abs(area / 2);
      for (let i = 0, n = 0; i < area * 2 && n < Math.min(500, area / (MSH ? 8 : OSW ? 160 : 60)); i++) { const u = q.b[0] + R() * (q.b[1] - q.b[0]), v = q.b[2] + R() * (q.b[3] - q.b[2]); if (!inPoly(u, v, P)) continue; n++; const x = X(u), y = Y(v); g.beginPath(); if (MSH) { g.moveTo(x - 2, y + 4); g.lineTo(x - 1, y - 5); g.moveTo(x + 2, y + 4); g.lineTo(x + 3, y - 3); } else { g.moveTo(x - 12, y); g.quadraticCurveTo(x - 6, y - 5, x, y); g.quadraticCurveTo(x + 6, y + 5, x + 12, y); } g.stroke(); if (PAINT_PAUSE && S4 && n % PAINT_PAUSE.ripples === 0) yield flushCv(cv); /* PAINT_PAUSE */ } /* (OSL_MARSH: cattail ticks, not ripples) */
      g.restore(); sketch(P, 3, .9);
      const Fq = AUGD.FOUNTAIN; if (Fq && inPoly(Fq.u, Fq.v, P)) { const fx = X(Fq.u), fy = Y(Fq.v), rr = rng(77); /* the fountain's churn: a white boil at its foot, broken rings of foam round it (painted once, no cost per frame) */
        g.save(); path(P); g.clip(); g.lineCap = 'round'; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(fx, fy, 1.5 * ppy, 0, 7); g.fill();
        g.globalAlpha = .5; g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
        for (const [r, w, a] of [[2.3, 2.4, .9], [3.3, 1.9, .7], [4.5, 1.5, .5]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w;
          for (let k = 0; k < 7; k++) { const a0 = k / 7 * 6.283 + rr() * .5, a1 = a0 + .5 + rr() * .35; g.beginPath(); g.arc(fx, fy, r * ppy * (.94 + rr() * .12), a0, a1); g.stroke(); } }
        g.restore(); } if (S4) yield flushCv(cv); } } /* BUILD_SLICE4: after each water */
  yield (chunk && flushCv(cv));
  // fairway
  if (!AUGD) {
  path(FW); g.lineWidth = 3.4 * ppy; g.strokeStyle = '#7dbb48'; g.lineJoin = 'round'; g.stroke();
  g.save(); path(FW); g.clip();
  for (let v = 86, k = 0; v < 290; v += 7, k++) { g.fillStyle = k % 2 ? '#a4d75a' : '#95cb4f'; g.fillRect(0, Y(v + 7), MAP.W, 7 * ppy + 1); }
  g.beginPath(); for (let i = 0; i < 2600; i++) { const x = R() * MAP.W, y = Y(90 + R() * 195), a = -1.05, l = 3 + R() * 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke();
  g.restore(); sketch(FW, 2.6, .8);
  }
  else { /* Augusta: every fairway in view, the same stripes, first cut and inked edge */
    for (const q of AUGD.fwy) { path(q.P); g.lineWidth = 3.4 * ppy; g.strokeStyle = '#7dbd55'; g.lineJoin = 'round'; g.stroke(); }
    for (const q of AUGD.fwy) { const [u0, u1, v0, v1] = q.b, x0 = X(u0) - 4, w = (u1 - u0) * ppy + 8, n = (u1 - u0) * (v1 - v0) / (240 * 195);
      g.save(); path(q.P); g.clip();
      for (let v = Math.floor(v0 / 7) * 7, k = Math.floor(v0 / 7); v < v1; v += 7, k++) { g.fillStyle = k % 2 ? '#a4d75a' : '#95cb4f'; g.fillRect(x0, Y(v + 7), w, 7 * ppy + 1); }
      if (hb()) { const N = Math.ceil(2600 * n), s = new Float64Array(N * 4); for (let i = 0, k = 0; i < 2600 * n; i++, k += 4) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } const st = lineSt(); g.restore(); yield* clipJob([[pxs(q.P)]], [{ s, col: 'rgba(40,110,40,.18)', lw: 1 }], st); } /* HATCH_BG: the cut marks through the worker */
      else if (PAINT_BAND && FWY_SPLIT && S4) { yield flushCv(cv); const L = []; for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; L.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l]); } g.restore(); yield; /* PAINT_BAND: the marks band by band (the same random numbers) */
        for (const B of bandRows(x0 - 10, x0 + w + 10, Y(v1) - 10, Y(v0) + 10)) { bandClip(B); path(q.P); g.clip(); segsIn(L, B[1], B[3], 2); g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke(); g.restore(); yield flushCv(cv); } }
      else if (FWY_SPLIT && S4) { yield flushCv(cv); const p2 = new P2D(); for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; p2.moveTo(x, y); p2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } yield; g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke(p2); g.restore(); yield flushCv(cv); } /* FWY_SPLIT: stripes | marks' path | stroke | edge */
      else { g.beginPath(); for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke();
      g.restore(); } sketch(q.P, 2.6, .8); yield (chunk && flushCv(cv)); } }
  yield (chunk && flushCv(cv));
  if (AUGD && COURSE_DEF[CID].obGrey && !(LAB_SA_OBPLAIN && AUGD.LAB && AUGD.LAB.noObGrey) && !(LAB_OB && AUGD.LAB && AUGD.LAB.ob && AUGD.LAB.ob.stakes)) for (const q of AUGD.ob) { /* LAB_OB: a staked lab hole's OB is parkland: no grey */ /* out of bounds (houses, roads): a plain grey area, faintly hatched, inked round */
    path(q.P); g.fillStyle = '#bdbab3'; g.fill(); const [u0, u1, v0, v1] = q.b;
    if (hb()) { const s = []; for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) s.push(x, Y(v1), x + (v1 - v0) * ppy, Y(v0)); yield* clipJob([[pxs(q.P)]], [{ s: Float64Array.from(s), col: 'rgba(29,42,26,.07)', lw: 2 }], lineSt()); } /* HATCH_BG: the same lines through the worker */
    else { g.save(); path(q.P); g.clip(); g.beginPath();
    if (S4 && OB_SPLIT2) { const xs = []; for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) xs.push(x); const n = Math.ceil(xs.length / OB_SPLIT2); g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2; for (let k = 0; k < xs.length; k += n) { g.beginPath(); for (const x of xs.slice(k, k + n)) { g.moveTo(x, Y(v1)); g.lineTo(x + (v1 - v0) * ppy, Y(v0)); } g.stroke(); if (k + n < xs.length) yield; } g.restore(); } /* OB_SPLIT2 */
    else { for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) { g.moveTo(x, Y(v1)); g.lineTo(x + (v1 - v0) * ppy, Y(v0)); } g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2; g.stroke(); g.restore(); } } sketch(q.P, 2.2, .6); if (S4) yield flushCv(cv); } /* BUILD_SLICE4: after each area */
  if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead && AUGD.water) { const OSW = (OSLER_DEV && AUGD.course === 'osler') || !!(LAB_WATER && AUGD.LAB && AUGD.LAB.darkWater), /* LAB_WATER */ IP = LAB_SAW_ISLET && AUGD.LAB.islet && AUGD.LAB.islet.poly; for (const q of AUGD.water) { if (LAB_BARRANCA && AUGD.BARR && AUGD.BARR.includes(AUGD.water.indexOf(q))) continue; /* LAB_BARRANCA: no water paint (it is painted as the golden native grass) */ const P = q.P; g.save(); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); if (IP) { IP.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); } g.clip('evenodd'); g.lineJoin = 'round'; for (const R2 of IP ? [P, IP] : [P]) { path(R2); g.lineWidth = 9 * ppy; g.strokeStyle = ((LAB_SAW_WCOL && AUGD.LAB && AUGD.LAB.waterCol) || (OSW ? '#1d4566' : '#3fb2e0')); g.stroke(); path(R2); g.lineWidth = 3.6 * ppy; g.strokeStyle = OSW ? 'rgba(52,104,140,.8)' : 'rgba(115,211,242,.8)'; g.stroke(); path(R2); g.lineWidth = 1.6 * ppy; g.strokeStyle = OSW ? '#3f7aa3' : '#73d3f2'; g.stroke(); } g.restore(); } } /* LAB bulkhead: the water's edge painted again after the fairways (their 3.4-yd first cut round the island's collar and the tree island spills grass over the water at the wall's foot) */
  if (LAB_SAW_TURF && AUGD && AUGD.LAB && AUGD.LAB.turfPath) { const T = AUGD.LAB.turfPath; g.save(); g.lineJoin = g.lineCap = 'round'; path(T.line, false); g.lineWidth = (T.w + .3) * ppy; g.strokeStyle = 'rgba(29,42,26,.55)'; g.stroke(); path(T.line, false); g.lineWidth = T.w * ppy; g.strokeStyle = '#3c7a35'; g.stroke(); g.restore(); } /* LAB: the walkway's artificial-turf strip (darker, inked) */
  // the practice green (and the cart paths: out of bounds left of the main one)
  if (!AUGD) { path(PRACTICE); g.fillStyle = '#8fd255'; g.fill(); const pg = PRACTICE.map(([u, v]) => { const cx = -92, cy = 235; return [cx + (u - cx) * .9, cy + (v - cy) * .92]; });
    path(pg); g.fillStyle = '#a9ea6d'; g.fill(); sketch(PRACTICE, 2.2, .7); }
  const road = (P, w, col, plain) => { g.save(); g.lineJoin = g.lineCap = 'round'; path(P, false); g.lineWidth = (w + .9) * ppy; g.strokeStyle = 'rgba(29,42,26,.85)'; g.stroke();
    path(P, false); g.lineWidth = w * ppy; g.strokeStyle = col || '#d9d3c4'; g.stroke(); if (!plain) { path(P, false); g.lineWidth = w * .25 * ppy; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3 * ppy, 4 * ppy]); g.stroke(); } g.restore(); }; /* (LAB_SA_ROAD: plain = no centre dashes) */
  if (S4) yield flushCv(cv); /* BUILD_SLICE4 */ if (!AUGD) { road(PATH, 2.4); road(PATH2, 2.2); } else { if (OSL_ROADS && AUGD.ROADS) for (const R of AUGD.ROADS) road(R.line, R.w, (LAB_SA_ROAD && AUGD.LAB && R.col) || '#c4c1ba', !!(LAB_SA_ROAD && AUGD.LAB && R.plain)); for (const P of AUGD.PATHS) road(P, 2.2); } /* OSL_ROADS: the road under the cart paths that cross it, in the aerial's grey */ /* Augusta's cart paths: just paths, no out of bounds */
  if (AUG_PATH_BRIDGE && AUGD && AUGD.course === 'augusta' && AUGD.water.length) { /* AUG_PATH_BRIDGE: where an Augusta cart path crosses the water and no 3D bridge (AUGD.BRIDGE) carries it (OSM bridge=yes ways), the path is painted as a bridge: its shadow on the water, inked stone parapets either side, the path's own deck on top. Painted into the map: no draw calls */
    const wet = (u, v) => AUGD.water.some(q => inPB(u, v, q)), BRS = (AUGD.BRIDGE || []).map(B => [B.pts[0], B.pts[B.pts.length - 1]]);
    const nearBr = (u, v) => BRS.some(([a, b]) => { const bx = b[0] - a[0], by = b[1] - a[1], t = clamp(((u - a[0]) * bx + (v - a[1]) * by) / (bx * bx + by * by || 1), 0, 1); return Math.hypot(u - a[0] - bx * t, v - a[1] - by * t) < 3; });
    const runs = []; for (const P of AUGD.PATHS) { let run = null; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; if (wet(u, v)) (run || (run = [])).push([u, v]); else if (run) { runs.push(run); run = null; } } } if (run) runs.push(run); }
    for (const r of runs) { if (r.length < 8) continue; const m = r[r.length >> 1]; if (nearBr(m[0], m[1])) continue; /* (under 2 yd of water: a path skimming a bank) */
      const ext = (p, q) => { const L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / L * 1.4, p[1] + (p[1] - q[1]) / L * 1.4]; }; /* onto the banks a little */
      const B = [ext(r[0], r[2]), ...r, ext(r[r.length - 1], r[r.length - 3])], w = 2.2, Rb = rng(53 + r.length);
      g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
      g.save(); g.beginPath(); for (const q of AUGD.water) q.P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.clip(); g.translate(1.3 * ppy, 1 * ppy); path(B, false); g.lineWidth = (w + 3.2) * ppy; g.strokeStyle = 'rgba(16,52,78,.42)'; g.stroke(); g.restore(); /* its shadow on the water */
      path(B, false); g.lineWidth = (w + 3.1) * ppy; g.strokeStyle = 'rgba(29,42,26,.92)'; g.stroke(); path(B, false); g.lineWidth = (w + 2.4) * ppy; g.strokeStyle = '#a99a80'; g.stroke(); /* ink, then the stone parapets */
      for (let i = 0; i < B.length - 1; i += 3) { const a = B[i], b = B[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nu = -(b[1] - a[1]) / L, nv = (b[0] - a[0]) / L; for (const sd of [-1, 1]) { const o = (w / 2 + .62) * sd; g.fillStyle = ['#c4b9a4', '#7e7668', '#b5ab98', '#6a6152'][(Rb() * 4) | 0]; g.beginPath(); g.ellipse(X(a[0] + nu * o), Y(a[1] + nv * o), .42 * ppy, .3 * ppy, Rb() * 3, 0, 6.283); g.fill(); } } /* coursed stones along the parapets */
      path(B, false); g.lineWidth = (w + .3) * ppy; g.strokeStyle = 'rgba(29,42,26,.85)'; g.stroke(); path(B, false); g.lineWidth = w * ppy; g.strokeStyle = '#d9d3c4'; g.stroke(); /* the deck: the path carried on */
      path(B, false); g.lineWidth = w * .25 * ppy; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3 * ppy, 4 * ppy]); g.stroke(); g.restore(); } }
  if (AUG_SARAZEN === 'paint' && AUGD && AUGD.BRIDGE) for (const B of AUGD.BRIDGE) if (B.slab) { /* AUG_SARAZEN 'paint': the slab bridge painted into the map instead of built (no draw calls): the parapet's shadow, the flagstone deck, the inked parapet with its coursed stones */
    const [A, Z] = [B.pts[0], B.pts[B.pts.length - 1]], L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), fu = (Z[0] - A[0]) / L, fv = (Z[1] - A[1]) / L, ru = fv, rv = -fu, W = B.w ?? 2.6, pw = B.pw ?? .5, Rb = rng(77);
    const quad = (x0, x1) => { g.beginPath(); [[A, x0], [Z, x0], [Z, x1], [A, x1]].forEach(([p, x], i) => { const u = p[0] + ru * x, v = p[1] + rv * x; i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)); }); g.closePath(); };
    g.save(); g.lineJoin = 'round'; quad(-W - pw - 1.3, -W - pw); g.fillStyle = 'rgba(24,52,24,.28)'; g.fill(); /* the parapet's shadow on the turf */
    quad(-W - pw, 0); g.lineWidth = .3 * ppy; g.strokeStyle = 'rgba(29,42,26,.92)'; g.stroke(); g.fillStyle = '#dccaa6'; g.fill(); /* the deck */
    for (let s = .6; s < L; s += .9 + Rb() * .7) for (let x = -W + .15; x < -.2; x += .7 + Rb() * .5) { const u = A[0] + fu * s + ru * x, v = A[1] + fv * s + rv * x; g.fillStyle = ['#e6d6b6', '#d0b48f', '#caa289', '#c4977f', '#e0cba8'][(Rb() * 5) | 0]; g.fillRect(X(u) - .3 * ppy, Y(v) - .3 * ppy, .6 * ppy, .6 * ppy); } /* flagstones */
    quad(-W - pw, -W); g.fillStyle = '#c9b085'; g.fill(); g.lineWidth = .22 * ppy; g.stroke(); /* the parapet */
    for (let s = .3; s < L; s += .55) { const x = -W - pw * .5, u = A[0] + fu * s + ru * x, v = A[1] + fv * s + rv * x; g.fillStyle = ['#e4d2ab', '#b89d72', '#d8c194'][(Rb() * 3) | 0]; g.beginPath(); g.ellipse(X(u), Y(v), .22 * ppy, .16 * ppy, Rb() * 3, 0, 6.283); g.fill(); }
    g.restore(); }
  yield (chunk && flushCv(cv));
  // the bluff: the grass breaks over the edge, then a scrubby face with clay showing through, down to a strip of beach
  if (AUGD && AUGD.bluff && AUGD.bluff.tw) { const B = AUGD.bluff, k = B.L / 430, wq = (w, s) => { const n = w.length - 1, i = clamp(s / (B.L || 1) * n, 0, n), i0 = Math.floor(i), i1 = Math.min(n, i0 + 1), f = i - i0; return w[i0] * (1 - f) + w[i1] * f; }, TW = s => wq(B.tw, s), SW = s => wq(B.sw, s), bandF = (fa, fb) => { const A = [], Z = []; for (let s = 0; s <= B.L + .01; s += 2) { A.push(B.at(s, fa(s))); Z.push(B.at(s, fb(s))); } return A.concat(Z.reverse()); }; /* HUNT_COAST_ON: the lidar's bluff along its own lip: the face (lip to its foot) under scrub and a dark canopy, the beach (foot to the water), the lake */
    path(bandF(SW, s => SW(s) + 90)); g.fillStyle = '#2f7fb8'; g.fill(); path(bandF(TW, SW)); g.fillStyle = '#e4dccb'; g.fill(); path(bandF(s => SW(s) - 2.5, SW)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); /* the lake, the beach and the wet edge of the lake */
    path(bandF(() => .4, TW)); g.fillStyle = '#5f8a3e'; g.fill(); path(bandF(() => .4, TW)); g.save(); g.clip();
    for (let i = 0; i < 210 * k; i++) { const s = R() * B.L, w = TW(s), d0 = 3 + R() * w * .6, len = 5 + R() * 9, a = B.at(s, d0), m = B.at(s + (R() - .5) * 4, d0 + len * .5), e = B.at(s + (R() - .5) * 6, d0 + len); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(e[0]), Y(e[1])); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } /* clay gullies */
    const clump = (u, v, r, c) => { const q = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); q.forEach(([a, b, sc]) => { g.moveTo(X(u + a * r) + r * sc * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * sc * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'], dk = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e'];
    for (let i = 0; i < 520 * k; i++) { const s = R() * B.L, d = Math.pow(R(), 1.3) * 14, p = B.at(s, 1.2 + d); clump(p[0], p[1], (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); } /* scrub, thickest just under the edge */
    for (let i = 0; i < 1500 * k; i++) { const s = R() * B.L, p = B.at(s, 1.5 + R() * Math.max(1, TW(s) - 3)); clump(p[0], p[1], 1.4 + R() * 1.6, dk[(R() * dk.length) | 0]); if (brk(130)) yield flushCv(cv); } /* the dark canopy down the face (as HUNT_BLUFF's paint) */
    g.restore(); if (S4) yield flushCv(cv);
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let s = 0; s <= B.L + .01; s += 2) { const p = B.at(s, .4), x = X(p[0]) + (R() - .5) * (pass ? 1.6 : .5), y = Y(p[1]); s === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } /* the edge of the bluff */
  else if (AUGD && AUGD.bluff) { const B = AUGD.bluff, k = B.L / 430; /* a data hole's bluff (Hunt 2): hole 1's look along its own lip */
    path(B.band(.4, 16.5)); g.fillStyle = '#6f9f47'; g.fill(); path(B.band(.4, 16.5)); g.save(); g.clip();
    for (let i = 0; i < 70 * k; i++) { const s = R() * B.L, d0 = 3 + R() * 6, len = 5 + R() * 7, a = B.at(s, d0), m = B.at(s + (R() - .5) * 4, d0 + len * .5), e = B.at(s + (R() - .5) * 6, d0 + len); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(e[0]), Y(e[1])); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } /* clay gullies */
    const clump = (u, v, r, c) => { const q = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); q.forEach(([a, b, sc]) => { g.moveTo(X(u + a * r) + r * sc * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * sc * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'];
    for (let i = 0; i < 520 * k; i++) { const s = R() * B.L, d = Math.pow(R(), 1.3) * 14, p = B.at(s, 1.2 + d); clump(p[0], p[1], (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); } /* scrub, thickest just under the edge */
    g.restore(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
    path(B.band(16, 23)); g.fillStyle = '#e4dccb'; g.fill(); path(B.band(21, 23)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); /* the beach and the wet edge of the lake */
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let s = 0; s <= B.L + .01; s += 2) { const p = B.at(s, .4), x = X(p[0]) + (R() - .5) * (pass ? 1.6 : .5), y = Y(p[1]); s === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } /* the edge of the bluff */
  if (!AUGD) { const band = (a, b) => { const A = [], B = []; for (let v = -40; v <= 390; v += 2) { A.push([bluffU(v) + a, v]); B.push([bluffU(v) + b, v]); } return A.concat(B.reverse()); };
    path(band(.4, 16.5)); g.fillStyle = '#6f9f47'; g.fill();
    path(band(.4, 16.5)); g.save(); g.clip();
    for (let i = 0; i < 70; i++) { const v = -40 + R() * 430, u0 = bluffU(v) + 3 + R() * 6, len = 5 + R() * 7; g.beginPath(); g.moveTo(X(u0), Y(v)); g.quadraticCurveTo(X(u0 + len * .5), Y(v + (R() - .5) * 4), X(u0 + len), Y(v + (R() - .5) * 6)); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } // clay gullies
    const clump = (u, v, r, c) => { const k = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); k.forEach(([a, b, s]) => { g.moveTo(X(u + a * r) + r * s * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * s * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'];
    for (let i = 0; i < 520; i++) { const v = -40 + R() * 430, d = Math.pow(R(), 1.3) * 14, u = bluffU(v) + 1.2 + d; clump(u, v, (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); } // scrub, thickest just under the edge
    if (HUNT_BLUFF && HUNT_BLUFF.paint) { const Rq = rng(6262), dk = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e']; for (let i = 0; i < HUNT_BLUFF.paint; i++) { const v = -40 + Rq() * 430, d = 1.5 + Rq() * 15; clump(bluffU(v) + d, v, 1.4 + Rq() * 1.6, dk[(Rq() * dk.length) | 0]); if (brk(130)) yield flushCv(cv); } } /* HUNT_BLUFF: the dark canopy painted on the face */
    g.restore(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
    path(band(16, 23)); g.fillStyle = '#e4dccb'; g.fill(); path(band(21, 23)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); // the beach and the wet edge of the lake
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let v = -40; v <= 390; v += 2) { const x = X(bluffU(v) + .4) + (R() - .5) * (pass ? 1.6 : .5), y = Y(v); v === -40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } // the edge of the bluff (an open line: no closing stroke across the map)
  yield (chunk && flushCv(cv));
  // tee
  for (const tee of AUGD ? AUGD.tees.map(q => q.P) : [[[-5, -7], [5, -7], [5, 7], [-5, 7]]]) { /* Augusta: every tee box in view */
  path(tee); g.fillStyle = '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); const tv0 = Math.min(...tee.map(p => p[1])), tv1 = Math.max(...tee.map(p => p[1])); for (let v = tv0, k = 0; v < tv1; v += 2.5, k++) { g.fillStyle = k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); sketch(tee, 2.4, .8); }
  if (H1_FWD_TEE && !AUGD) { const tee = H1_FT, Rl = rng(1717); path(tee); g.fillStyle = '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); for (let v = 16.7, k = 0; v < 49.6; v += 2.5, k++) { g.fillStyle = k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); for (let pass = 0; pass < 2; pass++) { g.beginPath(); const j = pass ? 1.6 : .5; tee.forEach((p, i) => { const x = X(p[0]) + (Rl() - .5) * j, y = Y(p[1]) + (Rl() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.lineWidth = pass ? 2.4 * .55 : 2.4; g.strokeStyle = `rgba(29,42,26,${pass ? .8 * .45 : .8})`; g.lineJoin = 'round'; g.stroke(); } } /* (H1_FWD_TEE) the forward deck: as the box above (sketch's two passes), its jitter on its own rng */
  yield (chunk && flushCv(cv));
  // green
  path(elPts(FRINGE, 96)); g.fillStyle = '#8fd255'; g.fill(); sketch(elPts(FRINGE, 96), 1.6, .4);
  const gp = elPts(GREEN, 96); path(gp); g.fillStyle = '#a9ea6d'; g.fill();
  g.save(); path(gp); g.clip(); for (let k = 9; k > 0; k--) { path(GREEN.sm ? elPts(GREEN, 64, k / 9) : elPts(Object.assign({}, GREEN, { rx: GREEN.rx * k / 9, ry: GREEN.ry * k / 9 }), 64)); g.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(40,120,40,.05)'; g.fill(); } g.restore(); sketch(gp, 2.6, .85);
  yield (chunk && flushCv(cv));
  // bunkers
  const bunk = b => { /* BUILD_SLICE4: (was BUNKERS.forEach's callback) */
    const bp = elPts(b, 180), OSB = OSLER_DEV && AUGD && AUGD.course === 'osler', WSB = AUG_SAND_BRIGHT && (AUGD && AUGD.course === 'augusta'); /* AUG_SAND_BRIGHT */ if (b.sm) { g.save(); g.lineJoin = 'round'; path(bp); g.lineWidth = (OSB ? 2.8 : WSB ? 3.4 : 5.4) * ppy; g.strokeStyle = OSB ? 'rgba(46,96,34,.2)' : WSB ? 'rgba(40,88,30,.42)' : 'rgba(46,96,34,.35)'; g.stroke(); path(bp); g.lineWidth = (OSB ? 1.4 : WSB ? 1.5 : 2.6) * ppy; g.strokeStyle = WSB ? '#86c94f' : '#8fcf55'; g.stroke(); g.restore(); } else { path(elPts(b, 180, 1.3)); g.fillStyle = 'rgba(46,96,34,.35)'; g.fill(); path(elPts(b, 180, 1.14)); g.fillStyle = '#8fcf55'; g.fill(); } /* the raised grass lip, with a shadow falling off it */
    path(bp); g.fillStyle = WSB ? '#fbfaf6' : PV_SANDCOL && AUGD && AUGD.LAB && AUGD.LAB.bunkerSand ? AUGD.LAB.bunkerSand : '#f6ecd4'; /* (PV_SANDCOL) */ g.fill(); g.save(); path(bp); g.clip();
    g.fillStyle = WSB ? 'rgba(196,196,200,.4)' : 'rgba(205,180,130,.45)'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(X(b.c[0] + (R() - .5) * b.rx * 2.4), Y(b.c[1] + (R() - .5) * b.ry * 2.4), .6 + R() * .9, 0, 7); g.fill(); }
    g.lineWidth = (OSB ? 1.4 : 2.4) * ppy; g.strokeStyle = OSB ? 'rgba(176,146,96,.25)' : WSB ? 'rgba(128,146,176,.4)' : 'rgba(176,146,96,.42)'; g.translate(0, (OSB ? 1.2 : 2.2) * ppy); path(bp); g.stroke(); g.restore(); /* the shaded face under the far lip */
    if (AUGD && AUGD.LIP && AUGD.LIP.paint && AUGD.LIP.treated.includes(BUNKERS.indexOf(b))) { const BL = AUGD.LIP.paint, Rb = rng(Math.round(b.c[0] * 31 + b.c[1] * 7) + 911); g.save(); path(bp); g.clip(); g.lineJoin = 'round'; path(bp); g.lineWidth = BL.faceW * 2 * ppy; g.strokeStyle = BL.face; g.stroke(); path(bp); g.lineWidth = BL.shadeW * 2 * ppy; g.strokeStyle = BL.shade; g.stroke(); g.restore(); if (BL.gap < 1) { g.fillStyle = BL.lip; g.beginPath(); for (let i = 0; i < bp.length; i++) { const a = bp[i], c = bp[(i + 1) % bp.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let d = 0; d < L; d += BL.step) { if (Rb() < BL.gap) continue; const t = d / L, px = X(a[0] + (c[0] - a[0]) * t) + (Rb() - .5) * BL.jit * ppy, py = Y(a[1] + (c[1] - a[1]) * t) + (Rb() - .5) * BL.jit * ppy, r = (BL.r0 + Rb() * BL.r1) * ppy; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill(); } } /* LIP_OSL / LIP_HUNT: PV_LIPS's painted overhang (the pale steep face, the shadow line under the lip, the ragged turf lip: not the Hunt's) on the treated bunkers */
    if (PV_LIPS && AUGD && AUGD.LAB && AUGD.LAB.bunkerLip) { const BL = AUGD.LAB.bunkerLip, Rb = rng(Math.round(b.c[0] * 31 + b.c[1] * 7) + 911); g.save(); path(bp); g.clip(); g.lineJoin = 'round'; path(bp); g.lineWidth = BL.faceW * 2 * ppy; g.strokeStyle = BL.face; g.stroke(); path(bp); g.lineWidth = BL.shadeW * 2 * ppy; g.strokeStyle = BL.shade; g.stroke(); g.restore(); g.fillStyle = BL.lip; g.beginPath(); for (let i = 0; i < bp.length; i++) { const a = bp[i], c = bp[(i + 1) % bp.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let d = 0; d < L; d += BL.step) { if (Rb() < BL.gap) continue; const t = d / L, px = X(a[0] + (c[0] - a[0]) * t) + (Rb() - .5) * BL.jit * ppy, py = Y(a[1] + (c[1] - a[1]) * t) + (Rb() - .5) * BL.jit * ppy, r = (BL.r0 + Rb() * BL.r1) * ppy; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill(); } /* PV_LIPS: the overhang painted (the ground is unlit): the pale steep face, the shadow line under the lip, the ragged turf lip with gaps; its own seeded draws */
    sketch(bp, 3, .9);
  }; if (S4) for (const b of BUNKERS) { bunk(b); if (brk(3)) yield flushCv(cv); } else BUNKERS.forEach(bunk);
  yield (chunk && flushCv(cv));
  // tree shadows (hatched)
  const sd = [0.62, -0.55]; let tk = 0;
  for (const t of TREES) { if (PAINT_PAUSE && S4 && tk && tk % PAINT_PAUSE.trees === 0) yield flushCv(cv); tk++; /* PAINT_PAUSE */
    const LSH = AUG_LONG_SHADOW && t.lob && (AUGD && AUGD.course === 'augusta') ? AUG_LONG_SHADOW : 0, cx = t.u + sd[0] * t.h * (LSH || .5), cy = t.v + sd[1] * t.h * (LSH || .5); /* AUG_LONG_SHADOW */
    if (t.lob) { g.beginPath(); g.moveTo(X(t.u), Y(t.v)); g.lineTo(X(cx), Y(cy)); g.strokeStyle = LSH ? 'rgba(18,58,22,.3)' : 'rgba(18,58,22,.22)'; g.lineWidth = (LSH ? .85 : .6) * ppy; g.lineCap = 'round'; g.stroke(); } /* a tall loblolly: the bare trunk's thin shadow out to a small crown shadow far off */
    g.save(); g.translate(X(cx), Y(cy)); g.rotate(Math.atan2(-sd[1], sd[0]));
    const rx = (t.lob ? t.r * 1.05 + 1 : t.r + t.h * .3) * ppy, ry = t.r * (t.lob ? .8 : .85) * ppy;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = 'rgba(18,58,22,.3)'; g.fill(); g.clip();
    g.beginPath(); for (let k = -rx; k < rx; k += 3.2) { g.moveTo(k, -ry); g.lineTo(k + ry, ry); } g.strokeStyle = 'rgba(18,50,20,.3)'; g.lineWidth = 1; g.stroke();
    g.restore();
  }
  // cup
  if (MAPC_PRE && wg && pinRot(CID)) wg.mark(); /* MAPC_PRE: the map is kept as it stands here (the pin is dealt at random) */ if (MAPC_SNAP && !wg) { const f = MAPC_SNAP; MAPC_SNAP = null; try { f(cv, g); } catch (e) {} } /* MAPC_SYNC: the boot's own painting, kept as it stands here */
  mapCup(g);
  return cv;
}
function mapCup(g) { const ppy = MAP.ppy, X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy; g.beginPath(); g.arc(X(PIN.u), Y(PIN.v), .42 * ppy, 0, 7); g.fillStyle = 'rgba(60,140,40,.28)'; g.fill(); } /* the cup (MAPC_PRE: painted on top of a kept map too); paintCourseSteps0's own X, Y */
let MAPC_SNAP = null; /* MAPC_SYNC: told the boot's canvas as it stands at the cup (MAPC_PRE's courses) */
const mapcSyncOn = chunk => !!(MAPC_SYNC && MAP_CACHE && MAP_WORKER && chunk && BUILD_SYNC && !S4_BG && CID !== 'tut' && COURSE_DEF[CID] && !COURSE_DEF[CID].dev && HOLE_N === NINE.first(CID) && offMapOK() && !MAPW.bad && typeof indexedDB !== 'undefined'); /* MAPC_SYNC: the boot's own first hole, painted straight through (boot0) */
function mapcNS() { let a = 0x811c9dc5 | 0; const t = 'sync|' + (navigator.userAgent || '') + '|' + (COURSE_CPU ? 1 : 0); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return 's2.' + (a >>> 0).toString(36) + '.'; } /* (MAPC_SYNC: its own keys: a boot painting isn't a background one's) */
function mapcSync(chunk) { /* MAPC_SYNC: the painting written down (the same draws), its key; { cv }: the kept pixels in the canvas it would have painted; { st }: paint it, then keep it; null: just paint */
  const t0 = performance.now(), IM = [], job = { img(c) { if (!c || !(c instanceof HTMLCanvasElement || c instanceof OffscreenCanvas)) return null; let k = IM.indexOf(c); if (k < 0) { IM.push(c); k = IM.length - 1; } return k + 1; } };
  const rc = new RecCtx(job), W = Math.floor(MAP.W), H = Math.floor(MAP.H), wcv = { width: W, height: H, __rec: true, getContext: () => rc }, it = paintCourseSteps0(chunk, wcv, rc);
  for (;;) { const r = it.next(); if (r.done || rc.bad) break; } if (rc.bad) { MAPW.st.sync = 'not written down: ' + rc.bad; return null; }
  const imgH = k => { const c = IM[k - 1]; if (!c) return null; const o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); const u = new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; a = Math.imul(a ^ c.width, 16777619); a = Math.imul(a ^ c.height, 16777619); for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = Math.imul(b ^ u[i], 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
  const tr = performance.now(), r = mapcKeyOf(mapcNS(), W, H, null, [new Float64Array(rc.n)], rc.S, imgH); rc.n = []; if (!r) { MAPW.st.sync = 'no key'; return null; }
  const P = window.__mapcPF; window.__mapcPF = null; const v = P && P.k === r.key && P.c === CID && P.h === HOLE_N ? P.v : null, t1 = performance.now(), tm = Math.round(tr - t0) + '+' + Math.round(t1 - tr) + ' ms to write down + hash' + (P ? ', read ' + (P.t1 ? 'in ' + Math.round(P.t1 - P.t0) + ' ms' : 'not done') : ''); /* (?prof: the timings) */
  if (v && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4 && !!v.pre === r.pre) {
    const cv = new OffscreenCanvas(MAP.W, MAP.H); cv.width = MAP.W; cv.height = MAP.H; const g = cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); if (COURSE_CPU) CPU_CV.add(cv); /* (as paintCourseSteps0 makes it: MAP_OFFSCREEN, COURSE_CPU) */
    g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); if (r.pre) mapCup(g); /* (opaque: put back exactly; MAPC_PRE: then the cup, as the painting ends) */
    try { MAPW.post({ t: 'touch', key: r.key, size: v.buf.byteLength }); } catch (e) {} MAPW.st.sync = 'kept (' + tm + ')'; BMARK('map: kept'); return { cv }; }
  MAPW.st.sync = 'painted (' + (P ? (P.k === r.key ? (P.t1 ? 'kept one unreadable' : 'not read in time') : 'changed') : 'none kept') + '; ' + tm + ')'; return P && P.k === r.key && !P.t1 ? null : { st: { key: r.key, pre: r.pre, W, H } }; } /* (kept but not read in time: painted, not kept again) */
function mapcKeep(st, cv) { /* MAPC_SYNC: the boot's painting (as it stands at the cup, or whole) handed to the map worker to keep; its key remembered for the next launch's early read */
  try { if (!cv || cv.width !== st.W || cv.height !== st.H) return; const oc = new OffscreenCanvas(st.W, st.H); oc.getContext('2d', { willReadFrequently: true }).drawImage(cv, 0, 0); const bm = oc.transferToImageBitmap(); /* (a 1:1 copy as it stands now: the read-back is the worker's) */
    MAPW.post({ t: 'put', key: st.key, bm, w: st.W, h: st.H, pre: st.pre ? 1 : 0 }, [bm]); } catch (e) { return; }
  try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}; o[CID] = { h: HOLE_N, k: st.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} }
function detailTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(3);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  g.beginPath(); for (let i = 0; i < 900; i++) { const x = R() * 256, y = R() * 256, l = 4 + R() * 7, a = -1.1 + (R() - .5) * .5; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.3; g.stroke();
  g.beginPath(); for (let i = 0; i < 140; i++) { const x = R() * 256, y = R() * 256; g.moveTo(x - 3, y - 4); g.lineTo(x, y + 1); g.lineTo(x + 3, y - 4); } g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; /* ANISO_CAP (Neil 11-22): the grass detail strokes at 4x too, like the ground map */ return t;
}
__SP.DETAIL = () => (detailTex());
__SP.$6992d980 = () => { SHARED.add(DETAIL);
};
const MP_FACE_BIG = true;
__SP.$d7328fad = () => { if (MP_FACE_BIG) document.documentElement.classList.add('mpFaceBig');
}; /* Neil 11-28: in the multiplayer waiting room each golfer's face fills more of their tile (about 63% of its height, was 54%; the open seats' + to match). false = as v607 */
const PV_TINT = { sky: ['#3f8fd6', '#68ace6', '#a8cfee', '#e7eff0'], fog: 0xe5edf0, g: [1.07, 1.04, .74] }; /* Neil 8 Dec 08:13 ('Yes'): Coniferous's own sky and grass from his photos: a clear, saturated New Jersey summer blue to a pale clean haze; a warm sunlit yellow-green (his photos: warmer and less blue than Palisade's). null = default sky, untinted grass (v869) */
__SP.COURSE_TINT = () => ({ /* (Neil 11-28 03:11: 'course colors fine; fix the hunt sky; more differentiation between the grass colours': Hunt's sky moved bluer (it read a bit purple), each grass tint pushed ~1.7x further from neutral) */ /* Neil 11-28 (his photos of each course): each course gets its own sky and grass shades. sky: the gradient's 4 stops (top, middle, low, horizon), fog: the distance haze (matches the horizon), g: a multiply on the ground's green pixels only (sand, water, paths, bunkers untouched). null = every course as v607 (sky #8fc6ec..#f7eedb, haze #ece9dc) */
  hunt: { sky: ['#5a93d1', '#99c3e4', '#d2e4ee', '#edf2f2'], fog: 0xeaf0f1, g: [.79, .925, 1.12] }, /* the lake morning: a cooler, deeper blue to a near-white haze; cooler emerald grass */
  augusta: { sky: ['#2a76c8', '#5d9bd8', '#a7cbe9', '#eaf0f0'], fog: 0xe6eef2, g: AUG_TURF || [1, 1.04, .72] }, /* (AUG_TURF) */ /* a bold saturated blue; lush, slightly yellow-green grass */
  ...(RIV_TINT ? { riviera: { sky: ['#7ea9cf', '#aac7dc', '#dbe0d8', '#f3e5c6'], fog: 0xf0e4c9, g: [1.05, 1.02, .88] } } : {}), /* RIV_TINT: a pale hazy coastal blue to a warm golden marine-layer haze; kikuyu: a warm, softer green (less neon than the default, less yellow than Augusta's) */
  osler: { sky: ['#5f88b8', '#93b9d6', '#c9d5d6', '#ece8db'], fog: 0xebe8dd, g: [.945, .89, .81] }, ...(PV_TINT ? { pinevalley: PV_TINT } : {}) }); /* a softer blue to a warm haze over the hills; deeper, slightly olive grass */
/* HOME_LOOK (Neil 30 Nov, "All three combined" from the home-look sheet): the home fly-over gets a soft haze (a grey-blue fog that starts nearer, so far holes fade back),
   warmer late-afternoon light, and a light vignette (#hvig, a static CSS gradient over the canvas). Light/fog colours are uniforms: no shader recompiles, no extra draws.
   Home only: back to each course's own fog and the normal light the moment the menu closes. fog/fk: haze colour and distance scale; hemi/sun/si: light colours and sun strength;
   the vignette's strength is in the #hvig CSS (.26 at the edge; the sheet's was .38). false = the old look. */
const HOME_LOOK = false; /* Neil 30 Nov 00:46: "It's not better. Let's roll these back" (was { fog: 0xd9dfe0, fk: .65, hemi: 0xffecd0, sun: 0xffd49c, si: 1.08 } in v689-v691) */
const HLOOK = { on: null, set(on) { if (!HOME_LOOK) return; if (on) { scene.fog.near *= HOME_LOOK.fk; scene.fog.far *= HOME_LOOK.fk; } if (on === this.on) return; this.on = on;
  const t = COURSE_TINT && COURSE_TINT[TINT.cid]; scene.fog.color.set(on ? HOME_LOOK.fog : (t ? t.fog : 0xece9dc)); hemiL.color.set(on ? HOME_LOOK.hemi : 0xfff3dc); sun.color.set(on ? HOME_LOOK.sun : 0xffe4b8); sun.intensity = on ? HOME_LOOK.si : 1;
  try { document.documentElement.classList.toggle('hlook', on); } catch (e) {} } };
const GMATS = [];
const TINT = { cid: null, cur: null, apply(cid) { this.cid = cid; const t = COURSE_TINT && COURSE_TINT[cid]; SKY.draw(t ? t.sky : ['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb']); if (scene.fog) scene.fog.color.set(HOME_LOOK && HLOOK.on ? HOME_LOOK.fog : t ? t.fog : 0xece9dc); /* HOME_LOOK: on the home screen the haze colour stays */
  this.cur = new THREE.Vector3(...(t ? t.g : [1, 1, 1])); for (const m of GMATS) m.uniforms.gmul.value.copy(this.cur); } };
function groundMat(map, scale) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { gmul: { value: new THREE.Vector3(1, 1, 1) }, morph: { value: 1 }, map: { value: null }, detail: { value: null }, uvScale: { value: new THREE.Vector2(1, 1) }, gmap: { value: null }, gbox: { value: new THREE.Vector4(0, 0, 0, 0) } }]),
    vertexShader: `uniform vec2 uvScale; uniform float morph; attribute float hc; varying vec2 vUv; varying vec2 vW; varying float vD;
      #include <fog_pars_vertex>
      void main(){ vUv=uv*uvScale; vec3 p0=position; if(morph<0.9999) p0.z=mix(hc,position.z,morph); vec4 wp=modelMatrix*vec4(p0,1.0); vW=wp.xz; vec4 mvPosition=viewMatrix*wp; vD=-mvPosition.z; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; varying vec2 vUv; varying vec2 vW; varying float vD;
      #include <fog_pars_fragment>
      void main(){ vec3 c; float ga=0.0; if(gbox.z>0.0){ vec2 gq=(vW-gbox.xy)/gbox.zw; if(gq.x>0.0&&gq.x<1.0&&gq.y>0.0&&gq.y<1.0){ vec4 gt=texture2D(gmap,vec2(gq.x,1.0-gq.y)); c=gt.rgb; ga=gt.a; } } if(ga<0.995){ vec3 m0=texture2D(map,vUv).rgb; c=ga>0.0?mix(m0,c,ga):m0; } float k=smoothstep(70.0,4.0,vD); if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); } if(gmul!=vec3(1.0)){ float gw=smoothstep(0.02,0.12,c.g-max(c.r,c.b)); c=mix(c,c*gmul,gw); } gl_FragColor=vec4(c,1.0);
      #include <fog_fragment>
      }`, fog: true
  });
  GMATS.push(m); if (COURSE_TINT && TINT.cur) m.uniforms.gmul.value.copy(TINT.cur); m.uniforms.map.value = map; m.uniforms.detail.value = DETAIL; m.uniforms.uvScale.value.set(scale, scale); if (scale === 1 && GREENTEX) { m.uniforms.gmap.value = GREENTEX.tex; m.uniforms.gbox.value.copy(GREENTEX.box); } return m;
}
// the green + fringe get their own hi-res painting (the course map is only ~5.5 px/yd): ~21 px/yd, drawn over the course in the ground shader
const GREEN_STYLE = 'BC'; // A stripes · B checkerboard + sticker rim · C crown glow, mower rings, stitched fringe ('' = off)
function greenTex() { const it = greenTexG(false); for (;;) { const r = it.next(); if (r.done) return r.value; } } /* all at once */
const GREEN_SLICE = { grain: 100, rows: 3 }; /* sd626 (Neil's v625 tablet ?prof: greenTexG slices up to 29 ms; on his v626 medium tablet its swing-frame steps came with 23-43 ms of browser time after): in a background build the green's painting pauses at more of its own draw boundaries: after the mower rings, every grain dabs of the fine grain (was 250), every rows rows of the turned checkerboard (was 7; each pause drops and re-applies the very same rotation, as CHECKER_RESET), and between its two inked outlines and after the last. Only where the slices end changes: the same draws in the same order (hashed per hole against v626). null = as v626 */
const CHECKER_PAUSE = false; /* perf555 (proposal 3, Neil 11-23 'try all 3 and measure them'): in a background build the green texture's turned checkerboard (28 rows of 28 squares) also pauses every 7 rows, so its slice is split in four. perf548 found a pause there moved two pixels of OslerBrook 1's green by one level (of 255): measured per hole before it's kept. Measured (4x CPU): the green's longest step 65->30 ms on Augusta 13, 42->28 on Augusta 1, 42->32 on Hunt 9, no change elsewhere; +5-18 ms of work per green; OslerBrook 1's green 2 pixels 1 level apart, the other 8 sample greens identical. Off until Neil decides. false = as v555 */
function* greenTexG(ck) { if (GREEN_WORKER && ck && GREEN_STYLE && mapwOn() && !(BOOT_JOB && BOOT_ASYNC && !BOOT_ASYNC.green)) /* (BOOT_ASYNC.green false: a boot build's green painted here, as v868's) */ { const r = yield* greenTexW(); if (r) return r; } return yield* greenTexG0(ck); } /* GREEN_WORKER: the worker's green, or (null) painted here as before */
function* greenTexW() { /* GREEN_WORKER: the same box and size as greenTexG0's, the same painting written down for the map worker; its pixels go up from the worker's buffer (mapStripsD) */
  if (!(MAP_DIRECT && MAP_STRIPS && renderer.capabilities.isWebGL2)) return null; const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const S = 1024, ppy = S / Math.max(u1 - u0, v1 - v0), W = Math.ceil((u1 - u0) * ppy), H = Math.ceil((v1 - v0) * ppy), mx = renderer.capabilities.maxTextureSize; if (!(W > 0 && H > 0 && W <= mx && H <= mx)) return null;
  const ph = yield* MAPW.paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true }); if (!ph || !ph.__direct || ph.width !== W || ph.height !== H) return null;
  const tex = new THREE.CanvasTexture(ph); tex.anisotropy = Math.min(4, maxAniso); return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) }; } /* (as greenTexG0's texture: same sampling, flip and no premultiply, uploaded by upload()'s MAP_DIRECT path) */
function* greenTexG0(ck, wcv = null, wg = null) { if (!GREEN_STYLE) return null; /* (GREEN_WORKER: wcv / wg, the worker's canvas stand-in and recording context) */ const S4 = BUILD_SLICE4 && ck && S4_BG; /* (BUILD_SLICE4) */ /* (per hole: HOLESYS sets GREENTEX before the ground's material is made). BUILD_CHUNK3 (ck): rasterized and handed back a slice at a time */
  const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const S = 1024, ppy = S / Math.max(u1 - u0, v1 - v0), cv = wcv || document.createElement('canvas'); if (!wcv) { cv.width = Math.ceil((u1 - u0) * ppy); cv.height = Math.ceil((v1 - v0) * ppy); } /* (GREEN_WORKER: the stand-in is already that size) */
  const g = wg || cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined), R = rng(21), X = u => (u - u0) * ppy, Y = v => (v1 - v) * ppy; /* COURSE_CPU */
  const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); };
  const ink = (pts, lw, a, j = .25) => { for (let pass = 0; pass < 2; pass++) { g.beginPath(); const jj = (pass ? 1.6 : .5) * j * ppy; pts.forEach((p, i) => { const x = X(p[0]) + (R() - .5) * jj, y = Y(p[1]) + (R() - .5) * jj; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.lineWidth = (pass ? lw * .55 : lw) * ppy; g.strokeStyle = `rgba(29,42,26,${pass ? a * .45 : a})`; g.lineJoin = 'round'; g.stroke(); } };
  const FR = elPts(FRINGE, 160), GR = elPts(GREEN, 160), gc = GREEN.c, GRs = k => GREEN.sm ? elPts(GREEN, 0, k) : elPts(Object.assign({}, GREEN, { rx: GREEN.rx * k, ry: GREEN.ry * k }), 160);
  const st = GREEN_STYLE;
  // fringe collar
  path(FR); g.fillStyle = '#8fd255'; g.fill(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
  g.save(); path(FR); g.clip();
  if (st.includes('A')) { g.beginPath(); for (let i = 0; i < 2600; i++) { const x = R() * cv.width, y = R() * cv.height, a = -1.05 + (R() - .5) * .4, l = (.25 + R() * .3) * ppy; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.22)'; g.lineWidth = .06 * ppy; g.stroke(); }
  if (st.includes('B') && !st.includes('C')) { for (let i = 0; i < 2200; i++) { g.fillStyle = R() < .5 ? 'rgba(40,110,40,.22)' : 'rgba(220,255,170,.25)'; g.beginPath(); g.arc(R() * cv.width, R() * cv.height, (.05 + R() * .07) * ppy, 0, 7); g.fill(); if (ck && i % 550 === 549) yield flushCv(cv); } }
  if (st.includes('C')) { g.beginPath(); for (let i = 0; i < 200; i++) { const th = i / 200 * Math.PI * 2, a = GREEN.sm ? AUGD.ring11[i] : elPts(Object.assign({}, FRINGE, { rx: GREEN.rx + 1.1, ry: GREEN.ry + 1.1 }), 200)[i]; const dx = a[0] - gc[0], dy = a[1] - gc[1], L = Math.hypot(dx, dy); g.moveTo(X(a[0] - dx / L * .45), Y(a[1] - dy / L * .45)); g.lineTo(X(a[0] + dx / L * .6), Y(a[1] + dy / L * .6)); } g.strokeStyle = 'rgba(40,110,40,.35)'; g.lineWidth = .1 * ppy; g.lineCap = 'round'; g.stroke(); }
  g.restore();
  if (ck) yield flushCv(cv);
  // putting surface
  path(GR);
  if (st.includes('C')) { const gg = g.createRadialGradient(X(gc[0]), Y(gc[1]), 0, X(gc[0]), Y(gc[1]), GREEN.ry * 1.3 * ppy); gg.addColorStop(0, '#bdf283'); gg.addColorStop(1, '#9bdd60'); g.fillStyle = gg; } else g.fillStyle = '#a9ea6d';
  g.fill(); g.save(); path(GR); g.clip(); if (S4) yield flushCv(cv); /* BUILD_SLICE4 */
  if (st.includes('A')) { g.translate(X(gc[0]), Y(gc[1])); g.rotate(-.6); const w = 2.3 * ppy; for (let k = -20; k < 20; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.11)' : 'rgba(40,120,40,.07)'; g.fillRect(k * w, -60 * ppy, w, 120 * ppy); } g.setTransform(1, 0, 0, 1, 0, 0); }
  if (S4) yield flushCv(cv); /* BUILD_SLICE4 */ if (st.includes('B')) { g.translate(X(gc[0]), Y(gc[1])); g.rotate(.5); const w = 2.6 * ppy; for (let a = -14; a < 14; a++) { if (S4 && CHECKER_PAUSE && a > -14 && (a + 14) % 7 === 0) yield flushCv(cv); /* CHECKER_PAUSE */ else if (S4 && CHECKER_RESET && a > -14 && (a + 14) % (GREEN_SLICE ? GREEN_SLICE.rows : 7) === 0) { g.setTransform(1, 0, 0, 1, 0, 0); yield flushCv(cv); g.translate(X(gc[0]), Y(gc[1])); g.rotate(.5); } /* CHECKER_RESET */ for (let b = -14; b < 14; b++) { const t = ((a + b) % 2 + 2) % 2, u = (a % 2 + 2) % 2; g.fillStyle = t ? (u ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.06)') : (u ? 'rgba(40,120,40,.06)' : 'rgba(40,120,40,.02)'); g.fillRect(a * w, b * w, w, w); } } g.setTransform(1, 0, 0, 1, 0, 0); } /* (BUILD_SLICE4: no pause inside the turned checkerboard: one there moved two pixels by one level on OslerBrook 1's green; CHECKER_PAUSE tries it) */
  if (S4) yield flushCv(cv); /* BUILD_SLICE4 */ if (st.includes('C')) { for (let k = .1; k < 1; k += .085) { path(GRs(k)); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = .14 * ppy; g.stroke(); } } if (S4 && GREEN_SLICE) yield flushCv(cv); /* GREEN_SLICE */
  // fine grain so it never looks flat up close
  for (let i = 0; i < 2500; i++) { g.fillStyle = R() < .5 ? 'rgba(40,120,40,.06)' : 'rgba(255,255,255,.07)'; g.fillRect(R() * cv.width, R() * cv.height, .12 * ppy, .12 * ppy); if (ck && i % (S4 ? (GREEN_SLICE ? GREEN_SLICE.grain : 250) : 625) === (S4 ? (GREEN_SLICE ? GREEN_SLICE.grain : 250) - 1 : 624)) yield flushCv(cv); }
  g.restore();
  if (st !== 'A') { path(GRs(.965)); g.strokeStyle = 'rgba(255,252,235,.55)'; g.lineWidth = .16 * ppy; g.stroke(); } // sticker rim highlight
  if (st.includes('C')) { path(GRs(1.075)); g.setLineDash([.35 * ppy, .35 * ppy]); g.strokeStyle = 'rgba(29,42,26,.3)'; g.lineWidth = .08 * ppy; g.stroke(); g.setLineDash([]); }
  if (ck) yield flushCv(cv);
  ink(FR, .2, .4); if (S4 && GREEN_SLICE) yield flushCv(cv); /* GREEN_SLICE */ ink(GR, .34, .85); if (ck) { if (S4 && GREEN_SLICE) yield flushCv(cv); else flushCv(cv); }
  if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead && AUGD.water) { g.save(); g.globalCompositeOperation = 'destination-out'; for (const q of AUGD.water) { g.beginPath(); q.P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fill(); } g.restore(); } /* LAB bulkhead: no fringe over the water */
  if (LAB_GREEN_SAND && AUGD && AUGD.GSAND) for (const P of AUGD.GSAND) { const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), grow = k => P.map(([u, v]) => [c[0] + (u - c[0]) * k, c[1] + (v - c[1]) * k]); path(grow(1.45)); g.fillStyle = '#8fd255'; g.fill(); path(grow(1.45)); g.strokeStyle = 'rgba(29,42,26,.3)'; g.lineWidth = .08 * ppy; g.stroke(); path(P); g.fillStyle = '#f3e6c1'; g.fill(); g.save(); path(P); g.clip(); for (let i = 0; i < 300; i++) { g.fillStyle = R() < .5 ? 'rgba(190,160,110,.25)' : 'rgba(255,250,235,.4)'; g.fillRect(X(c[0]) + (R() - .5) * 12 * ppy, Y(c[1]) + (R() - .5) * 12 * ppy, .15 * ppy, .15 * ppy); } g.restore(); ink(P, .26, .8); } /* LAB_GREEN_SAND: the green's own art shows its middle bunker, with a collar */
  if (wg) return null; /* GREEN_WORKER: written down only; greenTexW makes the texture */
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = Math.min(4, maxAniso); // on the green only the green art is read (the course map under it is skipped): no extra cost
  return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) };
}
function* courseSteps() { /* the hole's painted map, then the ground it's draped on */
courseTex = new THREE.CanvasTexture(LAB_POST_SLICE ? yield* labPostPaintG(yield* paintCourseSteps(BUILD_CHUNK2)) : labPostPaint(yield* paintCourseSteps(BUILD_CHUNK2))); /* LAB_POST_SLICE */ courseTex.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; /* ANISO_CAP */ if (TEX_FREE) courseTex.onUpdate = texFree;
const course = new THREE.Mesh(new THREE.PlaneGeometry(MAP.U1 - MAP.U0, MAP.V1 - MAP.V0), groundMat(courseTex, 1));
course.rotation.x = -Math.PI / 2; course.position.set((MAP.U0 + MAP.U1) / 2, 0, -(MAP.V0 + MAP.V1) / 2); HS.add(course);
yield* terrainSteps(course); }
const TERRAIN_TA = true; /* perf571 (intro GC pauses): the ground tiles' grids are built straight into typed arrays, the same numbers in the same order as THREE.PlaneGeometry
   (which first fills four plain arrays, ~45 MB of short-lived garbage per intro, then copies them). The tiles' vertices, normals, uvs and triangles are byte-identical.
   Measured: a Hunt tile and its half-detail twin 1.2 ms -> 0.1-0.3 ms to make (desktop, 1x; ~9 ms less per hole build, more on Augusta's bigger grids); a few % fewer young GCs in the intro. false = as v571 */
function planeTA(w, h, gx, gy) { /* TERRAIN_TA: THREE.PlaneGeometry(w, h, gx, gy) (r128), its arithmetic as three's */
  const g = new THREE.BufferGeometry(); g.type = 'PlaneGeometry'; g.parameters = { width: w, height: h, widthSegments: gx, heightSegments: gy };
  const r = w / 2, s = h / 2, a = Math.floor(gx), o = Math.floor(gy), l = a + 1, c = o + 1, sx = w / a, sy = h / o, P = new Float32Array(l * c * 3), N = new Float32Array(l * c * 3), U = new Float32Array(l * c * 2); let k = 0;
  for (let t = 0; t < c; t++) { const e = t * sy - s; for (let n = 0; n < l; n++, k++) { P[3 * k] = n * sx - r; P[3 * k + 1] = -e; N[3 * k + 2] = 1; U[2 * k] = n / a; U[2 * k + 1] = 1 - t / o; } }
  const I = new (l * c - 1 > 65535 ? Uint32Array : Uint16Array)(a * o * 6); k = 0;
  for (let t = 0; t < o; t++) for (let e = 0; e < a; e++) { const n0 = e + l * t, n1 = e + l * (t + 1), n2 = e + 1 + l * (t + 1), n3 = e + 1 + l * t; I[k++] = n0; I[k++] = n1; I[k++] = n3; I[k++] = n1; I[k++] = n2; I[k++] = n3; }
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return g; }
const TERR_HOT = true; /* perf573 (pass 3), as BDH_HOT: the ground tiles' per-vertex loops (heights, then each tile's position, uv and normal) ran in the body of a generator, which the browser never optimises, so the numbers in them became new objects. They now run in plain functions with the same yields: the same arithmetic in the same order (tile hashes identical, h/terrproof.js, h/buildproof.js). Measured (h/gent.js, in-page A/B): a hole's ground build allocates 17-24% less (11.5 -> 9.5 MB Hunt 1, 11.6 -> 8.9 Augusta 1, 9.4 -> 7.1 OslerBrook 1); time about the same. false = as v574 */
function* terrainSteps(course) { // the painted course on the terrain, as 4x7 tiles of the same 160x280 grid: the camera's frustum skips tiles it can't see
  const NU = AUGD ? AUGD.MESH.NU : 160, NV = AUGD ? AUGD.MESH.NV : 280, Wd = MAP.U1 - MAP.U0, Hd = MAP.V1 - MAP.V0, du = Wd / NU, dv = Hd / NV, hgt = new Float32Array((NU + 1) * (NV + 1));
  const hRow = TERR_HOT ? j => { for (let i = 0; i <= NU; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); } : null; /* TERR_HOT: one row of heights, as the loop below */
  for (let j = 0; j <= NV; j++) { if (hRow && TERR_COLS) { for (let i0 = 0; i0 <= NU; i0 += TERR_COLS) { if (i0) yield; const i1 = Math.min(NU, i0 + TERR_COLS - 1); for (let i = i0; i <= i1; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); } } /* TERR_COLS */ else if (hRow) hRow(j); else for (let i = 0; i <= NU; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); if (TERR_ROW1 || (BUILD_CHUNK2 ? j % 2 === 1 : j % 8 === 7)) yield; } /* TERR_ROW1 */ if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead) labSawDrop(hgt, NU, NV, du, dv); if (PV_POT && AUGD && AUGD.LAB && AUGD.LAB.pots) { pvPotDrop(hgt, NU, NV, du, dv); pvPotMesh(course.material); } /* PV_POT */ if (PV_DIG && AUGD && AUGD.LAB && AUGD.LAB.dig) { pvDigDrop(hgt, NU, NV, du, dv); if (PV_DIG1) pvDigMeshOne(course.material); else pvDigMesh(course.material); } /* PV_DIG */ /* LAB bulkhead: the drawn mesh drops under the turf cap */
  const H = (i, j) => hgt[clamp(j, 0, NV) * (NU + 1) + clamp(i, 0, NU)];
  const TU = AUGD ? AUGD.MESH.TU : 2, TV = AUGD ? AUGD.MESH.TV : 4, su = NU / TU, sv = NV / TV;
  HS.remove(course); course.geometry.dispose();
  for (let tj = 0; tj < TV; tj++) for (let ti = 0; ti < TU; ti++) {
    const tu = MAP.U0 + (ti + .5) * su * du, tv = MAP.V0 + (tj + .5) * sv * dv; let fine = null;
    for (const half of GROUND_LOD ? [0, 1] : [0]) { /* GROUND_LOD: the tile, then its half-resolution twin */
    const geo = new (TERRAIN_TA ? planeTA : THREE.PlaneGeometry)(su * du, sv * dv, half ? Math.ceil(su / 2) : su, half ? Math.ceil(sv / 2) : sv), pa = geo.attributes.position, uv = geo.attributes.uv, nm = geo.attributes.normal;
    const vRun = TERR_HOT ? (k0, k1) => { for (let k = k0; k < k1; k++) { /* TERR_HOT: vertices k0..k1-1, exactly the loop below */
      const i = ti * su + Math.round((pa.getX(k) + su * du / 2) / du), j = tj * sv + Math.round((pa.getY(k) + sv * dv / 2) / dv);
      pa.setZ(k, H(i, j)); uv.setXY(k, i / NU, j / NV);
      const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * du), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * dv), l = Math.hypot(gx, gy, 1); nm.setXYZ(k, -gx / l, -gy / l, 1 / l); } } : null;
    if (vRun) { const KV = SLICE_MORE ? 2048 : 4096; /* (SLICE_MORE: 2048 vertices a slice) */ for (let k0 = 0; k0 < pa.count; k0 += KV) { const k1 = Math.min(pa.count, k0 + KV); vRun(k0, k1); if (BUILD_CHUNK2 && k1 === k0 + KV) yield; } } /* (a yield after every 4096th vertex, as below) */
    else for (let k = 0; k < pa.count; k++) {
      const i = ti * su + Math.round((pa.getX(k) + su * du / 2) / du), j = tj * sv + Math.round((pa.getY(k) + sv * dv / 2) / dv);
      pa.setZ(k, H(i, j)); uv.setXY(k, i / NU, j / NV);
      const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * du), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * dv), l = Math.hypot(gx, gy, 1); nm.setXYZ(k, -gx / l, -gy / l, 1 / l);
      if (BUILD_CHUNK2 && k % 4096 === 4095) yield; /* (the tile isn't in the scene yet) */
    }
    geo.computeBoundingSphere(); yield;
    const m = new THREE.Mesh(geo, course.material); m.rotation.x = -Math.PI / 2; m.position.set(tu, 0, -tv); m.userData.courseTile = true; if (AUGD) m.renderOrder = -2; HS.add(m);
    if (GROUND_SKIRT && GROUND_LOD) { const ed = [ti > 0, ti < TU - 1, tj > 0, tj < TV - 1]; let D = 0; /* how far a skirt must hang: the steepest step between neighbouring grid points along its edges (a bound on where the half-detail twin's edge can sit) */
      const e1 = (i0, j0, di, dj, n) => { for (let k = 0; k <= n; k++) { const i = i0 + di * k, j = j0 + dj * k; D = Math.max(D, Math.abs(H(i + di, j + dj) - H(i, j)), Math.abs(H(i - di, j - dj) - H(i, j))); } };
      if (ed[0]) e1(ti * su, tj * sv, 0, 1, sv); if (ed[1]) e1((ti + 1) * su, tj * sv, 0, 1, sv); if (ed[2]) e1(ti * su, tj * sv, 1, 0, su); if (ed[3]) e1(ti * su, (tj + 1) * sv, 1, 0, su);
      const sk = skirtGeo(geo, ed, .3 + D * 1.5); if (sk) { const s = new THREE.Mesh(sk, course.material); s.userData.skirt = true; if (AUGD) s.renderOrder = -2; m.add(s); } }
    if (!half) fine = m; else { m.visible = false; const GT = { fine, coarse: m, c: new THREE.Vector3(tu, geo.boundingSphere.center.z, -tv), r: Math.hypot(su * du, sv * dv) / 2, m: 1, set: false }; (HS.ud.gtiles || (HS.ud.gtiles = [])).push(GT);
      if (GROUND_MORPH) { /* GROUND_MORPH: each full-detail vertex also carries the height the half-detail twin's surface has under it (its triangle, interpolated), so the full tile can start out exactly the twin's shape and ease into its own */
        const fg = fine.geometry, fp = fg.attributes.position, cq = geo.attributes.position, P = geo.parameters, gx = P.widthSegments, gy = P.heightSegments, W = P.width, Hh = P.height, sw = W / gx, sh = Hh / gy, g1 = gx + 1, hcA = new Float32Array(fp.count);
        for (let k = 0; k < fp.count; k++) { const fx = (fp.getX(k) + W / 2) / sw, fy = (Hh / 2 - fp.getY(k)) / sh, ix = Math.min(gx - 1, Math.max(0, Math.floor(fx))), iy = Math.min(gy - 1, Math.max(0, Math.floor(fy))), sx = fx - ix, ty = fy - iy;
          const ha = cq.getZ(ix + g1 * iy), hb = cq.getZ(ix + g1 * (iy + 1)), hq = cq.getZ(ix + 1 + g1 * (iy + 1)), hd = cq.getZ(ix + 1 + g1 * iy); /* (PlaneGeometry's cell: faces a-b-d and b-c-d) */
          hcA[k] = sx + ty <= 1 ? ha + sx * (hd - ha) + ty * (hb - ha) : hq + (1 - sx) * (hb - hq) + (1 - ty) * (hd - hq); if (BUILD_CHUNK2 && k % (SLICE_MORE ? 2048 : 4096) === (SLICE_MORE ? 2047 : 4095)) yield; }
        fg.setAttribute('hc', new THREE.BufferAttribute(hcA, 1));
        fine.onBeforeRender = (r, sc, ca, g, mat) => { if (GT.m < 1 && mat.uniforms && mat.uniforms.morph) { mat.uniforms.morph.value = GT.m; mat.uniformsNeedUpdate = true; GT.set = true; } };
        fine.onAfterRender = (r, sc, ca, g, mat) => { if (GT.set) { mat.uniforms.morph.value = 1; mat.uniformsNeedUpdate = true; GT.set = false; } }; } } }
  }
}
function skirtGeo(geo, ed, D) { /* GROUND_SKIRT: a strip hanging down from a ground tile's inner edges (ed: left, right, bottom, top), lit and coloured as the edge it hangs from */
  const P = geo.parameters, gx = P.widthSegments, gy = P.heightSegments, pa = geo.attributes.position, uv = geo.attributes.uv, nm = geo.attributes.normal, pos = [], uvs = [], nms = [], idx = []; let n = 0;
  const lists = [[ed[0], k => k * (gx + 1), gy, -1, 0], [ed[1], k => k * (gx + 1) + gx, gy, 1, 0], [ed[2], k => gy * (gx + 1) + k, gx, 0, -1], [ed[3], k => k, gx, 0, 1]]; /* (row 0 is the tile's top edge, +y) */
  for (const [on, at, cnt, ox, oy] of lists) { if (!on) continue;
    for (let k = 0; k < cnt; k++) { const a = at(k), b = at(k + 1), base = n;
      for (const [v, dz] of [[a, 0], [b, 0], [a, -D], [b, -D]]) { pos.push(pa.getX(v), pa.getY(v), pa.getZ(v) + dz); uvs.push(uv.getX(v), uv.getY(v)); nms.push(nm.getX(v), nm.getY(v), nm.getZ(v)); n++; }
      const bx = pa.getX(b) - pa.getX(a), by = pa.getY(b) - pa.getY(a), out = (by * -D) * ox - (bx * -D) * oy; /* (b - a) x (a' - a), against the outward side: front faces outward */
      if (out > 0) idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); else idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3); } }
  if (!n) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nms, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; }
const NORM_SLICE = 6000; /* sd626 (Neil's v625 tablet ?prof: buildOuterG slices up to 10 ms; at 4x CPU here its last step, the land rings' normals (three's computeVertexNormals over ~25k triangles) with the mesh, was up to 53 ms): in a background build those normals are worked out by normG below, three r128's computeVertexNormals + normalizeNormals line for line (the same Vector3 calls in the same order: the same floats), this many triangles (then vertices) a slice. 0 = three's, in one go, as v626 */
function normRun(P, I, A, i0, i1, v) { /* NORM_SLICE: triangles i0..i1-1 (index positions, step 3), exactly three's loop */ const [pA, pB, pC, nA, nB, nC, cb, ab] = v;
  for (let i = i0; i < i1; i += 3) { const vA = I.getX(i + 0), vB = I.getX(i + 1), vC = I.getX(i + 2); pA.fromBufferAttribute(P, vA); pB.fromBufferAttribute(P, vB); pC.fromBufferAttribute(P, vC); cb.subVectors(pC, pB); ab.subVectors(pA, pB); cb.cross(ab);
    nA.fromBufferAttribute(A, vA); nB.fromBufferAttribute(A, vB); nC.fromBufferAttribute(A, vC); nA.add(cb); nB.add(cb); nC.add(cb); A.setXYZ(vA, nA.x, nA.y, nA.z); A.setXYZ(vB, nB.x, nB.y, nB.z); A.setXYZ(vC, nC.x, nC.y, nC.z); } }
function normFix(A, i0, i1, v) { for (let i = i0; i < i1; i++) { v.fromBufferAttribute(A, i); v.normalize(); A.setXYZ(i, v.x, v.y, v.z); } } /* (normalizeNormals' loop) */
function* normG(g, N) { /* NORM_SLICE: g.computeVertexNormals() for an indexed geometry, N triangles a slice */
  const I = g.index, P = g.getAttribute('position'); if (!I || !P) { g.computeVertexNormals(); return; } let A = g.getAttribute('normal');
  if (A === undefined) { A = new THREE.BufferAttribute(new Float32Array(P.count * 3), 3); g.setAttribute('normal', A); } else for (let i = 0, il = A.count; i < il; i++) A.setXYZ(i, 0, 0, 0);
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < I.count; i += N * 3) { normRun(P, I, A, i, Math.min(I.count, i + N * 3), v); yield; }
  for (let i = 0; i < A.count; i += N * 2) { normFix(A, i, Math.min(A.count, i + N * 2), v[0]); yield; } A.needsUpdate = true; }
function buildOuter() { const it = buildOuterG(false); while (!it.next().done); } /* all at once */
function* buildOuterG(ck) { /* the land round the painted map (per hole). BUILD_SLICE4 (ck): handed back a few rings at a time (the same numbers) */
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(9);
  g.fillStyle = '#5fa23d'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,110,40,${.05 + R() * .06})`; g.beginPath(); g.arc(R() * 256, R() * 256, 10 + R() * 30, 0, 7); g.fill(); }
  g.beginPath(); for (let i = 0; i < 500; i++) { const x = R() * 256, y = R() * 256; g.moveTo(x, y); g.lineTo(x + 3, y - 5); } g.strokeStyle = 'rgba(25,75,25,.25)'; g.lineWidth = 1.2; g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; /* ANISO_CAP (Neil 11-22): the land round the course at 4x too */
  if (AUGD) { /* Augusta: the land runs on past the painted map in rings, carrying the lidar ground out and easing it to one level far off (no bluff, no lake) */
    const u0 = MAP.U0 + .4, u1 = MAP.U1 - .4, v0 = MAP.V0 + .4, v1 = MAP.V1 - .4, base = [], side = (a, b, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 3)); for (let i = 0; i < k; i++) base.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k, n[0], n[1]]); };
    const corner = (p, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; base.push([p[0], p[1], Math.cos(a), Math.sin(a)]); } }; /* walked anticlockwise; each corner fans its normal round a quarter turn */
    corner([u0, v0], -Math.PI); side([u0, v0], [u1, v0], [0, -1]); corner([u1, v0], -Math.PI / 2); side([u1, v0], [u1, v1], [1, 0]); corner([u1, v1], 0); side([u1, v1], [u0, v1], [0, 1]); corner([u0, v1], Math.PI / 2); side([u0, v1], [u0, v0], [-1, 0]);
    const eh = base.map(([u, v]) => groundHeight(u, v)), far = eh.slice().sort((a, b) => a - b)[eh.length >> 1]; AUGD.hFar = far;
    const K = AUGD.lake, D = K ? [0, 3, 8, 16, 28, 45, 70, 110, 150, 190, 230, 270, 310, 350, 400, 450, 520, 600, 700, 1200, 2000] /* the Hunt: closer rings out to where the land breaks off at the bluff */ : [0, 3, 8, 16, 28, 45, 70, 110, 170, 260, 420, 700, 1200, 2000], n = base.length, pos = new Float32Array(n * D.length * 3), uv = new Float32Array(n * D.length * 2), idx = []; let lo = 1e9;
    const CO = CID === 'hunt' && HOLE ? coastFor(HOLE.n) : null; let _ch = null; /* HUNT_COAST_ON: the Hunt's land from the lidar, the face under its strip */ if (ck) yield; const ring = (d, r) => base.forEach(([u, v, nu, nv], i) => { const pu = u + nu * d, pv = v + nv * d, hl = lerp(AUGD.hAt(pu, pv), far, smooth(20, 380, d)), ks = K ? K.s(pu, pv) : -1e9, h = r ? (CO && (_ch = coastRingH(CO, pu, pv, d, hl)) != null) ? _ch : (AUGD.bluff && AUGD.bluff.past(pu, pv) > 23 && (!K || ks > -60) ? Math.min(hl, AUGD.bluff.lakeY - .8) : LAKE_OPT === 'D' ? (ks > -12 ? lerp(hl, (AUGD.bluff ? AUGD.bluff.lakeY : K.y) - 2, Math.min(1, (ks + 12) / 60)) : hl) : ks > 0 ? lerp(hl, (AUGD.bluff ? AUGD.bluff.lakeY : K.y) - 2, Math.min(1, ks / 110)) : hl) : eh[i], /* past a bluff's beach: under the lake. The Hunt's lake line: the land falls away from the lip in a straight bank (linear in yards past the lip, so the waterline runs straight across the rings) */ y = h - .06 - Math.min(d, 6) * .01, k = r * n + i; lo = Math.min(lo, y); pos.set([pu, y, -pv], k * 3); uv.set([pu, pv], k * 2); }); if (ck) for (let r = 0; r < D.length; r++) { ring(D[r], r); if (RING_EACH || r % 3 === 2) yield; } else D.forEach(ring); /* BUILD_SLICE4 */
    for (let r = 0; r < D.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, e = b + n; idx.push(a, e, b, a, c, e); } /* wound to face up */
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(pos, 3)); og.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); og.setIndex(idx); if (ck) yield; if (ck && NORM_SLICE) yield* normG(og, NORM_SLICE); else og.computeVertexNormals(); og.computeBoundingSphere(); /* NORM_SLICE */
    const outer = new THREE.Mesh(og, groundMat(t, 1 / 36)); if (NO_DOMES && !K) outer.material.fog = false; /* NO_DOMES: plain grass out to the horizon (the haze turned the far land into a pale band the domes used to hide) */ outer.userData.sky = { y: lo, half: 1900, x: (u0 + u1) / 2, z: -(v0 + v1) / 2 }; if (LAB_RIVBACK && AUGD.LAB && AUGD.LAB.backdrop) labRivBackdrop(); /* LAB_RIVBACK */ if (LAB_CLUB && AUGD.LAB && AUGD.LAB.clubhouse) labClub(); /* LAB_CLUB */ HS.ud.outer = outer; HS.add(outer); if (LAB_BACKDROP && AUGD.LAB && (AUGD.LAB.canopyRing || AUGD.LAB.clubhouseCard)) labBackdrop(outer); /* LAB_BACKDROP */ return; }
  const osh = new THREE.Shape(); osh.moveTo(-1900, -1900); osh.lineTo(bluffU(-40) + .5, -1900); for (let v = -40; v <= 390; v += 5) osh.lineTo(bluffU(v) + .5, v); osh.lineTo(bluffU(390) + .5, 1600); osh.lineTo(-1900, 1600); osh.closePath(); /* the land: ends at the edge of the bluff */
  const outer = new THREE.Mesh(new THREE.ShapeGeometry(osh), groundMat(t, 1 / 36)); if (NO_DOMES) outer.material.fog = false; /* (NO_DOMES, as above) */ outer.rotation.x = -Math.PI / 2; outer.position.set(0, -0.8, 0); HS.ud.outer = outer; HS.add(outer);
}
/* ---- culled instancing: one InstancedMesh per kind (same draw calls as before), but each frame the camera moves only the
   instances inside the view are packed to the front and drawn. What you can see is drawn exactly as before. ---- */
let CULL = [];
/* the hole on screen's (each hole scene has its own: HS.cull) */ const CULL_FAST = true;
/* perf810: updateCull's per-instance view test inlined on a flat copy of the six planes (three's own sum, in its order), and the fly-over's draw-limit factor read once a pass instead of once an instance (FLY.on is a getter): the same instances drawn, in the same order. false = as v810 */ __SP._cPL = () => (new Float64Array(24));
let _cFk = 1;
__SP._cf = () => (new THREE.Frustum());
__SP._cmx = () => (new THREE.Matrix4());
__SP._csp = () => (new THREE.Sphere());
__SP._ck = () => (new Float64Array(17).fill(NaN));
let _cPT = null;
__SP._cb = () => (new THREE.Vector3(1e9, 0, 0));
__SP._blk = () => (new Set());
const VAO_OWN = true; /* perf-coniferous: each culled instanced group draws through its own geometry wrapper (the same attribute and index objects, so the same GPU buffers) and so gets its own VAO: groups that share a mesh and a shader (the crown kinds, their inks, Coniferous's mounds and caps) no longer re-point one VAO back and forth every draw. Same buffers, draws and order. false = as v868 */
function vaoGeo(g) { if (!VAO_OWN || !g || !g.isBufferGeometry) return g; const w = new THREE.BufferGeometry(); for (const k in g.attributes) w.setAttribute(k, g.attributes[k]); if (g.index) w.setIndex(g.index); for (const r of g.groups) w.addGroup(r.start, r.count, r.materialIndex); w.drawRange.start = g.drawRange.start; w.drawRange.count = g.drawRange.count; w.boundingSphere = g.boundingSphere; w.boundingBox = g.boundingBox; w.userData = g.userData; w.name = g.name; w.__src = g; return w; } /* VAO_OWN */
const STATIC_CULL = true; /* STATIC_CULL (Neil 14 Dec, r151's instance bounds on r128): a hole's static instanced groups (OB stakes, labStakes, Peach National's domes and their ink, the lab fence, the practice hole's range balls) are hidden while wholly off screen: one bounding sphere per group (every instance's), tested when the camera, projection or hole changes. The same pixels (an ink shell's INK_MIN push is in its sphere). false = as v0.13 (drawn every frame) */
const SCL = { L: null, K: null, f: null, pm: null, m: null, v: null, s: null, b: null, kI: NaN }; /* STATIC_CULL: the hole list last tested, the camera / projection it was tested with, scratch */
function scReg(...os) { /* STATIC_CULL: groups that never move, registered on the hole being built (HS.sc); a material that moves vertices (other than the ink push) is left drawn always */
  if (!STATIC_CULL || !HS) return; for (const o of os) { if (!o || !o.isMesh || !o.geometry || !o.geometry.attributes.position) continue; const m = o.material, ink = m === inkMat || m === inkMatI; if (Array.isArray(m) || m.isShaderMaterial || (!ink && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile)) continue;
    (HS.sc || (HS.sc = [])).push({ o, ink, c: new Float64Array(4), mw: new Float64Array(16).fill(NaN), iv: -1, n: -1, gs: null }); } }
function scSph(e) { /* STATIC_CULL: the group's sphere (world): every instance's mesh sphere, through its instance and world matrices */
  const o = e.o, g = o.geometry, T = THREE; o.updateWorldMatrix(true, false); if (!e.gs) { const p = g.attributes.position, b = new T.Box3().setFromBufferAttribute(p), c = b.getCenter(new T.Vector3()), v = new T.Vector3(); let r = 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.distanceToSquared(c); if (d > r) r = d; } e.gs = new T.Sphere(c, Math.sqrt(r)); } /* (the mesh's own sphere, as three's computeBoundingSphere, made here: the geometry is left as it was) */
  const W = o.matrixWorld, C = e.c; e.mw.set(W.elements); if (!o.isInstancedMesh) { SCL.s.copy(e.gs).applyMatrix4(W); C[0] = SCL.s.center.x; C[1] = SCL.s.center.y; C[2] = SCL.s.center.z; C[3] = SCL.s.radius; return; }
  const a = o.instanceMatrix.array, n = o.count, P = new Float64Array(n * 4), M = SCL.m, v = SCL.v; e.iv = o.instanceMatrix.version; e.n = n; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) { M.fromArray(a, i * 16).premultiply(W); v.copy(e.gs.center).applyMatrix4(M); const r = e.gs.radius * M.getMaxScaleOnAxis(), j = i * 4; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; P[j + 3] = r; if (v.x - r < x0) x0 = v.x - r; if (v.y - r < y0) y0 = v.y - r; if (v.z - r < z0) z0 = v.z - r; if (v.x + r > x1) x1 = v.x + r; if (v.y + r > y1) y1 = v.y + r; if (v.z + r > z1) z1 = v.z + r; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; let R = n ? 0 : -1; for (let j = 0; j < n * 4; j += 4) { const d = Math.sqrt((P[j] - cx) ** 2 + (P[j + 1] - cy) ** 2 + (P[j + 2] - cz) ** 2) + P[j + 3]; if (d > R) R = d; } C[0] = cx; C[1] = cy; C[2] = cz; C[3] = R; }
function scPass() { /* STATIC_CULL: each registered group of the hole on screen shown only when its sphere can be in view (first thing in updateCull: the camera's matrices as this frame draws them) */
  const L = HS && HS.sc; if (!L || !L.length) return; const T = THREE; if (!SCL.f) { SCL.f = new T.Frustum(); SCL.pm = new T.Matrix4(); SCL.m = new T.Matrix4(); SCL.v = new T.Vector3(); SCL.s = new T.Sphere(); SCL.K = new Float64Array(32).fill(NaN); }
  const cw = camera.matrixWorld.elements, pj = camera.projectionMatrix.elements, K = SCL.K, kI = INK_MIN ? INKU.uInkMin.value * INKU.uPxView.value : 0; let same = SCL.L === L && SCL.kI === kI; SCL.L = L; SCL.kI = kI; /* (kI: the ink shells' push per yd of depth, INK_MIN) */
  for (let i = 0; i < 16; i++) { if (K[i] !== cw[i]) { same = false; K[i] = cw[i]; } if (K[16 + i] !== pj[i]) { same = false; K[16 + i] = pj[i]; } }
  if (!same) { SCL.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); SCL.f.setFromProjectionMatrix(SCL.pm); } const cp = camera.position, S = SCL.s;
  for (const e of L) { const o = e.o; let ch = !!o.isInstancedMesh && (o.instanceMatrix.version !== e.iv || o.count !== e.n); if (!ch) { const w = o.matrixWorld.elements, mw = e.mw; for (let i = 0; i < 16; i++) if (w[i] !== mw[i]) { ch = true; break; } } /* (moved after all: its sphere again) */
    if (ch) scSph(e); else if (same) continue; const C = e.c; if (!(C[3] >= 0)) continue; /* (no instances: left as it is) */
    const d = Math.sqrt((C[0] - cp.x) ** 2 + (C[1] - cp.y) ** 2 + (C[2] - cp.z) ** 2); S.center.set(C[0], C[1], C[2]); S.radius = C[3] * 1.001 + .01 + (e.ink && kI > 0 ? kI * (d + C[3]) * 1.5 : 0); /* (an ink shell pushed out by INK_MIN: at most kI x its depth, with room to spare) */
    const vis = SCL.f.intersectsSphere(S); if (o.visible !== vis) o.visible = vis; } }
function cullInst(geo, mat, items, opt = {}) { // items: { p: Vector3 (world), m: Matrix4, c?: Color, r: radius }
  mat = inkFor(mat, true); /* INK_INST */
  const n = items.length, m = new THREE.InstancedMesh(vaoGeo(geo), mat, n), o = opt.off || { x: 0, y: 0, z: 0 };
  const all = new Float32Array(n * 16), cols = items.length && items[0].c ? new Float32Array(n * 3) : null, sph = new Float32Array(n * 4), tid = new Int32Array(n).fill(-1);
  items.forEach((it, i) => { it.m.toArray(all, i * 16); m.setMatrixAt(i, it.m); if (cols) { it.c.toArray(cols, i * 3); m.setColorAt(i, it.c); } sph[i * 4] = it.p.x + o.x; sph[i * 4 + 1] = it.p.y + o.y; sph[i * 4 + 2] = it.p.z + o.z; sph[i * 4 + 3] = it.r; if (it.tid != null) tid[i] = it.tid; });
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (m.instanceColor) m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  if (opt.off) m.position.copy(opt.off); if (opt.ud) Object.assign(m.userData, opt.ud);
  const C = { m, all, cols, sph, tid, n, far: opt.hideBeyond || 1e9, farA: opt.farA || null, /* (PV_MOP1: a draw limit per instance, opt.far the largest) */ lead: null, vl: null, nv: 0, fm: null, fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, crown: !!(opt.lod && opt.lod.userData.crown) };
  { const P = HS.cull[HS.cull.length - 1], L = P && (P.lead || P); /* a twin (an ink hull, a blossom cap): same instance centres as the mesh before it, so it shares that mesh's visible list (radius: the larger of the two, so it can only draw more, never less) */
    if (L && L.n === n && L.far === C.far && !!L.m.userData.tuft === !!m.userData.tuft) { let same = true; for (let i = 0; i < n * 4 && same; i += 4) same = sph[i] === L.sph[i] && sph[i + 1] === L.sph[i + 1] && sph[i + 2] === L.sph[i + 2] && tid[i >> 2] === L.tid[i >> 2];
      if (same) { for (let i = 3; i < n * 4; i += 4) L.sph[i] = Math.max(L.sph[i], sph[i]); C.lead = L; L.cc = null; /* (CULL_CELLS: the lead's radii grew: its cells are made again) */ } } }
  if (opt.lod) { const f = new THREE.InstancedMesh(vaoGeo(opt.lod), mat, n); f.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (cols) { f.setColorAt(0, new THREE.Color()); f.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    f.count = 0; f.visible = false; if (opt.off) f.position.copy(opt.off); if (opt.ud) Object.assign(f.userData, opt.ud); C.fm = f; C.fpi = new Int32Array(n).fill(-1); } /* "far trees: simple": the same instances, far off, in a simpler mesh */
  if (FLY_CROWN_PX && C.crown) { if (C.lead && C.lead.crs) C.crs = C.lead.crs; else { const a = C.crs = new Float32Array(n); for (let i = 0; i < n; i++) { const e = all.subarray(i * 16, i * 16 + 16); a[i] = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); } } } /* FLY_CROWN_PX: each lump's half-size */
  if (TERRAIN_OCC) occInst(C, geo, opt.lod, o); /* TERRAIN_OCC */
  HS.cull.push(C); HS.add(m); if (C.fm) HS.add(C.fm); if (GROW_GPU && FAR_GROW && MOCK_FIXED_SLOTS && C.far < 1e9 && !C.fm) growOn(C); /* GROW_GPU */ if (LOD_FADE && C.fm && MOCK_FIXED_SLOTS) { C.lp1 = lfPool(m, n); C.lp2 = lfPool(C.fm, n); const gt = g => g.drawRange.count !== Infinity ? g.drawRange.count / 3 : (g.index ? g.index.count : g.attributes.position.count) / 3; C.lfc = gt(m.geometry) + gt(C.fm.geometry); } /* LOD_FADE (MOCK_FIXED_SLOTS's pass) */ return m;
}
/* TERRAIN_OCC (perf526): trees wholly hidden behind the ground are not drawn. Swiftshader shades every fragment it rasterizes, hidden or not (no early depth reject: a full-screen
   quad drawn first leaves the frame time unchanged), and the bluff woods of the Hunt 1 and 9 (hundreds of pines on the slope below the lip, out of sight from the tee) cost
   ~20% of those frames. A strict test, so the picture is the same pixel for pixel: the ground is bounded from below per 3-yd cell (the lowest corner of every drawn tile
   triangle touching it, fine and coarse twins both); once the camera has held still, a horizon is built round it (cells -> the steepest ground slope per sliver of bearing and
   distance; only the slivers some instance needs, a slice a frame), and an instance is dropped only when its whole bounding sphere (the mesh, its ink hull and its far mesh)
   lies below that horizon, behind ground nearer than it, with a 0.3 yd margin. Only ground nearer than the first seam between a fine and a coarse GROUND_LOD tile counts (their edges don't
   match: a sight line can slip under the ground through that crack). Only plain toon / ink meshes (no shader that moves vertices); camera inside the map and above
   the ground. While the camera moves nothing changes from before. false = as v526 */
const TERRAIN_OCC = true;
__SP.OCC = () => ({ NB: 1024, R0: 1.5, LR: Math.log(1.05), K: 0, CW: 3, M: .3, st: 0, go: false, it: null, gi: null, cull: null, u: 0, v: 0, y: 0, b0: 0, b1: 0, dh: 0, HB: null, need: null, needC: null });
__SP.$525059dd = () => { OCC.K = Math.ceil(Math.log(4000 / OCC.R0) / OCC.LR) + 1;
};
__SP._om = () => (new THREE.Matrix4());
__SP._ov = () => (new THREE.Vector3());
const occPA = (x, y) => y >= 0 ? (x >= 0 ? y / (x + y) : 1 - x / (y - x)) : (x < 0 ? 2 - y / (-x - y) : 3 + x / (x - y)); /* a pseudo-angle (0..4, monotonic in bearing): bins without trig */
function occInst(C, geo, lod, off) { /* the instances' bounding spheres in the hole, kept on the lead (a twin and the far mesh widen them) */
  const L = C.lead || C, mt = C.m.material, ok = !C.m.userData.tuft && !mt.transparent && mt.depthTest && mt.depthFunc === THREE.LessEqualDepth && ((mt.isMeshToonMaterial && mt.onBeforeCompile === THREE.Material.prototype.onBeforeCompile) || mt === inkMat || mt === inkMatI); /* (inkMatI: INK_INST) */
  C.oo = [off.x, off.y, off.z]; L.occOK = L.occOK !== false && ok; if (!L.occOK) { L.os = null; return; } const S = L.os || (L.os = new Float32Array(L.n * 4));
  for (const g of lod ? [geo, lod] : [geo]) { if (!g.boundingSphere) g.computeBoundingSphere(); const gs = g.boundingSphere;
    for (let i = 0; i < C.n; i++) { _om.fromArray(C.all, i * 16); _ov.copy(gs.center).applyMatrix4(_om); const x = _ov.x + off.x, y = _ov.y + off.y, z = _ov.z + off.z, r = gs.radius * _om.getMaxScaleOnAxis(), j = i * 4;
      if (!(S[j + 3] > 0)) { S[j] = x; S[j + 1] = y; S[j + 2] = z; S[j + 3] = r; continue; }
      const dx = x - S[j], dy = y - S[j + 1], dz = z - S[j + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), r0 = S[j + 3]; if (d + r <= r0) continue; if (d + r0 <= r) { S[j] = x; S[j + 1] = y; S[j + 2] = z; S[j + 3] = r; continue; }
      const R = (d + r0 + r) / 2, t = (R - r0) / d; S[j] += dx * t; S[j + 1] += dy * t; S[j + 2] += dz * t; S[j + 3] = R * 1.001 + .01; } } }
function* occGridG(grp) { /* the ground's lower (and upper) bound per cell, from every tile triangle (built on the hole's first still frames, a slice a frame: the hole build is untouched) */
  if (!grp) return null; const tiles = []; grp.traverse(o => { if (o.userData.courseTile) tiles.push(o); }); if (!tiles.length) return null;
  for (const t of tiles) { const m = t.material; if (t.parent !== grp || m.transparent || !m.depthWrite || !m.depthTest || m.side !== THREE.FrontSide || m.colorWrite === false) return null; } /* only opaque, depth-writing, one-sided ground right in the hole group */
  let U0 = 1e9, U1 = -1e9, V0 = 1e9, V1 = -1e9; const W = [];
  for (const t of tiles) { t.updateMatrix(); const P = t.geometry.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { if (i % 2000 === 1999) yield; _ov.fromBufferAttribute(P, i).applyMatrix4(t.matrix); A[i * 3] = _ov.x; A[i * 3 + 1] = _ov.y; A[i * 3 + 2] = -_ov.z; if (_ov.x < U0) U0 = _ov.x; if (_ov.x > U1) U1 = _ov.x; if (-_ov.z < V0) V0 = -_ov.z; if (-_ov.z > V1) V1 = -_ov.z; } W.push(A); yield; }
  const CW = OCC.CW, NU = Math.floor((U1 - U0) / CW), NV = Math.floor((V1 - V0) / CW), cmin = new Float32Array(NU * NV).fill(Infinity), cmax = new Float32Array(NU * NV).fill(-Infinity); yield;
  for (let q = 0; q < tiles.length; q++) { const A = W[q], I = tiles[q].geometry.index.array;
    for (let f = 0; f < I.length; f += 3) { const i0 = I[f] * 3, i1 = I[f + 1] * 3, i2 = I[f + 2] * 3, h0 = Math.min(A[i0 + 1], A[i1 + 1], A[i2 + 1]), h1 = Math.max(A[i0 + 1], A[i1 + 1], A[i2 + 1]);
      const ca = Math.max(0, Math.floor((Math.min(A[i0], A[i1], A[i2]) - U0) / CW)), cb = Math.min(NU - 1, Math.floor((Math.max(A[i0], A[i1], A[i2]) - U0) / CW)), ra = Math.max(0, Math.floor((Math.min(A[i0 + 2], A[i1 + 2], A[i2 + 2]) - V0) / CW)), rb = Math.min(NV - 1, Math.floor((Math.max(A[i0 + 2], A[i1 + 2], A[i2 + 2]) - V0) / CW));
      for (let cj = ra; cj <= rb; cj++) for (let ci = ca; ci <= cb; ci++) { const k = cj * NU + ci; if (h0 < cmin[k]) cmin[k] = h0; if (h1 > cmax[k]) cmax[k] = h1; }
      if (f % 4500 === 4497) yield; } }
  const T = [], byPos = new Map(); for (const t of tiles) { const k = t.position.x.toFixed(2) + ',' + t.position.z.toFixed(2), w = t.geometry.parameters.width / 2, h = t.geometry.parameters.height / 2; let e = byPos.get(k); /* the tiles (each with its GROUND_LOD twin): where a fine one meets a coarse one their edges don't match (cracks) */
    if (!e) { e = { u0: t.position.x - w, u1: t.position.x + w, v0: -t.position.z - h, v1: -t.position.z + h, m: [] }; byPos.set(k, e); T.push(e); } e.m.push(t); }
  return { U0, V0, NU, NV, cmin, cmax, T };
}
function occSeams(g) { /* per bin, the distance to the nearest seam between tiles drawn at different detail (a crack a sight line could slip under the ground through): only ground nearer than that counts */
  const DS = OCC.DS || (OCC.DS = new Float32Array(OCC.NB)), NB = OCC.NB, bw = 4 / NB, T = g.T; DS.fill(1e9);
  for (const e of T) { let k = 0; for (let i = 0; i < e.m.length; i++) if (e.m[i].visible) k |= 1 << i; e.k = k; if (!k) return false; } /* a tile not drawn at all: no culling */
  for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) { const A = T[a], B = T[b]; if (A.k === B.k) continue; let x0, x1, y0, y1;
    if (Math.abs(A.u1 - B.u0) < .05 || Math.abs(B.u1 - A.u0) < .05) { x0 = x1 = Math.abs(A.u1 - B.u0) < .05 ? A.u1 : A.u0; y0 = Math.max(A.v0, B.v0); y1 = Math.min(A.v1, B.v1); }
    else if (Math.abs(A.v1 - B.v0) < .05 || Math.abs(B.v1 - A.v0) < .05) { y0 = y1 = Math.abs(A.v1 - B.v0) < .05 ? A.v1 : A.v0; x0 = Math.max(A.u0, B.u0); x1 = Math.min(A.u1, B.u1); } else continue;
    if (y1 < y0 - .05 || x1 < x0 - .05) continue; x0 -= OCC.u + .1; x1 -= OCC.u - .1; y0 -= OCC.v + .1; y1 -= OCC.v - .1; /* (relative to the camera, a little longer) */
    const ex = x0 > 0 ? x0 : x1 < 0 ? -x1 : 0, ey = y0 > 0 ? y0 : y1 < 0 ? -y1 : 0, dm = Math.sqrt(ex * ex + ey * ey); if (dm < 1) return false; /* the camera on a seam: no culling */
    const pc = occPA((x0 + x1) / 2, (y0 + y1) / 2); let lo = 9, hi = -9; for (const [px, py] of [[x0, y0], [x1, y1]]) { let d = occPA(px, py) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d; }
    for (let q = Math.floor((pc + lo) / bw); q <= Math.floor((pc + hi) / bw); q++) { const bb = ((q % NB) + NB) % NB; if (dm < DS[bb]) DS[bb] = dm; } }
  return true;
}
function occSpan(x, y, z, r) { /* the bins a sphere's bearings span, from the camera */ const du = x - OCC.u, dv = -z - OCC.v, dh2 = du * du + dv * dv; if (dh2 <= (r + .5) * (r + .5)) return false;
  const dh = Math.sqrt(dh2), s = r / dh, c = Math.sqrt(1 - s * s), pc = occPA(du, dv); let p1 = occPA(du * c - dv * s, dv * c + du * s) - pc, p2 = occPA(du * c + dv * s, dv * c - du * s) - pc;
  if (p1 > 2) p1 -= 4; else if (p1 < -2) p1 += 4; if (p2 > 2) p2 -= 4; else if (p2 < -2) p2 += 4; const bw = 4 / OCC.NB; OCC.b0 = Math.floor((pc + Math.min(p1, p2)) / bw); OCC.b1 = Math.floor((pc + Math.max(p1, p2)) / bw); OCC.dh = dh; return true; }
function occHid(S, j) { /* the whole sphere below the horizon of nearer ground, in every bin it spans */
  const r = S[j + 3]; if (!occSpan(S[j], S[j + 1], S[j + 2], r)) return false; const dh = OCC.dh, dy = S[j + 1] - OCC.y, d2 = dh * dh + dy * dy - r * r; if (d2 <= 0) return false;
  const ta = dy / dh, tb = r / Math.sqrt(d2), den = 1 - ta * tb; if (den <= 0) return false; const te = (ta + tb) / den, dn = dh - r - .5; if (dn < OCC.R0) return false; /* te: tan of the sphere's top elevation */
  const NB = OCC.NB, K = OCC.K, HB = OCC.HB, k = Math.min(K - 1, Math.floor(Math.log(dn / OCC.R0) / OCC.LR)); for (let b = OCC.b0; b <= OCC.b1; b++) { const bb = ((b % NB) + NB) % NB; if (!(HB[bb * K + k] > te)) return false; } return true; }
function* occHorizonG(g) { /* the horizon round a still camera: per bin and distance ring, the steepest slope up to nearer ground that covers the whole bin */
  const cp = camera.position, cu = cp.x, cv = -cp.z, cy = cp.y, CW = OCC.CW, NB = OCC.NB, K = OCC.K, NU = g.NU, NV = g.NV, grp = CULL[0].m.parent;
  if (!grp || grp.parent !== scene || grp.position.lengthSq() || grp.quaternion.w !== 1 || grp.scale.x !== 1 || grp.scale.y !== 1 || grp.scale.z !== 1) return false; for (const C of CULL) if (C.m.parent !== grp || (C.oo && (C.m.position.x !== C.oo[0] || C.m.position.y !== C.oo[1] || C.m.position.z !== C.oo[2])) || C.m.quaternion.w !== 1 || C.m.scale.x !== 1 || C.m.scale.y !== 1 || C.m.scale.z !== 1) return false; /* every kind right in that group, unrotated (the spheres are its offset + instance matrices) */
  const ci0 = Math.floor((cu - g.U0) / CW), cj0 = Math.floor((cv - g.V0) / CW); if (!(ci0 >= 1 && cj0 >= 1 && ci0 <= NU - 2 && cj0 <= NV - 2)) return false; /* inside the map: every sight line to a cell runs over drawn ground */
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (!(cy > g.cmax[(cj0 + dj) * NU + ci0 + di] + .05)) return false; /* above the ground */
  OCC.u = cu; OCC.v = cv; OCC.y = cy; const need = OCC.need || (OCC.need = new Uint8Array(NB)), needC = OCC.needC || (OCC.needC = new Int32Array(NB + 1)), HB = OCC.HB || (OCC.HB = new Float32Array(NB * K)); need.fill(0); let nn = 0;
  let nq = 0; for (const C of CULL) { if (C.lead || !C.os || !C.vl) continue; const S = C.os; for (let q = 0; q < C.nv; q++) { if (++nq % 1000 === 0) yield; const j = C.vl[q] * 4; if (!occSpan(S[j], S[j + 1], S[j + 2], S[j + 3])) continue; for (let b = OCC.b0; b <= OCC.b1; b++) { const bb = ((b % NB) + NB) % NB; if (!need[bb]) { need[bb] = 1; nn++; } } } }
  if (!nn || !occSeams(g)) return false; const DS = OCC.DS; needC[0] = 0; for (let b = 0; b < NB; b++) needC[b + 1] = needC[b] + need[b]; HB.fill(-1e9); const bw = 4 / NB, cmin = g.cmin; yield;
  for (let cj = 0; cj < NV; cj++) { const y0 = g.V0 + cj * CW - cv, y1 = y0 + CW, ey = y0 > 0 ? y0 : y1 < 0 ? -y1 : 0;
    for (let ci = 0; ci < NU; ci++) { const h = cmin[cj * NU + ci]; if (!(h < 1e9)) continue; const x0 = g.U0 + ci * CW - cu, x1 = x0 + CW, ex = x0 > 0 ? x0 : x1 < 0 ? -x1 : 0, tn2 = ex * ex + ey * ey; if (tn2 < 1) continue;
      const pc = occPA(x0 + CW / 2, y0 + CW / 2); let lo = 9, hi = -9, d;
      d = occPA(x0, y0) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x1, y0) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x0, y1) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x1, y1) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      const bs = Math.ceil((pc + lo) / bw), be = Math.floor((pc + hi) / bw) - 1; if (be < bs) continue; /* the bins wholly inside the cell's bearings */
      let any = false; if (bs >= 0 && be < NB) any = needC[be + 1] > needC[bs]; else for (let b = bs; b <= be && !any; b++) any = need[((b % NB) + NB) % NB] === 1; if (!any) continue;
      const tf = Math.sqrt(Math.max(x0 * x0, x1 * x1) + Math.max(y0 * y0, y1 * y1)), hl = h - OCC.M - cy, sl = hl / (hl < 0 ? Math.sqrt(tn2) : tf); /* the slope a sight line must stay under to meet ground in this cell */
      let kf = Math.ceil(Math.log(tf / OCC.R0) / OCC.LR); if (kf < 0) kf = 0; if (kf >= K) continue;
      for (let b = bs; b <= be; b++) { const bb = b < 0 ? b + NB : b >= NB ? b - NB : b; if (!need[bb] || tf > DS[bb]) continue; const q = bb * K + kf; if (sl > HB[q]) HB[q] = sl; } }
    if (cj % 4 === 3) yield; }
  for (let b = 0; b < NB; b++) { if (b % 128 === 127) yield; if (!need[b]) continue; let m = -1e9; for (let k = 0; k < K; k++) { const q = b * K + k; if (HB[q] > m) m = HB[q]; HB[q] = m; } }
  return true;
}
function occTick() { /* a still frame: a slice of the hole's ground bounds (once a hole), then of the horizon; true on the frame after it is ready (cull again with it: the cull gets a frame to itself) */
  if (OCC.go) { OCC.go = false; return true; } if (OCC.st >= 2) return false; if (OCC.cull !== CULL) { OCC.cull = CULL; OCC.gi = null; OCC.it = null; OCC.st = 0; }
  const t0 = performance.now(); /* about 2 ms of it a frame */
  while (!CULL.occG) { if (!OCC.gi) OCC.gi = occGridG(CULL.length && CULL[0].m.parent); const r = OCC.gi.next(); if (r.done) { CULL.occG = r.value || 'none'; OCC.gi = null; } else if (performance.now() - t0 > 2) return false; }
  if (CULL.occG === 'none') { OCC.st = 3; return false; }
  for (;;) { if (!OCC.it) OCC.it = occHorizonG(CULL.occG); const r = OCC.it.next(); if (r.done) { OCC.it = null; OCC.st = r.value ? 2 : 3; OCC.go = OCC.st === 2; return false; } if (performance.now() - t0 > 2) return false; }
}
const HOME_FULL = true; /* HOME_FULL (Neil 3 Dec 17:17, the home screen's background fly-over: "I see trees come in and out too much ... could we maybe not do that"): past 120 yd from the camera every tree (crown, trunk, azalea) swapped to its simple far shape (FARLOD), and the home camera never stops moving, so 220-580 trees a 42 s loop changed shape in view (the in-game fly-over already kept its crowns full: FAR_CROWN 'fly'). Now nothing swaps while the home screen is up: measured +1% triangles on all three courses. false = as v797 */
const FAR_CROWN = 'fly'; /* Neil (11-18 18:54-18:55): "try distant tree tops off for now" / "actually only off for fly over". During a hole's fly-over, tree crowns (broadleaf, loblolly, the Ontario pines' needle pads) are drawn full at every distance; the rest of the time crowns beyond 120 yd use the simple mesh as before. Far trunks, far azaleas and their ink cut, far bushes and the ground LOD stay simple throughout. Cost during the fly-over: Augusta 8 peaks at ~440k triangles (from ~295k), the Hunt 9 ~310k (from ~255k). true = simple always (as v446), false = full always */
const FAR_TRUNK = true; /* Augusta 8 lightening, option 2 (preview for Neil 11-18): with "far trees: simple", trunks and branches beyond 120 yd are drawn as a 4-sided open tube (8 tris, not 28) and without their ink outline. false = as v437 */
const AZ_INK_CUT = 200; /* option 3: the far azalea domes' ink outline is dropped beyond this many yd (0 = never, as v437) */
const INTRO_NO_SNAP = true; /* Neil 11-23 (the intro on a slow phone): the home view's still is no longer taken in the intro's opening beat (a full draw, a read-back and a JPEG: 0.1-0.5 s on a slow phone, the rays standing still); the still is only a stand-in for a course whose first hole isn't built yet, and every course's first hole is now built under the loader, so it is taken at the fly-over's own sky dip as before. Nothing on screen changes (false = as v556) */
const HOME_PR = 1.5; /* (Neil 30 Nov 18:15: 'try 1.5x instead of 1.25x, still 30fps'; was 1.25) */ /* Neil 30 Nov 10:49: "let's go back to 1.25x on the homescreen flyovers" (1.5 in v707 and v710-v712, 1.25 in v708-v709; .75 v684-v706); held at the device's cap (GLMAX) */ /* Neil 11-29 22:57: "Let's try 0.75 on home screen" (with INK_MIN keeping the outlines solid). 21:00: back to 1x (lower if the play resolution has stepped down) after trying .75 in v677 */ /* Neil 11-23 (swiping the golfer picker choppy on a slow phone): the 3D fly-over behind the home screen is drawn at 1 device pixel per CSS pixel (was 1.25: 36% fewer pixels; 0.9 in v559); the menu itself stays crisp, and the game goes back to its full resolution on Play (1.25 = as v558) */
const OSL_HASH_FIX = true; /* see the room-link check near the end: #osler is OslerBrook, not a room (false = as v548) */
const WAY_UNDER = 4; /* Neil 11-22: a round 4 or more under par says "Way under par!" (0 = always "Under par!", v546) */
const GROUND_SKIRT = false; /* Neil 11-22: where a full-detail ground tile meets a half-detail one their edges don't quite match, and a hairline crack showed what's under the ground; each tile's inner edges now carry a short skirt hanging down (its own edge's colour and light), which closes the crack. Out of sight everywhere else (false = as v546) */
const OB_SPLIT2 = 4; /* Neil 11-27 ('probably ok'): in a background build (the next hole while you play), the Hunt's out-of-bounds hatching (one stroke of faint parallel lines, 100-170 ms at 4x on Hunt 3 and 7) is drawn as this many strokes with a pause between: not pixel-identical, but the lines never touch, so about 1% of the area's pixels move by 1 shade in 255 (invisible). 0 = one stroke, as v606 */
const GROUND_MORPH = { band: 20 }; /* Neil 11-25 ('in the Augusta 1 flyover, about 10-15% in, a bit of the fairway line shifts left; happens in the home screen background too'): that was a ground tile swapping from its half-detail twin to full detail (GROUND_LOD) as the camera came within 120 yd: the twin's flatter in-between heights put the painted fairway edge a touch elsewhere, so it jumped. Now the swap happens at 140 yd with the full tile shaped exactly like its twin (each vertex at the twin's height under it), and it eases into its own heights as the camera comes from 140 to 120 yd: no jump, and full detail from 120 yd in, as before (a few more full tiles drawn between 120 and 140 yd). null = as v594 */
const GROUND_LOD = 120; /* option 4: course ground tiles whose nearest edge is beyond this many yd are drawn from a half-resolution twin (a quarter of the triangles). 0 = off, as v437 */
const FAR_DEFAULT = true; /* far trees simple by default for everyone (Neil, 14 Nov: can't tell the difference); tapping the fps meter still turns it off. false = back to off unless chosen */
const AZALEA_FAR = true; /* Neil (11-17 07:08): "Azaleas yes, same as trees" (perf3): with "far trees: simple" on (the default), flowering bushes beyond the same 120 yd are drawn with a 72-tri dome instead of 210 (mound, blossom cap and ink). false = every bush at full detail, as before */
const SAY_DODGE = true; /* Neil 17 Nov (v404): "on long putts your character's speech bubble covers the hole ... maybe we just don't have the player talk when it's that situation": putting, if the hole is (or the putting view settles) under the bubble, the golfer doesn't say the line (one already up goes). Other shots unchanged. false = they always talk, as v403 */
const ROUND_HOME_DIRECT = true; /* Neil 17 Nov (v403): Home on the finished-round scorecard goes straight home (the round is over: no "your score won't be kept" ask). false = it asks, as v402 */
const FAR_ALWAYS = true; /* Neil (11-18 12:24): the fps-meter toggle doesn't need to exist: far trees (crowns, trunks, azaleas) are always simple, whatever a device saved before; tapping the meter does nothing. false = as v438 */
const FAR_CROWN7 = true; /* perf571 (Neil: 'C if we can prove it helps'): the far crown mesh (crowns, and the broadleaf/bush lumps that share it, beyond FARLOD's 120 yd) is a 7x5 sphere instead of 8x6, the same lumps: Augusta 8's tee 326k -> 276k triangles.
   Measured (swiftshader, in-page A/B, 6 alternating rounds, GPU proxy): Augusta 8 tee -6.4/-7.9% (desktop 1440 -10.6%), aim -3.3/-7.8%; Augusta 1 tee -5.2%, aim -6.1%; Augusta 13 tee -1.2%, aim -9.8%;
   Hunt 1 tee/aim -5.8/-5.9%; OslerBrook 1 tee -8.4%; vertex work -5..-32% everywhere. Far crowns' silhouettes a touch lumpier. false = the 8x6 mesh, as v571 */
__SP.FARLOD = () => ({ on: FAR_ALWAYS || !!store.get('farSimple', FAR_DEFAULT), d2: 120 * 120, noteT: 0 }); /* "far trees: simple" (tap the fps meter): tree crowns beyond 120 yd from the camera drawn with a simpler mesh. Off unless chosen; kept per device */
__SP.$c4772591 = () => { $('#perf').addEventListener('click', () => { if (FAR_ALWAYS) return; FARLOD.on = !FARLOD.on; store.set('farSimple', FARLOD.on); _ck.fill(NaN); FARLOD.noteT = performance.now() + 1500; $('#perf').textContent = FARLOD.on ? 'far trees: simple' : 'far trees: full'; });
};
const FAR_GROW = true; /* Neil (11-18 11:29, OslerBrook 2's fly-over): "The little trees on the right appear as the flyover is going". Ground cover with a draw limit (the wet meadow's reeds and cattails at 220 yd, fescue and reed clumps at 170, grass tufts at 70-102) popped in whole when the camera came within range. Now, over the last fifth of that range (at least 20 yd), each one is drawn scaled down, so it grows in instead of popping. false = as v435 */
const FLY_FAR = 2.5; /* Neil (11-18 11:39): still saw them appear. During a hole's fly-over (the drone sees the whole hole from up high) ground cover is drawn out to 2.5x its usual distance (OslerBrook 2's cattails 550 yd, fescue clumps 425), so anything still coming in is tiny and far off, and grows in (FAR_GROW). Each is a 2-6 triangle card: ~19k on OslerBrook 2, the most of any hole. 1 = as v436 */
const GROW_GPU = true; /* GROW_GPU (perf2 agent; Neil approved 12 Dec): FAR_GROW's grow-in scale is worked out in the vertex shader (a copy of the group's material, per hole) from the instance's centre, radius and draw limit (per-slot attributes aGc / aGf, written only when a slot changes hands), instead of a scaled matrix rewritten and uploaded for every instance in the grow band on every pass (Peach National 1 fly-over: most of the frame's buffer uploads). The same scale formula; matrices untouched. false = as before */
const FADE_K = { value: 1 }; /* FLY_FAR: the ground cover's shader distance fade (tufts 85 -> 45 yd, fescue 100 -> 55, OslerBrook's reeds 170/220 -> 50 less) stretched by this; FLY_FAR during a fly-over, else 1 */
const GHOST_LINE = { near: 45 };
__SP._gho = () => (new Set());
__SP.GHOST_MAT = () => (new THREE.MeshBasicMaterial({ color: 0x2f6b28, transparent: true, opacity: .28, depthWrite: false }));
__SP.$e90177c3 = () => { SHARED.add(GHOST_MAT);
}; /* Neil (11-20, design option 4B): deep in the trees the yellow tracer was cut off by crowns. Any crown within 45 yd of the ball that covers the tracer (in the swing view or the aim view) is drawn see-through: a faint green ghost with no ink outline, so the line reads through it and you still see where the tree is. Trunks stay; the tree you're about to hit stays solid (so you can see why the line is red). null = as v474 */
const GHOST_GROW = true; /* PR #19 (bug hunt): a ghost crown mesh grows to fit (it had 64 slots, and ghosted crowns past the 64th weren't drawn at all); the shared geometry and material stay, only the instance buffer is remade. false = fixed 64, as v496 */
const FLY_NO_HIDE = true; /* the same report: during the hole's fly-over no tree steps aside for the line to the ball on the tee (the drone isn't looking at it; on its way back trees ahead of it were vanishing and reappearing). Only a crown the camera is actually inside still steps aside. false = as v435 */
const CULL_ZOOM = true; /* pf591 (Neil, tablet: low frame rate pulling back on the club): the backswing's push-in (the view narrows a little as you pull) changed the projection every frame (and turned the camera a hair, keeping the ball framed), and updateCull took that as a moving camera: it threw away TERRAIN_OCC's horizon (so every tree hidden behind the ground was drawn again for the whole pull, ~20% of the Hunt 1 tee frame) and redid the trees-in-the-way and see-through-crown tests for every tree each frame. Neither depends on the zoom or on which way the camera faces, only on where it is (and the ball, the tracer, the view), and those stay put through the pull. Now such a frame redoes just the on-screen test, with the horizon and the steps-aside / see-through trees kept (a tree turning into view where the horizon wasn't worked out is simply drawn, as before). The trees that drop out are wholly behind the ground: the same picture. false = as v591 */
__SP._cz = () => (new Float64Array(26));
let _czT = null;
function cullZoomOnly(same, save) { /* CULL_ZOOM: true when nothing but the zoom and the way the camera faces changed since the last full pass (its own copy of what that pass read: where the camera is, the ball, the tree you'll hit, the tracer key, the view); save = a full pass is running: remember them */
  const e = camera.matrixWorld.elements, b = ball.position, v = [b.x, b.y, b.z, updateCull.gk || 0, G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3, G.aimT, FLY.on ? 1 : 0, MENU.on ? 1 : 0];
  if (save) { for (let i = 12; i < 15; i++) _cz[i] = e[i]; for (let i = 0; i < 8; i++) _cz[16 + i] = v[i]; _czT = PLAN_TREE; _cz[25] = 1; return false; }
  if (same || !_cz[25] || _czT !== PLAN_TREE || G.view !== 'swing' || FLY.on || MENU.on) return false;
  for (let i = 12; i < 15; i++) if (_cz[i] !== e[i]) return false; for (let i = 3; i < 8; i++) if (_cz[16 + i] !== v[i]) return false; const bx = v[0] - _cz[16], by = v[1] - _cz[17], bz = v[2] - _cz[18]; return bx * bx + by * by + bz * bz <= 1e-4; } /* (the ball: within updateCull's own 1 cm) */
/* CULL_CELLS (gp611, real-play fps): every frame the camera moves (the swing's pull, the flight, the glide back, the aim view), updateCull tested every instance of every
   instanced group (trees, crowns, hulls, tufts, reeds: thousands on Augusta) against the view and its draw limit, one by one. Now each group's instances are also kept in
   coarse ground cells (built once, from the same centres and radii); a cell wholly outside the view, or wholly past the group's draw limit, rejects its instances without
   testing each one. Only provably hidden cells are skipped (each cell's sphere holds all its instances' spheres, with a margin), the rest are tested exactly as before, in
   the same order, so the drawn list (and every instance buffer) is the same. See-through (GHOST_LINE) copies are still collected from skipped cells. false = as v611 */
const CULL_CELLS = true;
/* CULL_HOIST (gp611): the tree-in-the-way test (AIM_TREES) built its sight lines' end points afresh for every tree near the camera, every moving frame (two small arrays,
   and in the aim view the target and its ground height looked up again per tree). They are the same for every tree in a pass, so they are made once per pass (the first
   tree that needs them) and shared: the same points, tested in the same order. false = as v611 */
const CULL_HOIST = true;
/* EMPTY_SKIP (gp611): some instanced groups carry an ink-outline twin whose far (simple) mesh has an empty geometry (0 indices: far trees are drawn without the ink hull). three.js still ran its
   per-draw set-up for it every frame (program, uniforms, state) before finding nothing to draw. Such a twin is now left out of the draw list; it never drew a pixel. false = as v611 */
const EMPTY_SKIP = true;
function geoEmpty(g) { const ix = g.index, p = g.attributes.position; return (ix ? ix.count === 0 : !p || p.count === 0) || g.drawRange.count === 0; } /* EMPTY_SKIP: what three.js itself returns early on */
/* CELL_NUMKEY (perfaudit 11-30): cullCells keyed each instance's ground cell by a string ("x,z"), one string per instance, the first time a group is culled: the first frames of every
   new hole (20 ms of one frame at 4x CPU, Augusta 2). The key is now one number (x * 2^22 + z, exact for any cell index under a million; beyond that the string as before):
   the same cells, numbered in the same order, so every cull is the same. false = as v726 */
const CELL_NUMKEY = true;
const CULL_INSIDE = true; /* perf-peachpal (Neil 7 Dec, per-frame CPU on Peach and Palisade): updateCull already tests each ground cell's sphere against the view (CULL_CELLS) to skip cells wholly outside it; a cell whose sphere is wholly inside all six planes (with CULL_CELLS' margins) now also skips the per-instance six-plane test for its instances, which could only pass. The same instances drawn, in the same order. false = as v868 */
const LF_NOALLOC = true;
/* perf-peachpal: lfPick (LOD_FADE) made a 3-element array for every instance it looked at, every pass (~2,000 a fly-over frame): now one shared constant. Same values. false = as v868 */ const LF_LD = [0, 2, 1];
const CULL_LIST = true; /* perf-peachpal: with some ground cells wholly out of view (CULL_CELLS), updateCull still walked every instance of the group to skip theirs (7,016 instances a Peach fly-over frame, ~2/3 of them skipped one at a time). It now walks only the instances of the cells in view (each cell's own list, made with its cells), then puts the drawn list back in index order: the same instances drawn in the same order. (A see-through GHOST_LINE pass, which keeps some out-of-view crowns, walks them all as before.) false = as v868 */
function cullIter(C, RJ) { /* CULL_LIST: the instances of the cells not rejected this pass */
  const cc = C.cc; if (!cc.cs) { const k = cc.k, of = cc.of, n = C.n, cs = new Int32Array(k + 1), ci = new Int32Array(n); for (let i = 0; i < n; i++) cs[of[i] + 1]++; for (let c = 0; c < k; c++) cs[c + 1] += cs[c]; const w = cs.slice(0, k); for (let i = 0; i < n; i++) ci[w[of[i]]++] = i; cc.cs = cs; cc.ci = ci; cc.it = new Int32Array(n); } /* (each cell's instances, in index order) */
  const cs = cc.cs, ci = cc.ci, it = cc.it; let m = 0; for (let c = 0; c < cc.k; c++) { if (RJ[c]) continue; for (let q = cs[c], e = cs[c + 1]; q < e; q++) it[m++] = ci[q]; } cc.itn = m; return it; }
function cullOrd(C, V, nv) { /* CULL_LIST: the drawn list back in index order (a bit per instance, read back word by word) */
  const cc = C.cc, W = cc.bw || (cc.bw = new Int32Array((C.n + 31) >> 5)); for (let q = 0; q < nv; q++) { const i = V[q]; W[i >> 5] |= 1 << (i & 31); }
  let k = 0; for (let w = 0; w < W.length; w++) { let b = W[w]; if (!b) continue; W[w] = 0; const o = w << 5; while (b) { const t = b & -b; V[k++] = o + 31 - Math.clz32(t); b ^= t; } } }
const READ_HID = true; /* perf-peachpal: the slope arrows (READ) built a full rotation for all 150 arrows every frame, though most are drawn at zero size (3 in 4 in the fly-over, where only the first ~37 show; 116 of 150 close up on a putt). A zero-size arrow now gets a zero-size matrix at its spot without the rotation: the arrows lie flat in their own plane, so the result is the same (nothing drawn); the shown ones are built exactly as before, in the same order (same random draws). false = as v868 */
function cullCells(C) { /* CULL_CELLS: once per group (and again if a twin widened its radii): cells of ~CS units on the ground */
  const n = C.n, S = C.sph, CS = 28, key = new Map(), of = new Int32Array(n); let k = 0;
  for (let i = 0; i < n; i++) { const j = i * 4, cu = Math.floor(S[j] / CS), cw = Math.floor(S[j + 2] / CS), q = CELL_NUMKEY && Math.abs(cu) < 1e6 && Math.abs(cw) < 1e6 ? cu * 4194304 + cw : cu + ',' + cw; let c = key.get(q); if (c === undefined) { c = k++; key.set(q, c); } of[i] = c; } /* CELL_NUMKEY */
  const cen = new Float64Array(k * 3), cnt = new Int32Array(k); for (let i = 0; i < n; i++) { const j = i * 4, c = of[i] * 3; cen[c] += S[j]; cen[c + 1] += S[j + 1]; cen[c + 2] += S[j + 2]; cnt[of[i]]++; }
  for (let c = 0; c < k; c++) { cen[c * 3] /= cnt[c]; cen[c * 3 + 1] /= cnt[c]; cen[c * 3 + 2] /= cnt[c]; }
  const R = new Float64Array(k), D = new Float64Array(k), rm = new Float64Array(k); /* R: sphere round all its instance spheres; D: farthest instance centre; rm: largest instance radius */
  for (let i = 0; i < n; i++) { const j = i * 4, c = of[i], dx = S[j] - cen[c * 3], dy = S[j + 1] - cen[c * 3 + 1], dz = S[j + 2] - cen[c * 3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), r = S[j + 3]; if (d + r > R[c]) R[c] = d + r; if (d > D[c]) D[c] = d; if (r > rm[c]) rm[c] = r; }
  for (let c = 0; c < k; c++) { R[c] = R[c] * 1.001 + .05; D[c] = D[c] * 1.001 + .05; rm[c] = rm[c] * 1.001 + .05; } /* margins: rounding can only make a cell look bigger */
  C.cc = { k, of, cen, R, D, rm, rej: new Uint8Array(k), ins: new Uint8Array(k) }; return C.cc; } /* (CULL_INSIDE: ins) */
function cullCellsRej(C, cx, cy, cz, fm) { /* CULL_CELLS: this frame's rejected cells (1 = every instance in it fails the draw-limit or the view test) */
  if (C.n < 48) return null; let cc = C.cc; /* (cullInst drops it when a twin widens the radii) */
  if (!cc) cc = cullCells(C); const { k, cen, R, D, rm, rej } = cc, ins = cc.ins, PLi = CULL_INSIDE && CULL_FAST && ins ? _cPL : null, far = C.far < 1e9 ? C.far * fm : 0; let any = 0;
  for (let c = 0; c < k; c++) { const x = cen[c * 3], y = cen[c * 3 + 1], z = cen[c * 3 + 2]; let r = 0;
    if (far) { const dx = x - cx, dy = y - cy, dz = z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d - D[c] > far + rm[c]) r = 1; }
    if (!r) { _csp.center.set(x, y, z); _csp.radius = R[c]; if (!_cf.intersectsSphere(_csp)) r = 1; }
    if (PLi) { let a = r ? 0 : 1; if (a) { const rc = R[c]; for (let p = 0; p < 24; p += 4) if (PLi[p] * x + PLi[p + 1] * y + PLi[p + 2] * z + PLi[p + 3] < rc) { a = 0; break; } } ins[c] = a; } /* CULL_INSIDE: every instance sphere in it lies inside all six planes */
    rej[c] = r; any |= r; }
  return any ? rej : null; }
const INST_RANGE = true; /* INST_RANGE (perfagent, Neil's v783 logs: instance-buffer uploads every moving frame, 'bufferSubData' among the most sampled): when some of a culled group's slots change, only the stretch from the first changed slot to the last is sent to the GPU, not every slot from 0 (a stretch not sent yet is merged in). The same buffer contents: measured 22-31% fewer bytes on the fly-overs and flights, identical buffers. false = as v786 */
function instR(a, lo, hi, w) { const u = a.updateRange; let o = lo * w, e = (hi + 1) * w; if (u.count !== -1 && a._pv === a.version) { o = Math.min(o, u.offset); e = Math.max(e, u.offset + u.count); } u.offset = o; u.count = e - o; a.needsUpdate = true; a._pv = a.version; } /* INST_RANGE */
/* KNOB_GPU (perf827 mock 1; Neil 5 Dec 11:50 'Let's leave the gpu thing on default... Remove the override and code for when gpu is off'): while the knob idles (nothing pulled, no mood face) it is drawn in its rest pose on its own layer over the dial and its idle motion is a composited transform of that layer (Critter: its bob; Slingshot: a small bob of the whole knob in place of the rubber's sag; Jelly: a small jiggle in place of its outline wobble; Clubhead: drawn in the dial as before, a turning layer isn't composited): the dial svg isn't repainted while idling. Always on (the ?knobgpu switch is gone) */
const MOCK_HYPOT_SQRT = true; /* perf827 mock 3 (can change pixels): Math.hypot(a, b[, c]) -> Math.sqrt(a*a + b*b[ + c*c]) in updateCull's tree tests and the slope arrows (Math.hypot boxes its numbers: garbage every call). The results can differ in the last bit. false = v830 */
const MOCK_FIXED_SLOTS = true; /* perf827 mock 4 (can change pixels): updateCull kept each instanced group's drawn instances packed in index order, so one instance coming into or out of view moved every later one to a new slot (all re-sent to the GPU). Each instance now keeps its slot while it stays drawn (a leaver's slot takes the last one, a newcomer goes on the end): far fewer slot writes and uploads. The order inside one instanced draw changes, which only shows where two of its surfaces meet at exactly equal depth. false = v830 */
__SP.mkHyp2 = () => (MOCK_HYPOT_SQRT ? (a, b) => Math.sqrt(a * a + b * b) : Math.hypot);
__SP.mkHyp3 = () => (MOCK_HYPOT_SQRT ? (a, b, c) => Math.sqrt(a * a + b * b + c * c) : Math.hypot); /* MOCK_HYPOT_SQRT */
const LOD_FADE = { ms: 300, hy: 4, cut: 20, px: 4, room: .97 }; /* popin (Neil 6 Dec 20:57, the fly-over: "I see a lot of trees and other stuff kinda pop in"; Coniferous 1 and 2): measured frame by frame, what popped was things already on screen changing mesh: trees swapping to / from their simple far mesh at 120 yd (crowns' shape, trunks' and branches' ink), the far ink cut at 260 yd, the heather clumps' far meshes. Now such a change is a 0.3 s dither cross-fade: the outgoing mesh in a 4x4 screen door, the incoming one in its exact complement (each pixel shows one or the other), then each instance is drawn by its own mesh exactly as before. Only instances mid-change are drawn by the fade copies (one extra instanced draw per mesh in use, only while a change runs); the main meshes and shaders are untouched. hy: in the fly-over, a step to less detail waits hy yd past its limit (no flicker for a camera hovering on it); cut: a camera jump of more than cut yd (a cut to a new view) changes at once; px: an instance whose bounding sphere is under px CSS pixels across its radius on screen changes at once (nothing to see: no fade copy drawn for it); room: a fade (both meshes drawn for its 0.3 s) starts only if its triangles fit under room x its course's ceiling (LOD_CAP) above the last drawn frame's count (or where that count is heading 0.3 s on, if rising), else the change is at once as v863 (a hole's costliest moments, e.g. Coniferous 7's drop to the tee, stay within budget). null = as v863 */
const FLY_FAR_EASE = true; /* popin (the same report): the fly-over's 2.5x reach for ground cover (FLY_FAR, FADE_K) eased back to 1x over the trip to the tee, instead of snapping in its last frame (every lip mop and tuft between 60 and 150 yd vanished at once as the camera landed: 1,257 on Coniferous 1, 3,364 on 2): they shrink away as the reach comes in (FAR_GROW). false = as v863 */
const LOD_CAP = { hunt: 363e3, augusta: 473e3, osler: 245e3, riviera: 473e3, pinevalley: 271e3, top: 473e3 }; /* popin: each course's triangle ceiling, its v863 fly-over peak measured frame by frame over every hole's whole fly-over (never over top, Peach's 473k): FLY_LOD's reach and LOD_FADE's fades stay under it */
const FLY_LOD = { max: 240, up: 1.2, dn: 8, hold: 60, k: .9 }; /* popin (Neil 6 Dec 21:55: "a general fix not just coniferous"): during a hole's fly-over the far meshes (FARLOD) start further out, so what still changes does so smaller on screen: the reach grows from 120 yd toward `max` (up yd a frame) while the last drawn frame stays under k x its course's own triangle ceiling (LOD_CAP: each course's v863 fly-over peak, never over Peach's 473k), steps back (dn yd, or 30% of the extra reach) and holds `hold` frames when over it, and comes back to 120 over the second half of the turn over
                the green (where a hole's triangles are lowest, so the cross-fades' brief double draw costs least), or over the first 40% of the trip home after a Skip. More detail, never less; on a hole already at its ceiling (Peach 8) it stays at 120 as v863. null = as v863 */
const FLY_CROWN_EASE = true; /* popin: where crowns are drawn full for the fly-over (FAR_CROWN 'fly'), on the trip home they go back to the far mesh from the outside in (the limit 120 / k yd, k the trip's progress), not every one beyond 120 yd at once as the camera lands. false = as v863 */
const LF_BLK = true; /* popin (Coniferous 1's trip home: a pine beside the camera's path stepped aside and popped back into the corner of the view): during a fly-over (and its trip home) a tree stepping aside for the camera, or back, does so with LOD_FADE's cross-fade (to nothing / from nothing) instead of in one frame. In play (the aim line) it stays instant, as v863. false = as v863 */
const FLYLOD = { d: 0, wait: 0 }; /* FLY_LOD: the reach now, frames left to hold */
function lodCap() { return Math.min(LOD_CAP.top, LOD_CAP[CID] || LOD_CAP.top); }
function lodTick(tri) { if (!tri) return; if (LOD_FADE) { const H = LFQ.th, o = H[LFQ.ti % 6]; H[LFQ.ti++ % 6] = tri; const pred = tri + (o && tri > o ? (tri - o) * 3 : 0); LFQ.bud = lodCap() * LOD_FADE.room - pred; LFQ.room = LFQ.bud > 0; } if (FLY_LOD) flyLodTick(tri); } /* once a drawn frame, from its own triangle count (LOD_FADE: the room left for new fades, against where the count is heading 0.3 s on) */
function flyLodTick(tri) { if (!FLY_LOD || !tri) return; const b = Math.sqrt(FARLOD.d2); if (!FLY.on || MENU.on) { FLYLOD.d = b; FLYLOD.wait = 0; return; } if (FLYLOD.d < b) FLYLOD.d = b;
  const cap = lodCap() * FLY_LOD.k; if (tri > cap) { FLYLOD.d = Math.max(b, FLYLOD.d - Math.max(FLY_LOD.dn, (FLYLOD.d - b) * .3)); FLYLOD.wait = FLY_LOD.hold; } else if (FLYLOD.wait > 0) FLYLOD.wait--; else if (tri < cap * .94 && FLY.orbK < .5) FLYLOD.d = Math.min(FLY_LOD.max, FLYLOD.d + FLY_LOD.up); } /* (on the trip home it can only come in: updateCull also eases it back to 120 over the trip's first 40%) */ /* FLY_LOD: once a drawn frame, from its own triangle count */
__SP.LFQ = () => ({ now: 0, live: 0, cut: false, cp: null, pk: 1, pass: 0, room: true, bud: 1e9, th: new Float64Array(6), ti: 0 }); /* LOD_FADE: this pass's clock, how many instances are mid-change (a pass runs every frame while any are), a camera jump */
const LF_VS = 'attribute float aFade;\nvarying float vFade;', LF_FS = 'varying float vFade;\nfloat lfB(vec2 p) { p = floor(mod(p, 4.0)); vec2 h = floor(p * 0.5), l = p - 2.0 * h; return (4.0 * mod(2.0 * l.x + 3.0 * l.y, 4.0) + mod(2.0 * h.x + 3.0 * h.y, 4.0) + 0.5) / 16.0; }';
const GROW_CAM = true; /* GROW_CAM (Neil 14 Dec, the missing tufts): GROW_GPU's grow-in measures from the camera through our own uniform (uGrowCam, set each frame in updateCull); three r128 never uploads cameraPosition to a MeshBasicMaterial's program, so the grass tufts, lab tufts, reeds and cattails were measured from the world origin and vanished past their draw limit from the tee. false = as v0.17 */
const GCU = { u: null }; function gcU() { return GCU.u || (GCU.u = { value: new THREE.Vector3() }); } /* GROW_CAM: the one shared uniform (the camera's world position) */
function growMat(src) { /* GROW_GPU: the copy of a ground-cover material whose vertex shader scales the instance axes by FAR_GROW's grow-in (one per source material a hole) */
  const H = HS.cull, M = H.grm || (H.grm = new Map()), k = M.get(src); if (k) return k; if (src.isRawShaderMaterial) return null;
  const m = src.clone(); if (src.uniforms) m.uniforms = src.uniforms; /* (a ShaderMaterial's uniforms stay the source's own objects) */ const ob = src.onBeforeCompile, sk = src.customProgramCacheKey ? src.customProgramCacheKey() : '';
  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.uniforms.uGrowK = FADE_K; if (GROW_CAM) sh.uniforms.uGrowCam = gcU(); /* GROW_CAM */ const v = sh.vertexShader, i = v.indexOf('void main() {'); if (i < 0 || v.indexOf('void main() {', i + 1) >= 0) { console.error('GROW_GPU: no main'); return; }
    sh.vertexShader = v.slice(0, i) + 'attribute vec4 aGc;\nattribute float aGf;\nuniform float uGrowK;\n' + (GROW_CAM ? 'uniform vec3 uGrowCam;\n' : '') + 'void main() {\n#ifdef USE_INSTANCING\nmat4 gIM = instanceMatrix;\n{ float gd = length(aGc.xyz - ' + (GROW_CAM ? 'uGrowCam' : 'cameraPosition') + '), gfr = aGf * uGrowK + aGc.w, gt = clamp((gfr - gd) / max(20.0, aGf * .2), 0.0, 1.0), gk = gt * gt * (3.0 - 2.0 * gt); gIM[0].xyz *= gk; gIM[1].xyz *= gk; gIM[2].xyz *= gk; }\n#define instanceMatrix gIM\n#endif' + v.slice(i + 13); };
  m.customProgramCacheKey = () => 'grow|' + sk; M.set(src, m); return m; }
function growOn(C) { /* GROW_GPU: this group's grow-in on the GPU (its slots then carry their instance's centre, radius and draw limit) */
  const m = C.m, g = m.geometry; if (!g.__src) return; const gm = growMat(m.material); if (!gm) return; C.gsrc = m.material; m.material = gm; /* (gsrc: the original, for tests) */
  g.setAttribute('aGc', new THREE.InstancedBufferAttribute(new Float32Array(C.n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aGf', new THREE.InstancedBufferAttribute(new Float32Array(C.n), 1).setUsage(THREE.DynamicDrawUsage)); C.gpuG = true; }
function lfMat(src) { /* LOD_FADE: the fade copy of a group's material (one per material a hole); its own shader keeps the source's (INK_MIN's push included), plus the screen door: aFade f in [0,1] keeps the pixels under f, 2 + f the rest */
  const M = CULL_BUILD_LFM(), k = M.get(src); if (k) return k; const m = src.clone(), ob = src.onBeforeCompile, tag = 'lodfade' + (ob === THREE.Material.prototype.onBeforeCompile ? '' : ob.toString().length + ':' + ob.toString().slice(-80));
  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + LF_VS).replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LF_FS).replace('void main() {', 'void main() {\n{ float lfb = lfB(gl_FragCoord.xy); if (vFade < 1.5) { if (lfb >= vFade) discard; } else if (lfb < vFade - 2.0) discard; }'); };
  m.customProgramCacheKey = () => tag; M.set(src, m); return m; }
function CULL_BUILD_LFM() { const H = HS.cull; return H.lfm || (H.lfm = new Map()); }
function lfPool(mesh, n) { /* LOD_FADE: the fade copy for this mesh's geometry + material + colours + place, shared by the hole's groups that draw the same; made at build (so its program is compiled with the hole) */
  const g = mesh.geometry.__src || mesh.geometry; /* (VAO_OWN: pooled by the source mesh, as before) */ if (geoEmpty(g)) return null; const H = HS.cull, P = H.lfp || (H.lfp = new Map()), o = mesh.position, col = !!mesh.instanceColor, key = g.uuid + '|' + mesh.material.uuid + '|' + (col ? 1 : 0) + '|' + o.x + ',' + o.y + ',' + o.z + '|' + mesh.renderOrder;
  let p = P.get(key); const cap = (p ? p.cap : 0) + n; if (p && p.m) { p.m.parent.remove(p.m); p.m.dispose(); }
  if (!p) { p = { q: [], cap: 0, m: null, src: mesh, col }; P.set(key, p); }
  const gw = new THREE.BufferGeometry(); for (const k in g.attributes) gw.setAttribute(k, g.attributes[k]); if (g.index) gw.setIndex(g.index); gw.setAttribute('aFade', new THREE.InstancedBufferAttribute(new Float32Array(cap), 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.InstancedMesh(gw, lfMat(mesh.material), cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (col) { m.setColorAt(0, new THREE.Color()); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  m.count = 0; m.visible = false; m.frustumCulled = false; m.renderOrder = mesh.renderOrder; m.position.copy(o); m.userData.lodFade = true; HS.add(m); p.m = m; p.cap = cap; return p; }
function lfOf(C) { /* LOD_FADE: a group's per-instance state: s the mesh it is in (0 none, 1 near, 2 far), v the pass it was last in view, t0 / fr / to a change under way */
  return C.lf || (C.lf = { s: new Uint8Array(C.n), v: new Int32Array(C.n).fill(-9), t0: new Float64Array(C.n), fr: new Uint8Array(C.n), to: new Uint8Array(C.n), ep: 0, fd: 0, fc: 0 }); }
function lfPick(C, L, i, F, S, cx, cy, cz, FD2) { /* LOD_FADE: which main mesh draws instance i this pass (0: none, or it is mid-change and the fade copies draw it) */
  const LD = LF_NOALLOC ? LF_LD : [0, 2, 1]; let tgt = 1; const L0 = C.lead || C, blk = L0.lb && L0.lb[i] === LFQ.pass; /* (LF_BLK: stepping aside this pass) */ const was = L.v[i] === L.ep - 1 && !LFQ.cut; L.v[i] = L.ep;
  if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz), fc = L.fc, h = LF_NOALLOC ? LFQ.hy : FLY.on ? LOD_FADE.hy : 0;
    tgt = d * d <= FD2 ? 1 : d <= fc ? 2 : 0; if (was && LD[tgt] < LD[L.s[i]]) tgt = d <= Math.sqrt(FD2) + h ? 1 : d <= fc + h ? 2 : 0; }
  if (blk) tgt = 0; /* (the near limit from the FD2 passed in: a caller may pass a per-instance one) */
  if (!was || (!L.t0[i] && tgt !== L.s[i] && (!LFQ.room || S[i * 4 + 3] * LFQ.pk < LOD_FADE.px * Math.sqrt((S[i * 4] - cx) ** 2 + (S[i * 4 + 1] - cy) ** 2 + (S[i * 4 + 2] - cz) ** 2)))) { L.s[i] = tgt; L.t0[i] = 0; return tgt; } /* (px: too small to see the change; room: no budget for a fade) */
  const now = LFQ.now, T = LOD_FADE.ms;
  if (L.t0[i]) { if (tgt !== L.to[i]) { if (tgt === L.fr[i]) { L.fr[i] = L.to[i]; L.t0[i] = now - Math.max(0, T - (now - L.t0[i])); } else { L.fr[i] = L.to[i]; L.t0[i] = now; } L.to[i] = tgt; L.s[i] = tgt; } /* (turned back mid-way: the same screen door runs back) */
    const f = (now - L.t0[i]) / T; if (f >= 1) { L.t0[i] = 0; return tgt; } lfQ(C, i, L.fr[i], L.to[i], f); return 0; }
  if (tgt === L.s[i]) return tgt;
  if (LFQ.bud < C.lfc) { L.s[i] = tgt; return tgt; } LFQ.bud -= C.lfc; /* (room: what this fade adds, both meshes, while it runs) */
  L.fr[i] = L.s[i]; L.to[i] = tgt; L.s[i] = tgt; L.t0[i] = now || 1e-6; lfQ(C, i, L.fr[i], tgt, 0); return 0; }
function lfQ(C, i, fr, to, f) { LFQ.live++; const a = fr === 1 ? C.lp1 : fr === 2 ? C.lp2 : null, b = to === 1 ? C.lp1 : to === 2 ? C.lp2 : null; if (a) a.q.push(C, i, 2 + f); if (b) b.q.push(C, i, f); } /* LOD_FADE: the outgoing mesh keeps the pixels over f, the incoming one those under it */
function lfFlush() { /* LOD_FADE: write this pass's mid-change instances into the fade copies */
  const P = CULL.lfp; if (!P) return; for (const p of P.values()) { const m = p.m, q = p.q, n = Math.min(q.length / 3, p.cap); if (!n && !m.count) { q.length = 0; continue; }
    const im = m.instanceMatrix.array, ic = p.col ? m.instanceColor.array : null, af = m.geometry.attributes.aFade;
    for (let k = 0; k < n; k++) { const C = q[k * 3], i = q[k * 3 + 1], A = C.all, s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic && C.cols) { ic[k * 3] = C.cols[i * 3]; ic[k * 3 + 1] = C.cols[i * 3 + 1]; ic[k * 3 + 2] = C.cols[i * 3 + 2]; } af.array[k] = q[k * 3 + 2]; }
    m.count = n; m.visible = n > 0; if (n) { const u = m.instanceMatrix.updateRange; u.offset = 0; u.count = n * 16; m.instanceMatrix.needsUpdate = true; af.updateRange.offset = 0; af.updateRange.count = n; af.needsUpdate = true; if (ic) { m.instanceColor.updateRange.offset = 0; m.instanceColor.updateRange.count = n * 3; m.instanceColor.needsUpdate = true; } }
    q.length = 0; } }
function flyFarK() { return FLY_FAR > 1 && FLY.on ? (FLY_FAR_EASE ? 1 + (FLY_FAR - 1) * (1 - FLY.homeK) : FLY_FAR) : 1; } /* FLY_FAR (FLY_FAR_EASE: eased back to 1 over the trip home) */
const TRI_MERGE = { crowns: false, trunks: true, mounds: false }; /* tritrim (Neil 6 Dec 21:12, "a triangle trimming agent on expensive tees and flyovers"): groups that share a mesh and a material drawn as one instanced draw. trunks: the branches with the trunks (same instances, matrices and colours; 3 fewer draws a frame where both are in view). crowns (broadleaf into pine crowns) and mounds (Coniferous's island mounds with their caps) stay off: coincident surfaces resolve the other way in one draw (a visible change). false = that part as v863; null = all as v863 */
const FLY_CROWN_PX = 24; /* tritrim, on (Neil 7 Dec 07:35): in the fly-over (crowns always full there, FAR_CROWN 'fly') a crown lump under this many screen (CSS) pixels across draws the simple far crown (as past 120 yd in play); never nearer than 120 yd. A number (e.g. 40) = on. null = as v863 */
const FCQ = { on: false, kk: 0 }; /* FLY_CROWN_PX: this pass's state */
function fcD2(C, i, FD2) { const d = C.crs[i] * FCQ.kk; return d * d > FD2 ? d * d : FD2; } /* FLY_CROWN_PX: the distance (squared) past which this crown lump is under FLY_CROWN_PX on screen */
const CULL_VH = true; /* CULL_VH (home perf, 13 Dec): updateCull's innerHeight (LOD_FADE's pixel scale) noted on resize and first use instead of read every pass (each read could lay the page out mid-frame). Same value. false = as v985 */
const CVH = { h: -1 }; function cullVH() { if (!CULL_VH) return innerHeight; if (CVH.h < 0) { CVH.h = innerHeight; addEventListener('resize', () => { CVH.h = innerHeight; }); } return CVH.h; } /* CULL_VH */
function updateCull() {
  if (GROUND_LOD && HS && HS.ud && HS.ud.gtiles) { const cp = camera.position; for (const T of HS.ud.gtiles) { const d = cp.distanceTo(T.c) - T.r, far = d > GROUND_LOD + (GROUND_MORPH ? GROUND_MORPH.band : 0); if (T.coarse.visible !== far) { T.coarse.visible = far; T.fine.visible = !far; } if (GROUND_MORPH) T.m = far ? 0 : clamp((GROUND_LOD + GROUND_MORPH.band - d) / GROUND_MORPH.band, 0, 1); } } /* GROUND_LOD (GROUND_MORPH: the swap happens band yd further out, where the full tile is still exactly its twin's shape, and it eases into full detail by GROUND_LOD yd, the old swap distance) */
  { const fk = flyFarK(); if (FADE_K.value !== fk) FADE_K.value = fk; } /* FLY_FAR: the shader fade too (the cards fade out by distance in the shader, under their draw limit) */
  camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; let same = true;
  if (GROW_CAM) gcU().value.setFromMatrixPosition(camera.matrixWorld); /* GROW_CAM: the camera this frame draws with */
  for (let i = 0; i < 16; i++) if (_ck[i] !== e[i]) { same = false; _ck[i] = e[i]; }
  if (_ck[16] !== camera.projectionMatrix.elements[5]) { same = false; _ck[16] = camera.projectionMatrix.elements[5]; }
  if (_cb.distanceToSquared(ball.position) > 1e-4) { same = false; _cb.copy(ball.position); }
  if (_cPT !== PLAN_TREE) { same = false; _cPT = PLAN_TREE; }
  if (GHOST_LINE) { const a = trPts[TR.segs], b = trPts[TR.segs >> 1], k = a.x + a.y * 3.1 + a.z * 7.3 + b.x * 11.7 + b.y * 13.9 + b.z * 17.3 + (tracer.visible ? 1e6 : 0) + (G.view === 'aim' ? 2e6 : 0); if (updateCull.gk !== k) { same = false; updateCull.gk = k; } } /* GHOST_LINE: the tracer moved */
  if (FAR_CROWN === 'fly' && updateCull.fly !== FLY.on) { same = false; updateCull.fly = FLY.on; } if (HOME_FULL && updateCull.menu !== MENU.on) { same = false; updateCull.menu = MENU.on; } /* HOME_FULL */ /* FAR_CROWN: the crowns' mesh changes as the fly-over starts and ends */
  if (LOD_FADE && LFQ.live) same = false; if ((FLY_LOD || FLY_CROWN_EASE) && FLY.on && (updateCull.fld !== FLYLOD.d || updateCull.fhk !== FLY.homeK || updateCull.fok !== FLY.orbK)) { same = false; updateCull.fld = FLYLOD.d; updateCull.fhk = FLY.homeK; updateCull.fok = FLY.orbK; } /* FLY_LOD, FLY_CROWN_EASE */ if (FLY_FAR_EASE && updateCull.fk !== flyFarK()) { same = false; updateCull.fk = flyFarK(); } /* LOD_FADE: a pass every frame while a change runs; FLY_FAR_EASE: while the reach eases */
  if (STATIC_CULL) scPass(); /* STATIC_CULL */
  const zoomOnly = CULL_ZOOM && cullZoomOnly(same, false); /* CULL_ZOOM */
  if (same) { if (!(TERRAIN_OCC && occTick())) return; } else if (TERRAIN_OCC && !zoomOnly) { OCC.st = 0; OCC.it = null; OCC.go = false; } /* (CULL_ZOOM: a zoom alone keeps the horizon) */ if (CULL_ZOOM && !zoomOnly) cullZoomOnly(same, true); /* CULL_ZOOM: a full pass: what it reads */ /* TERRAIN_OCC: a moving camera culls as before; once it holds still the horizon is built over a few frames, then the trees behind the ground drop out */
  if (!zoomOnly) { /* (CULL_ZOOM: a zoom alone keeps last frame's) */ // a tree in the way of the ball (or wrapped round the camera) steps aside
    let _cEL = null; /* CULL_HOIST: the sight lines' end points, made once a pass (first tree that needs them) */ _blk.clear(); const cx0 = camera.position.x, cy0 = camera.position.y, cz0 = camera.position.z, bx = ball.position.x, by = ball.position.y, bz = ball.position.z, dx = bx - cx0, dz = bz - cz0, L2 = dx * dx + dz * dz || 1e-6;
    const line = G.view !== 'aim' || G.aimT < .5, aimKeep = AIM_TREES_KEEP === true && !line; /* AIM_TREES_KEEP: the aim view hides no tree (only one the camera is really inside) */
    if (!MENU.on) for (let i = 0; i < TREES.length; i++) { const t = TREES[i], tx = t.u, tz = -t.v; if (Math.abs(tx - cx0) > 70 && Math.abs(tx - bx) > 70) continue;
      const top = (t.gy ?? (t.gy = groundHeight(t.u, t.v))) + t.h; /* cached ground under the trunk (as treeHit) */
      if (t !== PLAN_TREE && cy0 < top + 4 && mkHyp2(tx - cx0, tz - cz0) < (TREE_UNSTICK ? treeExt(t) : t.r) + 1.5 && (!aimKeep || crownAt(t, cx0, -cz0, cy0, 1.2))) { _blk.add(i); continue; }
      if (TREE_UNSTICK && t === PLAN_TREE && crownAt(t, cx0, -cz0, cy0, 1.2)) { _blk.add(i); continue; } /* TREE_UNSTICK: blob crowns reach past t.r (Hunt 2's 13: r 11, leaves out to 17.5), and from inside the tree you're about to hit you see nothing but leaves */ /* the camera is in (or brushing) its crown: it steps aside in every view (12's back bunker sat the camera inside a pine) */
      if (AIM_TREES && !MENU.on && G.view !== 'flight' && !aimKeep && !(FLY_NO_HIDE && FLY.on)) { /* AIM_TREES: any crown that really sits on the sight line to the ball (or, overhead, to the target) steps aside, by its true reach */
        let hit = false; const EL = CULL_HOIST ? (_cEL || (_cEL = (() => { const tg = !line && !AIM_TREES_KEEP ? targetUV() : null; return tg ? [[bx, by, bz, 1], [tg.u, groundHeight(tg.u, tg.v), -tg.v, 0]] : [[bx, by, bz, 1]]; })())) : null; /* CULL_HOIST */ const tg = EL ? null : !line && !AIM_TREES_KEEP ? targetUV() : null; /* AIM_TREES_KEEP 'ball': the aim view tests only the line to the ball */
        for (const e of EL || (tg ? [[bx, by, bz, 1], [tg.u, groundHeight(tg.u, tg.v), -tg.v, 0]] : [[bx, by, bz, 1]])) { if (hit) break; if (!e[3] && t === PLAN_TREE) continue; /* the tree you're about to hit stays, unless it hides the ball itself */
          const sx = e[0] - cx0, sz = e[2] - cz0, l2 = sx * sx + sz * sz || 1e-6, kk = clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1); if (mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz) > treeExt(t) + .5) continue;
          for (let j = 1; j < 16; j++) { const f = j / 16; if (crownAt(t, cx0 + sx * f, -(cz0 + sz * f), cy0 + (e[1] - cy0) * f, .4)) { hit = true; break; } } }
        if (hit) { _blk.add(i); continue; } }
      if (!line || (FLY_NO_HIDE && FLY.on)) continue; /* FLY_NO_HIDE: the drone isn't looking at the ball */
      const k = clamp(((tx - cx0) * dx + (tz - cz0) * dz) / L2, 0, 1), qx = cx0 + dx * k - tx, qz = cz0 + dz * k - tz, segY = cy0 + (by - cy0) * k;
      if (mkHyp2(qx, qz) < t.r + .8 && segY < top + .5 && t !== PLAN_TREE) _blk.add(i); } } /* never hide the tree you're about to hit */
  if (!zoomOnly) _gho.clear(); if (!zoomOnly && GHOST_LINE && !MENU.on && !FLY.on && (G.view === 'swing' || G.view === 'aim') && tracer.visible) { /* (CULL_ZOOM: a zoom alone keeps last frame's) */ /* GHOST_LINE: crowns near the ball that cover the yellow tracer go see-through */
    const cx0 = camera.position.x, cy0 = camera.position.y, cz0 = camera.position.z, bx = ball.position.x, bz = ball.position.z, N = GHOST_LINE.near, segs = TR.segs, st = Math.max(1, segs >> 4);
    for (let i = 0; i < TREES.length; i++) { const t = TREES[i], tx = t.u, tz = -t.v; if (_blk.has(i) || t === PLAN_TREE || Math.abs(tx - bx) > N || Math.abs(tz - bz) > N) continue; const ext = treeExt(t); let hit = false;
      for (let q = st; q <= segs && !hit; q += st) { const P = trPts[q], sx = P.x - cx0, sz = P.z - cz0, l2 = sx * sx + sz * sz || 1e-6, kk = clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1); if (mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz) > ext + .5) continue;
        for (let j = 1; j < 16; j++) { const f = j / 16; if (crownAt(t, cx0 + sx * f, -(cz0 + sz * f), cy0 + (P.y - cy0) * f, .3)) { hit = true; break; } } }
      if (hit) _gho.add(i); } }
  _cmx.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _cf.setFromProjectionMatrix(_cmx); if (CULL_FAST) { const PQ = _cf.planes; for (let p = 0; p < 6; p++) { const q = PQ[p]; _cPL[p * 4] = q.normal.x; _cPL[p * 4 + 1] = q.normal.y; _cPL[p * 4 + 2] = q.normal.z; _cPL[p * 4 + 3] = q.constant; } _cFk = flyFarK(); } /* CULL_FAST */
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
  const lod = FARLOD.on, FD2 = FARLOD.d2;
  FCQ.on = !!(FLY_CROWN_PX && FLY.on && !(PV_TRI_CAP && CULL.tcFly)); if (FCQ.on) FCQ.kk = ((RECT.canvas && RECT.canvas.height) || innerHeight) / (Math.tan(camera.fov * Math.PI / 360) * FLY_CROWN_PX); /* FLY_CROWN_PX: a lump of half-size r is under FLY_CROWN_PX screen (CSS) px across past r * kk yd */
  if (LOD_FADE) { LFQ.now = performance.now(); LFQ.live = 0; const p = camera.position; LFQ.cut = !LFQ.cp || LFQ.cp.distanceToSquared(p) > LOD_FADE.cut * LOD_FADE.cut || LFQ.hs !== CULL; LFQ.pk = (cullVH() || 844) / 2 / Math.tan(camera.fov * Math.PI / 360); /* (CULL_VH) */ LFQ.pass++; LFQ.hy = FLY.on ? LOD_FADE.hy : 0; /* (LF_NOALLOC: lfPick's hysteresis, read once a pass) */ (LFQ.cp || (LFQ.cp = new THREE.Vector3())).copy(p); LFQ.hs = CULL; } /* LOD_FADE */
  const occOn = TERRAIN_OCC && OCC.st === 2; /* TERRAIN_OCC */
  for (const C of CULL) {
    let lodC = lod && !(C.crown && FAR_CROWN === 'fly' && FLY.on && !(PV_TRI_CAP && CULL.tcFly) && !(FCQ.on && C.crs)) && !(HOME_FULL && MENU.on); /* (FLY_CROWN_PX) */ /* (PV_TRI_CAP: tcFly) */ let FD2c = FD2; if (FLY.on && !MENU.on && lod) { const hk = FLY.homeK, b = Math.sqrt(FD2); if (!lodC) { if (FLY_CROWN_EASE && hk > 0) { lodC = true; FD2c = (b / hk) * (b / hk); } } else if (FLY_LOD && FLYLOD.d > b) { const d = b + (FLYLOD.d - b) * (1 - Math.max(smoother(clamp((FLY.orbK - .5) / .45, 0, 1)), smoother(Math.min(1, hk / .4)))); FD2c = d * d; } } /* FLY_LOD: the fly-over's reach (eased back home); FLY_CROWN_EASE: full crowns go far from the outside in on the trip home */ /* HOME_FULL */ /* FAR_CROWN: crowns full during the fly-over */
    if (C.fm && !lodC && C.fm.visible) { C.fm.visible = false; C.fm.count = 0; }
    if (MENU.on && C.m.userData.tuft) { C.m.visible = false; continue; } // fly-over: skip the close-up grass tufts
    const S = C.sph; let V, nv = 0;
    if (C.lead) { V = C.lead.vl; nv = C.lead.nv; } /* a twin: its lead (just before it) has tested the same centres this frame */
    else { V = C.vl || (C.vl = new Int32Array(C.n)); if (C.gq) C.gq.length = 0;
      const RJ = CULL_CELLS ? cullCellsRej(C, cx, cy, cz, flyFarK()) : null, CO = RJ && C.cc.of; /* CULL_CELLS */ const IN = CULL_INSIDE && CULL_CELLS && CULL_FAST && C.n >= 48 && C.cc && C.cc.ins ? C.cc.ins : null, CO2 = IN && C.cc.of; /* CULL_INSIDE */
      const IT = CULL_LIST && RJ && (!_gho.size || (CULL_LIST_GHOST && !C.crown)) ? cullIter(C, RJ) : null, NI = IT ? C.cc.itn : C.n; /* CULL_LIST (CULL_LIST_GHOST: with crowns see-through, only the crown groups walk their hidden cells) */
      for (let ii = 0; ii < NI; ii++) { const i = IT ? IT[ii] : ii;
        if (RJ && RJ[CO[i]]) { if (_gho.size && C.crown && C.tid[i] >= 0 && !(_blk.size && _blk.has(C.tid[i])) && _gho.has(C.tid[i])) (C.gq || (C.gq = [])).push(i); continue; } /* CULL_CELLS: a hidden cell (its see-through copies still kept) */
        { const j = i * 4, x = S[j], y = S[j + 1], z = S[j + 2], r = S[j + 3]; if (_blk.size && C.tid[i] >= 0 && _blk.has(C.tid[i])) { if (!(LF_BLK && LOD_FADE && FLY.on && C.fm && (C.lp1 || C.lp2))) continue; (C.lb || (C.lb = new Int32Array(C.n)))[i] = LFQ.pass; } /* (LF_BLK) */ if (_gho.size && C.crown && C.tid[i] >= 0 && _gho.has(C.tid[i])) { (C.gq || (C.gq = [])).push(i); continue; } /* GHOST_LINE */ if (C.far < 1e9) { const dx = x - cx, dy = y - cy, dz = z - cz, fr = (C.farA ? C.farA[i] : C.far) * (CULL_FAST ? _cFk : flyFarK()) + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 > fr * fr) continue; if (FAR_GROW) { const B = Math.max(20, (C.farA ? C.farA[i] : C.far) * .2), d = Math.sqrt(d2), gs = C.gs || (C.gs = new Float32Array(C.n)); gs[i] = d <= fr - B ? 1 : smooth(fr, fr - B, d); } } if (CULL_FAST) { const P = _cPL, nr = -r; if (!(IN && IN[CO2[i]]) && (P[0] * x + P[1] * y + P[2] * z + P[3] < nr || P[4] * x + P[5] * y + P[6] * z + P[7] < nr || P[8] * x + P[9] * y + P[10] * z + P[11] < nr || P[12] * x + P[13] * y + P[14] * z + P[15] < nr || P[16] * x + P[17] * y + P[18] * z + P[19] < nr || P[20] * x + P[21] * y + P[22] * z + P[23] < nr)) continue; } /* (CULL_INSIDE: not for a cell wholly in view) */ /* CULL_FAST: Frustum.intersectsSphere, inline */ else { _csp.center.set(x, y, z); _csp.radius = r; if (!_cf.intersectsSphere(_csp)) continue; } if (occOn && C.os && occHid(C.os, j)) continue; }
        V[nv++] = i; }
      if (IT && nv > 1) cullOrd(C, V, nv); /* CULL_LIST: back in index order */
      C.nv = nv; }
    const im = C.m.instanceMatrix.array, ic = C.cols && C.m.instanceColor.array, A = C.all, Cc = C.cols; let k = 0, ch = false, lo = 1e9, hi = -1; const pi = C.pi || (C.pi = new Int32Array(C.n).fill(-1));
    const F = lodC ? C.fm : null, fim = F && F.instanceMatrix.array, fic = F && Cc && F.instanceColor.array, fpi = C.fpi; let kf = 0, chf = false, flo = 1e9, fhi = -1;
    if (MOCK_FIXED_SLOTS) { fsPass(C, V, nv, F, im, ic, A, Cc, fim, fic, cx, cy, cz, FD2c); k = FSR.k; ch = FSR.ch; lo = FSR.lo; hi = FSR.hi; kf = FSR.kf; chf = FSR.chf; flo = FSR.flo; fhi = FSR.fhi; } else /* MOCK_FIXED_SLOTS */
    for (let q = 0; q < nv; q++) { const i = V[q];
      if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; if (d2f > (FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2)) { if (C.fcut2 && d2f > C.fcut2) continue; /* AZ_INK_CUT */ if (fpi[kf] !== i) { fpi[kf] = i; chf = true; if (kf < flo) flo = kf; fhi = kf; const s0 = i * 16, d0 = kf * 16; for (let e = 0; e < 16; e++) fim[d0 + e] = A[s0 + e]; if (fic) { const s1 = i * 3, d1 = kf * 3; fic[d1] = Cc[s1]; fic[d1 + 1] = Cc[s1 + 1]; fic[d1 + 2] = Cc[s1 + 2]; } } kf++; continue; } }
      const gsv = FAR_GROW && C.far < 1e9 ? (C.lead || C).gs : null, gk = gsv ? gsv[i] : 1; if (gk < 1) { pi[k] = -1; ch = true; if (k < lo) lo = k; hi = k; const s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = (e < 11 && e % 4 !== 3) ? A[s0 + e] * gk : A[s0 + e]; if (ic) { const s1 = i * 3, d1 = k * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } k++; continue; } /* FAR_GROW: near its draw limit it's scaled down, so it grows in rather than popping */
      if (pi[k] !== i) { pi[k] = i; ch = true; if (k < lo) lo = k; hi = k; const s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic) { const s1 = i * 3, d1 = k * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } } k++;
    }
    C.m.count = k; C.m.visible = k > 0 && !(EMPTY_SKIP && geoEmpty(C.m.geometry)); /* EMPTY_SKIP */
    if (GHOST_LINE && C.crown && C.m.material !== inkMat && C.m.material !== inkMatI) { /* (inkMatI: INK_INST) */ const gq = (C.lead || C).gq, ng = gq ? gq.length : 0; if (ng || C.gm) { let gm = C.gm; if (GHOST_GROW ? ng && (!gm || ng > gm.cap) : !gm && ng) { if (gm) { gm.parent.remove(gm); gm.dispose(); } const cap = GHOST_GROW ? Math.max(64, ng) : 64; gm = C.gm = new THREE.InstancedMesh(C.m.geometry, GHOST_MAT, cap); gm.cap = cap; gm.frustumCulled = false; gm.renderOrder = 2; gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); C.m.parent.add(gm); }
      const n = Math.min(ng, gm.cap), gim = gm.instanceMatrix.array; for (let q = 0; q < n; q++) { const s0 = gq[q] * 16; for (let e = 0; e < 16; e++) gim[q * 16 + e] = A[s0 + e]; } gm.count = n; gm.visible = n > 0; if (n) gm.instanceMatrix.needsUpdate = true; } } /* GHOST_LINE: the see-through copies */
    if (ch && INST_RANGE) { instR(C.m.instanceMatrix, lo, hi, 16); if (ic) instR(C.m.instanceColor, lo, hi, 3); } /* INST_RANGE */
    else if (ch) { C.m.instanceMatrix.updateRange.offset = 0; C.m.instanceMatrix.updateRange.count = k * 16; C.m.instanceMatrix.needsUpdate = true;
    if (ic) { C.m.instanceColor.updateRange.offset = 0; C.m.instanceColor.updateRange.count = k * 3; C.m.instanceColor.needsUpdate = true; } } /* nothing moved slot-wise: no upload */
    if (F) { F.count = kf; F.visible = kf > 0 && !(EMPTY_SKIP && geoEmpty(F.geometry)); /* EMPTY_SKIP */
      if (chf && INST_RANGE) { instR(F.instanceMatrix, flo, fhi, 16); if (fic) instR(F.instanceColor, flo, fhi, 3); } /* INST_RANGE */ else if (chf) { F.instanceMatrix.updateRange.offset = 0; F.instanceMatrix.updateRange.count = kf * 16; F.instanceMatrix.needsUpdate = true; if (fic) { F.instanceColor.updateRange.offset = 0; F.instanceColor.updateRange.count = kf * 3; F.instanceColor.needsUpdate = true; } } }
  }
  if (LOD_FADE) lfFlush(); /* LOD_FADE */
  if (TREE_BATCH) tbPass(); /* TREE_BATCH: one look, many meshes: one draw */
  if (SWING_DRAWS && SWING_DRAWS.merge) mgPass(); /* SWING_DRAWS.merge: look-alike groups drawn as one */
}
const SWING_DRAWS = { merge: true, sky: true, trCull: true }; /* swing draws (perf agent, Neil 14 Dec: "Try it. Small, almost invisible changes are OK"; v950 tablet ?prof: swing view 73 fps, 55 draws, render 2.2 ms vs the aim view's 90 fps, 40 draws, 1.5 ms). merge: a hole's culled instanced groups that draw the same mesh with an equivalent material (broadleaf and loblolly crowns, their inks, look-alike trunk kinds; near or far mesh) are drawn as one instanced draw: updateCull culls each group as before, then their drawn instances are copied (only what changed, the biggest group first) into one mesh and the groups are hidden; the Hunt's coast chunks join PARTS_ONE (Coniferous 1 tee 67 -> 59 draws, the Hunt 1 -6, most holes -2). sky: in a round's frame the sky picture is drawn after the opaque pass, depth-tested at the far plane, instead of first under everything (25-37% fewer fragments shaded in the swing view; the same pixels but a few at the very far plane). trCull: the tracer, its ink and its ground shadow get a bounding sphere when rebuilt and are frustum-culled (they were drawn off screen after a shot). false = all as v0.10; a part false = that part as v0.10 */
const MG_KEYS = ['opacity', 'transparent', 'side', 'vertexColors', 'alphaTest', 'depthTest', 'depthWrite', 'depthFunc', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'fog', 'toneMapped', 'colorWrite', 'stencilWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'wireframe', 'flatShading', 'dithering', 'premultipliedAlpha', 'visible', 'emissiveIntensity', 'map', 'gradientMap', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap', 'onBeforeCompile', 'clippingPlanes', 'clipIntersection', 'combine', 'reflectivity', 'refractionRatio', 'skinning', 'morphTargets', 'morphNormals']; /* SWING_DRAWS.merge: what has to match between two groups' materials (with the type, colour, emissive colour, defines and program key) */
const MGF = new WeakMap(); let MGN = 0; const mgId = x => { if (x === null || x === undefined) return '-'; if (typeof x !== 'object' && typeof x !== 'function') return String(x); let v = MGF.get(x); if (v === undefined) { v = ++MGN; MGF.set(x, v); } return '#' + v; }; /* SWING_DRAWS.merge: an object's identity as a short key */
function mgKey(o) { /* SWING_DRAWS.merge: the key two instanced meshes share when one draw can stand for both (same mesh, an equivalent opaque material, same place and draw settings); null: never merged */
  const m = o.material, g = o.geometry; if (!o.isInstancedMesh || o.__tb || o.userData.treeBatch || !m || Array.isArray(m) || m.transparent || m.isShaderMaterial || o.userData.tuft || o.userData.lodFade || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || !g || g.groups.length || Object.keys(g.morphAttributes).length) return null;
  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } /* (GROW_GPU's slot attributes and the like: plain instanced meshes only) */
  const s = g.__src || g, p = o.position, q = o.quaternion, c = o.scale, K = [m.type, mgId(s), g.drawRange.start, g.drawRange.count, m.color ? m.color.getHex() : '-', m.emissive ? m.emissive.getHex() : '-', m.customProgramCacheKey(), JSON.stringify(m.defines || null), o.renderOrder, mgId(o.parent), p.x, p.y, p.z, q.x, q.y, q.z, q.w, c.x, c.y, c.z, o.layers.mask, !!o.instanceColor, o.castShadow, o.receiveShadow];
  for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }
function mgBuild(L) { /* SWING_DRAWS.merge: the hole's sets (2+ look-alike meshes: groups' near and far meshes alike), each with one instanced mesh of its own (a VAO_OWN wrapper of the same mesh, the first member's material) */
  const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = mgKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }
  const S = []; for (const a of by.values()) { if (a.length < 2) continue; a.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.material.id - y.material.id || x.id - y.id); /* (the biggest group first: a group's count changing re-sends only the groups after it, so those are the small ones) */
    const o0 = a[0], cap = a.reduce((t, o) => t + o.instanceMatrix.count, 0), mm = new THREE.InstancedMesh(vaoGeo(o0.geometry.__src || o0.geometry), o0.material, cap); mm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (o0.instanceColor) { mm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); mm.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    mm.count = 0; mm.visible = false; mm.frustumCulled = false; mm.renderOrder = o0.renderOrder; mm.position.copy(o0.position); mm.quaternion.copy(o0.quaternion); mm.scale.copy(o0.scale); mm.layers.mask = o0.layers.mask; mm.userData.swdMerge = true; o0.parent.add(mm);
    S.push({ mm, mem: a.map(o => ({ o, n: -1, off: -1, va: -1, vc: -1 })) }); }
  return S; }
function mgDrop(S) { for (const s of S) { const M = s.mm; if (M.parent) M.parent.remove(M); M.dispose(); for (const e of s.mem) for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } /* SWING_DRAWS.merge: a set given up (the hole's groups changed): its members draw themselves again, sent whole (their own uploads were skipped while merged); the wrapper's mesh data stays (shared) */
function mgPass() { /* SWING_DRAWS.merge: after updateCull's full pass, each set's drawn instances into its one mesh (sets made on the hole's first pass, again if it gets more groups) */
  const L = CULL; if (!L || !L.length) return; let S = L.mg; if (!S || L.mgN !== L.length) { if (S) mgDrop(S); S = L.mg = mgBuild(L); L.mgN = L.length; }
  for (let i = 0; i < S.length; i++) mgSet(S[i]); }
function mgSet(s) { const M = s.mm, im = M.instanceMatrix.array, ic = M.instanceColor ? M.instanceColor.array : null; let off = 0, lo = Infinity, hi = -1;
  for (const e of s.mem) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;
    if (e.n < 0 || off !== e.off) s1 = n; /* new or moved along: all of it */
    else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } /* in place: only the slots updateCull rewrote (INST_RANGE's stretch) and any it grew by */
    if (s1 > s0) { im.set(a.array.subarray(s0 * 16, s1 * 16), (off + s0) * 16); if (ic && c) ic.set(c.array.subarray(s0 * 3, s1 * 3), (off + s0) * 3); if (off + s0 < lo) lo = off + s0; if (off + s1 - 1 > hi) hi = off + s1 - 1; }
    a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } /* (its stretch taken, as three's upload would) */
  M.count = off; M.visible = off > 0; if (hi >= lo) { instR(M.instanceMatrix, lo, hi, 16); if (ic) instR(M.instanceColor, lo, hi, 3); } }
const TB_DEFAULT = true; /* v0.22 (Neil 14 Dec): on for everyone after his iPhone A/B; ?tb=0 = off */ /* TREE_BATCH off unless the address asks (?tb): on this box its draw-call cut is clear but its CPU gain is within the noise and its GPU cost (4 texture reads a vertex) can only be weighed on a phone; Neil A/Bs ?prof against ?prof&tb on his tablet, then sets this true */
const TREE_BATCH = /[?&]tb=0\b/.test(location.search) ? false : (TB_DEFAULT || /[?&]tb\b/.test(location.search)) ? { multi: !/[?&]tb=loop\b/.test(location.search) } : false; /* tree batch (port agent, Neil 14 Dec: stay on r128, bring r187's BatchedMesh over; "small, almost invisible changes" OK): a hole's culled instanced groups of one look (material kind and settings, any colour) but different meshes (crown blobs, cones, trunks, far meshes, their ink hulls) are drawn as one: one merged mesh per look (each vertex tagged with its mesh), every drawn instance's matrix and colour in a float texture, and one three draw that becomes one WEBGL_multi_draw call (a sub-draw per mesh, with its instance count; a loop of draws without the extension). updateCull culls each group as before; their drawn instances are copied (only what changed) and sent with texSubImage2D, and the groups hidden. Coniferous 1 tee 60 -> 38 draws. Not: see-through crowns, fade copies, GROW_GPU, tufts, see-through or textured looks. ?tb on, ?tb=loop on with the per-mesh loop in place of the multi-draw, ?tb=0 off. false = as before */
const TBQ = { cur: null, gl: null, md: null, o: null, max: 64, up: 0, upN: 0 }; /* TREE_BATCH: the batch being drawn (set by its onBeforeRender), the context, WEBGL_multi_draw, three's drawElementsInstanced, meshes a batch at most; bytes / calls sent (?prof) */
const TB_MAT = { MeshToonMaterial: 1, MeshLambertMaterial: 1, MeshBasicMaterial: 0 }; /* TREE_BATCH: the material kinds batched (1: with normals) */
function tbObc(sh, r) { /* TREE_BATCH: the batch's shader edit, one text for every batch (one program per look): the instance's matrix and colour from the texture, handed to three's own instancing code */
  if (this.tbObcBase) this.tbObcBase.call(this, sh, r); sh.uniforms.tbTex = { value: this.tbTex }; sh.uniforms.tbBase = { value: this.tbBase };
  sh.vertexShader = '#define USE_INSTANCING_COLOR\nattribute float tbShape;\nuniform highp sampler2D tbTex;\nuniform float tbBase[64];\nmat4 tbM;\nvec3 tbC;\n#define instanceMatrix tbM\n#define instanceColor tbC\n' + sh.vertexShader.replace('void main() {', 'void main() {\n\t{ int i = int(tbBase[int(tbShape)]) + gl_InstanceID; ivec2 q = ivec2((i - (i / 64) * 64) * 4, i / 64); vec4 a = texelFetch(tbTex, q, 0), b = texelFetch(tbTex, q + ivec2(1, 0), 0), d = texelFetch(tbTex, q + ivec2(2, 0), 0), e = texelFetch(tbTex, q + ivec2(3, 0), 0); tbC = vec3(a.w, b.w, d.w); a.w = 0.0; b.w = 0.0; d.w = 0.0; tbM = mat4(a, b, d, e); }');
  sh.fragmentShader = '#define USE_COLOR\n' + sh.fragmentShader; }
function tbCK() { return 'treeBatch|' + this.tbBaseKey; } /* TREE_BATCH: the program key: the look's own key under ours */
function tbKey(o) { /* TREE_BATCH: the look two groups must share to be drawn together (not the mesh, not the colour); null: never batched */
  const m = o.material, g = o.geometry, q = o.quaternion, c = o.scale; if (!o.isInstancedMesh || !m || Array.isArray(m) || !(m.type in TB_MAT) || m.transparent || m.vertexColors || o.userData.tuft || o.userData.lodFade || o.userData.swdMerge || o.userData.treeBatch || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || q.x || q.y || q.z || q.w !== 1 || c.x !== 1 || c.y !== 1 || c.z !== 1 || !g || Object.keys(g.morphAttributes).length) return null; /* (a mesh's groups don't matter: one material draws it whole) */
  for (const k of ['map', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap']) if (m[k]) return null;
  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } const s = g.__src || g; if (!s.attributes.position || !s.attributes.normal || s.attributes.position.isInterleavedBufferAttribute || s.attributes.normal.isInterleavedBufferAttribute) return null; /* (normals always: toon shading, and INK_MIN's screen-width push on the ink hulls reads them; a mesh without them stays as it was) */
  const K = [m.type, m.customProgramCacheKey(), JSON.stringify(m.defines || null), m.emissive ? m.emissive.getHex() : '-', o.renderOrder, mgId(o.parent), o.layers.mask, o.castShadow, o.receiveShadow]; for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }
function tbBuild(L) { /* TREE_BATCH: the hole's batches (a look with 2+ different meshes) */
  if (!renderer.capabilities.isWebGL2) return []; const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = tbKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }
  const S = []; for (const a of by.values()) { const sh = new Map(); for (const o of a) { const g = o.geometry, s = g.__src || g, k = mgId(s) + ':' + g.drawRange.start + ':' + g.drawRange.count; let e = sh.get(k); if (!e) sh.set(k, e = { g: s, ds: g.drawRange.start, dc: g.drawRange.count, mem: [] }); e.mem.push(o); }
    if (sh.size < 2) continue; const all = [...sh.values()]; for (let i = 0; i < all.length; i += TBQ.max) S.push(tbMake(all.slice(i, i + TBQ.max))); } /* (one mesh: SWING_DRAWS.merge's job) */
  return S; }
function tbMake(sh) { /* TREE_BATCH: one batch: the merged mesh, the texture, the material (a copy of the first group's, white: the colours are in the texture) and its mesh */
  tbHook(); const o0 = sh[0].mem[0], m0 = o0.material, nrm = true; /* (every mesh has normals: tbKey) */ let nv = 0, ni = 0, cap = 0;
  for (const s of sh) { const g = s.g, n = g.index ? g.index.count : g.attributes.position.count, a = Math.max(0, s.ds), b = Math.min(n, s.dc === Infinity ? n : a + s.dc); s.i0 = a; s.ic = Math.max(0, b - a); nv += g.attributes.position.count; ni += s.ic; }
  const pos = new Float32Array(nv * 3), nor = nrm ? new Float32Array(nv * 3) : null, sid = new Float32Array(nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), base = new Float32Array(64); let vo = 0, io = 0;
  sh.forEach((s, si) => { const g = s.g, P = g.attributes.position, N = nrm ? g.attributes.normal : null, I = g.index; for (let i = 0; i < P.count; i++) { const k = (vo + i) * 3; pos[k] = P.getX(i); pos[k + 1] = P.getY(i); pos[k + 2] = P.getZ(i); if (N) { nor[k] = N.getX(i); nor[k + 1] = N.getY(i); nor[k + 2] = N.getZ(i); } sid[vo + i] = si; }
    s.off = io; for (let j = 0; j < s.ic; j++) idx[io + j] = (I ? I.getX(s.i0 + j) : s.i0 + j) + vo; io += s.ic; vo += P.count;
    s.mem.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.id - y.id); /* (the biggest group first: a count change moves only the small ones after it) */ s.base = cap; base[si] = cap; s.n = 0;
    s.E = s.mem.map(o => { o.updateMatrix(); const e = o.matrix.elements, c = o.material.color; o.__tb = true; cap += o.instanceMatrix.count; return { o, n: -1, off: -1, va: -1, vc: -1, cr: c.r, cg: c.g, cb: c.b, tx: e[12], ty: e[13], tz: e[14] }; }); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('tbShape', new THREE.BufferAttribute(sid, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  const rows = Math.max(1, Math.ceil(cap / 64)), D = new Float32Array(rows * 1024), tex = new THREE.DataTexture(D, 256, rows, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;
  const mat = m0.clone(); mat.color.setRGB(1, 1, 1); mat.onBeforeCompile = tbObc; mat.customProgramCacheKey = tbCK; mat.tbObcBase = m0.onBeforeCompile; mat.tbBaseKey = m0.customProgramCacheKey(); mat.tbTex = tex; mat.tbBase = base; /* (the look's own shader edit first, INK_MIN's on the ink hulls; one program per look) */ /* (tbTex on the material: the hole's dispose finds and frees it) */
  const bm = new THREE.InstancedMesh(geo, mat, 1); bm.frustumCulled = false; bm.renderOrder = o0.renderOrder; bm.layers.mask = o0.layers.mask; bm.castShadow = o0.castShadow; bm.receiveShadow = o0.receiveShadow; bm.visible = false; bm.userData.treeBatch = true;
  const n = sh.length, L = { c: new Int32Array(n), o: new Int32Array(n), n: new Int32Array(n), k: 0, tri: 0, rep: ni / 3, drawn: false }; bm.tbL = L; bm.onBeforeRender = tbBefore; bm.onAfterRender = tbAfter; o0.parent.add(bm);
  return { bm, sh, D, tex, rows, be: idx.BYTES_PER_ELEMENT, R: [] }; }
function tbBefore() { TBQ.cur = this.tbL; this.tbL.drawn = false; } /* TREE_BATCH: three's next drawElementsInstanced is this batch's */
function tbAfter() { const L = this.tbL; TBQ.cur = null; if (L.drawn) renderer.info.render.triangles += L.tri - L.rep; } /* (three counted the whole merged mesh once: the real count) */
function tbHook() { /* TREE_BATCH: the context's drawElementsInstanced, once: a batch's call becomes its multi-draw (or its loop); every other call as before */
  if (TBQ.gl) return; const gl = TBQ.gl = renderer.getContext(), o = TBQ.o = gl.drawElementsInstanced; TBQ.md = gl.getExtension('WEBGL_multi_draw');
  gl.drawElementsInstanced = function (m, c, t, off, n) { const L = TBQ.cur; if (L === null) return o.call(this, m, c, t, off, n); TBQ.cur = null; L.drawn = true; if (!L.k) return; if (TBQ.md && TREE_BATCH.multi) TBQ.md.multiDrawElementsInstancedWEBGL(m, L.c, 0, t, L.o, 0, L.n, 0, L.k); else for (let i = 0; i < L.k; i++) o.call(this, m, L.c[i], t, L.o[i], L.n[i]); }; }
function tbDrop(S) { for (const B of S) { const M = B.bm; if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); B.tex.dispose(); M.dispose(); for (const s of B.sh) for (const e of s.E) { e.o.__tb = false; for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } } /* TREE_BATCH: batches given up (the hole's groups changed): the groups draw themselves again, sent whole */
function tbPrep(L) { if (!L) return; if (L.tb && L.tbN === L.length) return; if (L.tb) tbDrop(L.tb); L.tb = tbBuild(L); L.tbN = L.length; L.mgN = -1; } /* TREE_BATCH: the hole's batches (built with the hole; again if it gets more groups; SWING_DRAWS.merge's sets made again after) */
function tbPass() { const L = CULL; if (!L || !L.length) return; if (!L.tb || L.tbN !== L.length) tbPrep(L); for (let i = 0; i < L.tb.length; i++) tbSet(L.tb[i]); } /* TREE_BATCH: after updateCull's full pass */
function tbSet(B) { /* TREE_BATCH: each group's drawn instances into its mesh's stretch of the texture (only what changed, as SWING_DRAWS.merge), the changed slots sent, the sub-draw list */
  const D = B.D, R = B.R, L = B.bm.tbL; R.length = 0; let k = 0, tri = 0;
  for (let si = 0; si < B.sh.length; si++) { const s = B.sh[si]; let off = 0;
    for (const e of s.E) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;
      if (e.n < 0 || off !== e.off) s1 = n; /* new or moved along: all of it */
      else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } /* in place: only the slots updateCull rewrote and any it grew by */
      if (s1 > s0) { const A = a.array, C = c ? c.array : null, d0 = s.base + off; for (let i = s0; i < s1; i++) { const d = (d0 + i) * 16, j = i * 16; for (let q = 0; q < 16; q++) D[d + q] = A[j + q]; D[d + 12] += e.tx; D[d + 13] += e.ty; D[d + 14] += e.tz; if (C) { D[d + 3] = e.cr * C[i * 3]; D[d + 7] = e.cg * C[i * 3 + 1]; D[d + 11] = e.cb * C[i * 3 + 2]; } else { D[d + 3] = e.cr; D[d + 7] = e.cg; D[d + 11] = e.cb; } }
        const lo = d0 + s0, hi = d0 + s1 - 1; if (R.length && lo - R[R.length - 1] <= 16) R[R.length - 1] = hi; else R.push(lo, hi); }
      a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } /* (its stretch taken, as three's upload would) */
    s.n = off; if (off) { L.c[k] = s.ic; L.o[k] = s.off * B.be; L.n[k] = off; k++; tri += off * s.ic / 3; } }
  L.k = k; L.tri = tri; B.bm.visible = k > 0; if (R.length) tbUp(B); }
function tbUp(B) { /* TREE_BATCH: the changed slots to the GPU, as rectangles of the texture (a part row, whole rows, a part row); before the texture's first upload, nothing (that upload sends it all) */
  const t = B.tex, P = renderer.properties.get(t); if (!P.__webglTexture || P.__version !== t.version) return; const gl = TBQ.gl, R = B.R, D = B.D; renderer.state.bindTexture(gl.TEXTURE_2D, P.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  for (let r = 0; r < R.length; r += 2) { let s = R[r]; const hi = R[r + 1]; while (s <= hi) { const row = s >> 6, c0 = s & 63; if (!c0 && hi - s + 1 >= 64) { const nr = (hi - s + 1) >> 6; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 256, nr, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += nr * 4096; s += nr * 64; } else { const e = Math.min(hi, (row << 6) + 63); gl.texSubImage2D(gl.TEXTURE_2D, 0, c0 * 4, row, (e - s + 1) * 4, 1, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += (e - s + 1) * 64; s = e + 1; } TBQ.upN++; } } }
const SKYL = { on: false, R: null }; /* SWING_DRAWS.sky: on while a round's frame draws the scene */
function skyLast() { /* SWING_DRAWS.sky: three puts the sky quad (its BackgroundMaterial, depth 1.0) at the front of the opaque list; in a round's frame it goes to the end of it, depth-tested (LessEqual: only where nothing opaque was drawn) */
  const R = renderer.renderLists.get(scene, 0); if (R !== SKYL.R) { SKYL.R = R; if (!R.__skyl) { R.__skyl = true; const u0 = R.unshift; R.unshift = function (o, g, m, go, z, gr) { u0(o, g, m, go, z, gr); if (m && m.name === 'BackgroundMaterial' && !m.transparent) { const L = R.opaque; if (SKYL.on && L.length > 1 && L[0].material === m) { L.push(L.shift()); m.depthTest = true; } else m.depthTest = false; } }; } }
  SKYL.on = true; }
const CULL_LIST_GHOST = true; /* CULL_LIST_GHOST (perf agent, Neil's v876 tablet log: updateCull the most sampled function of the game's own script): while GHOST_LINE shows a crown see-through, only crown groups walk the instances of their hidden cells (for the see-through copies); every other group keeps CULL_LIST (only the cells in view). The same instances, slots and see-through copies. false = as before (every group walked every instance then) */
const FSR = { k: 0, ch: false, lo: 1e9, hi: -1, kf: 0, chf: false, flo: 1e9, fhi: -1 };
function fsSet(n) { return { at: new Int32Array(n), of: new Int32Array(n).fill(-1), st: new Int32Array(n), dt: new Uint8Array(n), sc: new Uint8Array(n), cnt: 0, ep: 0 }; } /* MOCK_FIXED_SLOTS: slot -> instance, instance -> slot (-1: not drawn), this pass's stamp, dirty slots, slots holding a FAR_GROW-scaled copy */
function fsPack(Z, V, nv) { /* MOCK_FIXED_SLOTS: drop the instances not stamped this pass (each gap takes the last slot's instance), then add the new ones at the end in index order; returns the dirty range in FSR._lo/_hi */
  let lo = 1e9, hi = -1, s = 0; while (s < Z.cnt) { const i = Z.at[s]; if (Z.st[i] === Z.ep) { s++; continue; } Z.of[i] = -1; const last = --Z.cnt; if (s < last) { const j = Z.at[last]; Z.at[s] = j; Z.of[j] = s; Z.dt[s] = 1; if (s < lo) lo = s; if (s > hi) hi = s; } }
  for (let q = 0; q < nv; q++) { const i = V[q]; if (Z.st[i] !== Z.ep || Z.of[i] >= 0) continue; const t = Z.cnt++; Z.at[t] = i; Z.of[i] = t; Z.dt[t] = 1; if (t < lo) lo = t; if (t > hi) hi = t; }
  FSR._lo = lo; FSR._hi = hi; }
function fsPass(C, V, nv, F, im, ic, A, Cc, fim, fic, cx, cy, cz, FD2) { /* MOCK_FIXED_SLOTS: updateCull's copy loop with slots that stay put (same instances drawn, same matrices and colours, FAR_GROW's scaling kept) */
  const n = C.n, S = C.sph, Z = C.fsN || (C.fsN = fsSet(n)), ZF = F ? (C.fsF || (C.fsF = fsSet(n))) : null; Z.ep++; if (ZF) ZF.ep++; const gsv = FAR_GROW && C.far < 1e9 && !C.gpuG ? (C.lead || C).gs : null; /* (GROW_GPU: scaled in the shader) */
  if (F && !C.fpi) C.fpi = new Int32Array(C.n).fill(-1); if (!F && C.fsF && C.fsF.cnt) { C.fsF.cnt = 0; C.fsF.of.fill(-1); } /* (the far mesh off: its slots start afresh next time) */
  const LF = LOD_FADE && C.fm && (C.lp1 || C.lp2) ? lfOf(C) : null; if (LF) { LF.ep++; LF.fc = C.fcut2 ? Math.sqrt(C.fcut2) : Infinity; } /* LOD_FADE */
  for (let q = 0; q < nv; q++) { const i = V[q]; if (LF) { const g = lfPick(C, LF, i, F, S, cx, cy, cz, FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2); /* (FLY_CROWN_PX) */ if (g === 1) Z.st[i] = Z.ep; else if (g === 2) ZF.st[i] = ZF.ep; continue; } /* LOD_FADE */ if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; if (d2f > (FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2)) { if (C.fcut2 && d2f > C.fcut2) continue; ZF.st[i] = ZF.ep; continue; } } Z.st[i] = Z.ep; }
  fsPack(Z, V, nv); let lo = FSR._lo, hi = FSR._hi;
  if (gsv) for (let s = 0; s < Z.cnt; s++) { const i = Z.at[s], g = gsv[i]; if (g < 1 || Z.sc[s]) { Z.dt[s] = 1; if (s < lo) lo = s; if (s > hi) hi = s; } } /* FAR_GROW: a scaled copy is rewritten every pass, and once more when it is full size again */
  const GA = C.gpuG && hi >= lo ? C.m.geometry.attributes : null, gca = GA && GA.aGc.array, gfa = GA && GA.aGf.array, GL0 = C.lead || C; /* GROW_GPU */
  const mk = INST_SPARSE && hi >= lo ? ispMk(im, 16) : null, mkc = mk && ic ? ispMk(ic, 3) : null, mga = mk && GA ? ispMk(gca, 4) : null, mgf = mk && GA ? ispMk(gfa, 1) : null; /* INST_SPARSE (GROW_GPU's slot attributes too) */
  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0; if (mk) { mk[s] = 1; if (mkc) mkc[s] = 1; if (mga) { mga[s] = 1; mgf[s] = 1; } } const i = Z.at[s], s0 = i * 16, d0 = s * 16, gk = gsv ? gsv[i] : 1; if (GA) { const S = GL0.sph, j = i * 4, q = s * 4; gca[q] = S[j]; gca[q + 1] = S[j + 1]; gca[q + 2] = S[j + 2]; gca[q + 3] = S[j + 3]; gfa[s] = GL0.farA ? GL0.farA[i] : GL0.far; } /* GROW_GPU: the lead's centre and radius (a twin's are merged into it), as the CPU scale used */ if (gk < 1) { for (let e = 0; e < 16; e++) im[d0 + e] = (e < 11 && e % 4 !== 3) ? A[s0 + e] * gk : A[s0 + e]; Z.sc[s] = 1; } else { for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; Z.sc[s] = 0; } if (ic) { const s1 = i * 3, d1 = s * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } }
  if (GA) { instR(GA.aGc, lo, hi, 4); instR(GA.aGf, lo, hi, 1); } /* GROW_GPU */
  FSR.k = Z.cnt; FSR.ch = hi >= lo; FSR.lo = lo; FSR.hi = hi; FSR.kf = 0; FSR.chf = false; FSR.flo = 1e9; FSR.fhi = -1;
  if (ZF) { fsPack(ZF, V, nv); const fl = FSR._lo, fh = FSR._hi, fmk = INST_SPARSE && fh >= fl ? ispMk(fim, 16) : null, fmkc = fmk && fic ? ispMk(fic, 3) : null; /* INST_SPARSE */ for (let s = fl; s <= fh; s++) { if (!ZF.dt[s]) continue; ZF.dt[s] = 0; if (fmk) { fmk[s] = 1; if (fmkc) fmkc[s] = 1; } const i = ZF.at[s], s0 = i * 16, d0 = s * 16; for (let e = 0; e < 16; e++) fim[d0 + e] = A[s0 + e]; if (fic) { const s1 = i * 3, d1 = s * 3; fic[d1] = Cc[s1]; fic[d1 + 1] = Cc[s1 + 1]; fic[d1 + 2] = Cc[s1 + 2]; } } FSR.kf = ZF.cnt; FSR.chf = fh >= fl; FSR.flo = fl; FSR.fhi = fh; } }
