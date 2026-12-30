'use strict'; 
__SP.PHYS = () => ((() => {
  const YD = .9144, M = .04593, R = .021335, AREA = Math.PI * R * R, RHO = 1.2, GR = 9.81, K = .5 * RHO * AREA / M;
  const RPM = 2 * Math.PI / 60;
  const LIE = {
    tee: { e: .32, fric: .2, bite: .55, decel: 2.6, grip: .45 }, fairway: { e: .32, fric: .2, bite: .55, decel: 2.6, grip: .45 },
    fringe: { e: .28, fric: .19, bite: .62, decel: 1.4, grip: .6 }, green: { e: .27, fric: .16, bite: .78, decel: .45, grip: .85 },
    rough: { e: .15, fric: .45, bite: .3, decel: 6, grip: .15 }, deep: { e: .09, fric: .6, bite: .18, decel: 9.5, grip: .08 }, pine: { e: .1, fric: .55, bite: .22, decel: 8.5, grip: .1 } , sand: { e: .03, fric: .9, bite: 1.6, decel: 25, grip: 0 }, water: null
  };
  if (FESCUE) LIE.fescue = { e: .04, fric: .82, bite: .1, decel: 18, grip: .04, k0: 0 }; 
  
  function groundTop() { const H = typeof AUGD !== 'undefined' && AUGD && AUGD.H; if (!H || !H.a) return 9; if (H.top == null) { let m = -1e9; for (let i = 0; i < H.a.length; i++) if (H.a[i] > m) m = H.a[i]; H.top = Math.max(9, m + 1); } return H.top; } 
  function fly(o, groundH, dt = 1 / 240) {
    const fx = Math.sin(o.yaw), fz = -Math.cos(o.yaw);        
    const rx = -fz, rz = fx;                                  
    const la = o.launch * Math.PI / 180, ta = o.tilt * Math.PI / 180;
    let x = o.p.x * YD, y = o.p.y * YD, z = o.p.z * YD;
    let vx = fx * Math.cos(la) * o.speed, vy = Math.sin(la) * o.speed, vz = fz * Math.cos(la) * o.speed;
    
    const ax = rx * Math.cos(ta), ay = -Math.sin(ta), az = rz * Math.cos(ta);
    let w = o.spin * RPM; const wx = o.wind ? o.wind.x : 0, wz = o.wind ? o.wind.z : 0;
    const out = [{ t: 0, x: x / YD, y: y / YD, z: z / YD }]; let t = 0, apex = y; const gTop = groundH === groundHW ? groundTop() * YD : Infinity; 
    const windy = wx !== 0 || wz !== 0, spinDecay = Math.exp(-dt / 25), H3 = F3.hyp ? hyp3 : Math.hypot, py = o.p.y * YD; 
    for (let i = 0; i < 4000; i++) {
      const wk = windy ? Math.min(1.35, Math.pow(Math.max(.5, y - py) / 10, 1 / 7)) : 0, ux = vx - wx * wk, uy = vy, uz = vz - wz * wk, sp = H3(ux, uy, uz) || 1e-6;
      const S = R * w / sp, CL = .37 * (1 - Math.exp(-8 * S)), CD = Math.min(.42, .22 + .3 * S);
      
      let lx = ay * uz - az * uy, ly = az * ux - ax * uz, lz = ax * uy - ay * ux; const ll = H3(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
      const kd = K * CD * sp, kl = K * CL * sp * sp;
      vx += (-kd * ux + kl * lx) * dt; vy += (-kd * uy + kl * ly - GR) * dt; vz += (-kd * uz + kl * lz) * dt;
      x += vx * dt; y += vy * dt; z += vz * dt; t += dt; w *= spinDecay; if (y > apex) apex = y;
      if (i % 4 === 3) out.push({ t, x: x / YD, y: y / YD, z: z / YD });
      if (vy < 0 && y <= gTop) { const gh = groundH(x / YD, z / YD) * YD; if (y <= gh) { out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); break; } } 
    }
    return { pts: out, t, v: { x: vx, y: vy, z: vz }, spin: w / RPM, apex: apex / YD, axis: { x: ax, y: ay, z: az } };
  }
  function sideKick(groundH, X, Z, tx, tz, vn, L, lie) { const S = SIDE_KICK, f = (S.lie[lie] || 0) * (L.sk ?? 1);  if (!(f > 0) || !(S.k > 0)) return 0; 
    const sp = S.span, c0 = (groundH(X + tz * sp, Z - tx * sp) - groundH(X - tz * sp, Z + tx * sp)) / (2 * sp), c = Math.max(-S.smax, Math.min(S.smax, c0)); 
    const dv = Math.max(-S.cap, Math.min(S.cap, S.k * f * (1 + L.e) * vn * c)); return dv === 0 ? 0 : { x: -tz * dv, z: tx * dv }; }
  const _firm = {}; function cdFirm(lie) { const F = CD_FIRM[lie], B = LIE[lie]; if (!F || !B) return null; const c = _firm[lie]; if (c && c.k === CD_FIRM.k) return c.L; const L = { ...B }; for (const q in F) L[q] = B[q] + (F[q] - B[q]) * CD_FIRM.k; _firm[lie] = { k: CD_FIRM.k, L }; return L; } 
  
  function ground(...a) { const g = groundG(...a); let r; while (!(r = g.next()).done); return r.value; } 
  function* groundG(f, lieAt, groundH, grad, dt = 1 / 120, cup = false, lastOnly = false) { 
    const last = f.pts[f.pts.length - 1];
    let x = last.x * YD, z = last.z * YD, y = last.y * YD, vx = f.v.x, vy = f.v.y, vz = f.v.z, spin = f.spin;
    const SS = SAND_SPIN && f.sand; 
    const hv = Math.hypot(vx, vz) || 1, bx = -vx / hv, bz = -vz / hv; 
    
    
    let kx = 0, kz = 0; const tilt = f.axis ? Math.abs(f.axis.y) : 0;
    if (tilt > .02) { const sg = Math.sign(f.axis.y); kx = sg * vz / hv; kz = -sg * vx / hv; } 
    const out = lastOnly ? { a: [], push(...q) { if (q.length) this.a[0] = q[q.length - 1]; } } : [], events = []; let t = 0, air = false, first = true, lie = CADDIE_FAST ? null : lieAt(x / YD, -z / YD), rolling = false, holed = false; const cst = { inCup: false }; 
    let hX = NaN, hZ = NaN, hY = 0; const gH = (a, b) => { if (Object.is(a, hX) && Object.is(b, hZ)) return hY; hX = a; hZ = b; return hY = groundH(a, b); }; 
    for (let i = 0; i < 2400; i++) {
      if (F3.slice && (i & (TEE_FINISH ? 31 : 255)) === (TEE_FINISH ? 31 : 255)) yield; 
      lie = lieAt(x / YD, -z / YD);
      if (lie === 'water' && !(WATER_HOP && air)) { events.push({ t, type: 'water' }); break; }
      const L = (PEACH_SLOPES && lie === 'fairway' && psBankL(x / YD, -z / YD)) || (CD_FIRM && CD_FIRM.k && CID === 'countydown' && cdFirm(lie)) || LIE[lie] || LIE.rough, gu0 = x / YD, gv0 = -z / YD;  let g = CADDIE_FAST ? null : grad(gu0, gv0); 
      const gh = (CADDIE_FAST ? gH(x / YD, z / YD) : groundH(x / YD, z / YD)) * YD;
      if (!rolling) {
        if (air) { vy -= GR * dt; x += vx * dt; y += vy * dt; z += vz * dt; if (cup && hoSw()) { const da = Math.hypot(x / YD - PIN.u, -z / YD - PIN.v); if (da < CUP.R * HOLE_OUT.air && y - gh < HOLE_OUT.airH * YD && Math.hypot(vx, vz) / YD < HOLE_OUT.airV) { holed = true; t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, Math.hypot(vx, vz) / YD)); break; } }  if (y <= gh && vy < 0) { air = false; if (WATER_HOP && lieAt(x / YD, -z / YD) === 'water') { t += dt; out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); events.push({ t, type: 'water' }); break; } } else { t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); continue; } } 
        if (!g) g = grad(gu0, gv0); 
        
        const hs = Math.hypot(vx, vz), vn = Math.abs(vy), th = Math.atan2(vn, hs);
        const B = first ? L.bite * Math.pow(Math.max(0, SS ? spin * SAND_SPIN_K : spin) / 9000, 1.1) * (.25 + Math.sin(th)) : 0;
        const slopeT = hs > .01 ? (g.u * vx / hs + g.v * -vz / hs) : 0; 
        const k = Math.max(L.k0 ?? -.35, 1 - L.fric - Math.sin(th) * (.5 + .9 * B) - slopeT * 2.2); 
        const skv = SIDE_KICK && hs > .01 ? sideKick(groundH, x / YD, z / YD, vx / hs, vz / hs, vn, L, lie) : 0;  vx *= k; vz *= k; vy = vn * L.e; if (skv !== 0) { vx += skv.x; vz += skv.z; }
        if (first && tilt > .02) { const kick = L.grip * tilt * Math.min(1.2, Math.max(0, spin) / 9000) * hs * .12; vx += kx * kick; vz += kz * kick; } 
        spin *= first ? (lie === 'green' || lie === 'fringe' ? .86 : .7) : .95; first = false; y = gh; 
        events.push({ t, type: 'bounce', lie });
        if (cup) { const dcb = Math.hypot(x / YD - PIN.u, -z / YD - PIN.v), hsb = Math.hypot(vx, vz) / YD;
          if (CUP_OFF ? (dcb < CUP.R * CUP_SHOT.land && hsb < CUP_SHOT.landV) || (hoSw() && ((dcb < CUP.R * HOLE_OUT.land && hsb < HOLE_OUT.landV) || (dcb < CUP.R * HOLE_OUT.stick && hsb < HOLE_OUT.stickV))) : dcb < CUP.R && hsb < 4) {  holed = true; events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, hsb)); break; } 
          if (CUP_OFF && dcb < CUP.R && vy >= .7 && lie !== 'sand') events.push({ t, type: 'lip' }); } 
        if (vy < .7 || lie === 'sand') { rolling = true; vy = 0; } else air = true;
        t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); continue;
      }
      
      if (!g) g = grad(gu0, gv0);
      const sp = (F3.hyp ? hyp2 : Math.hypot)(vx, vz), pull = L.grip * Math.pow(Math.max(0, spin - 4600) / 3500, 1.1) * 6.5;
      let sx = -GR * g.u, sz = GR * g.v;   
      if (CD_POTS && CD_POTS.gather && CID === 'countydown' && lie !== 'green' && lie !== 'sand') { const q = potPull(gu0, gv0); if (q) { sx += GR * q.x; sz += GR * q.z; } } 
      if (SS && sx * vx + sz * vz > 0) { sx *= SAND_DOWNHILL; sz *= SAND_DOWNHILL; } 
      const side = tilt > .02 ? L.grip * Math.pow(Math.max(0, spin) / 3500, 1.1) * 6.5 * tilt * .36 : 0; 
      let axx = pull * bx + sx + kx * side, azz = pull * bz + sz + kz * side;
      if (sp > 1e-3) { axx -= L.decel * vx / sp; azz -= L.decel * vz / sp; }
      else if (Math.hypot(axx, azz) < L.decel * 1.1) { out.push({ t, x: x / YD, y: gh / YD, z: z / YD }); break; } 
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
  
  function speedFor(carry, o, groundH) {
    let lo = 12, hi = 95;
    for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2; const f = fly({ ...o, speed: mid, wind: null }, groundH, 1 / 120); const L = f.pts[f.pts.length - 1]; const d = Math.hypot(L.x - o.p.x, L.z - o.p.z); if (d < carry) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  
  function carryTable(o, groundH) {
    const tbl = [];
    if (SHORT_TBL) for (const sp of [4, 7]) { const f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60); const L = f.pts[f.pts.length - 1]; tbl.push([sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]); }
    for (let sp = 10; sp <= 96; sp += 6.6) { const f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60); const L = f.pts[f.pts.length - 1]; tbl.push([sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]); }
    return tbl;
  }
  function carryTableL(o, groundH) { 
    const sps = []; if (SHORT_TBL) sps.push(4, 7); for (let sp = 10; sp <= 96; sp += 6.6) sps.push(sp);
    const r = new Array(sps.length); return { lz: true, n: sps.length, has(i) { return !!r[i]; }, at(i) { let e = r[i]; if (!e) { const sp = sps[i], f = fly({ ...o, speed: sp, wind: null }, groundH, 1 / 60), L = f.pts[f.pts.length - 1]; e = r[i] = [sp, Math.hypot(L.x - o.p.x, L.z - o.p.z)]; } return e; } }; }
  function speedFromTable(tbl, carry) {
    if (tbl.lz) { const e0 = tbl.at(0); if (carry <= e0[1]) return e0[0] * carry / Math.max(1, e0[1]); 
      for (let i = 1; i < tbl.n; i++) { const b = tbl.at(i); if (carry <= b[1]) { const a = tbl.at(i - 1); return a[0] + (b[0] - a[0]) * (carry - a[1]) / (b[1] - a[1] || 1); } }
      return tbl.at(tbl.n - 1)[0]; }
    if (carry <= tbl[0][1]) return tbl[0][0] * carry / Math.max(1, tbl[0][1]);
    for (let i = 1; i < tbl.length; i++) if (carry <= tbl[i][1]) { const a = tbl[i - 1], b = tbl[i]; return a[0] + (b[0] - a[0]) * (carry - a[1]) / (b[1] - a[1] || 1); }
    return tbl[tbl.length - 1][0];
  }
  
  function spinFor(loft, q, h) {
    const lo = 2000 + (loft - 10.5) * 132, hi = 4000 + (loft - 10.5) * 132;
    const s = clamp01((loft - 16) / 28), pos = s * q + (1 - s) * (1 - q);
    const base = lo + (hi - lo) * pos;
    const extra = h > 0 ? h * (900 + loft * 12) : h * 500;   
    return Math.max(lo, Math.min(hi + 900, base + extra));
  }
  function launchFor(loft, h) { const s = clamp01((loft - 10) / 20); return loft * (.5 + .6 * (1 - s * s * (3 - 2 * s))) + wedgeLift(loft) + 3 * h; }
  function wedgeLift(loft) { const d = Math.max(0, loft - 42); return d * .15 + d * d * .035; } 
  const clamp01 = v => Math.max(0, Math.min(1, v));
  return { fly, ground, groundG, groundTop, speedFor, carryTable, carryTableL, speedFromTable, spinFor, launchFor, YD };
})());

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function fringeD(u, v) { const e = FRINGE, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); }


function greenH(u, v) { 
  if (AUGD) return 0; 
  if (Math.abs(u - FRINGE.c[0]) > 34 || Math.abs(v - FRINGE.c[1]) > 34) return 0;
  const d = fringeD(u, v); if (d > 1.45) return 0;
  const m = 1 - smooth(.92, 1.45, d), crown = .04 * (1 - Math.min(1, d / .95) ** 2);
  const toSand = d > .74 ? .4 * (COLLAR.on ? smooth(.95, 1.2, d) : smooth(.76, 1.08, d)) * (1 - smooth(1.9, 3.0, bunkerD(u, v, BUNKERS[0]))) : 0;
  return m * (crown - toSand);
}

function realH(u, v) { const G = REAL_H, x = clamp((u - G.u0) / G.d, 0, G.nu - 1.001), y = clamp((v - G.v0) / G.d, 0, G.nv - 1.001), i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, k = j * G.nu + i, h = H1_TRUE && G.h1 ? G.h1 : G.h; 
  return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fy) + (h[k + G.nu] * (1 - fx) + h[k + G.nu + 1] * fx) * fy; }
const TERRAIN_BASE = 2.6, TERRAIN_AMP = .72;
function waterD(u, v) { const e = WATER, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); }
const BLUFF_D = -66; 
const BUNKER_PRUNE = true; 
function bkGroups(P) {  const n = P.length, K = 8, nc = Math.ceil(n / K), B = new Float64Array(nc * 4), E6 = 1e-6;
  for (let c = 0; c < nc; c++) { let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (let i = c * K, e = Math.min(n, c * K + K); i < e; i++) { const a = P[i === 0 ? n - 1 : i - 1], b = P[i]; u0 = Math.min(u0, a[0], b[0]); u1 = Math.max(u1, a[0], b[0]); v0 = Math.min(v0, a[1], b[1]); v1 = Math.max(v1, a[1], b[1]); } B[c * 4] = u0 - E6; B[c * 4 + 1] = u1 + E6; B[c * 4 + 2] = v0 - E6; B[c * 4 + 3] = v1 + E6; }
  return { P, n, K, nc, B, lb: new Float64Array(nc) }; }
function bkMin(u, v, P, i0, i1, d2) {  const n = P.length; for (let i = i0; i < i1; i++) { const j = i === 0 ? n - 1 : i - 1, ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); } return d2; }
function bkDist2(u, v, P, e) {  let C = e._bkg; if (!C || C.P !== P || C.n !== P.length) C = e._bkg = bkGroups(P); const B = C.B, L = C.lb, K = C.K, n = C.n; let best = 0, bl = Infinity;
  for (let c = 0; c < C.nc; c++) { const q = c * 4, dx = Math.max(B[q] - u, 0, u - B[q + 1]), dy = Math.max(B[q + 2] - v, 0, v - B[q + 3]), l = dx * dx + dy * dy; L[c] = l; if (l < bl) { bl = l; best = c; } }
  let d2 = bkMin(u, v, P, best * K, Math.min(n, best * K + K), 1e9); for (let c = 0; c < C.nc; c++) { if (c === best || L[c] > d2) continue; d2 = bkMin(u, v, P, c * K, Math.min(n, c * K + K), d2); } return d2; }
function bunkerD(u, v, e) { if (e.sm) { if (u < e.box[0] - 6 || u > e.box[1] + 6 || v < e.box[2] - 6 || v > e.box[3] + 6) return 9; let d2 = 1e9; const P = e.sm; if (BUNKER_PRUNE && P.length >= 32 && u === u && v === v) d2 = bkDist2(u, v, P, e); else  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); }
  const d = Math.sqrt(d2) / 6; return inPoly(u, v, P) ? 1 - d : 1 + d; }  const du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry; return Math.hypot(x, y) / shR(Math.atan2(y, x), e); }
function pvPotDip(P, u, v) { let t = 0; for (const [pu, pv, r, dep] of P) { const du = u - pu, dv = v - pv; if (du > r || du < -r || dv > r || dv < -r) continue; const d = Math.hypot(du, dv); if (d >= r) continue; const x = Math.min(1, (r - d) / .5); t = Math.max(t, dep * x * x * (3 - 2 * x) + .15 * (1 - (d / r) * (d / r))); } return t; } 
function pvPotDrop(hgt, NU, NV, du, dv) { for (const [pu, pv, r, dep] of AUGD.LAB.pots) { const R = r + .8, i0 = Math.max(0, Math.floor((pu - R - MAP.U0) / du)), i1 = Math.min(NU, Math.ceil((pu + R - MAP.U0) / du)), j0 = Math.max(0, Math.floor((pv - R - MAP.V0) / dv)), j1 = Math.min(NV, Math.ceil((pv + R - MAP.V0) / dv)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(MAP.U0 + i * du - pu, MAP.V0 + j * dv - pv) < R) hgt[j * (NU + 1) + i] -= dep + .5; } } 
function pvPotMesh(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0; for (const [pu, pv, r] of AUGD.LAB.pots) { const rad = [0, r * .35, r * .7]; for (let x = r - .62; x < r + .2; x += .06) rad.push(x); for (let x = r + .3; x < r + 3.3; x += .3) rad.push(x); const S = 40, P = [], U = [], HC = [], I = []; for (const q of rad) for (let k = 0; k < S; k++) { const a = k / S * 6.283185, u = pu + Math.cos(a) * q, v = pv + Math.sin(a) * q, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let m = 0; m + 1 < rad.length; m++) for (let k = 0; k < S; k++) { const a = m * S + k, b = m * S + (k + 1) % S, c = a + S, d = b + S; I.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvPot = true; HS.add(m); } } 
function pvDigG(A) { return A._pvDig || (A._pvDig = A.LAB.dig.map(g => { const raw = atob(g.b64), a = new Float32Array(g.nu * g.nv); for (let i = 0; i < a.length; i++) { const x = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8; a[i] = (x & 0x8000 ? x - 0x10000 : x) / 100; } return { u0: g.u0, v0: g.v0, d: g.d, nu: g.nu, nv: g.nv, mx: g.max, a, u1: g.u0 + (g.nu - 1) * g.d, v1: g.v0 + (g.nv - 1) * g.d }; })); } 
function pvDigAt(A, u, v) { let t = 0; for (const g of pvDigG(A)) { if (u <= g.u0 || u >= g.u1 || v <= g.v0 || v >= g.v1) continue; const x = (u - g.u0) / g.d, y = (v - g.v0) / g.d, i = Math.min(g.nu - 2, x | 0), j = Math.min(g.nv - 2, y | 0), fx = x - i, fy = y - j, k = j * g.nu + i, a = g.a, h = (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + g.nu] * (1 - fx) + a[k + g.nu + 1] * fx) * fy; if (h > t) t = h; } return t; } 
function pvDigDrop(hgt, NU, NV, du, dv) { for (const g of pvDigG(AUGD)) { const i0 = Math.max(0, Math.floor((g.u0 - .8 - MAP.U0) / du)), i1 = Math.min(NU, Math.ceil((g.u1 + .8 - MAP.U0) / du)), j0 = Math.max(0, Math.floor((g.v0 - .8 - MAP.V0) / dv)), j1 = Math.min(NV, Math.ceil((g.v1 + .8 - MAP.V0) / dv)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = MAP.U0 + i * du, v = MAP.V0 + j * dv; if (pvDigAt(AUGD, u, v) > .02 || pvDigAt(AUGD, u + .8, v) > .02 || pvDigAt(AUGD, u - .8, v) > .02 || pvDigAt(AUGD, u, v + .8) > .02 || pvDigAt(AUGD, u, v - .8) > .02) hgt[j * (NU + 1) + i] -= g.mx + .5; } } } 
function pvDigMesh(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0, s = .4; for (const g of pvDigG(AUGD)) { const ua = g.u0 - 3.2, va = g.v0 - 3.2, nx = Math.ceil((g.u1 - g.u0 + 6.4) / s) + 1, ny = Math.ceil((g.v1 - g.v0 + 6.4) / s) + 1, P = [], U = [], HC = [], I = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const u = ua + x * s, v = va + y * s, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let y = 0; y + 1 < ny; y++) for (let x = 0; x + 1 < nx; x++) { const a = y * nx + x, b = a + 1, c = a + nx, d = c + 1; I.push(a, b, c, b, d, c); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); geo.setIndex(I); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvDig = true; HS.add(m); } } 
const PV_DIG1 = true; 
function pvDigMeshOne(mat) { const W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0, s = .4, P = [], U = [], HC = [], I = []; for (const g of pvDigG(AUGD)) { const o = P.length / 3, ua = g.u0 - 3.2, va = g.v0 - 3.2, nx = Math.ceil((g.u1 - g.u0 + 6.4) / s) + 1, ny = Math.ceil((g.v1 - g.v0 + 6.4) / s) + 1; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const u = ua + x * s, v = va + y * s, h = groundHeight(u, v) + .04; P.push(u, v, h); HC.push(h); U.push((u - MAP.U0) / W, (v - MAP.V0) / Hh); } for (let y = 0; y + 1 < ny; y++) for (let x = 0; x + 1 < nx; x++) { const a = o + y * nx + x, b = a + 1, c = a + nx, d = c + 1; I.push(a, b, c, b, d, c); } } if (!I.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('hc', new THREE.Float32BufferAttribute(HC, 1)); geo.setIndex(I); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.userData.pvDig = true; HS.add(m); } 
function cdFineAt(g, u, v) { if (u <= g.u0 || u >= g.u1 || v <= g.v0 || v >= g.v1) return 0; const x = (u - g.u0) / g.d, y = (v - g.v0) / g.d, i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * g.nu + i, a = g.a; return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + g.nu] * (1 - fx) + a[k + g.nu + 1] * fx) * fy; } 
function cdFineW(g, u, v) { const x = clamp((u - g.u0) / (g.d * g.wk), 0, Math.max(0, g.wnu - 1.001)), y = clamp((v - g.v0) / (g.d * g.wk), 0, Math.max(0, g.wnv - 1.001)), i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * g.wnu + i, w = g.w, i1 = i + 1 < g.wnu ? 1 : 0, j1 = j + 1 < g.wnv ? g.wnu : 0; return (w[k] * (1 - fx) + w[k + i1] * fx) * (1 - fy) + (w[k + j1] * (1 - fx) + w[k + j1 + i1] * fx) * fy; } 
function fgLight() { return AUGD && AUGD.GFC && AUGD.GFC !== CD_FINE ? AUGD.GFC.light || null : CD_FINE_LIGHT; } 
function cdFineMat(src) { 
  const vs = src.vertexShader, fs = src.fragmentShader; if (!vs.includes('void main(){') || !fs.includes('varying vec2 vUv;') || !fs.includes('gl_FragColor=vec4(c,1.0);')) return null;
  const Lt = !!fgLight(), U = Object.assign({}, src.uniforms, { gcut: { value: new THREE.Vector4(0, 0, 0, 0) } }, Lt ? { gshK: { value: 1 } } : {}), m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: Lt ? vs.replace('void main(){', 'attribute float gsh; uniform float gshK; varying float vS; void main(){ vS=gsh*gshK;') : vs, fragmentShader: Lt ? fs.replace('varying vec2 vUv;', 'varying float vS; varying vec2 vUv;').replace('gl_FragColor=vec4(c,1.0);', 'c*=1.0+vS; gl_FragColor=vec4(c,1.0);') : fs }); 
  THREE.Material.prototype.copy.call(m, src); m.defines = Object.assign({}, src.defines); m.extensions = Object.assign({}, src.extensions); return m; }
const FINE_FAR = { eps: .003, px: .25, hy: .92 }; 
function* fineFarG(H, nx, ny, eps) { 
  let S = 1; while (S < Math.max(nx, ny)) S *= 2; const G = S + 1, n1 = nx + 1, E = new Float32Array(G * G), NT = S * S * 2 - 2, NP = NT - S * S, C = new Uint16Array(NT * 4), one = new Uint32Array(nx * ny), out = [];
  for (let i = 0; i < NT; i++) { let id = i + 2, ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0; if (id & 1) bx = by = cx = S; else ax = ay = cy = S;
    while ((id >>= 1) > 1) { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (id & 1) { bx = ax; by = ay; ax = cx; ay = cy; } else { ax = bx; ay = by; bx = cx; by = cy; } cx = mx; cy = my; }
    C[i * 4] = ax; C[i * 4 + 1] = ay; C[i * 4 + 2] = bx; C[i * 4 + 3] = by; if ((i & 8191) === 8191) yield; }
  for (let i = NT - 1; i >= 0; i--) { const ax = C[i * 4], ay = C[i * 4 + 1], bx = C[i * 4 + 2], by = C[i * 4 + 3], mx = (ax + bx) >> 1, my = (ay + by) >> 1, cx = mx + my - ay, cy = my + ax - mx, k = my * G + mx;
    let e = ax <= nx && bx <= nx && cx <= nx && ay <= ny && by <= ny && cy <= ny ? Math.abs(H[my * n1 + mx] - (H[ay * n1 + ax] + H[by * n1 + bx]) / 2) : 1e9; 
    if (e < 1e9 && Math.abs(ax - bx) + Math.abs(ay - by) === 2 && (ax === bx || ay === by)) { const c = H[cy * n1 + cx]; e = Math.max(e, Math.abs(H[ay * n1 + ax] + c - H[cy * n1 + ax] - H[ay * n1 + cx]) / 2, Math.abs(H[by * n1 + bx] + c - H[cy * n1 + bx] - H[by * n1 + cx]) / 2); } 
    if (i < NP) e = Math.max(e, E[((ay + cy) >> 1) * G + ((ax + cx) >> 1)], E[((by + cy) >> 1) * G + ((bx + cx) >> 1)]); if (e > E[k]) E[k] = e; if ((i & 8191) === 0) yield; }
  const go = (ax, ay, bx, by, cx, cy) => { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && E[my * G + mx] > eps) { go(cx, cy, ax, ay, mx, my); go(bx, by, cx, cy, mx, my); } else if (ax <= nx && bx <= nx && cx <= nx && ay <= ny && by <= ny && cy <= ny) {
    if (Math.abs(ax - bx) === 1 && Math.abs(ay - by) === 1) { const x = Math.min(ax, bx), y = Math.min(ay, by), q = y * nx + x, r = one[q] - 1, p = y * n1 + x; if (r >= 0) { out[r] = p; out[r + 1] = p + n1; out[r + 2] = p + 1; out.push(p + n1, p + n1 + 1, p + 1); return; } one[q] = out.length + 1; } 
    out.push(ay * n1 + ax, by * n1 + bx, cy * n1 + cx); } };
  go(0, 0, S, S, S, 0); yield; go(S, S, 0, 0, 0, S); yield; return out; }
const FINE_CULL = true; 
function fineCullL(geo, H, nx, ny, s) { 
  const Q = 8, I = geo.index.array, n = nx * ny * 6, X = new I.constructor(n), bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q), B = new Float32Array(bx * by * 2), at = new Int32Array(bx), n1 = nx + 1; let w = 0;
  for (let i = 0; i < bx; i++) { at[i] = w; const a = i * Q, b = Math.min(nx, a + Q); for (let t = 0; t < ny; t++) { const r = (t * nx + a) * 6, e = (t * nx + b) * 6; for (let q = r; q < e; q++) X[w++] = I[q]; } }
  for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) { let lo = Infinity, hi = -Infinity; for (let t = j * Q, te = Math.min(ny, t + Q); t <= te; t++) for (let c = i * Q, ce = Math.min(nx, c + Q); c <= ce; c++) { const h = H[t * n1 + c]; if (h < lo) lo = h; if (h > hi) hi = h; } B[(j * bx + i) * 2] = lo - .05; B[(j * bx + i) * 2 + 1] = hi + .05; }
  I.set(X); return { Q, nx, ny, s, bx, by, B, at, all: n, sz: I.BYTES_PER_ELEMENT, M: new THREE.Matrix4(), c: new Int32Array(bx), o: new Int32Array(bx), k: 0, idx: 0, drawn: false, F: null }; }
function fineBefore(r, sc, cam) { 
  const L = this.gbL, F = L.F; L.drawn = false; if (!F || !F.near || F.far && F.far.on === 1 || this.geometry.drawRange.count < L.all) return;
  const m = L.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld).elements, Q = L.Q, s = L.s, x0 = -L.nx * s / 2, y0 = L.ny * s / 2; let k = 0, idx = 0;
  for (let i = 0; i < L.bx; i++) { const xa = x0 + i * Q * s, wd = Math.min(Q, L.nx - i * Q), xb = xa + wd * s; let a = -1, b = -1;
    for (let j = 0; j < L.by; j++) { const ya = y0 - j * Q * s, yb = y0 - Math.min(L.ny, j * Q + Q) * s, q = (j * L.bx + i) * 2; let out = 31;
      for (let v = 0; v < 8 && out; v++) { const x = v & 1 ? xb : xa, y = v & 2 ? yb : ya, z = L.B[q + (v >> 2)], W = m[3] * x + m[7] * y + m[11] * z + m[15], cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cz = m[2] * x + m[6] * y + m[10] * z + m[14]; out &= (cx < -W ? 1 : 0) | (cx > W ? 2 : 0) | (cy < -W ? 4 : 0) | (cy > W ? 8 : 0) | (cz < -W ? 16 : 0); }
      if (!out) { if (a < 0) a = j; b = j; } }
    if (a >= 0) { const f = a * Q, e = Math.min(L.ny, b * Q + Q), n = (e - f) * wd * 6; L.c[k] = n; L.o[k++] = (L.at[i] + f * wd * 6) * L.sz; idx += n; } }
  L.k = k; L.idx = idx; GBQ.cur = L; } 
function* cdFineMeshG(cm) { 
  const g = AUGD.GFD, FC = AUGD.GFC || CD_FINE, s = FC.step, E = FC.edge, ua = g.u0 - E, va = g.v0 - E, nx = Math.round((g.u1 - g.u0 + 2 * E) / s), ny = Math.round((g.v1 - g.v0 + 2 * E) / s), Wr = nx * s, Hr = ny * s, cu = ua + Wr / 2, cv = va + Hr / 2, W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0;
  const mat = cdFineMat(cm); if (!mat) return; const geo = planeTA(Wr, Hr, nx, ny), pa = geo.attributes.position, uv = geo.attributes.uv, n1 = nx + 1, N = n1 * (ny + 1), HC = new Float32Array(N), T = fgLight() ? new Float32Array(N) : null, GS = fgLight() ? new Float32Array(N) : null;
  for (let t = 0; t <= ny; t++) { const v = va + (ny - t) * s; for (let i = 0; i <= nx; i++) { const k = t * n1 + i, u = ua + i * s, h = groundHeight(u, v); pa.setZ(k, h); HC[k] = h; if (T) T[k] = terrainH(u, v); uv.setXY(k, (u - MAP.U0) / W, (v - MAP.V0) / Hh); } if (t % 6 === 5) yield; } 
  if (fgLight()) { const LT = fgLight(), R = LT.hp, B = new Float32Array(N), C = new Float32Array(N), box = (src, dst, along) => { const L = along ? nx + 1 : ny + 1, M = along ? ny + 1 : nx + 1; for (let b = 0; b < M; b++) { let acc = 0; const at = q => along ? b * n1 + clamp(q, 0, L - 1) : clamp(q, 0, L - 1) * n1 + b; for (let q = -R; q <= R; q++) acc += src[at(q)]; for (let q = 0; q < L; q++) { dst[along ? b * n1 + q : q * n1 + b] = acc / (2 * R + 1); acc += src[at(q + R + 1)] - src[at(q - R)]; } } }; 
  box(T, B, true); box(B, C, false); box(C, B, true); box(B, C, false); yield; 
  const Lu = sun.position.x, Lv = -sun.position.z, Ll = Math.hypot(Lu, Lv) || 1, lu = Lu / Ll, lv = Lv / Ll; 
  for (let t = 0; t <= ny; t++) for (let i = 0; i <= nx; i++) { const k = t * n1 + i, hp = q => T[q] - C[q], gu = (hp(t * n1 + Math.min(nx, i + 1)) - hp(t * n1 + Math.max(0, i - 1))) / ((Math.min(nx, i + 1) - Math.max(0, i - 1)) * s), gv = (hp(Math.max(0, t - 1) * n1 + i) - hp(Math.min(ny, t + 1) * n1 + i)) / ((Math.min(ny, t + 1) - Math.max(0, t - 1)) * s), w = cdFineW(g, ua + i * s, va + (ny - t) * s), f = clamp((w - .35) / .65, 0, 1); GS[k] = clamp(-(gu * lu + gv * lv) * LT.shade, -LT.smax, LT.smax) * f * f * (3 - 2 * f); } } 
  let far = null; if (FINE_FAR && !fgLight()) { const I = geo.index.array, L = yield* fineFarG(HC, nx, ny, FINE_FAR.eps); if (L.length < I.length * .8) { const J = new I.constructor(I.length + L.length); J.set(I); J.set(L, I.length); geo.setIndex(new THREE.BufferAttribute(J, 1)); far = { n: I.length, m: L.length, on: -1 }; } } 
  const cull = FINE_CULL && GROUND_BATCH ? fineCullL(geo, HC, nx, ny, s) : null; yield; 
  geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (fgLight()) geo.setAttribute('gsh', new THREE.BufferAttribute(GS, 1)); geo.computeBoundingSphere(); yield;
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(cu, 0, -cv); m.renderOrder = -1; m.userData.cdFine = true; m.visible = false; HS.add(m); if (cull) { m.gbL = cull; m.onBeforeRender = fineBefore; m.onAfterRender = gbAfter; } 
  let hy = 0; for (let k = 0; k < N; k++) hy += HC[k]; HS.ud.cdFine = { m, mat, cm, far, ua, ub: ua + Wr, va, vb: va + Hr, nr: FC.near, hy: hy / N, cut: [(g.u0 + g.u1) / 2, -(g.v0 + g.v1) / 2, (g.u1 - g.u0) / 2, (g.v1 - g.v0) / 2], near: false }; if (cull) cull.F = HS.ud.cdFine; }
function cdFineCull(F, cp) { 
  const du = Math.max(F.ua - cp.x, 0, cp.x - F.ub), dv = Math.max(F.va + cp.z, 0, -cp.z - F.vb), d = Math.hypot(du, dv, cp.y - F.hy), near = d < F.nr, gc = F.cm.uniforms.gcut;
  if (near !== F.near) { F.near = near; F.m.visible = near; if (gc) { if (near) gc.value.set(F.cut[0], F.cut[1], F.cut[2], F.cut[3]); else gc.value.set(0, 0, 0, 0); } }
  if (F.far) { const q = !near ? -1 : d > FINE_FAR.eps * camera.projectionMatrix.elements[5] * renderer.domElement.height * .5 / FINE_FAR.px * (F.far.on > 0 ? FINE_FAR.hy : 1) ? 1 : 0; if (q !== F.far.on) { F.far.on = q; const g = F.m.geometry; if (q < 0) g.setDrawRange(0, Infinity); else if (q) g.setDrawRange(F.far.n, F.far.m); else g.setDrawRange(0, F.far.n); } } 
  if (near && fgLight()) F.mat.uniforms.gshK.value = clamp((F.nr - d) / fgLight().band, 0, 1); }
function terrainH(u, v) {
  if (AUGD) { let h = AUGD.relief(u, v, AUGD.GFD ? AUGD.hAt(u, v) + cdFineAt(AUGD.GFD, u, v) : AUGD.hAt(u, v));  if (AUGD.LIP) h -= lipDip(AUGD, u, v);  if (PV_POT && AUGD.LAB && AUGD.LAB.pots) h -= pvPotDip(AUGD.LAB.pots, u, v);  if (PV_DIG && AUGD.LAB && AUGD.LAB.dig) h -= pvDigAt(AUGD, u, v);  const w = AUGD.wAt(u, v); const LB = LAB_SAW_BULKHEAD && AUGD.LAB && AUGD.LAB.bulkhead, sI = !!(LB && LAB_SAW_ISLET && w > 0 && AUGD.LAB.islet && inPoly(u, v, AUGD.LAB.islet.poly)); if (w > -1.4 && !sI && !(LB && w <= 0)) h += AUGD.dig(w);  if (LB && w > 0 && !sI) h = Math.min(h, LB.wl + AUGD.dig(w)); 
    return h; } 
  const edge = (1 - smooth(128, 148, -u)) * smooth(-38, -18, v) * (1 - smooth(368, 388, v));
  let h = edge * (TERRAIN_BASE + realH(u, v)); 
  const bu = bluffU(v); if (u > bu) { const t = clamp((u - bu) / 16, 0, 1), k = 1 - (1 - t) * (1 - t) * (1 - .35 * t); h = h * (1 - k) + BLUFF_D * k; if (u > bu + 22) h = BLUFF_D - 3 * smooth(bu + 22, bu + 26, u); } 
  for (const b of BUNKERS) if (b.deep) { const d = bunkerD(u, v, b); if (d < 1.6) h += (-.9 * (1 - smooth(.7, 1.0, d)) + .45 * Math.exp(-(((d - 1.14) / .13) ** 2))) * smooth(1.0, 1.25, fringeD(u, v)); }  
  return h;
}



__SP.COLLAR = () => ({ on: true, band: 4, tabs: new Map() });
const groundRaw = (u, v) => terrainH(u, v) + greenH(u, v);
function psBankL(u, v) { const q = psBankAt(u, v); return q ? q.L : null; } 
__SP.$5891704a = () => { if (PINS.late.on) { PINS.late.on = false; PIN = PINS.pick(); holeUI(); }
}; 
const CADDIE_GROUND_FAST = true; 
let _ctG = {}, _ctT = null; 
function collarTab() { if (CADDIE_GROUND_FAST && _ctG === GREEN && _ctT) return _ctT; const T = COLLAR.tabs.get(GREEN); if (T) { if (CADDIE_GROUND_FAST) { _ctG = GREEN; _ctT = T; } return T; } const g = collarTabG(); let r; while (!(r = g.next()).done); return r.value; } 
function* collarTabG() { 
  const key = GREEN; let T = COLLAR.tabs.get(key); if (T) return T;
  const N = 72, cu = GREEN.c ? GREEN.c[0] : PIN.u, cv = GREEN.c ? GREEN.c[1] : PIN.v, sg = new Float32Array(N), sf = new Float32Array(N), lb = new Float32Array(N); let rmax = 0;
  const hz = L => L === 'sand' || L === 'water';
  for (let k = 0; k < N; k++) { const a = k / N * 6.283185, du = Math.cos(a), dv = Math.sin(a); let g = -1, f = -1, h = 1e9;
    for (let s = .1; s < 90; s += .2) { const L = lieAt(cu + du * s, cv + dv * s);
      if (g < 0) { if (L !== 'green') { g = s; if (L !== 'fringe') { f = s; if (hz(L)) h = s; break; } } continue; }
      if (f < 0) { if (L !== 'fringe') { f = s; if (hz(L)) { h = s; break; } } continue; }
      if (hz(L)) { h = s; break; } if (s > f + COLLAR.band + 1) break; }
    if (g < 0) g = 90; if (f < 0) f = g;
    sg[k] = g; sf[k] = f; lb[k] = clamp(h - f - .3, 0, COLLAR.band); rmax = Math.max(rmax, f + lb[k] + .5); if (k % 9 === 8 || (BUILD_TSLICE && bsDue())) yield; }
  T = { N, cu, cv, sg, sf, lb, rmax, sk: psColSk(N) }; COLLAR.tabs.set(key, T); return T; }
function psColSk(N) { const H = psHole(); if (!H || !H.col) return null; const sk = new Float32Array(N); for (let k = 0; k < N; k++) sk[k] = H.col[3] * psArcW(H.col, k / N * 360); return sk; } 
const psMix = (h, z, u, v) => h + (groundRaw(u, v) - h) * z; 
function* caddieWarmG() { 
  if (GREEN) { try { yield* collarTabG(); } catch (e) {} } yield;
  try { PHYS.groundTop(); } catch (e) {}
  const P = [], add = L => { if (L) for (const q of L) { const pp = q && (q.P || q.sm || q); if (Array.isArray(pp) && pp.length > 24 && Array.isArray(pp[0])) P.push(pp); } };
  try { if (AUGD) for (const k of ['water', 'ob', 'own', 'fwy', 'pine', 'tees', 'og', 'fescue']) add(AUGD[k]); add(BUNKERS); add([GREEN, FRINGE, PRACTICE, FW]); } catch (e) {}
  for (let i = 0; i < P.length; i++) { for (let n = 0; n < 8 && !polyIdx(P[i]); n++); if (i % 6 === 5) yield; } yield;
  try { treeGrid(); treesNearWet(); } catch (e) {} yield;
  for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; if (t.gy == null) t.gy = groundHeight(t.u, t.v); treeExt(t); if (i % 40 === 39) yield; } }
function psPaint(g, X, Y, ppy) { const B = AUGD && psBanks(AUGD); if (!B) return; const R = rng(4273), path = P => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); }; 
  const W = AUGD.water, dry = () => { for (const w of W) { path(w.P); g.rect(-50, -50, MAP.W + 100, MAP.H + 100); g.clip('evenodd'); } }, ink = (S, lw, al) => { for (let pass = 0; pass < 2; pass++) { const j = pass ? 1.6 : .5; g.beginPath(); for (const L of S) L.forEach((p, i) => { const x = X(p[0]) + (R() - .5) * j, y = Y(p[1]) + (R() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = pass ? lw * .55 : lw; g.strokeStyle = `rgba(29,42,26,${pass ? al * .45 : al})`; g.lineJoin = 'round'; g.stroke(); } };
  for (const q of B) { if (!q.own) continue; const P = q.P, [u0, u1, v0, v1] = q.b, x0 = X(u0) - 4, w = (u1 - u0) * ppy + 8;
    g.save(); path(P); g.clip(); g.save(); dry(); for (let v = Math.floor(v0 / 7) * 7, k = Math.floor(v0 / 7); v < v1; v += 7, k++) { g.fillStyle = k % 2 ? '#a4d75a' : '#95cb4f'; g.fillRect(x0, Y(v + 7), w, 7 * ppy + 1); }
    g.beginPath(); for (let i = 0, n = Math.ceil(2600 * (u1 - u0) * (v1 - v0) / (240 * 195)); i < n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), l = 3 + R() * 4; g.moveTo(x, y); g.lineTo(x + Math.cos(-1.05) * l, y + Math.sin(-1.05) * l); } g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke(); g.restore();
    if (q.wf) { g.restore(); const N = []; for (const w of W) { let run = null; const Z = w.P, near = (u, v) => inPoly(u, v, P) || P.some(p => Math.hypot(p[0] - u, p[1] - v) < 1.6); for (let i = 0; i < Z.length; i++) { const a = Z[i], b = Z[(i + 1) % Z.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) { const u = a[0] + (b[0] - a[0]) * k / n, v = a[1] + (b[1] - a[1]) * k / n; if (near(u, v)) { if (run) run.push([u, v]); else N.push(run = [[u, v]]); } else run = null; } } } 
      for (const w of W) { g.save(); path(w.P); g.clip(); g.lineJoin = 'round'; for (const [lw, c] of [[3.9, '#3fb2e0'], [3.6, 'rgba(115,211,242,.8)'], [1.6, '#73d3f2']]) { g.beginPath(); for (const L of N) L.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.lineWidth = lw * ppy; g.strokeStyle = c; g.stroke(); } g.restore(); }
      g.save(); path(P); g.clip(); }
    ink(W.filter(w => w.b[0] < u1 && w.b[1] > u0 && w.b[2] < v1 && w.b[3] > v0).map(w => w.P.concat([w.P[0]])), 3, .9); g.restore(); 
    let ar = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) ar += (P[j][0] + P[i][0]) * (P[i][1] - P[j][1]); const sg = ar > 0 ? 1 : -1, S = []; let run = null;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .01) continue; const l = lieAug((a[0] + b[0]) / 2 + sg * (b[1] - a[1]) / L * .7, (a[1] + b[1]) / 2 - sg * (b[0] - a[0]) / L * .7); if (l === 'rough' || l === 'deep') { if (run) run.push(b); else S.push(run = [a, b]); } else run = null; }
    if (S.length) { g.save(); dry(); ink(S, 2.6, .8); g.restore(); } } }
function groundHeight(u, v) {
  if (!COLLAR.on) return groundRaw(u, v);
  const T = collarTab(), du = u - T.cu, dv = v - T.cv; if (CADDIE_GROUND_FAST && (du > T.rmax || du < -T.rmax || dv > T.rmax || dv < -T.rmax)) return groundRaw(u, v);  const r = Math.hypot(du, dv); if (r > T.rmax || r < 1) return groundRaw(u, v);
  let x = Math.atan2(dv, du) / 6.283185 * T.N; if (x < 0) x += T.N; const i = Math.floor(x) % T.N, j = (i + 1) % T.N, f = x - Math.floor(x), z = T.sk ? T.sk[i] + (T.sk[j] - T.sk[i]) * f : 0; if (z >= .999) return groundRaw(u, v); 
  const sg = T.sg[i] + (T.sg[j] - T.sg[i]) * f, g = r - sg; if (g <= 0) return groundRaw(u, v);
  const fw = T.sf[i] + (T.sf[j] - T.sf[i]) * f - sg, lb = T.lb[i] + (T.lb[j] - T.lb[i]) * f, B = fw + lb; if (fw <= 0 || g >= B) return groundRaw(u, v);
  const w = fw * smooth(.8, 2, lb); if (w <= .01) return groundRaw(u, v); 
  const nu = du / r, nv = dv / r, qu = T.cu + nu * sg, qv = T.cv + nv * sg, hq = groundRaw(qu, qv), s = clamp((hq - groundRaw(qu - nu * 1.5, qv - nv * 1.5)) / 1.5, -.05, .05);
  if (g <= w) return z ? psMix(hq + s * g, z, u, v) : hq + s * g; 
  const t = (g - w) / (B - w), gs = t * B, hb = groundRaw(T.cu + nu * (sg + gs), T.cv + nv * (sg + gs)) + s * w * (1 - t); return z ? psMix(hb, z, u, v) : hb; 
}
const groundHW = (x, z) => groundHeight(x, -z);
function gradUV(u, v) { const e = .25; return { u: (groundHeight(u + e, v) - groundHeight(u - e, v)) / (2 * e), v: (groundHeight(u, v + e) - groundHeight(u, v - e)) / (2 * e) }; }

function potPull(u, v) { 
  const W = CD_POTS.w; let x = 0, z = 0, any = false; for (const b of BUNKERS) { const c = b.c, R = b._pr || (b._pr = b.sm ? Math.max(...b.sm.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) : Math.max(b.rx, b.ry) * 1.3), du = c[0] - u, dv = c[1] - v; if (Math.abs(du) > R + W || Math.abs(dv) > R + W) continue;
    const g = outlineGap(u, v, b); if (!(g > 0) || g >= W) continue; const l = Math.hypot(du, dv) || 1, k = CD_POTS.gather * (1 - g / W); x += du / l * k; z -= dv / l * k; any = true; }
  return any ? { x, z } : null; }
function potFace(d, launch) { 
  if (!CD_POTS || !CD_POTS.face || CID !== 'countydown' || G.lie !== 'sand' || !G.ball) return null; const b = G.ball, h0 = groundHeight(b.u, b.v); let s = 0, up = 0; for (let t = .25; t <= 6; t += .25) if (lieAt(b.u + d.u * t, b.v + d.v * t) !== 'sand') { s = t; break; } if (!s) return null;
  for (let t = s; t <= s + .75; t += .25) up = Math.max(up, groundHeight(b.u + d.u * t, b.v + d.v * t) - h0); const need = Math.atan2(up * CD_POTS.face + CD_POTS.m, s) * 57.2958; if (up < .15 || launch >= need) return null;
  return { launch: Math.max(launch, Math.min(CD_POTS.max, need + 4)), k: CD_POTS.pop, s, up }; }
function lieSlope(u, v, d) { const g = gradUV(u, v), r = { u: d.v, v: -d.u }; return { up: Math.atan(g.u * d.u + g.v * d.v) * 57.2958, side: Math.atan(g.u * r.u + g.v * r.v) * 57.2958 }; }
function sampleAt(pts, t) { 
  if (t <= pts[0].t) return pts[0]; const n = pts.length; if (t >= pts[n - 1].t) return pts[n - 1];
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].t <= t) lo = m; else hi = m; }
  const a = pts[lo], b = pts[hi], k = (t - a.t) / (b.t - a.t || 1); return { t, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
}

__SP.canvas = () => ($('#gl'));
const RECT = { app: null, canvas: null, dialTop: 0 };
__SP.renderer = () => (new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
const INST_SPARSE = /[?&]sparse\b/.test(location.search) ? { gap: 32 } : null;   
const ISP = new WeakMap(); 
function ispMk(a, st) { let r = ISP.get(a); if (!r) { r = { st, mk: new Uint8Array((a.length / st) | 0) }; ISP.set(a, r); } return r.mk; } 
const GL_DEDUPE = true; 
const GL_RESTORE = { wait: 3000 }; 
const GLR = { cv: null, lost: false, busy: false, hold: false, gen: 0, at: 0, vt: 0, to: 0, n: 0, ms: [], swaps: 0, rw: null, cc: null, ca: 1, st: null, on: [], log: [], full: [], failing: false, nr: null, noSwap: false, sx: null }; 
function glrNote(s) { GLR.log.push(Math.round(performance.now()) + ' ' + s); if (GLR.log.length > 40) GLR.log.shift(); try { console.log('[GL] ' + s); } catch (e) {} }
function glrInstall(cv) { if (!GLR.sx) try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 64, 64); GLR.sx = x; } catch (e) {}  GLR.cv = cv; cv.addEventListener('webglcontextlost', glrLost, false); cv.addEventListener('webglcontextrestored', glrBack, false); } 
function glrHold(on) { if (on) { if (GLR.rw) return; const f = renderer.render; GLR.rw = f; renderer.render = function (s, c) { if (GLR.hold) return; return f.call(this, s, c); }; } else if (GLR.rw) { renderer.render = GLR.rw; GLR.rw = null; } } 
function glrLost(e) { if (e.target !== GLR.cv) return; e.preventDefault(); if (GLR.lost) return; GLR.lost = GLR.busy = GLR.hold = true; GLR.at = performance.now(); GLR.n++; GLR.st = renderer.state;
  try { GLR.cc = renderer.getClearColor(new THREE.Color()).getHex(); GLR.ca = renderer.getClearAlpha(); } catch (er) {} glrHold(true); try { if (typeof HOLESYS !== 'undefined') HOLESYS.glLost(); } catch (er) {} glrNote('context lost'); glrWatch(); }
function glrWatch() { clearTimeout(GLR.to); GLR.vt = 0; let t = performance.now(); const f = () => { if (!GLR.lost) return; const n = performance.now(); if (!document.hidden) GLR.vt += Math.min(n - t, 1000); t = n; if (GLR.vt >= GL_RESTORE.wait) glrFail('not restored in ' + GL_RESTORE.wait + ' ms'); else GLR.to = setTimeout(f, 200); }; GLR.to = setTimeout(f, 200); } 
function glrBack(e) { if (e.target !== GLR.cv || !GLR.lost) return; clearTimeout(GLR.to); try { if (renderer.getContext().isContextLost()) throw new Error('lost again'); if (renderer.state === GLR.st) throw new Error('three did not start again'); glrNote('context restored after ' + Math.round(performance.now() - GLR.at) + ' ms'); if (glrWiped()) { glrNote('2D canvases wiped too (the GPU process restarted)'); if (glrReload()) return; } glrAfter(); } catch (er) { glrNote('restore failed: ' + (er && er.message)); glrFail('restore failed'); } }
function glrWiped() { const x = GLR.sx; if (!x) return false; try { if (x.isContextLost && x.isContextLost()) return true; return x.getImageData(32, 32, 1, 1).data[3] === 0; } catch (e) { return false; } } 
function glrAfter() { GLR.lost = false; GLR.gen++; if (GLR.cc !== null) renderer.setClearColor(GLR.cc, GLR.ca); const v = new THREE.Vector4(); renderer.setRenderTarget(null); renderer.setViewport(renderer.getViewport(v)); renderer.setScissor(renderer.getScissor(v)); renderer.setScissorTest(false);
  glrHooks(); if (typeof HOLESYS !== 'undefined') HOLESYS.glRestore(); else glrDone(); } 
function glrHooks() { if (MEM_FREE) try { memRestore(); } catch (e) { console.error(e); }  if (GBQ.gl) GBQ.md = GBQ.gl.getExtension('WEBGL_multi_draw'); if (TBQ.gl) TBQ.md = TBQ.gl.getExtension('WEBGL_multi_draw'); try { ACS.ext = undefined; } catch (e) {} for (const f of GLR.on) try { f(); } catch (e) { console.error(e); } } 
function glrShow() { if (!GLR.hold) return; GLR.hold = false; glrHold(false); const ms = Math.round(performance.now() - GLR.at); GLR.ms.push(ms); glrNote('drawn again ' + ms + ' ms after the loss'); } 
function glrDone() { glrShow(); if (!GLR.busy) return; GLR.busy = false; if (SHADER_WARM_PLAY) try { swpRestored(); } catch (e) { console.error(e); }  const ms = Math.round(performance.now() - GLR.at); GLR.full.push(ms); glrNote('all back ' + ms + ' ms after the loss'); }
function glrFail(why) { if (GLR.failing) return; GLR.failing = true; clearTimeout(GLR.to); glrNote(why); try { if (GLR.noSwap || GLR.swaps >= 3) throw new Error(GLR.noSwap ? 'off (test)' : 'three fresh canvases already'); glrSwap(); } catch (er) { glrNote('fresh canvas failed: ' + (er && er.message)); glrReload(); } finally { GLR.failing = false; } }
function glrSwap() { 
  const top = renderer.domElement, prev = GLR.cv !== top ? GLR.cv : null, c2 = document.createElement('canvas'); c2.setAttribute('aria-hidden', 'true'); c2.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; c2.style.visibility = top.style.visibility; top.parentNode.insertBefore(c2, top); 
  let nr; try { nr = new THREE.WebGLRenderer({ canvas: c2, antialias: true, powerPreference: 'high-performance' }); if (nr.getContext().isContextLost()) throw new Error('born lost'); } catch (er) { c2.remove(); throw er; }
  glrInstall(c2); const sz = renderer.getSize(new THREE.Vector2()); nr.setPixelRatio(renderer.getPixelRatio()); nr.setSize(sz.x, sz.y, false);
  for (const k of ['autoClear', 'autoClearColor', 'autoClearDepth', 'autoClearStencil', 'sortObjects', 'localClippingEnabled', 'physicallyCorrectLights', 'outputEncoding', 'toneMapping', 'toneMappingExposure', 'gammaFactor', 'clippingPlanes']) if (k in renderer) nr[k] = renderer[k];
  nr.debug.checkShaderErrors = renderer.debug.checkShaderErrors; nr.info.autoReset = renderer.info.autoReset; nr.shadowMap.enabled = renderer.shadowMap.enabled; nr.shadowMap.type = renderer.shadowMap.type; if (GLR.cc !== null) nr.setClearColor(GLR.cc, GLR.ca);
  const held = !!GLR.rw; glrHold(false); const INNER = new Set(['capabilities', 'extensions', 'properties', 'renderLists', 'shadowMap', 'state', 'info', 'xr']); 
  for (const k of Object.keys(nr)) { if (k === 'domElement') continue; const v = nr[k]; if (typeof v === 'function') renderer[k] = v; else Object.defineProperty(renderer, k, { configurable: true, enumerable: true, get: () => nr[k], set: x => { if (!INNER.has(k)) nr[k] = x; } }); } 
  if (prev) prev.remove(); else { new MutationObserver(() => { if (GLR.cv !== top) GLR.cv.style.visibility = top.style.visibility; }).observe(top, { attributes: true, attributeFilter: ['style'] }); top.style.opacity = '0'; } GLR.nr = nr; GLR.swaps++;
  if (GBQ.gl) { GBQ.gl = null; gbHook(); } if (TBQ.gl) { TBQ.gl = null; tbHook(); } 
  if (held) glrHold(true); GLR.lost = false; GLR.gen++; glrNote('fresh canvas'); glrHooks(); if (typeof HOLESYS !== 'undefined') HOLESYS.glRestore(); else glrDone(); }
function glrReload() { 
  let k = []; try { k = JSON.parse(sessionStorage.getItem('tp_glr_k') || '[]').filter(t => Date.now() - t < 60000); } catch (e) {} if (k.length >= 2) { glrNote('not reloading again'); return false; } k.push(Date.now());
  try { sessionStorage.setItem('tp_glr_k', JSON.stringify(k)); let mp = false; try { mp = !!(window.__mpRoom || (MPX && MPX.on)); } catch (e) {}  const s = { t: Date.now(), cid: CID, n: HOLE_N }; if (!MENU.on && !mp && !TUT_ON && G.ball && G.view !== 'flight') Object.assign(s, { stroke: G.stroke, ball: { u: G.ball.u, v: G.ball.v }, lie: G.lie });
    if (!MENU.on && !mp && !TUT_ON) { let r = null; try { r = JSON.parse(sessionStorage.getItem('tp_round') || 'null'); } catch (e) {} r = r && typeof r === 'object' ? r : {}; if (!Array.isArray(r.holes)) r.holes = (ROUND.holes || []).slice(); r.go = true; s.go = 1; sessionStorage.setItem('tp_round', JSON.stringify(r)); }  sessionStorage.setItem('tp_glr', JSON.stringify(s));
    if (!MENU.on && !mp && HOLE_N === 1 && HOLES[0] && ['hunt', 'augusta', 'riviera', 'pinevalley', 'osler', 'countydown'].includes(CID)) { const n = HOLES[0].n, h = '#' + (CID === 'hunt' ? 'hole-1' : (CID === 'osler' && !OSLER_PUBLIC ? 'ob-004b22b2' : CID) + '-hole-' + n); if (HOLE_URL || location.hash) history.replaceState(null, '', location.pathname + location.search + h); else sessionStorage.setItem('tp_at', h); }  } catch (e) {}
  glrNote('reloading'); location.reload(); return true; }
function glrResume() { 
  let s = null; try { s = JSON.parse(sessionStorage.getItem('tp_glr') || 'null'); sessionStorage.removeItem('tp_glr'); if (s && s.go) { const r = JSON.parse(sessionStorage.getItem('tp_round') || 'null'); if (r && r.go) { delete r.go; sessionStorage.setItem('tp_round', JSON.stringify(r)); } } } catch (e) {}  if (!s || !s.ball || Date.now() - s.t > 120000) return; const t0 = Date.now();
  const f = () => { if (Date.now() - t0 > 240000) { glrNote('not put back'); return; } try { if (typeof BOOT !== 'undefined' && !BOOT.on && !MENU.on && !GLR.busy && HOLE && CID === s.cid && HOLE_N === s.n && G.ball && G.stroke === 1 && G.view !== 'flight' && SW.phase === 'idle' && document.getElementById('flyUI').hidden && document.getElementById('result').hidden) {
    G.stroke = s.stroke; setupShot(s.ball.u, s.ball.v, s.lie); try { autoAim(); } catch (e) {} updateHUD(); tracerDirty = true; glrNote('put back: stroke ' + s.stroke); return; } } catch (e) { console.error(e); return; } setTimeout(f, 300); }; setTimeout(f, 300); }
__SP.$f5884f4f = () => { if (GL_DEDUPE) try { const gl = renderer.getContext(); if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) { const AB = 34962, oBB = gl.bindBuffer, oVP = gl.vertexAttribPointer, oVIP = gl.vertexAttribIPointer, oBV = gl.bindVertexArray, oDV = gl.deleteVertexArray, oDB = gl.deleteBuffer, oBD = gl.bufferData, oBS = gl.bufferSubData, oGBP = gl.getBufferParameter, oGBS = gl.getBufferSubData, oCBS = gl.copyBufferSubData, oGP = gl.getParameter;
  let want = null, have = null, vao = null, dflt = [], rec = dflt, vs = new WeakMap(); const flush = () => { if (want !== have) { oBB.call(gl, AB, want); have = want; } }; 
  gl.bindBuffer = function (t, b) { if (t === AB) { want = b; return; } return oBB.call(this, t, b); };
  gl.vertexAttribPointer = function (i, sz, ty, nm, st, of) { const r = rec[i]; if (r !== undefined && r[0] === want && r[1] === sz && r[2] === ty && r[3] === nm && r[4] === st && r[5] === of) return; flush(); oVP.call(this, i, sz, ty, nm, st, of); rec[i] = [want, sz, ty, nm, st, of]; };
  if (oVIP) gl.vertexAttribIPointer = function (i, sz, ty, st, of) { flush(); rec[i] = undefined; return oVIP.call(this, i, sz, ty, st, of); };
  gl.bindVertexArray = function (v) { vao = v; if (v) { rec = vs.get(v); if (!rec) vs.set(v, rec = []); } else rec = dflt; return oBV.call(this, v); };
  gl.deleteVertexArray = function (v) { if (v && v === vao) { vao = null; rec = dflt; } if (v) vs.delete(v); return oDV.call(this, v); }; 
  gl.deleteBuffer = function (b) { if (b) { if (want === b) want = null; if (have === b) { have = null; } } return oDB.call(this, b); }; 
  gl.bufferData = function (t) { if (t === AB) flush(); return oBD.apply(this, arguments); }; gl.bufferSubData = function (t) { if (t === AB) flush(); return oBS.apply(this, arguments); }; gl.getBufferParameter = function (t) { if (t === AB) flush(); return oGBP.apply(this, arguments); };
  if (oGBS) gl.getBufferSubData = function (t) { if (t === AB) flush(); return oGBS.apply(this, arguments); }; if (oCBS) gl.copyBufferSubData = function (a, b) { if (a === AB || b === AB) flush(); return oCBS.apply(this, arguments); }; gl.getParameter = function (p) { if (p === 34964) flush(); return oGP.apply(this, arguments); };
  canvas.addEventListener('webglcontextlost', () => { want = have = vao = null; dflt = []; rec = dflt; vs = new WeakMap(); }); } } catch (e) { console.error('GL_DEDUPE', e); }
  if (INST_SPARSE) try { const gl = renderer.getContext(); if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) { const oBS = gl.bufferSubData, oBD = gl.bufferData, G = INST_SPARSE.gap; 
    gl.bufferSubData = function (t, dst, src, so, len) { const r = src && src.BYTES_PER_ELEMENT ? ISP.get(src) : undefined; if (r === undefined) return oBS.apply(this, arguments);
      const st = r.st, mk = r.mk; if (arguments.length < 5) { mk.fill(0); return oBS.apply(this, arguments); } if (so % st || len % st || dst !== so * src.BYTES_PER_ELEMENT) return oBS.apply(this, arguments); 
      const s1 = (so + len) / st, B = src.BYTES_PER_ELEMENT * st; for (let s = so / st; s < s1; s++) { if (!mk[s]) continue; let e = s; mk[s] = 0; for (let k = s + 1; k < s1 && k - e <= G; k++) if (mk[k]) { e = k; mk[k] = 0; } oBS.call(this, t, s * B, src, s * st, (e - s + 1) * st); s = e; } };
    gl.bufferData = function (t, src) { if (src && src.BYTES_PER_ELEMENT) { const r = ISP.get(src); if (r !== undefined) r.mk.fill(0); } return oBD.apply(this, arguments); }; } } catch (e) { console.error('INST_SPARSE', e); }
  try { if (PROF_MEM && /[?&]prof\b/.test(location.search)) pmemInstall(renderer.getContext()); } catch (e) { console.error('PROF_MEM', e); } 
  if (GL_RESTORE) try { glrInstall(canvas); glrResume(); } catch (e) { console.error('GL_RESTORE', e); } 
};
__SP.PR = () => (Math.min(window.devicePixelRatio || 1, 2));



const TABLET_PX_CAP = true;
const GL_PX_MAX = 520 * 1366 * 4;
const glMax = () => { const a = (innerWidth || 1) * (innerHeight || 1); return !TABLET_PX_CAP || a * PR * PR <= GL_PX_MAX ? PR : Math.max(Math.min(PR, 1), Math.floor(Math.sqrt(GL_PX_MAX / a) * 100) / 100); };
__SP.GLMAX = () => (glMax());
__SP.PR_FORCE = () => (+((/[?&]pr=([\d.]+)/.exec(location.search) || [])[1] || 0));
 const PR_REMEMBER = true;
 __SP.PR_SAVED = () => ((() => { try { return PR_REMEMBER ? +localStorage.getItem('tp_pr') || 0 : 0; } catch (e) { return 0; } })());
__SP.glPR = () => (PR_FORCE ? Math.min(GLMAX, Math.max(.5, PR_FORCE)) : PR_SAVED ? Math.min(GLMAX, Math.max(.75, PR_SAVED)) : GLMAX);
__SP.$d8ce37c9 = () => { renderer.setPixelRatio(glPR);
};
__SP.$2044f116 = () => { renderer.info.autoReset = false;
};
__SP.$a7096baa = () => { renderer.debug.checkShaderErrors = /[?&]shaders\b/.test(location.search);
};  
__SP.$caf346c5 = () => { if (TABLET_PX_CAP) addEventListener('resize', () => { const o = GLMAX; GLMAX = glMax(); if (GLMAX === o) return; if (MENU.pr) MENU.pr = Math.min(GLMAX, MENU.pr >= o ? GLMAX : MENU.pr); if (MENU.on) { if (glPR > GLMAX) SC.pending = GLMAX; } else if (glPR > GLMAX || glPR >= o) SC.pending = GLMAX; });
}; 
__SP.scene = () => (new THREE.Scene());
__SP.camera = () => (new THREE.PerspectiveCamera(52, 1, 0.3, 2600));
__SP.$752796da = () => { scene.fog = new THREE.Fog(0xece9dc, 240, 1050);
};
const W = (u, v, y = 0) => new THREE.Vector3(u, y, -v);
__SP.maxAniso = () => (renderer.capabilities.getMaxAnisotropy());
const ANISO_CAP = 4; 
__SP.SHARED = () => (new WeakSet()); 

__SP.SKY = () => ((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const draw = st => { const gr = g.createLinearGradient(0, 0, 0, 256); if (Array.isArray(st[0])) for (const [p, c] of st) gr.addColorStop(p, c);  else { gr.addColorStop(0, st[0]); gr.addColorStop(.5, st[1]); gr.addColorStop(.85, st[2]); gr.addColorStop(1, st[3]); } g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }; draw(['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb']); const tex = new THREE.CanvasTexture(c); scene.background = tex; return { draw(st) { draw(st); tex.needsUpdate = true; } }; })()); 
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
const INK_INST = true; 
__SP.inkMatI = () => (INK_INST ? new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }) : inkMat);
__SP.$099e6f0e = () => { SHARED.add(inkMatI);
};
const inkFor = (mat, inst) => inst && mat === inkMat ? inkMatI : mat; 




const HOME_FPS = 30;
const HOME_NO_BLANK = { on: true, d: false, n: 0 }; 
const FLICK_FIX = /[?&]noflickfix\b/.test(location.search) ? null : { d: false, q: false, n: 0, L: [] }; 
function flkCheck() { const F = FLICK_FIX; F.q = false; if (!F.d) return; F.d = false; try { if (MENU.on || BOOT.on || BOOT_HOLD || INTRO.on || !G.view) return; 
    if (SWING_DRAWS && SWING_DRAWS.sky && scene.background) skyLast(); const bg = scene.background; if (bg && bg.isTexture && skyHidden()) scene.background = null;
    try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; grainDraw(); } finally { scene.background = bg; SKYL.on = false; }
    F.d = false; F.n++; if (F.L.length < 12) F.L.push([Math.round(performance.now()), G.view]); } catch (e) {} }
const cvTouched = () => { HOME_NO_BLANK.d = true; const F = FLICK_FIX; if (F) { F.d = true; if (!F.q) { F.q = true; Promise.resolve().then(flkCheck); } } };
const hfpsOK = now => { if (!HOME_FPS) return true; const B = HOME_NO_BLANK, due = now - hfpsOK.t >= 1000 / HOME_FPS - 2; if (!due && !(B.on && B.d)) return false; if (!due) B.n++; B.d = false; hfpsOK.t = now; return true; };
__SP.$a72d3ddb = () => { hfpsOK.t = -1e9;
}; 
const INK_MIN = { px: 1 };  





const INK_FADE = { near: 45, far: 105 };
__SP.INKU = () => ({ uInkFar: { value: new THREE.Vector2(INK_FADE ? INK_FADE.near : 1e6, INK_FADE ? INK_FADE.far : 2e6) }, uInkMin: { value: 0 }, uPxView: { value: 0 } });
__SP.$5d99a5da = () => { if (INK_MIN) for (const m of [inkMat, inkMatI]) { m.onBeforeCompile = sh => { sh.uniforms.uInkMin = INKU.uInkMin; sh.uniforms.uPxView = INKU.uPxView; sh.uniforms.uInkFar = INKU.uInkFar; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uInkMin; uniform float uPxView; uniform vec2 uInkFar;').replace('#include <project_vertex>', '#include <project_vertex>\n  if (uInkMin > 0.0) { vec3 nO = normal;\n  #ifdef USE_INSTANCING\n  nO = mat3(instanceMatrix) * nO;\n  #endif\n  vec3 nV = normalize(normalMatrix * nO); mvPosition.xyz += nV * (uInkMin * uPxView * -mvPosition.z * (1.0 - smoothstep(uInkFar.x, uInkFar.y, -mvPosition.z))); gl_Position = projectionMatrix * mvPosition; }'); }; m.customProgramCacheKey = () => 'inkMin'; }
};
const GRASS_SOFT = 'mid'; 
const GRASS_AT = { s: null }; 
function grassAT() { 
  if (GRASS_AT.s !== null) return GRASS_AT.s; let ok = false; try { const gl = renderer.getContext(); ok = !!GRASS_SOFT && !!renderer.capabilities.isWebGL2 && gl.getContextAttributes().antialias === true && (gl.getParameter(gl.FRAMEBUFFER_BINDING) !== null || gl.getParameter(gl.SAMPLES) > 1); } catch (e) {} 
  return GRASS_AT.s = !ok ? '#include <alphatest_fragment>' : GRASS_SOFT === 'mid' ? '#ifdef ALPHATEST\n\tdiffuseColor.a = clamp( ( diffuseColor.a - ALPHATEST ) / max( fwidth( diffuseColor.a ), 1e-4 ) + 0.5, 0.0, 1.0 );\n\tif ( diffuseColor.a == 0.0 ) discard;\n#endif'
    : '#ifdef ALPHATEST\n\tdiffuseColor.a = smoothstep( ALPHATEST, ALPHATEST + max( fwidth( diffuseColor.a ), 1e-4 ), diffuseColor.a );\n\tif ( diffuseColor.a == 0.0 ) discard;\n#endif'; } 

function tuftMat(map) {
  const m = new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTD;').replace('#include <project_vertex>', '#include <project_vertex>\nvTD = -mvPosition.z;');
    sh.uniforms.uFadeK = FADE_K; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFadeK;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(85.0, 45.0, vTD / uFadeK);\n' + grassAT()); 
  };
  return m;
}



__SP.FESCUE_U = () => ({ t: { value: 0 }, w: { value: new THREE.Vector2() }, b: { value: new THREE.Vector4(0, 0, 0, 1) } }); 
__SP.FESCUE_FX = () => ((() => { let tex = null, mat = null, stex = null, smat = null; 
  function texture(st) { if (st ? stex : tex) return st ? stex : tex; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), Rn = rng(55); g.lineCap = 'round';
    const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, (st ? '#7a6c42' : '#5c8a34')); gr.addColorStop(.3, (st ? '#a08c5a' : '#8fa246')); gr.addColorStop(.55, (st ? '#c8b07a' : '#d2b45e')); gr.addColorStop(1, (st ? '#eedcae' : '#f2dc9a'));
    const gr2 = g.createLinearGradient(0, 128, 0, 0); gr2.addColorStop(0, (st ? '#6e5434' : '#4f7c2e')); gr2.addColorStop(.4, (st ? '#946c40' : '#7c9a40')); gr2.addColorStop(.75, (st ? '#b98a52' : '#c4a656')); gr2.addColorStop(1, (st ? '#e0bc84' : '#e8cf88'));
    const NBL = FESCUE_THICK ? 17 : 10, B = []; for (let i = 0; i < NBL; i++) { const x0 = 32 + (i / (NBL - 1) - .5) * (FESCUE_THICK ? 28 : 24) + (Rn() - .5) * 4, top = 5 + Rn() * 36, lean = (x0 - 32) * (FESCUE_THICK ? .85 : 1.05) + (Rn() - .4) * 12, bow = (Rn() - .5) * 8;  B.push({ x0, top, lean, bow, head: Rn() < (FESCUE_THICK ? .42 : .7), g: i % 3 === 1 ? gr2 : gr }); }
    if (FESCUE_THICK) { const gb = g.createLinearGradient(0, 128, 0, 30); gb.addColorStop(0, (st ? '#6a6038' : '#4c7a2c')); gb.addColorStop(.5, (st ? '#8e7e50' : '#7f9a40')); gb.addColorStop(1, (st ? '#b49e6c' : '#bfa654')); 
      for (let i = 0; i < 12; i++) { const x0 = 32 + (i / 11 - .5) * 34 + (Rn() - .5) * 5, top = 34 + Rn() * 40, lean = (x0 - 32) * .7 + (Rn() - .5) * 10, bow = (Rn() - .5) * 8; B.unshift({ x0, top, lean, bow, head: false, g: gb }); } }
    const curve = b => { g.beginPath(); g.moveTo(b.x0, 127); g.quadraticCurveTo(b.x0 + b.bow, 64, b.x0 + b.lean, b.top); };
    for (const b of B) { curve(b); g.lineWidth = 3.3; g.strokeStyle = INK; g.stroke(); }
    for (const b of B) { curve(b); g.lineWidth = FESCUE_THICK ? 2.2 : 1.9; g.strokeStyle = b.g; g.stroke(); }
    for (const b of B) if (b.head) { const ex = b.x0 + b.lean, ey = b.top, dx = b.lean - b.bow, dy = b.top - 64, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; 
      for (let k = 0; k < 3; k++) { const px = ex - ux * k * 6, py = ey - uy * k * 6, sd = k % 2 ? 1 : -1, an = Math.atan2(uy, ux) + sd * .55; g.save(); g.translate(px + Math.cos(an) * 2.5, py + Math.sin(an) * 2.5); g.rotate(an + 1.57); g.beginPath(); g.ellipse(0, 0, 2, 3.8, 0, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, 0, 1.35, 3.1, 0, 0, 7); g.fillStyle = (st ? '#f4e6c0' : '#f7e8b4'); g.fill(); g.restore(); } }
    const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; SHARED.add(tx); if (st) stex = tx; else tex = tx; return tx; } 
  function material(st) { if (st ? smat : mat) return st ? smat : mat; const mat0 = mat; mat = new THREE.MeshBasicMaterial({ map: texture(st), alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true }); SHARED.add(mat);
    mat.onBeforeCompile = sh => { sh.uniforms.uFT = FESCUE_U.t; sh.uniforms.uFW = FESCUE_U.w; sh.uniforms.uFB = FESCUE_U.b;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFT;\nuniform vec2 uFW;\nuniform vec4 uFB;').replace('#include <project_vertex>', [
        'vec4 mvPosition = vec4(transformed, 1.0);', 'float fPh = 0.0, fS = 1.0;', '#ifdef USE_INSTANCING', 'mvPosition = instanceMatrix * mvPosition;', 'fPh = instanceMatrix[3].x * .21 + instanceMatrix[3].z * .17; fS = instanceMatrix[1].y;', ...(FESCUE_THICK ? [ 
          'vec2 fB = instanceMatrix[3].xz - uFB.xy, fC = uFB.zw - uFB.xy; float fHd = (1.0 - smoothstep(1.2, 2.3, length(fB))) * smoothstep(-.35, .35, dot(fB, fC) / max(length(fC), .001));',
          'mvPosition.y = instanceMatrix[3].y + (mvPosition.y - instanceMatrix[3].y) * (1.0 - .85 * fHd); fS *= 1.0 - fHd;'] : []), '#endif',
        'float fK = position.y * position.y * fS;', 'mvPosition.xz += uFW * fK * (.6 + .3 * sin(uFT * 1.7 - fPh) + .1 * sin(uFT * 4.1 + fPh * 2.3));', 'mvPosition = modelViewMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition;', 'vTD = -mvPosition.z;'].join('\n'));
      sh.uniforms.uFadeK = FADE_K; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTD;\nuniform float uFadeK;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(100.0, 55.0, vTD / uFadeK);\n' + grassAT()); }; 
    if (st) { smat = mat; mat = mat0; return smat; } return mat; }
  const geo = () => { const tg = new THREE.BufferGeometry(); 
    tg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, 0, 0, -.5, 0, 0, .5, 0, 1, .5, 0, 1, -.5], 3));
    tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); tg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); return tg; };
  const DEN = FESCUE_THICK ? FESCUE_DENSITY : 1, MAX = Math.round(4200 * DEN); 
  function* buildG() { 
    const F = AUGD && AUGD.fescue; if (!F || !F.length) return; const RfK = TUFT_KEEP ? tuftRng(26, 'fes') : null, Rf = RfK ? RfK.f : rng(26), C = AUGD.CL, edge = [], fill = [];
    const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) { const A = C[i - 1], B = C[i], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - A[0] - bx * t, v - A[1] - by * t)); } return m; };
    let nOk = 0; const ok = (u, v) => { nOk++; return dCL(u, v) < 80 && (l => l === 'fescue' || (LAB_BARRANCA && l === 'water' && !!AUGD.BARR))(lieAt(u, v)) && !(LAB_BARRANCA && AUGD.WASH && labNearWash(u, v)) && !(LAB_BARRANCA && AUGD.BARR && BUNKERS.some(b => inEl(u, v, b))); }; 
    const KP = RfK ? tuftKeepTake(RfK, () => [C, F.map(q => [q.b, q.P]), MAX, DEN]) : null;  if (!KP) for (const q of F) { const P = q.P; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (b[1] - a[1]) / (L || 1), nv = -(b[0] - a[0]) / (L || 1);
        for (let d = Rf() * .5; d < L; d += (.6 + Rf() * .4) / Math.sqrt(DEN)) { const t = d / L, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, k = .25 + Rf() * .55; let s = 1;
          if (!ok(u + nu * k, v + nv * k)) { s = -1; if (!ok(u - nu * k, v - nv * k)) continue; } edge.push([u + nu * k * s, v + nv * k * s, 1]); if (Rf() < Math.min(.9, .3 * Math.sqrt(DEN))) { const k2 = 1 + Rf() * 1.3; if (ok(u + nu * k2 * s, v + nv * k2 * s)) edge.push([u + nu * k2 * s, v + nv * k2 * s, 1]); } if (DEN > 1 && Rf() < .4) { const k3 = 2.2 + Rf() * 1.4; if (ok(u + nu * k3 * s, v + nv * k3 * s)) edge.push([u + nu * k3 * s, v + nv * k3 * s, 1]); } if (nOk > 400) { nOk = 0; yield; } } } }
    let area = 0; for (const q of F) area += (q.b[1] - q.b[0]) * (q.b[3] - q.b[2]);
    const room = Math.max(0, MAX - Math.min(edge.length, MAX * .45)), E = edge.length > MAX * .45 ? edge.filter(() => Rf() < MAX * .45 / edge.length) : edge;
    if (!KP) for (const q of F) { const [u0, u1, v0, v1] = q.b, want = Math.min(Math.round(room * (u1 - u0) * (v1 - v0) / (area || 1)), Math.round((u1 - u0) * (v1 - v0) * .42 * DEN)); let got = 0; 
      for (let i = 0; i < want; i++) { const u = u0 + Rf() * (u1 - u0), v = v0 + Rf() * (v1 - v0); if (!inPoly(u, v, q.P) || !ok(u, v)) continue; fill.push([u, v, 0]); got++; if (nOk > 400) { nOk = 0; yield; } } }
    const all = KP ? KP.map((p, i) => [p[0], p[1], i < KP.k ? 1 : 0]) : tuftKeepMade(RfK, E.concat(fill).slice(0, MAX), 2, Math.min(E.length, MAX)),  e = new THREE.Euler(), qq = new THREE.Quaternion();
    if (all.length) { const g0 = geo(), m0 = material(), mk = ([u, v, ed]) => {  const w = FESCUE_THICK ? .85 + Rf() * .4 : .7 + Rf() * .35, h = ed ? .85 + Rf() * .35 : FESCUE_THICK ? .62 + Rf() * .45 : .55 + Rf() * .45, p = W(u, v, groundHeight(u, v) - .04), wave = .5 + .25 * Math.sin(u * .09 + v * .05) + .25 * Math.sin(u * .041 - v * .073 + 1.3), k = .86 + .22 * wave;
      e.set(0, Rf() * 3.14, 0); qq.setFromEuler(e); return { p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(w, h, w)), c: new THREE.Color(k, k * .97 + .03, k * .9 + .08), r: Math.max(w, h) }; }; const CDF = CD_ON && CD_FESC && AUGD.course === 'countydown' ? CD_FESC : null;  const L = []; for (let i = 0; i < all.length; i++) { if (FESC_SLICE && i % 250 === 249) yield; const o = mk(all[i]); if (CDF) { const sk = .8 + .45 * ((Math.imul(i + 1, 2654435761) >>> 0) / 4294967296); o.m.scale(new THREE.Vector3(CDF[0], CDF[1] * sk, CDF[0])); o.r *= CDF[1] * sk; } L.push(o); } if (FESC_SLICE) yield; cullInst(g0, m0, L, { ud: { tuft: true, fescue: true }, hideBeyond: 102 }); } }
  let near = null; const NB = FESCUE_THICK ? 16 : 9, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function atBall() { 
    if (G.lie !== 'fescue') { if (near) near.visible = false; return; }
    if (!near) { near = new THREE.InstancedMesh(geo(), material(), NB); near.frustumCulled = false; near.userData.tuft = true; near.userData.fescue = true; const wc = new THREE.Color(1, 1, 1); for (let i = 0; i < NB; i++) near.setColorAt(i, wc); scene.add(near); } 
    const Rn = rng(Math.floor(G.ball.u * 97 + G.ball.v * 131)), fa = Math.atan2(G.dir.u, G.dir.v);
    for (let i = 0; i < NB; i++) { const a = fa + (i / (NB - 1) - .5) * (FESCUE_THICK ? 4.5 : 4.2) + (Rn() - .5) * .3, d = FESCUE_THICK ? .24 + Rn() * .5 : .28 + Rn() * .38, u = G.ball.u + Math.sin(a) * d, v = G.ball.v + Math.cos(a) * d, w = FESCUE_THICK ? .55 + Rn() * .3 : .45 + Rn() * .25, h = FESCUE_THICK ? .45 + Rn() * .35 : .32 + Rn() * .3; 
      _e.set(0, Rn() * 3.14, 0); _q.setFromEuler(_e); _p.set(u, groundHeight(u, v) - .03, -v); near.setMatrixAt(i, _m.compose(_p, _q, _s.set(w, h, w))); }
    near.instanceMatrix.needsUpdate = true; near.visible = true; }
  function* strawG() { 
    const PB = AUGD && AUGD.PINE; if (!PB || !PB.length) return; const RfK = TUFT_KEEP ? tuftRng(2626, 'str') : null, Rf = RfK ? RfK.f : rng(2626), C = AUGD.CL && AUGD.CL.length > 1 ? AUGD.CL : [[0, 0], [0, 400]], FW = lipPolys(AUGD.FWY || []), BK = lipPolys(AUGD.BUNK || []), K = CF_MARRAM_K, pts = [];
    const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) m = Math.min(m, lipSegD(u, v, C[i - 1], C[i])); return m; }, SG = []; for (const p of AUGD.PATHS || []) for (let i = 1; i < p.length; i++) SG.push([p[i - 1], p[i]]);
    const ok = (P, u, v) => inPoly(u, v, P) && lipNear(FW, u, v, .8) > .7 && lipNear(BK, u, v, .5) > .4 && !SG.some(([A, B]) => lipSegD(u, v, A, B) < 1.4);
    const KS = RfK ? tuftKeepTake(RfK, () => [C, PB, K, FW, BK, SG]) : null;  if (KS) for (const p of KS) pts.push(p); else for (const P of PB) { yield; const b = lipBox(P), A = (b[1] - b[0]) * (b[3] - b[2]);
      for (let i = 0, n = Math.round(A / K.cl); i < n; i++) { const cu = b[0] + Rf() * (b[1] - b[0]), cv = b[2] + Rf() * (b[3] - b[2]); if (!inPoly(cu, cv, P) || dCL(cu, cv) > K.near) continue; const m = 2 + Math.floor(Rf() * 5), ra = .6 + Rf() * 1.4; for (let j = 0; j < m; j++) { const a = Rf() * 6.283, r = ra * Math.sqrt(Rf()), u = cu + Math.cos(a) * r, v = cv + Math.sin(a) * r; if (ok(P, u, v)) pts.push([u, v, j ? .7 + Rf() * .35 : 1]); } }
      for (let i = 0, n = Math.round(A / K.single); i < n; i++) { const u = b[0] + Rf() * (b[1] - b[0]), v = b[2] + Rf() * (b[3] - b[2]); if (dCL(u, v) <= K.near && ok(P, u, v)) pts.push([u, v, .8 + Rf() * .3]); } }
    if (RfK && !KS) tuftKeepMade(RfK, pts, 3, 0);  if (!pts.length) return; yield; const g0 = geo(), m0 = material(true), e = new THREE.Euler(), qq = new THREE.Quaternion(), L = [];
    for (let i = 0; i < Math.min(pts.length, K.max); i++) { if (i % 250 === 249) yield; const [u, v, f] = pts[i], w = (.7 + Rf() * .35) * K.w, h = (.6 + Rf() * .5) * K.h * f, p = W(u, v, groundHeight(u, v) - .05), rust = Rf() < .22, k = .9 + Rf() * .2;
      e.set((Rf() - .5) * .12, Rf() * 3.14, (Rf() - .5) * .12); qq.setFromEuler(e); L.push({ p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(w, h, w)), c: rust ? new THREE.Color(k, k * .8, k * .62) : new THREE.Color(k, k * .97, k * .9), r: Math.max(w, h) }); }
    cullInst(g0, m0, L, { ud: { tuft: true, fescue: true }, hideBeyond: 102 }); }
  const warm = () => { const m = new THREE.InstancedMesh(geo(), material(), 1); m.frustumCulled = false; m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; }; 
  return { buildG, atBall, strawG, warm }; })());
function fescueAtBall() { FESCUE_FX.atBall(); } 
__SP.hemiL = () => (new THREE.HemisphereLight(0xfff3dc, 0x4f7d35, 0.55));
__SP.$9609c1c8 = () => { scene.add(hemiL);
}; 
__SP.sun = () => (new THREE.DirectionalLight(0xffe4b8, 1.0));
__SP.$641f9b13 = () => { sun.position.set(-55, 110, -60);
};
__SP.$73688011 = () => { scene.add(sun);
};

function holeMap() { 
  MAP = AUGD ? Object.assign({}, AUGD.MAP) : { U0: -150, U1: 90, V0: -40, V1: 390, W: 1536 };
  MAP.ppy = MAP.W / (MAP.U1 - MAP.U0); MAP.H = Math.round((MAP.V1 - MAP.V0) * MAP.ppy); }
const NEEDLE_SLICE = true; 
const NEEDLES = {}; 
function needleTile(g) { 
  tileKept('needle', NEEDLES); const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); NEEDLES.t = { c, x }; needleDraw(x, T, rng(90)); 
  return g.createPattern(c, 'repeat'); }
function needleDraw(x, T, Rn) {  const n = T * T / 4.2; x.lineCap = 'round';
  const set = (m, cols, l0, l1, lw) => { const by = cols.map(() => []); for (let i = 0; i < m; i++) { const px = Rn() * T, py = Rn() * T, a = Rn() * Math.PI * 2, l = l0 + Rn() * (l1 - l0); by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]); }
    by.forEach((L, k) => { x.beginPath(); for (const [a, b, e, d] of L) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (Math.max(a, e) + ox < -2 || Math.min(a, e) + ox > T + 2 || Math.max(b, d) + oy < -2 || Math.min(b, d) + oy > T + 2) continue; x.moveTo(a + ox, b + oy); x.lineTo(e + ox, d + oy); } x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke(); }); };
  set(n * .5, ['#7a4a24', '#6c4120'], 4, 9, 1.4);
  set(n * .6, ['#b5723a', '#c8884a', '#a8672f'], 4, 10, 1.15);
  set(n * .35, ['#e6a865', '#f0bf80'], 4, 9, 1); }
function* needleTileG(g) { 
  if (TILE_WORKER) { const t = yield* tileW('needle', NEEDLES); if (t) return g.createPattern(t.c, 'repeat'); } 
  const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }), Rn = rng(90), n = T * T / 4.2; x.lineCap = 'round';
  const set = function* (m, cols, l0, l1, lw) { const by = cols.map(() => []); for (let i = 0; i < m; i++) { const px = Rn() * T, py = Rn() * T, a = Rn() * Math.PI * 2, l = l0 + Rn() * (l1 - l0); by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]); } yield;
    for (let k = 0; k < by.length; k++) { const L = by[k]; x.beginPath(); for (const [a, b, e, d] of L) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (Math.max(a, e) + ox < -2 || Math.min(a, e) + ox > T + 2 || Math.max(b, d) + oy < -2 || Math.min(b, d) + oy > T + 2) continue; x.moveTo(a + ox, b + oy); x.lineTo(e + ox, d + oy); } yield; x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke(); yield flushCv(c); } }; 
  yield* set(n * .5, ['#7a4a24', '#6c4120'], 4, 9, 1.4);
  yield* set(n * .6, ['#b5723a', '#c8884a', '#a8672f'], 4, 10, 1.15);
  yield* set(n * .35, ['#e6a865', '#f0bf80'], 4, 9, 1);
  NEEDLES.t = { c, x }; return g.createPattern(c, 'repeat'); }




const BUILD_CHUNK2 = true;



const BUILD_CHUNK3 = true;
const COURSE_CPU = true; 
const FLUSH_SYNC = true; 
const BUILD_FIT = true; 
const BG_BUDGET = 4.5; 
const AHEAD_DELAY = { ms: 1500, at: -1e9 }; 
let WARM_N = 0;
 let SWAPP = null;
 const WARM_SPLIT = 1.5e6;
const WARM_FIT = { on: true, ms: 9, rate: 0 };  
const WARM_KEEP = { key: 'tp_warmrate', first: 2.5e5, at: -1e9 }; 
__SP.$cc534b32 = () => { if (WARM_KEEP) try { const r = +localStorage.getItem(WARM_KEEP.key); if (r > 0 && r < .01) WARM_FIT.rate = r; } catch (e) {}
}; 
__SP.CPU_CV = () => (new WeakSet()); 
__SP.FLUSH1 = () => (document.createElement('canvas'));
__SP.$e90b115b = () => { FLUSH1.width = FLUSH1.height = 1;
};
__SP.FLUSH1X = () => (FLUSH1.getContext('2d'));



const FLUSH_DROP = true;
const flushCv = cv => { if (cv && cv.__rec) return;  if (FLUSH_SYNC) { try { cv.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) {} return; }  try { FLUSH1X.drawImage(cv, 0, 0, 1, 1, 0, 0, 1, 1); if (FLUSH_DROP) FLUSH1.width = 1; } catch (e) {} }; 






const HATCH_ASYNC = true;
const HATCH_WAIT = { wait: 1 }; 





const HATCH_LEAN = true;
const HATCH_TILES = 4, HATCH_PAD = 16; 
function hatchTile(g, L, y, h) { 
  g.translate(0, -y); for (const l of L) { const s = l.s, m = l.lw / 2 + 2; g.beginPath(); for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3]; if ((a > b ? a : b) + m < y || (a < b ? a : b) - m > y + h) continue; g.moveTo(s[i], a); g.lineTo(s[i + 2], b); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); } }
const HATCH_BG = false; 
const HATCH_BG_PX = 1 << 19; 
function bandHatch(g, d) { 
  const st = d.st; g.translate(0, -d.y); g.beginPath(); g.rect(d.cb[0], d.cb[1], d.cb[2] - d.cb[0], d.cb[3] - d.cb[1]); g.clip(); g.lineCap = st.cap; g.lineJoin = st.join; g.miterLimit = st.ml; g.globalAlpha = st.ga; g.globalCompositeOperation = st.gco; g.setLineDash(st.dash); g.lineDashOffset = st.doff;
  for (const l of d.L) { const s = l.s, m = l.lw / 2 + 2; g.beginPath(); for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3]; if ((a > b ? a : b) + m < d.fa || (a < b ? a : b) - m > d.fb) continue; g.moveTo(s[i], a); g.lineTo(s[i + 2], b); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); } }











__SP.ROUGH_WORKER = () => (true);  
let TW_STEP = false; 
let BUILD_SYNC = false; 
function roughDraw(g, P) { 
  g.fillStyle = '#5c9c3a'; if (P.B > 1) for (let k = 0; k < P.B; k++) { const y0 = Math.floor(P.H * k / P.B), y1 = Math.floor(P.H * (k + 1) / P.B); g.fillRect(0, y0, P.W, y1 - y0); } else g.fillRect(0, 0, P.W, P.H);
  for (let i = 0; i < P.bs.length; i++) { g.fillStyle = P.bs[i]; g.beginPath(); g.arc(P.bx[i * 3], P.bx[i * 3 + 1], P.bx[i * 3 + 2], 0, 7); g.fill(); }
  if (P.lean) { const W = g.canvas.width, H = g.canvas.height; 
    for (let k = 0; k < P.K; k++) { const y0 = Math.floor(H * k / P.K), y1 = Math.floor(H * (k + 1) / P.K), t0 = Math.max(0, y0 - P.PAD), t1 = Math.min(H, y1 + P.PAD), bc = new OffscreenCanvas(W, t1 - t0), bg = bc.getContext('2d', { willReadFrequently: true });
      bg.drawImage(g.canvas, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(bg, P.L, t0, t1 - t0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(bc, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); } }
  else for (const l of P.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); }
  g.beginPath(); for (let i = 0; i < P.v.length; i += 2) { const x = P.v[i], y = P.v[i + 1]; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke();
  for (let i = 0; i < P.ds.length; i++) { g.fillStyle = P.ds[i]; g.beginPath(); g.arc(P.dx[i * 3], P.dx[i * 3 + 1], P.dx[i * 3 + 2], 0, 7); g.fill(); } }
function* roughDrawG(g, P, cv) { 
  g.fillStyle = '#5c9c3a'; if (P.B > 1) for (let k = 0; k < P.B; k++) { const y0 = Math.floor(P.H * k / P.B), y1 = Math.floor(P.H * (k + 1) / P.B); g.fillRect(0, y0, P.W, y1 - y0); yield flushCv(cv); } else g.fillRect(0, 0, P.W, P.H);
  for (let i = 0; i < P.bs.length; i++) { g.fillStyle = P.bs[i]; g.beginPath(); g.arc(P.bx[i * 3], P.bx[i * 3 + 1], P.bx[i * 3 + 2], 0, 7); g.fill(); if (i % 50 === 49) yield flushCv(cv); }
  if (P.lean) { const W = cv.width, H = cv.height; for (let k = 0; k < P.K; k++) { const y0 = Math.floor(H * k / P.K), y1 = Math.floor(H * (k + 1) / P.K), t0 = Math.max(0, y0 - P.PAD), t1 = Math.min(H, y1 + P.PAD), bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; 
      const tg = bm.getContext('2d'); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(tg, P.L, t0, t1 - t0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(bm, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); bm.width = bm.height = 0; yield flushCv(cv); } }
  else for (const l of P.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); yield flushCv(cv); }
  g.beginPath(); for (let i = 0; i < P.v.length; i += 2) { const x = P.v[i], y = P.v[i + 1]; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke();
  for (let i = 0; i < P.ds.length; i++) { g.fillStyle = P.ds[i]; g.beginPath(); g.arc(P.dx[i * 3], P.dx[i * 3 + 1], P.dx[i * 3 + 2], 0, 7); g.fill(); } }
__SP.HATCHW = () => ((() => { let w = null, bad = !HATCH_ASYNC, seq = 0; const jobs = new Map();
  const SRC = `const hatchTile = ${hatchTile}; const bandHatch = ${bandHatch}; ${ROUGH_WORKER ? 'const roughDraw = ' + roughDraw + ';' : ''} onmessage = e => { const d = e.data; let bm; try { ${ROUGH_WORKER ? 'if (d.rough) { const rc = new OffscreenCanvas(d.w, d.h), rg = rc.getContext("2d", { willReadFrequently: true }); roughDraw(rg, d.P); bm = rc.transferToImageBitmap(); postMessage({ id: d.id, bm }, [bm]); return; }' : ''} const oc = new OffscreenCanvas(d.w, d.h), g = oc.getContext('2d', { willReadFrequently: true }); g.drawImage(d.im, 0, 0); d.im.close();
    if (d.ch) bandHatch(g, d); else if (d.lean) hatchTile(g, d.L, d.y, d.h); else for (const l of d.L) { const s = l.s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = l.col; g.lineWidth = l.lw; g.stroke(); }
    bm = oc.transferToImageBitmap(); } catch (err) { postMessage({ id: d.id, err: String(err) }); return; } postMessage({ id: d.id, bm }, [bm]); };`;
  function fail() { bad = true; for (const j of jobs.values()) j.state = 2; jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; } 
  function get() { if (bad) return null; if (w) return w;
    try { if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function' || typeof Worker === 'undefined') throw 0; w = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' })));
      w.onmessage = e => { const d = e.data, j = jobs.get(d.id); if (d.err) { fail(); return; } jobs.delete(d.id); if (!j || j.state !== 0) { try { d.bm.close(); } catch (er) {} return; } j.bm = d.bm; j.state = 1; };
      w.onerror = () => fail(); } catch (e) { bad = true; w = null; } return w; }
  function run(cv, L, band) { 
    const j = { state: 0, bm: null, turned: false, t0: performance.now() }, wk = get(); if (!wk) { j.state = 2; return j; }
    const id = ++seq; jobs.set(id, j); queueMicrotask(() => { j.turned = true; }); 
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); } if (j.bm) { try { j.bm.close(); } catch (e) {} j.bm = null; } };
    (band ? createImageBitmap(cv, 0, band.y, cv.width, band.h) : createImageBitmap(cv)).then(im => { if (j.state !== 0) { im.close(); return; } try { wk.postMessage(band && band.ch ? Object.assign({ id, im, w: cv.width }, band) : band ? { id, w: cv.width, h: band.h, y: band.y, lean: 1, im, L } : { id, w: cv.width, h: cv.height, im, L }, [im]); } catch (e) { im.close(); fail(); } }, () => j.drop());
    return j; } 
  function rough(P, w, h) { 
    const j = { state: 0, bm: null, turned: false, t0: performance.now() }, wk = get(); if (!wk) { j.state = 2; j.drop = () => {}; return j; }
    const id = ++seq; jobs.set(id, j); queueMicrotask(() => { j.turned = true; });
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); } if (j.bm) { try { j.bm.close(); } catch (e) {} j.bm = null; } };
    try { wk.postMessage({ id, rough: 1, w, h, P }); } catch (e) { fail(); } return j; }
  return { run, rough, avail: () => !!get(), get ok() { return !bad; } }; })());
__SP.ROUGH = () => ((() => { const M = new WeakMap(); 
  function kick() { const it = kickG(false); while (!it.next().done); } 
  function* kickG(sl) { 
    if (!ROUGH_WORKER || BUILD_SYNC || !HATCH_ASYNC || !HATCHW.ok || M.has(MAP) || !HATCHW.avail()) return; 
    const R = rng(7), AK = AUGD ? MAP.W * MAP.H / (1536 * 2752) : 1, bs = [], bx = [], v = [], ds = [], dx = []; 
    for (let i = 0; i < 900 * AK; i++) { bs.push(R() < .5 ? `rgba(40,110,40,${.05 + R() * .07})` : `rgba(150,200,80,${.04 + R() * .06})`); bx.push(R() * MAP.W, R() * MAP.H, 10 + R() * 60); }
    const segs = n => { const s = new Float64Array(Math.ceil(n) * 4); for (let i = 0, k = 0; i < n; i++, k += 4) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } return s; };
    if (sl) yield; const s1 = segs(16000 * AK); if (sl) yield; const s2 = segs(6000 * AK); if (sl) yield;
    const L = [{ s: s1, col: 'rgba(25,75,25,.25)', lw: 1.2 }, { s: s2, col: 'rgba(180,225,110,.2)', lw: 1 }];
    for (let i = 0; i < 1800 * AK; i++) v.push(R() * MAP.W, R() * MAP.H);
    for (let i = 0; i < 380 * AK; i++) { ds.push(R() < .5 ? 'rgba(255,250,240,.85)' : 'rgba(255,214,70,.9)'); dx.push(R() * MAP.W, R() * MAP.H, 1.3 + R()); }
    if (sl) yield; const P = { W: MAP.W, H: MAP.H, B: MAP_FILL_BANDS > 1 ? MAP_FILL_BANDS : 1, lean: HATCH_LEAN, K: HATCH_TILES, PAD: HATCH_PAD, bs, bx: Float64Array.from(bx), L, v: Float64Array.from(v), ds, dx: Float64Array.from(dx) };
    M.set(MAP, { R, P, j: HATCHW.rough(P, Math.floor(MAP.W), Math.floor(MAP.H)) }); }
  function end(g, P) { 
    g.fillStyle = P.ds.length ? P.ds[P.ds.length - 1] : P.bs.length ? P.bs[P.bs.length - 1] : '#5c9c3a'; g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.beginPath(); if (P.ds.length) { const i = (P.ds.length - 1) * 3; g.arc(P.dx[i], P.dx[i + 1], P.dx[i + 2], 0, 7); } }
  return { kick, kickG, end, get: m => M.get(m) || null, free: m => { const e = M.get(m); if (e) { M.delete(m); e.j.drop(); } } }; })());
const TUFTK = { db: null, bad: false, full: false, open: 0, q: [], got: new Map(), w: new Map(), touch: new Set(), wt: 0, rel: '', pk: '', p: '', why: '', sum: -1, cnt: 0, st: { ask: 0, hit: 0, hitMs: 0, was: 0, hitB: 0, made: 0, madeMs: 0, late: 0, miss: 0, old: 0, off: 0, bad: 0, put: 0, putB: 0, cut: 0, same: 0, diff: 0, diffK: [], read: [], lateK: [], kinds: {} } }; 
function tuftKeepDb(then) { 
  const K = TUFTK; if (K.db || K.bad) return then(K.db); K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-tuft', 1); rq.onupgradeneeded = () => { const db = rq.result; for (const s of ['d', 'i']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); }; 
    rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'the store was changed by another tab'; }; end(db); }; rq.onerror = rq.onblocked = () => end(null, 'the store did not open' + (rq.error ? ' (' + rq.error.name + ')' : '')); } catch (e) { end(null, 'no store (' + (e && e.name) + ')'); } }
function tuftKeepAsk() { 
  const K = TUFTK; try { if (!TUFT_KEEP || K.bad || !AUGD || !HOLE || typeof indexedDB === 'undefined') return; const key = CID + '|' + HOLE.n, e = { st: 0, rec: null, t0: performance.now() }; K.got.delete(key); K.got.set(key, e); while (K.got.size > 4) K.got.delete(K.got.keys().next().value);  K.st.ask++;
    try { if (!K.ek) K.ek = []; if (K.ek.length < 8 && !K.ek.includes(key)) { K.ek.push(key); localStorage.setItem('tp_tuft_open', JSON.stringify(K.ek)); } } catch (x) {} 
    { const E = window.__tuft; if (E && performance.now() - E.t0 > 30000) window.__tuft = null; else if (E && !E.bad && E.t1 && E.v[key] !== undefined) { const r = E.v[key], w = K.w.get(key), v = Object.assign({}, r && r.v, w); if ((r && r.v) || w) { e.rec = { v }; e.st = 1; } else e.st = 2; K.st.early = (K.st.early || 0) + 1; return; } } 
    tuftKeepDb(db => { if (!db) { e.st = -1; return; } try { const g = db.transaction(['d'], 'readonly').objectStore('d').get(key); g.onerror = () => { e.st = -1; };
      g.onsuccess = () => { const r = g.result, w = K.w.get(key), v = Object.assign({}, r && r.v, w);  if ((r && r.v) || w) { e.rec = { v }; e.st = 1; } else e.st = 2; if (K.st.read.length < 60) K.st.read.push(Math.round(performance.now() - e.t0)); }; } catch (x) { e.st = -1; } }); } catch (x) {} }
function tuftProbe() { 
  const K = TUFTK, pk = CID + '|' + HOLE.n + '|' + PIN.u + ',' + PIN.v + '|' + (HS && HS.group ? HS.group.uuid : ''); if (K.pk === pk) return K.p; const Rq = rng(977), o = [MAP.U0, MAP.U1, MAP.V0, MAP.V1, GREEN && GREEN.c ? GREEN.c : [PIN.u, PIN.v]]; 
  for (let i = 0; i < 48; i++) { const u = MAP.U0 + Rq() * (MAP.U1 - MAP.U0), v = MAP.V0 + Rq() * (MAP.V1 - MAP.V0); o.push(lieAt(u, v), groundHeight(u, v)); } K.pk = pk; return K.p = hkHash(JSON.stringify(o)); }
function tuftKeepSig(kind, d) { 
  const K = TUFTK; if (!K.rel) K.rel = [Object.entries(window.__splitN || {}).filter(e => !/^(crew|season|gm-prof|gm-mp)$/.test(e[0])).map(e => e.join()).join() + '|' + Object.keys(window.__laterN || {}).join() , location.search.slice(1).split('&').filter(q => q && !/^(prof|black|noflickfix|tutdimall|maps|nomaps|nocardkeep|lanes|nolaneaware|nomapswap|nomapfirst|notilekeep|tuftcheck)\b/.test(q)).sort().join('&') , navigator.userAgent].map(q => hkHash(q)).join('|'); const fp = sigAllOf(CID, HOLE.n, 't');  return 'tk3|' + kind + '|' + (fp ? 'r1.' + fp + K.rel.slice(K.rel.indexOf('|')) : K.rel) + '|' + hkHash(JSON.stringify(d)) + '|' + tuftProbe(); }
function tuftTick(R) { const t = performance.now(); R.ms += t - Math.max(R.t, Math.min(STEP_T0, t)); R.t = t; } 
function tuftRng(seed, kind) { 
  const r = rng(seed), R = { f: null, r, n: 0, ms: 0, t: 0, on: false, kind, key: '', sig: '', chk: null }; R.f = () => { if ((++R.n & 63) === 0 && R.on) tuftTick(R); return r(); }; return R; }
function tuftKeepTake(R, dg) { 
  const K = TUFTK, S = K.st, t0 = performance.now(), kd = S.kinds[R.kind] || (S.kinds[R.kind] = [0, 0, 0, 0, 0]); 
  try { R.key = CID + '|' + HOLE.n; R.sig = tuftKeepSig(R.kind, dg()); const e = K.got.get(R.key), r = e && e.st === 1 && e.rec && e.rec.v ? e.rec.v[R.kind] : null;
    if (!e) S.off++; else if (e.st === 0) { S.late++; if (S.lateK.length < 12) S.lateK.push(R.key + ' ' + R.kind); } else if (e.st < 0) S.bad++; else if (!r) S.miss++; else if (r.g !== R.sig) { S.old++; const a = String(r.g).split('|'), b = R.sig.split('|'), o = S.oldBy || (S.oldBy = {}), w = a[0] !== b[0] ? 'kept before v2.98' : ['', '', 'files', 'link', 'browser', 'shapes', 'ground'].filter((n, i) => n && a[i] !== b[i]).join('+'); o[w] = (o[w] || 0) + 1; }
    else if (!(r.a instanceof Float64Array) || (r.s !== 2 && r.s !== 3) || r.a.length % r.s || !Number.isInteger(r.d) || r.d < 0 || r.d > 2e7 || !Number.isInteger(r.k)) S.bad++;
    else if (TUFT_KEEP.check) R.chk = r;
    else { const a = r.a, n = a.length / r.s, L = new Array(n); if (r.s === 2) for (let i = 0; i < n; i++) L[i] = [a[i * 2], a[i * 2 + 1]]; else for (let i = 0; i < n; i++) L[i] = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]; L.k = r.k;
      const g = R.r; for (let i = 0; i < r.d; i++) g(); R.n = r.d;  const ms = performance.now() - t0; S.hit++; S.hitMs += ms; S.was += r.ms || 0; S.hitB += a.byteLength; kd[0]++; kd[2] += r.ms || 0; kd[3] += ms; K.touch.add(R.key); tuftKeepLater(); return L; }
  } catch (x) { S.bad++; R.sig = ''; } R.on = true; R.t = performance.now(); return null; }
const TUFT_STOP = { stop: 1 }; 
function hkTuft() { try { if (window.__hkP && HS && HS.ud) window.__hkP(CID, HOLE.n, 'tk', HS.ud.tk || {}); } catch (e) {} } 
function tuftKeepMade(R, list, s, k) { 
  const K = TUFTK, S = K.st; if (R && R.on && window.__hkP && HS && HS.ud) { const b = new Float64Array(list.length * s); for (let i = 0; i < list.length; i++) for (let j = 0; j < s; j++) b[i * s + j] = list[i][j]; (HS.ud.tk || (HS.ud.tk = {}))[R.kind] = [b, s, k, R.n]; if (window.__hkStop) { R.on = false; throw TUFT_STOP; } } 
  try { if (!R || !R.on) return list; tuftTick(R); R.on = false; if (!R.sig) return list; const n = list.length, a = new Float64Array(n * s); for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) a[i * s + j] = list[i][j];
    const rec = { g: R.sig, s, k, d: R.n, a, ms: R.ms }, kd = S.kinds[R.kind]; S.made++; S.madeMs += R.ms; if (kd) { kd[1]++; kd[4] += R.ms; }
    if (R.chk) { const c = R.chk, x = new Uint8Array(a.buffer), y = new Uint8Array(c.a.buffer, c.a.byteOffset, c.a.byteLength); let same = c.s === s && c.k === k && c.d === R.n && x.length === y.length; for (let i = 0; same && i < x.length; i++) same = x[i] === y[i]; if (same) S.same++; else { S.diff++; if (S.diffK.length < 12) S.diffK.push(R.key + ' ' + R.kind); } R.chk = null; if (same) return list; } 
    const w = K.w.get(R.key) || {}; w[R.kind] = rec; K.w.set(R.key, w); tuftKeepLater(); } catch (x) { S.bad++; } return list; }
function tuftKeepLater() { const K = TUFTK; if (K.wt) clearTimeout(K.wt); K.wt = setTimeout(() => { K.wt = 0; try { if (typeof requestIdleCallback === 'function') return requestIdleCallback(tuftKeepWrite, { timeout: 4000 }); } catch (e) {} setTimeout(tuftKeepWrite, 60); }, TUFT_KEEP.wait); } 
function tuftKeepWrite() { 
  const K = TUFTK, S = K.st; if (K.bad || (!K.w.size && !K.touch.size)) return; const W = K.w, T = K.touch; K.w = new Map(); K.touch = new Set();
  tuftKeepDb(db => { if (!db) return; try { const tx = db.transaction(['d', 'i'], 'readwrite'), D = tx.objectStore('d'), I = tx.objectStore('i'), now = Date.now(); let nw = 0, nb = 0;
    for (const [key, w] of W) { T.delete(key); const g = D.get(key); g.onsuccess = () => { const o = g.result, v = Object.assign({}, o && o.v, w); let n = 0; for (const k in v) n += (v[k] && v[k].a && v[k].a.byteLength) || 0; D.put({ v }, key); I.put({ n, t: now }, key); nw++; for (const k in w) nb += w[k].a.byteLength; }; }
    for (const key of T) { const g = I.get(key); g.onsuccess = () => { if (g.result) I.put({ n: g.result.n, t: now }, key); }; }
    tx.onabort = tx.onerror = () => { S.bad++; const er = tx.error; if (er && er.name === 'QuotaExceededError') { K.full = true; K.why = 'the device has no room (' + er.name + ')'; } else K.why = 'a write failed' + (er ? ' (' + er.name + ')' : ''); };
    tx.oncomplete = () => { S.put += nw; S.putB += nb; tuftKeepTrim(db); }; } catch (x) { S.bad++; } }); }
function tuftKeepTrim(db) { try { const K = TUFTK, tx = db.transaction(['d', 'i'], 'readwrite'), I = tx.objectStore('i'), a = I.getAll(), b = I.getAllKeys(); b.onsuccess = () => { const L = b.result.map((k, i) => ({ k, n: a.result[i] && a.result[i].n || 0, t: a.result[i] && a.result[i].t || 0 })).sort((x, y) => x.t - y.t); let sum = L.reduce((s, r) => s + r.n, 0), cnt = L.length; for (const r of L) { if (sum <= TUFT_KEEP.mb * 1048576) break; tx.objectStore('d').delete(r.k); I.delete(r.k); sum -= r.n; cnt--; K.st.cut++; } K.sum = sum; K.cnt = cnt; }; } catch (e) {} }
function tuftKeepWhy() { 
  const K = TUFTK, S = K.st, r = x => Math.round(x), rd = S.read.slice().sort((a, b) => a - b), kb = x => (x / 1024).toFixed(0) + ' KB', kn = { fes: 'fescue', pin: 'pine straw', ruf: 'rough', str: 'marram' };
  return `\ntuft placements kept (TUFT_KEEP${TUFT_KEEP.check ? ', ?tuftcheck: worked out anyway and compared' : ''}): ${S.hit} reused in ${r(S.hitMs)} ms (working them out took ${r(S.was)} ms on this device: ${r(S.was - S.hitMs)} ms saved; ${kb(S.hitB)} read), ${S.made} worked out in ${r(S.madeMs)} ms · by kind (reused / worked out / ms saved / ms worked out): ${Object.keys(S.kinds).map(k => `${kn[k] || k} ${S.kinds[k][0]} / ${S.kinds[k][1]} / ${r(S.kinds[k][2] - S.kinds[k][3])} / ${r(S.kinds[k][4])}`).join(', ') || '-'} · holes asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''}${window.__tuft || S.early ? ` · read early from the page's head (TUFT_EARLY): ${S.early || 0} used${window.__tuft ? ', ' + window.__tuft.n + ' asked for, back ' + (window.__tuft.t1 ? 'at ' + Math.round(window.__tuft.t1) + ' ms' : 'not yet') + (window.__tuft.bad ? ' (failed)' : '') : ''}` : ''} · not reused: ${S.miss} none kept, ${S.late} not back in time${S.lateK.length ? ' (' + S.lateK.join('; ') + ')' : ''}, ${S.old} another fingerprint (mismatched: worked out again and kept${S.oldBy ? '; what changed: ' + Object.entries(S.oldBy).map(e => e[0] + ' ' + e[1]).join(', ') : ''}), ${S.off} built without asking, ${S.bad} errors${TUFT_KEEP.check ? ` · compared with what was kept: ${S.same} the same, ${S.diff} DIFFERENT${S.diffK.length ? ' (' + S.diffK.join('; ') + ')' : ''}` : ''} · written ${S.put} holes (${kb(S.putB)}), kept now ${K.sum < 0 ? '?' : K.cnt + ' holes, ' + kb(K.sum)} of ${TUFT_KEEP.mb} MB, dropped for room ${S.cut}${K.bad ? ' · STORE OFF: ' + K.why : K.full ? ' · STORE FULL: ' + K.why : K.why ? ' · ' + K.why : ''}`; }
const FESCUE_TILE = {}; 
function fescueTile(g) { 
  tileKept('fescue', FESCUE_TILE); const had = FESCUE_TILE.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');
  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); FESCUE_TILE.t = { c, x }; fescueDraw(x, T, rng(96), FESCUE_THICK); 
  return g.createPattern(c, 'repeat'); }
function fescueDraw(x, T, Rn, FESCUE_THICK) {  const LEAN = -1.2; x.lineCap = 'round';
  x.fillStyle = '#b2a253'; x.fillRect(0, 0, T, T);
  const wrap = (px, py, r, fn) => { for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (px + ox + r < 0 || px + ox - r > T || py + oy + r < 0 || py + oy - r > T) continue; fn(px + ox, py + oy); } };
  const blob = (n, cols, r0, r1) => { for (let i = 0; i < n; i++) { const px = Rn() * T, py = Rn() * T, r = r0 + Rn() * (r1 - r0); x.fillStyle = cols[Math.floor(Rn() * cols.length)]; wrap(px, py, r * 1.7, (a, b) => { x.beginPath(); x.ellipse(a, b, r * 1.7, r, LEAN + 1.57, 0, 7); x.fill(); }); } };
  const TK = FESCUE_THICK ? 1.9 : 1; 
  blob(FESCUE_THICK ? 30 : 46, ['rgba(92,128,52,.3)', 'rgba(110,140,60,.24)'], 10, 30); blob(34, ['rgba(238,216,142,.32)'], 9, 26);
  const wisps = (n, cols, l0, l1, lw, heads) => { const by = cols.map(() => []); for (let i = 0; i < n; i++) { const px = Rn() * T, py = Rn() * T, a = LEAN + (Rn() - .5) * .55, l = l0 + Rn() * (l1 - l0), b = (Rn() - .5) * l * .4;
      by[Math.floor(Rn() * cols.length)].push([px, py, px + Math.cos(a) * l * .5 - Math.sin(a) * b, py + Math.sin(a) * l * .5 + Math.cos(a) * b, px + Math.cos(a) * l, py + Math.sin(a) * l, a]); }
    by.forEach((L, k) => { x.beginPath(); for (const [a, b, cx, cy, e, d] of L) wrap(a, b, l1 + 2, (pa, pb) => { x.moveTo(pa, pb); x.quadraticCurveTo(cx + pa - a, cy + pb - b, e + pa - a, d + pb - b); }); x.strokeStyle = cols[k]; x.lineWidth = lw; x.stroke();
      if (heads) { x.fillStyle = '#f3e1a4'; for (const [a, b, , , e, d, an] of L) if (Rn() < heads) wrap(e, d, 4, (pe, pd) => { x.beginPath(); x.ellipse(pe, pd, 1.1, 2.6, an + 1.57, 0, 7); x.fill(); }); } }); };
  wisps(T * T / 95 * TK, ['#56712e', '#617c34', '#4b6428'], 6, 12, 1.6, 0);
  wisps(T * T / 420 * TK, ['rgba(29,42,26,.4)'], 7, 14, 1.05, 0);
  wisps(T * T / 70 * TK, ['#c4a456', '#b8984a', '#d2b465', '#a88d43'], 7, 15, 1.25, 0);
  wisps(T * T / 150 * TK, ['#ead08a', '#f2e0a8'], 6, 12, .95, .35); }
const PREWARM_SKIP = true; 
let MAPFB = null; 
let STEP_T0 = 0; 
const BUILD_TSLICE = { ms: 4, occ: 2 }; 
const bsDue = () => BUILD_TSLICE !== null && S4_BG && performance.now() - STEP_T0 > BUILD_TSLICE.ms; 
const occDue = () => BUILD_TSLICE !== null && performance.now() - OCC.t0 > BUILD_TSLICE.occ; 
const bsRun = g => { let r; while (!(r = g.next()).done); return r.value; }; 
let S4_BG = true; 
const BUILD_SLICE4 = true; 
const SLICE_MORE = true; 
const PAINT_BAND = { px: 160000 }; 
const PAINT_PAUSE = { trees: 10, ripples: 80 }; 
const PINE_SLICE = { nc: 24, nk: 50 }; 
const MAP_FILL_BANDS = 4; 
const ROUGH_SPLIT = true;
 const FWY_SPLIT = true;
 const CHECKER_RESET = true;
 const ZIG_SPLIT = true; 








const BMARK = k => { try { (window.__BM || (window.__BM = [])).push([k, Math.round(performance.now())]); if (window.__bp) window.__bp(k);  } catch (e) {} };
__SP.$8cf92e82 = () => { BMARK('game script');
}; 
const TILE_WORKER = true;
const TILE_SYNC_HERE = true; 
const TILE_NOSPIN = true; 
const TILE_KEEP = !/[?&]notilekeep\b/.test(location.search) && typeof indexedDB !== 'undefined'; 
const TLK = { used: [], made: [], saved: [], why: '', at: 0 };
const tileSig = k => hkHash('t1|' + String(rng) + String(k === 'fescue' ? fescueDraw : needleDraw) + '|' + !!FESCUE_THICK + '|' + navigator.userAgent), tileSum = px => { const u = new Uint32Array(px.buffer, px.byteOffset, px.length >> 2); let a = 1, b = 0; for (let i = 0; i < u.length; i++) { a = (a + u[i]) >>> 0; b = (b + a) >>> 0; } return a + '.' + b; };
function tileKept(k, S) { 
  if (S.t) return true; const P = TILE_KEEP && window.__tile, r = P && P.v[k]; if (!r) return false; P.v[k] = null; try { const T = 384, px = r.px; if (r.g !== tileSig(k)) { TLK.why = 'made by another drawing or browser'; return false; } if (!(px instanceof Uint8ClampedArray) || px.length !== T * T * 4 || tileSum(px) !== r.s) { TLK.why = 'not whole'; return false; }
    const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.putImageData(new ImageData(px, T, T), 0, 0); S.t = { c, x }; S.st = 1; S.kept = true; TLK.used.push(k + ' @' + Math.round(performance.now())); return true; } catch (e) { TLK.why = String(e && e.message || e).slice(0, 60); return false; } }
function tileKeepLater(n = 0) { 
  if (!TILE_KEEP) return; setTimeout(() => { const go = () => { const e = [['needle', NEEDLES], ['fescue', FESCUE_TILE]].find(q => q[1].t && !q[1].kept); if (BOOT_HOLD || !e) { if (n < 6) tileKeepLater(n + 1); return; } const [k, S] = e; S.kept = true;
    try { const T = 384, im = S.t.x.getImageData(0, 0, T, T), c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.putImageData(im, 0, 0); const s = tileSum(im.data), s2 = tileSum(x.getImageData(0, 0, T, T).data); c.width = c.height = 0; if (s !== s2) { TLK.why = k + ' does not come back the same here'; tileKeepLater(n); return; }
      const rq = indexedDB.open('tp-tile', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('t')) rq.result.createObjectStore('t'); }; rq.onsuccess = () => { const db = rq.result; try { const t = db.transaction(['t'], 'readwrite'); t.objectStore('t').put({ k, g: tileSig(k), s, px: im.data }, k); t.oncomplete = () => { TLK.saved.push(k); db.close(); tileKeepLater(n); }; t.onabort = t.onerror = () => { TLK.why = 'not saved'; db.close(); }; } catch (x) { db.close(); } }; } catch (x) { TLK.why = String(x && x.message || x).slice(0, 60); } };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 8000 }); else go(); }, 5000); }
tileKeepLater();
function tileAsk(k, S) { tileKept(k, S);  if (!TILE_WORKER || S.t || S.st != null) return S.st === 0; try { if (!MAPW.ok()) { S.st = 2; return false; } S.st = 0; S.t0 = performance.now(); S.turn = 0; setTimeout(() => { S.turn = 1; }, 0); MAPW.post({ t: 'tile', k, ft: k === 'fescue' ? !!FESCUE_THICK : null }); return true; } catch (e) { S.st = 2; return false; } }
function tileGot(d) { const S = d.k === 'fescue' ? FESCUE_TILE : NEEDLES; if (S.st !== 0) { try { if (d.bm) d.bm.close(); } catch (e) {} return; } if (d.err || !d.bm) { S.st = 2; return; }
  try { const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(d.bm, 0, 0); d.bm.close(); if (!S.t) S.t = { c, x }; S.st = 1; } catch (e) { S.st = 2; } } 
function* tileW(k, S) { if (TILE_KEEP && !S.t && !BUILD_SYNC) { const P = window.__tile; while (P && !P.t1 && performance.now() - P.t0 < 600) yield HATCH_WAIT; } tileKept(k, S);  if (TILE_SYNC_HERE && BUILD_SYNC && !S.t && S.st == null) S.st = 2;  if (!S.t && tileAsk(k, S)) while (S.st === 0 && !S.t) { if (tileKept(k, S)) break;  const el = performance.now() - S.t0; if (MAPW.bad || el > (TILE_NOSPIN ? 3000 : 8000) || (TILE_NOSPIN && !S.turn && el > 40)) { S.st = 2; break; } yield HATCH_WAIT; }  const t = S.t; return t && !(t.x.isContextLost && t.x.isContextLost()) ? t : null; } 
function* fescueTileG(g) { const t = yield* tileW('fescue', FESCUE_TILE); return t ? g.createPattern(t.c, 'repeat') : fescueTile(g); } 




const HATCH_REC = { n: 4000 };
const MAP_CACHE = { mb: 256, ms: 2500 }; 
const MAPC_PRE = true; 
const MAPC_SYNC = true; 
const MAPW_IMG_WAIT = true; 
const MAPW_LIVE = { stall: 20000, prog: 250, fails: 3, retry: 1 }; 
const PV_PITS_FAST = true; 
function pitAdd(B, mx, my, x, y, rx, ry, rot) { if (B.pit) { B.pit(mx, my, x, y, rx, ry, rot); return; } const p = new Path2D(); p.moveTo(mx, my); p.ellipse(x, y, rx, ry, rot, 0, 7); B.addPath(p); } 
const MAP_FB_SLICE = { ms: 8 }; 
const MAP_WORKER = true; 
function mapcKeyOf(ns, W, H, M, Q, S, imgH) { 
  const OL = new Int8Array(64).fill(-1), OPL = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 10: 0, 11: 1, 12: 0, 13: 1, 14: 0, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 58: 8, 60: 1, 61: 0  }; for (const k in OPL) OL[k] = 1 + OPL[k]; 
  const len = (n, i) => { const op = n[i]; return op === 20 ? 2 + n[i + 1] : op >= 0 && op < 64 && op === (op | 0) ? OL[op] : -1; };
  let mq = -1, mi = -1, nS = 0, pre = false, depth = 0, dirty = false, styled = true, after = false;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], L = n.length; let i = 0;
    while (i < L) { const op = n[i], l = len(n, i); if (l < 0) return null;
      if (!after) { if (op === 60) { after = true; mq = q; mi = i; nS = n[i + 1]; pre = depth === 0 && !dirty; styled = false; } else if (op === 0) depth++; else if (op === 1) depth--; else if (depth === 0 && (op === 14 || op === 15 || op === 61 || op === 17 || op === 18 || op === 19 || op === 38 || op === 39)) dirty = true; }
      else if (op === 30) styled = true; else if (op === 10 || op === 16) { if (!styled) pre = false; } else if (!(op >= 2 && op <= 9) && op !== 21) pre = false;
      i += l; }
    if (i !== L) return null; }
  let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; 
  const hd = [W, H]; if (!pre) hd.push(M ? M.w : -1, M ? M.h : -1, M ? M.nb : -1);
  for (const v of hd) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
  const IK = new Map(), IL = []; let tot = 0;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], u = new Uint32Array(n.buffer, n.byteOffset, n.length * 2), L = pre && q === mq ? mi : n.length; let i = 0;
    while (i < L) { const op = n[i], l = op === 20 ? 2 + n[i + 1] : OL[op];
      if (op === 53) { const k = n[i + 2]; let c = IK.get(k); if (c === undefined) { c = IL.length; IK.set(k, c); IL.push(k); } for (const v of [53, u[2 * i + 2], u[2 * i + 3], c, u[2 * i + 6], u[2 * i + 7]]) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } } 
      else if (op !== 60) for (let x = 2 * i, e = 2 * (i + l); x < e; x++) { const v = u[x]; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
      i += l; }
    tot += L; if (pre && q === mq) break; }
  const ns2 = pre ? nS : S.length, T = [String(tot), String(ns2)]; for (let t = 0; t < ns2; t++) T.push(String(S[t])); for (const k of IL) { const v = imgH(k); if (v == null) return null; T.push(v); }
  for (const t of T) { let v = t.length; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; for (let i = 0; i < t.length; i++) { v = t.charCodeAt(i); a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } }
  return { key: ns + (pre ? 'p.' : 'f.') + (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36), pre, mq, mi }; }
const CLIP_FREE = { rows: 5000, min: 1500, mp: 2.5 }; 
function clipPlan(n, W, H, S, CF, C) { 
  const OL = new Int8Array(64), OPL = { 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 11: 1, 13: 1, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 58: 8, 60: 1 }; for (const k in OPL) OL[k] = OPL[k];
  const G = [], st = [], N = n.length; let i = 0, tr = C ? C.tr : 0, p = -1, y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, lw = 1, act = null, solid = false, base = !C, by0 = 0, opq = C ? C.opq : true;
  const add = (x, y, r) => { if (x - r < x0) x0 = x - r; if (x + r > x1) x1 = x + r; if (y - r < y0) y0 = y - r; if (y + r > y1) y1 = y + r; };
  while (i < N) { const o = n[i], l = 1 + (o === 20 ? 1 + n[i + 1] : OL[o]);
    if (base && ((o >= 10 && o <= 15) || o === 61 || (o >= 17 && o <= 19) || o === 38 || o === 39)) base = false; 
    switch (o) {
      case 0: st.push([tr, lw, null]); break;
      case 1: { const s = st.pop(); if (s) { tr = s[0]; lw = s[1]; if (s[2]) { act = null; if (s[2].ok) { s[2].e = i; G.push(s[2]); } } } break; }
      case 2: p = i; y0 = x0 = 1e9; y1 = x1 = -1e9; break;
      case 4: case 5: add(n[i + 1], n[i + 2], 0); break; case 6: add(n[i + 1], n[i + 2], 0); add(n[i + 3], n[i + 4], 0); break; case 21: add(n[i + 1], n[i + 2], 0); add(n[i + 3], n[i + 4], 0); add(n[i + 5], n[i + 6], 0); break;
      case 7: add(n[i + 1], n[i + 2], n[i + 3]); break; case 8: add(n[i + 1], n[i + 2], Math.max(n[i + 3], n[i + 4])); break; case 9: add(n[i + 1], n[i + 2], 0); add(n[i + 1] + n[i + 3], n[i + 2] + n[i + 4], 0); break;
      case 17: case 18: case 19: tr = 1; break; case 30: solid = /^#[0-9a-f]{6}$/i.test(S[n[i + 1]]); break; case 31: solid = false; break; case 34: lw = n[i + 1]; break;
      case 39: if (/^(copy|xor|destination|source-(in|out))/.test(S[n[i + 1]])) opq = false; break;
      case 14: case 15: case 61:  { if (act) { act.ok = 0; break; } const s = st[st.length - 1]; if (!s) break; if (o === 15 || o === 61 || tr || p < 0 || x1 < x0) { s[2] = act = { ok: 0 }; break; } 
        const bx = Math.max(0, Math.floor(x0) - 2), by = Math.max(0, Math.floor(y0) - 2), bw = Math.min(W, Math.ceil(x1) + 2) - bx, bh = Math.min(H, Math.ceil(y1) + 2) - by; s[2] = act = { ok: bw > 0 && bh > 0 ? 1 : 0, p, c: i, e: 0, bx, by, bw, bh, r: 0 }; break; }
      case 16: if (base) { if (solid && n[i + 1] <= 0 && n[i + 1] + n[i + 3] >= W && n[i + 2] <= by0) by0 = Math.max(by0, n[i + 2] + n[i + 4]); else base = false; } 
      case 10: case 12: if (act && act.ok) { let a = y0, b = y1, u = x0, v = x1; if (o === 16) { a = n[i + 2]; b = a + n[i + 4]; u = n[i + 1]; v = u + n[i + 3]; } else if (o === 12) { a -= lw / 2; b += lw / 2; u -= lw / 2; v += lw / 2; }
          if (v > act.bx && u < act.bx + act.bw) { const h = Math.min(b, act.by + act.bh) - Math.max(a, act.by); if (h > 0) act.r += h; } } break;
      case 11: case 13: if (act && act.ok) act.r += act.bh; break; }
    i += l; }
  const P = G.filter(s => { const mp = s.bw * s.bh / 1e6; return s.r > CF.min && s.r > CF.rows * (mp + .02) && mp <= CF.mp; }).sort((a, b) => a.c - b.c); P.opq = opq && (!!C || by0 >= H); P.tr = tr; return P; }
function mapwWorker() { 
  const J = new Map(), IMG = new Map();
  const PG = { t: 0, k: 0, ms: typeof MAPW_PROG !== 'undefined' ? MAPW_PROG : 0 }, mwProg = (j, now) => { if (!PG.ms || !j) return; const t = performance.now(); if (now || t - PG.t >= PG.ms) { PG.t = t; postMessage({ t: 'prog', id: j.id }); } }, mwFlush = j => { if (!PG.ms) return; j.g.getImageData(0, 0, 1, 1); mwProg(j, true); }, runF = (j, n) => { run(j, n); mwFlush(j); }; 
  const MC = { db: null, bad: typeof MAPC_CFG === 'undefined' || !MAPC_CFG || typeof indexedDB === 'undefined', IH: new Map(), ver: 0, w: [], keys: null, pm: 0, late: 0, t0: performance.now(), rq: [], rt: 0, S: { open: -1, had: -1, read: [], late: 0, skip: 0, put: 0, bad: 0, paint: [], race: 0, pm: 0 } }; 
  const mcRun = () => { MC.rt = 0; if (MC.db || MC.bad) { const L = MC.rq; MC.rq = []; for (const f of L) f(); return; } const f = MC.rq.shift(); if (f) { MC.S.race++; f(); } if (MC.rq.length) MC.rt = setTimeout(mcRun, 5); }; 
  const mcRace = fn => { const C = MAPC_CFG, dl = Math.max(C.race, C.pm0 * 1.2); if (MC.db || MC.bad || !C.race || !C.pm0 || dl >= C.ms) { mcWhen(fn); return; } MC.rq.push(fn); if (!MC.rt) MC.rt = setTimeout(mcRun, Math.max(0, dl - (performance.now() - MC.t0))); };
  const mcFlush = () => { if (MC.rq.length) { clearTimeout(MC.rt); mcRun(); } const L = MC.w; MC.w = []; for (const f of L) f(); }, mcWhen = fn => { if (MC.db || MC.bad) { fn(); return; } let done = false; const go = () => { if (!done) { done = true; fn(); } }; MC.w.push(go); setTimeout(go, Math.max(0, MAPC_CFG.ms - (performance.now() - MC.t0))); };  
  const mcH = () => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; return { m(x) { a = Math.imul(a ^ x, 16777619); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; }, s(t) { this.m(t.length); for (let i = 0; i < t.length; i++) this.m(t.charCodeAt(i)); }, k() { return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); } }; };
  if (!MC.bad) try { const h = mcH(); h.s(String(run)); if (typeof CLIP_FREE !== 'undefined' && CLIP_FREE) { h.s(String(runG)); h.s(String(clipPlan)); h.s(JSON.stringify(CLIP_FREE)); } h.s(String(mapcKeyOf)); h.s(String(navigator.userAgent || '')); MC.ver = h.k();
    const rq = indexedDB.open('tp-mapc', 1); rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('m')) db.createObjectStore('m'); if (!db.objectStoreNames.contains('i')) db.createObjectStore('i'); };
    rq.onsuccess = () => { const db = rq.result, go = () => { if (MC.db) return; MC.db = db; MC.S.open = Math.round(performance.now() - MC.t0); mcFlush(); }; 
      try { const I = db.transaction(['i'], 'readonly').objectStore('i'), a = I.get('#pm'), b = I.getAllKeys(); a.onsuccess = () => { MC.pm = a.result && a.result.pm || 0; MC.S.pm = Math.round(MC.pm); }; b.onsuccess = () => { MC.keys = new Set(b.result); MC.S.had = b.result.filter(k => k !== '#pm').length; MC.S.old = b.result.filter(k => /^v[12]\./.test(k) && !k.startsWith('v2.' + MC.ver + '.')).length;  go(); }; b.onerror = go; } catch (err) { go(); } }; rq.onerror = rq.onblocked = () => { MC.bad = true; mcFlush(); }; } catch (err) { MC.bad = true; }
  const mcSpd = ms => { MC.S.paint.push(Math.round(ms)); MC.pm = MC.pm || MAPC_CFG.pm0; MC.pm = MC.pm ? MC.pm * .6 + ms * .4 : ms; MC.S.pm = Math.round(MC.pm); const db = MC.db; if (db) try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size: 0, pm: Math.round(MC.pm) }, '#pm'); } catch (err) {} }; 
  function mcImgH(k) { if (MC.IH.has(k)) return MC.IH.get(k); const bm = IMG.get(k); if (!bm) return null; const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const px = x.getImageData(0, 0, bm.width, bm.height).data, u = new Uint32Array(px.buffer, 0, px.length >> 2), h = mcH(); h.m(bm.width); h.m(bm.height); for (let i = 0; i < u.length; i++) h.m(u[i]); const v = h.k(); MC.IH.set(k, v); return v; }
  const mcOpaque = buf => { const u = new Uint8Array(buf); for (let i = 3; i < u.length; i += 4) if (u[i] !== 255) return false; return true; }; 
  function mcPut(key, buf, mini, w, h, pre) { const db = MC.db; if (!db) return; if (MC.keys && MC.keys.has(key)) { mcTouch(key, buf.byteLength + (mini ? mini.byteLength : 0)); return; }  try { const size = buf.byteLength + (mini ? mini.byteLength : 0), t = db.transaction(['m', 'i'], 'readwrite'); t.objectStore('m').put({ buf, mini, w, h, pre: pre ? 1 : 0 }, key); t.objectStore('i').put({ t: Date.now(), size }, key); t.oncomplete = () => { MC.S.put++; if (MC.keys) MC.keys.add(key); mcTrim(); }; t.onerror = t.onabort = () => { MC.S.bad++; }; } catch (err) { MC.S.bad++; } } 
  function mcTouch(key, size) { const db = MC.db; if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size }, key); } catch (err) {} }
  function mcTrim() { const db = MC.db; if (!db) return; try { const t = db.transaction(['i', 'm'], 'readwrite'), I = t.objectStore('i'), L = [], c = I.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { L.push([q.key, q.value.t || 0, q.value.size || 0]); q.continue(); return; } let tot = 0; for (const x of L) { if (x[0] === '#pm') { x[2] = -1; continue; }  if (/^v1\./.test(x[0]) || (MC.ver && /^v2\./.test(x[0]) && !x[0].startsWith('v2.' + MC.ver + '.'))) {  I.delete(x[0]); t.objectStore('m').delete(x[0]); x[2] = -1; } else tot += x[2]; } L.sort((p, r) => p[1] - r[1]); for (const [k, , sz] of L) { if (tot <= MAPC_CFG.mb * 1e6) break; if (sz < 0) continue; I.delete(k); t.objectStore('m').delete(k); if (MC.keys) MC.keys.delete(k); tot -= sz; } }; } catch (err) {} } 
  function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } if (MC.late && MC.pm && MC.pm < 1500) { MC.S.skip++; cb(null); return; } if (MC.keys && !MC.keys.has(key)) { const no = () => { MC.S.skip++; cb(null); }; try { const q = db.transaction(['i'], 'readonly').objectStore('i').count(key); q.onsuccess = () => { if (q.result) { MC.keys.add(key); MC.S.seen = (MC.S.seen || 0) + 1; mcGet(key, cb); } else no(); }; q.onerror = no; } catch (err) { no(); } return; }   let done = false; const g0 = performance.now(), to = setTimeout(() => { if (!done) { done = true; MC.late++; MC.S.late++; cb(null); } }, MC.pm ? Math.max(500, Math.min(MAPC_CFG.ms, MC.pm * 1.2)) : MAPC_CFG.ms);
    try { const r = db.transaction(['m'], 'readonly').objectStore('m').get(key); r.onsuccess = () => { MC.S.read.push(Math.round(performance.now() - g0)); if (!done) { done = true; clearTimeout(to); cb(r.result || null); } }; r.onerror = () => { if (!done) { done = true; clearTimeout(to); cb(null); } }; } catch (err) { if (!done) { done = true; clearTimeout(to); cb(null); } } }
  const CFS = []; 
  function runG(j, Q, C) { 
    const P = typeof CLIP_FREE !== 'undefined' && CLIP_FREE && Q.length ? (() => { let T = 0; for (const q of Q) T += q.length; const n = new Float64Array(T); let k = 0; for (const q of Q) { n.set(q, k); k += q.length; } const G = clipPlan(n, j.cv.width, j.cv.height, j.S, CLIP_FREE, C); G.n = n; j.CF = { opq: G.opq, tr: G.tr }; return G; })() : null;
    if (!P || !P.length) { for (const q of Q) runF(j, q); return; }
    const n = P.n, g = j.g, cv = j.cv, B = []; { let k = 0; for (const q of Q) B.push(k += q.length); } let at = 0, b = 0; const go = to => { while (at < to) { while (B[b] <= at) b++; const e = Math.min(to, B[b]); runF(j, n.subarray(at, e)); at = e; } }; 
    const box = (k, s, f) => { let x = CFS[k]; if (!x) x = CFS[k] = new OffscreenCanvas(s.bw, s.bh).getContext('2d', { willReadFrequently: true }); else if (x.canvas.width < s.bw || x.canvas.height < s.bh) { const w = Math.max(x.canvas.width, s.bw), h = Math.max(x.canvas.height, s.bh); x.canvas.width = w; x.canvas.height = h; }
      x.save(); x.beginPath(); x.rect(0, 0, s.bw, s.bh); x.clip(); x.globalCompositeOperation = 'copy'; x.drawImage(cv, s.bx, s.by, s.bw, s.bh, 0, 0, s.bw, s.bh); if (f) { x.translate(-s.bx, -s.by); x.fillStyle = '#000'; x.globalCompositeOperation = f; x.fill(s.P); } x.restore(); return x.canvas; };
    for (const s of P) { go(s.c); const { bx, by, bw, bh } = s, O = new Path2D(), Rc = new Path2D(); s.P = O; Rc.rect(bx, by, bw, bh); cfAdd(O, n, s.p, s.c); 
      const S = box(0, s, P.opq ? 'destination-out' : ''); g.clip(Rc); at = s.c + 1; go(s.e); g.restore(); at = s.e + 1;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (P.opq) g.drawImage(S, 0, 0, bw, bh, bx, by, bw, bh); 
      else { const D = box(1, s, 'destination-in'); g.clip(Rc); g.globalCompositeOperation = 'copy'; g.drawImage(S, 0, 0, bw, bh, bx, by, bw, bh); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(O); g.globalCompositeOperation = 'lighter'; g.drawImage(D, 0, 0, bw, bh, bx, by, bw, bh); } 
      g.restore(); mwProg(j, false); }
    go(n.length); mwFlush(j); }
  function cfOps(j, n, last) { 
    if (j.T) { const m = new Float64Array(j.T.length + n.length); m.set(j.T, 0); m.set(n, j.T.length); n = m; j.T = null; } let cut = n.length;
    if (!last) { let d = 0, a = 0, p = -1; for (let i = 0; i < n.length;) { const k = n[i]; if (k === 0) { if (!d++) a = p >= 0 ? p : i; } else if (k === 1) { if (d) d--; p = -1; } else if (!d) { if (k === 2) p = i; else if ((k >= 10 && k <= 13) || k === 16) p = -1; } i += 1 + cfLen(n, i); } if (d) cut = a; if (n.length - cut > 1.5e6) cut = n.length; }
    if (cut < n.length) j.T = n.slice(cut); if (cut) runG(j, [n.subarray(0, cut)], j.CF); else mwProg(j, true); }
  const CFL = { 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 11: 1, 13: 1, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 58: 8, 60: 1 }, cfLen = (n, i) => { const k = n[i]; return k === 20 ? 1 + n[i + 1] : k >= 30 && k <= 41 ? 1 : CFL[k] || 0; }; 
  function cfAdd(O, n, a, b) { 
    for (let i = a; i < b;) { const k = n[i], q = i + 1; if (k === 3) O.closePath(); else if (k === 4) O.moveTo(n[q], n[q + 1]); else if (k === 5) O.lineTo(n[q], n[q + 1]); else if (k === 6) O.quadraticCurveTo(n[q], n[q + 1], n[q + 2], n[q + 3]); else if (k === 7) O.arc(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], !!n[q + 5]);
      else if (k === 8) O.ellipse(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], n[q + 5], n[q + 6], !!n[q + 7]); else if (k === 9) O.rect(n[q], n[q + 1], n[q + 2], n[q + 3]); else if (k === 21) O.bezierCurveTo(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], n[q + 5]); i = q + cfLen(n, i); } }
  function endJob(j, d, key, hit, pk) {  const im = j.g.getImageData(0, 0, j.cv.width, j.cv.height); let mini = null; if (d.mini) { const M = d.mini, mb = new OffscreenCanvas(M.w, M.h), mg = mb.getContext('2d', { willReadFrequently: true }); for (let k = 0; k < M.nb; k++) { const y0 = Math.floor(M.h * k / M.nb), y1 = Math.floor(M.h * (k + 1) / M.nb); mg.save(); mg.beginPath(); mg.rect(0, y0, M.w, y1 - y0); mg.clip(); mg.drawImage(j.cv, 0, 0, M.w, M.h); mg.restore(); } mini = mg.getImageData(0, 0, M.w, M.h).data.buffer; mb.width = mb.height = 1; }
    if (key) mcPut(key, im.data.buffer, mini, j.cv.width, j.cv.height, 0); 
    j.cv.width = j.cv.height = 1; J.delete(d.id); for (const x of CFS) x.canvas.width = x.canvas.height = 1; postMessage({ id: d.id, buf: im.data.buffer, mini, hit, key: key || null, pk: pk || null, ms: MC.S }, mini ? [im.data.buffer, mini] : [im.data.buffer]); } 
  function endCached(j, d) { 
    let r = null; try { r = mapcKeyOf('v2.' + MC.ver + '.', j.cv.width, j.cv.height, d.mini, j.Q, j.S, mcImgH); } catch (err) { r = null; } const key = r && r.key, W = j.cv.width, H = j.cv.height;
    const runPre = () => { const L = j.Q.slice(0, r.mq); if (r.mi) L.push(j.Q[r.mq].subarray(0, r.mi)); runG(j, L); } , runSuf = () => { runF(j, j.Q[r.mq].subarray(r.mi + 2)); for (let q = r.mq + 1; q < j.Q.length; q++) runF(j, j.Q[q]); };  
    const paint = () => { if (J.get(d.id) !== j) return; const p0 = performance.now(), big = W * H > 2.5e6;  try { if (r && r.pre) { runPre(); const im = j.g.getImageData(0, 0, W, H); if (big) mcSpd(performance.now() - p0); if (mcOpaque(im.data.buffer)) mcPut(key, im.data.buffer, null, W, H, 1); runSuf(); j.Q = null; j.ck = false; endJob(j, d, null, 0, key); return; } 
        runG(j, j.Q); j.Q = null; j.ck = false; if (big) mcSpd(performance.now() - p0); endJob(j, d, key); }  catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
    if (!key || MC.bad) { paint(); return; }
    mcRace(() => mcGet(key, v => { if (J.get(d.id) !== j) return; const M = d.mini;
      if (r.pre) { if (v && v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4) { try { j.g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); runSuf(); j.Q = null; j.ck = false; mcTouch(key, v.buf.byteLength); endJob(j, d, null, 2, key); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } return; } paint(); return; } 
      if (v && !v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === v.w * v.h * 4 && (!M || (v.mini && v.mini.byteLength === M.w * M.h * 4))) { const mini = M ? v.mini : null; mcTouch(key, v.buf.byteLength + (v.mini ? v.mini.byteLength : 0)); j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: v.buf, mini, hit: 1, key }, mini ? [v.buf, mini] : [v.buf]); return; }
      paint(); })); }
  function mcSyncPut(d) { const bm = d.bm; try { if (!MC.db || !bm || bm.width !== d.w || bm.height !== d.h) return; const c = new OffscreenCanvas(d.w, d.h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const buf = x.getImageData(0, 0, d.w, d.h).data.buffer; c.width = c.height = 1; if (mcOpaque(buf)) mcPut(d.key, buf, null, d.w, d.h, d.pre); } catch (err) {} finally { try { bm.close(); } catch (err) {} } } 
  function pvPass(d) { 
    try { const W = d.w, H = d.h, c0 = new OffscreenCanvas(W, H), g = c0.getContext('2d', { willReadFrequently: true }); g.putImageData(new ImageData(new Uint8ClampedArray(d.buf), W, H), 0, 0); d.buf = null;
      if (d.wf) { const c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }), T = d.tr, P = d.pp, N = d.pn; x.fillStyle = d.col; x.beginPath(); for (let i = 0; i < T.length; i += 3) { x.moveTo(T[i] + T[i + 2], T[i + 1]); x.arc(T[i], T[i + 1], T[i + 2], 0, 7); } x.fill();
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (let q = 0, k = 0; q < N.length; q++) { x.beginPath(); for (let i = 0; i < N[q]; i++, k += 2) { if (i) x.lineTo(P[k], P[k + 1]); else x.moveTo(P[k], P[k + 1]); } x.closePath(); x.fill(); }
        g.drawImage(c, 0, 0); c.width = c.height = 1; }
      let a = g.getImageData(0, 0, W, H).data;
      if (d.tm) { const [mr, mg, mb] = d.tm; let op = true; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] !== 255) op = false; const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); }
        if (!op) { g.putImageData(new ImageData(a, W, H), 0, 0); a = g.getImageData(0, 0, W, H).data; } } 
      c0.width = c0.height = 1; postMessage({ id: d.id, buf: a.buffer }, [a.buffer]); } catch (err) { postMessage({ id: d.id, err: 'pv: ' + String(err && err.message || err) }); } }
  function txFont(d) { 
    try { if (typeof FontFace === 'undefined' || !self.fonts) throw new Error('no FontFace here'); const L = d.faces.map(f => { const ff = new FontFace(f.f, f.s, f.d); self.fonts.add(ff); return ff.load(); });
      Promise.all(L).then(() => postMessage({ t: 'fontok', ok: true }), err => postMessage({ t: 'fontok', ok: false, err: String(err && err.message || err) })); } catch (err) { postMessage({ t: 'fontok', ok: false, err: String(err && err.message || err) }); } }
  function txJob(d) { 
    const no = err => postMessage({ id: d.id, terr: String(err && err.message || err) });
    try { if (d.fonts) for (const f of d.fonts) if (!self.fonts || !self.fonts.check(f)) throw new Error('font not in: ' + f); const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', d.cpu ? { willReadFrequently: true } : undefined); if (!g) throw new Error('no 2d'); texRun(g, d.s, new Map(), IMG, d.n, 0, d.n.length, false);
      createImageBitmap(cv, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }).then(bm => { cv.width = cv.height = 1; postMessage({ id: d.id, bm }, [bm]); }, no); } catch (err) { no(err); } }
  const TRC = { on: 0, L: [] }; 
  onmessage = e => { const d = e.data; if (d.t === 'ping') { TRC.on = d.tr; setTimeout(() => { postMessage({ t: 'pong', n: d.n, tr: TRC.L.splice(0) }); }, 0); return; } if (!TRC.on) { onMsg(e); return; } const t = performance.now(); try { onMsg(e); } finally { const q = performance.now() - t; if (q >= 20 && TRC.L.length < 40) TRC.L.push([d.t + (d.k && typeof d.k === 'string' ? ' ' + d.k : ''), Math.round(performance.timeOrigin + t), Math.round(q)]); } };
  const onMsg = e => { const d = e.data; if (d.t === 'tile') { try { const T = 384, c = new OffscreenCanvas(T, T), x = c.getContext('2d', { willReadFrequently: true }); if (d.k === 'fescue') fescueDraw(x, T, rng(96), d.ft); else needleDraw(x, T, rng(90)); const bm = c.transferToImageBitmap(); postMessage({ t: 'tile', k: d.k, bm }, [bm]); } catch (err) { postMessage({ t: 'tile', k: d.k, err: String(err && err.message || err) }); } return; }  try {
    if (d.t === 'img') { IMG.set(d.k, d.bm); return; }
    if (d.t === 'put') { mcWhen(() => mcSyncPut(d)); return; } if (d.t === 'touch') { mcWhen(() => mcTouch(d.key, d.size)); return; } 
    if (d.t === 'quick') { mcRace(() => mcGet(d.key, v => { const miss = () => postMessage({ id: d.id, miss: 1 }); try { if (!v || !v.buf || v.w !== d.w || v.h !== d.h || v.buf.byteLength !== d.w * d.h * 4 || !!v.pre !== !!d.pre) { miss(); return; } 
      if (!d.pre) { if (!v.mini || v.mini.byteLength !== d.mini.w * d.mini.h * 4) { miss(); return; } mcTouch(d.key, v.buf.byteLength + v.mini.byteLength); postMessage({ id: d.id, buf: v.buf, mini: v.mini, hit: 1, key: d.key, ms: MC.S }, [v.buf, v.mini]); return; }
      const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }), j = { id: d.id, cv, g, S: d.s, O: new Map(), ck: false, Q: [] }; J.set(d.id, j); g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), d.w, d.h), 0, 0); run(j, d.n); mcTouch(d.key, v.buf.byteLength); endJob(j, d, null, 2, d.key); } catch (err) { J.delete(d.id); miss(); } })); return; }
    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('no 2d'); J.set(d.id, { id: d.id, cv, g, S: [], O: new Map(), ck: !!d.ck && !MC.bad, Q: [] }); return; } 
    if (d.t === 'pv') { pvPass(d); return; } 
    if (d.t === 'tx') { txJob(d); return; } if (d.t === 'font') { txFont(d); return; } 
    const j = J.get(d.id); if (!j) return;
    if (d.t === 'ops') { for (const x of d.s) j.S.push(x); if (j.ck) { j.Q.push(d.n); mwProg(j, true); return; } if (typeof CLIP_FREE !== 'undefined' && CLIP_FREE) cfOps(j, d.n, false); else runF(j, d.n); return; }  
    if (d.t === 'end') { if (j.ck) { endCached(j, d); return; } if (j.T) cfOps(j, new Float64Array(0), true); endJob(j, d, null); return; } 
    if (d.t === 'drop') { if (j.cv) j.cv.width = j.cv.height = 1; J.delete(d.id); return; }
  } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
  function run(j, n) { const g = j.g, S = j.S, O = j.O, L = n.length; let i = 0;
    while (i < L) { const op = n[i++]; if (PG.ms && (++PG.k & 127) === 0) mwProg(j, false); 
      switch (op) {
        case 0: g.save(); break; case 1: g.restore(); break; case 2: g.beginPath(); break; case 3: g.closePath(); break;
        case 4: g.moveTo(n[i], n[i + 1]); i += 2; break; case 5: g.lineTo(n[i], n[i + 1]); i += 2; break;
        case 6: g.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
        case 7: g.arc(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], !!n[i + 5]); i += 6; break;
        case 8: g.ellipse(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6], !!n[i + 7]); i += 8; break;
        case 9: g.rect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
        case 10: g.fill(); break; case 11: g.fill(O.get(n[i++])); break; case 12: g.stroke(); break; case 13: g.stroke(O.get(n[i++])); break;
        case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break; case 61: g.clip('evenodd'); break; 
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
        case 58: { const p = new Path2D(); p.moveTo(n[i + 1], n[i + 2]); p.ellipse(n[i + 3], n[i + 4], n[i + 5], n[i + 6], n[i + 7], 0, 7); O.get(n[i]).addPath(p); i += 8; break; } 
        case 60: i++; break; 
        default: throw new Error('op ' + op); } } }
}
class RecPath { 
  constructor(rc) { this.rc = rc; this.id = rc.oid++; rc.n.push(54, this.id); }
  moveTo(x, y) { this.rc.n.push(55, this.id, x, y); } lineTo(x, y) { this.rc.n.push(56, this.id, x, y); } closePath() { this.rc.n.push(57, this.id); } pit(mx, my, x, y, rx, ry, rot) { this.rc.n.push(58, this.id, mx, my, x, y, rx, ry, rot); } } 
class RecCtx { 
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
  clip(p) { if (p === undefined || p === 'nonzero') this.n.push(14); else if (p === 'evenodd') this.n.push(61);  else if (p instanceof RecPath) this.n.push(15, p.id); else this.fail('clip'); }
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
  getImageData() { return { data: new Uint8ClampedArray(4), width: 1, height: 1 }; } 
  mark() { this.n.push(60, this.S.length); } 
  drawImage() { this.fail('drawImage'); } putImageData() { this.fail('putImageData'); } }
function texRun(g, S, O, IMG, n, i0, i1, nd) { 
  let i = i0; while (i < i1) { const op = n[i++];
    switch (op) {
      case 0: g.save(); break; case 1: g.restore(); break; case 2: g.beginPath(); break; case 3: g.closePath(); break;
      case 4: g.moveTo(n[i], n[i + 1]); i += 2; break; case 5: g.lineTo(n[i], n[i + 1]); i += 2; break;
      case 6: g.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
      case 7: g.arc(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], !!n[i + 5]); i += 6; break;
      case 8: g.ellipse(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6], !!n[i + 7]); i += 8; break;
      case 9: g.rect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
      case 10: if (!nd) g.fill(); break; case 11: if (!nd) g.fill(O.get(n[i])); i++; break; case 12: if (!nd) g.stroke(); break; case 13: if (!nd) g.stroke(O.get(n[i])); i++; break;
      case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break; case 61: g.clip('evenodd'); break; 
      case 16: if (!nd) g.fillRect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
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
      case 58: { const p = new Path2D(); p.moveTo(n[i + 1], n[i + 2]); p.ellipse(n[i + 3], n[i + 4], n[i + 5], n[i + 6], n[i + 7], 0, 7); O.get(n[i]).addPath(p); i += 8; break; }
      case 60: i++; break;
      case 70: if (!nd) g.clearRect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break; case 71: g.scale(n[i], n[i + 1]); i += 2; break;
      case 72: g.font = S[n[i++]]; break; case 73: g.textAlign = S[n[i++]]; break; case 74: g.textBaseline = S[n[i++]]; break;
      case 75: if (!nd) g.fillText(S[n[i]], n[i + 1], n[i + 2]); i += 3; break; case 76: if (!nd) g.strokeText(S[n[i]], n[i + 1], n[i + 2]); i += 3; break;
      case 77: if (!nd) g.drawImage(IMG.get(n[i]), n[i + 1], n[i + 2], n[i + 3], n[i + 4]); i += 5; break; case 78: if (!nd) g.drawImage(IMG.get(n[i]), n[i + 1], n[i + 2]); i += 3; break;
      default: throw new Error('op ' + op); } } }
class TexRec extends RecCtx { 
  constructor(job) { super(job); Object.assign(this.st, { font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic' }); this.tx = -1; this.im = -1; this.cl = -1; this.fonts = new Set(); }
  clip(p) { if (this.cl < 0) this.cl = this.n.length; if (typeof p === 'string') { this.fail('clip'); return; }  super.clip(p); }
  clearRect(x, y, w, h) { this.n.push(70, x, y, w, h); } scale(x, y) { this.n.push(71, x, y); }
  set font(v) { this.st.font = String(v); this.n.push(72, this.s(v)); } get font() { return this.st.font; }
  set textAlign(v) { this.st.textAlign = String(v); this.n.push(73, this.s(v)); } get textAlign() { return this.st.textAlign; }
  set textBaseline(v) { this.st.textBaseline = String(v); this.n.push(74, this.s(v)); } get textBaseline() { return this.st.textBaseline; }
  txt(op, t, x, y, mw) { if (mw !== undefined) { this.fail('maxWidth'); return; } if (this.tx < 0) this.tx = this.n.length; this.fonts.add(this.st.font); this.n.push(op, this.s(t), x, y); }
  fillText(t, x, y, mw) { this.txt(75, t, x, y, mw); } strokeText(t, x, y, mw) { this.txt(76, t, x, y, mw); }
  drawImage(im, a, b, c, d) { const L = arguments.length; if (L !== 3 && L !== 5) { this.fail('drawImage ' + L); return; } const k = this.job.img(im); if (k == null) { this.fail('picture'); return; } if (this.im < 0) this.im = this.n.length; if (L === 3) this.n.push(78, k, a, b); else this.n.push(77, k, a, b, c, d); } }
const MAP_LANES = (() => { try { const q = /[?&]lanes=([1-4])\b/.exec(location.search);  if (q) return +q[1];  const n = navigator.hardwareConcurrency || 2; return n >= 8 ? 4  : n >= 4 ? 2 : 1; } catch (e) { return 1; } })(); 
const LANE_AWARE = !/[?&]nolaneaware\b/.test(location.search) ? { ms: 120 } : null; 
const PJL = { k: '', L: [] }; 
const MWL = { L: [], tm: 0, n: 0 }; 
function mapwLane(sm) { 
  if (MAP_LANES < 2 || !BOOT_HOLD || !MAPW.ok()) return MAPW; while (MWL.L.length < MAP_LANES - 1) { const l = __SP.MAPW(MAPW.st); MWL.L.push(l); (MWL.L0 || (MWL.L0 = [])).push(l);  } let b = MAPW, bn = MAPW.busy; if (BOOT_WIDE) try { for (const S of [NEEDLES, FESCUE_TILE]) if (S && S.st === 0) bn++; } catch (e) {}  let mu = false; if (LANE_AWARE) { MAPW.ask(); mu = MAPW.mute || (sm && MAPW.la.out > 0 && performance.now() - MAPW.la.out > LANE_AWARE.ms);  try { if (mu && !sm) for (const S of [NEEDLES, FESCUE_TILE]) if (S && S.st === 0) mu = false; } catch (e) {} if (mu) bn += 1e3; }  for (const l of MWL.L) { if (LANE_AWARE && !l.bad) l.ask(); const lb = l.busy + (LANE_AWARE && l.mute ? 1e3 : 0); if (lb < bn && !l.bad && l.ok()) { b = l; bn = lb; } } if (mu && b !== MAPW) MWL.av = (MWL.av || 0) + 1;  if (b !== MAPW) MWL.n++;
  if (!MWL.tm) { const go = () => { if (BOOT_HOLD || MWL.L.some(l => l.busy)) { MWL.tm = setTimeout(go, 3000); return; } MWL.tm = 0; for (const l of MWL.L) l.end(); MWL.L = []; }; MWL.tm = setTimeout(go, 3000); } return b; }
__SP.MAPW = S0 => ((() => {  
  let w = null, bad = !MAP_WORKER, seq = 0, gen = 0, IMK = new WeakMap(); const jobs = new Map(), IMW = new Map(); let imk = 0; 
  let fgT = 0, fgL = 0, seen = 0; const fgNow = () => { const t = performance.now(); if (fgL) { const d = t - fgL; if (d > 0 && d < 1000 && !document.hidden) fgT += d; } fgL = t; return fgT; }; 
  function restart(why) { if (bad) return; ST.fails++; ST.restarts++; ST.rs = String(why).slice(0, 60); if (ST.fails >= MAPW_LIVE.fails) { fail(why + ' (' + ST.fails + ' in a row)'); return; } console.warn('MAP_WORKER restarted:', why); 
    for (const j of jobs.values()) { j.state = 2; j.again = true; } jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; gen++; IMK = new WeakMap(); if (!S0) try { for (const S of [NEEDLES, FESCUE_TILE]) if (S.st === 0) S.st = null; } catch (e) {} } 
  function fail(why) { if (!bad) { console.warn('MAP_WORKER off:', why); ST.off = String(why).slice(0, 60); } bad = true;  for (const j of jobs.values()) { j.state = 2; } jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; }
  function get() { if (bad) return null; if (w) return w;
    try { if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined' || typeof createImageBitmap !== 'function' || typeof OffscreenCanvas.prototype.getContext !== 'function') throw 0;
      w = new Worker(URL.createObjectURL(new Blob([(TILE_WORKER ? `${rng}\n${needleDraw}\n${fescueDraw}\n` : '') + `const CLIP_FREE = ${JSON.stringify(CLIP_FREE)};\n${CLIP_FREE ? clipPlan : ''}\n` + `const MAPC_CFG = ${JSON.stringify(MAP_CACHE ? Object.assign({ pm0: MAPC_PM0, race: STORE_RACE ? STORE_RACE.min : 0 }, MAP_CACHE) : null)};\nconst MAPW_PROG = ${MAPW_LIVE ? +MAPW_LIVE.prog : 0};\n${mapcKeyOf}\n${texRun}\n` +   `(${mapwWorker})();` ], {  type: 'text/javascript' })));
      const me = w; w.onmessage = e => { if (MAPW_LIVE && w !== me) return; seen = fgNow(); const d = e.data; if (d && d.t === 'pong') { heard(d); return; }  if (d && d.t === 'prog') return;  if (d && d.t === 'tile') { tileGot(d); return; }  if (d && d.t === 'fontok') { twFontAns(d); return; } if (d && d.terr !== undefined) { const j = jobs.get(d.id); if (j) { jobs.delete(d.id); j.terr = d.terr; j.state = 2; if (j.cb) try { j.cb(); } catch (er) {} } return; }  const j = jobs.get(d.id); if (d.err) { if (MAPW_LIVE) { restart('error: ' + d.err); return; } if (j) j.state = 2; fail(d.err); return; } if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.bm = d.bm || null; j.mini = d.mini || null; j.key = d.key || null; j.pk = d.pk || null; if (d.ms) { ST.store = d.ms; if ((d.ms.put && d.ms.put !== me.__put) || (KEEPV.cur.mp0 < 0 && d.ms.had >= 0)) { if (KEEPV.cur.mp0 < 0 && d.ms.had >= 0) KEEPV.cur.mp0 = d.ms.had; KEEPV.cur.mp += (d.ms.put || 0) - (me.__put || 0); me.__put = d.ms.put || 0; KEEPV.save(); }  if (STORE_RACE && d.ms.pm && d.ms.pm !== ST.pm) { ST.pm = d.ms.pm; try { localStorage.setItem('tp_mapc_pm', String(d.ms.pm)); } catch (er) {} } } j.state = 1; if (j.cb) try { j.cb(); } catch (er) {}  ST.fails = 0; { const tn = performance.now(), pe = [j.lab || '', j.tw ? 'texture' : j.pv ? 'floor' : 'map', j.t0, j.ts || j.t0, tn]; if (PJL.L.length >= 80) PJL.L.shift(); PJL.L.push(pe); if (tn - j.t0 > (ST.wmax || 0)) ST.wmaxJ = pe; }  ST.wmax = Math.max(ST.wmax || 0, performance.now() - j.t0);  if (d.hit) ST.hit = (ST.hit || 0) + 1; if (d.hit === 2) ST.phit = (ST.phit || 0) + 1; };  
      w.onerror = e => { if (MAPW_LIVE && w !== me) return; if (MAPW_LIVE) restart('error ' + (e && e.message)); else fail('error ' + (e && e.message)); }; } catch (e) { bad = true; w = null; ST.off = e === 0 ? 'not supported here' : 'no start: ' + String(e && e.message || e).slice(0, 50); } LA.out = 0; LA.mute = false; ask(true);  return w; } 
  const LA = { out: 0, mute: false, log: [], n: 0 }; 
  function ask(first) { if (!LANE_AWARE || !w || LA.out || (!first && jobs.size) || !(BOOT_HOLD || first)) return; const me = w, n = ++LA.n, t0 = LA.out = performance.now(); try { w.postMessage({ t: 'ping', n, tr: BOOT_LINE ? 1 : 0 }); } catch (e) { LA.out = 0; return; } setTimeout(() => setTimeout(() => { if (LA.out === t0 && w === me) LA.mute = true; }, 0), LANE_AWARE.ms); } 
  function heard(d) { const t = performance.now(); if (d.n !== LA.n) return; if (LA.log.length < 6 || t - LA.out > 200) LA.log.push({ at: LA.out, ms: t - LA.out, tr: d.tr }); LA.out = 0; LA.mute = false; }
  function open(W, H) { const wk = get(); if (!wk) return null; const id = ++seq;
    const j = { id, state: 0, buf: null, pending: 0, ended: false, wk, gen, t0: performance.now(), lab: PJL.k }; 
    j.rc = new RecCtx(j); j.cv = { width: W, height: H, __rec: true, getContext: () => j.rc };
    j.img = img => { if (!img || !(img instanceof HTMLCanvasElement || img instanceof OffscreenCanvas)) return null; let k = IMK.get(img); if (k != null) { const wl = MAPW_IMG_WAIT && IMW.get(k); if (wl) { j.pending++; wl.push(j); } return k; } k = ++imk; IMK.set(img, k); j.pending++; IMW.set(k, []); 
      const rel = bad1 => { const wl = IMW.get(k) || []; IMW.delete(k); for (const o of wl) { o.pending--; if (bad1) o.rc.fail('bitmap'); } };
      const g0 = gen; createImageBitmap(img).then(bm => { j.pending--; try { if (w && gen === g0) w.postMessage({ t: 'img', k, bm }, [bm]); else { try { bm.close(); } catch (e) {} if (gen === g0) IMK.delete(img); } } catch (e) { if (MAPW_LIVE) restart('img'); else fail('img'); } rel(false); } , () => { j.pending--; if (gen === g0) IMK.delete(img); j.rc.fail('bitmap'); rel(true); }); return k; };
    j.ship = () => { const rc = j.rc; if (!rc.n.length || !w || j.wk !== w) return;  const n = SHIP_BATCH ? new Float64Array(rc.n) : Float64Array.from(rc.n);  rc.n = []; const s = rc.S.slice(rc.sent); rc.sent = rc.S.length; try { w.postMessage({ t: 'ops', id, n, s }, [n.buffer]); } catch (e) { if (MAPW_LIVE) restart('post'); else fail('post'); } };
    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); try { if (w && j.wk === w) w.postMessage({ t: 'drop', id }); } catch (e) {} } j.buf = null; };
    let ck = false; if (MAP_CACHE) try { ck = CID === 'tut' || HOLE_N === NINE.first(CID); } catch (e) {} 
    jobs.set(id, j); try { wk.postMessage({ t: 'open', id, w: W, h: H, ck }); } catch (e) { fail('open'); return null; } return j; }
  const ST = S0 || { done: 0, fell: 0, why: '', restarts: 0, fails: 0, again: false, retried: 0 }; 
  function* quick(e, W, H) { 
    const wk = get(); if (!wk) return null; const id = ++seq, j = { id, state: 0, buf: null, pending: 0, wk, gen, t0: performance.now(), drop() {} }, mw = 384, mh = Math.round(H * (384 / W)), rc = new RecCtx(j); if (e.p) { mapCup(rc); if (rc.bad) return null; } jobs.set(id, j);
    try { wk.postMessage({ t: 'quick', id, key: e.k, w: W, h: H, pre: !!e.p, n: Float64Array.from(rc.n), s: rc.S, mini: { w: mw, h: mh, nb: 4 } }); } catch (x) { jobs.delete(id); return null; }
    try { const f0 = fgNow(); while (j.state === 0) { ST.out = true; yield HATCH_WAIT; if (j.state !== 0) break; if (fgNow() - f0 > 4000) return null; } if (j.state !== 1 || !j.buf || !j.mini) return null; ST.bq = (ST.bq || 0) + 1; ST.done++; ST.direct = (ST.direct || 0) + 1; return { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: { buf: new Uint8ClampedArray(j.mini), w: mw, h: mh } } }; } finally { jobs.delete(id); j.buf = j.mini = null; } }
  function* paint(make, W, H, chunk, po) { if (MAPB_QUICK && !po && MAP_DIRECT && MAP_STRIPS && renderer.capabilities.isWebGL2) { const e = mapbGet(Math.floor(W), Math.floor(H)); if (e) { const q0 = performance.now(), r = yield* quick(e, Math.floor(W), Math.floor(H)); if (BOOT_LINE && BOOT_HOLD) blQuick(q0, !!r, S0); if (r) return r; } }  ST.again = false; if (po && po.direct && !(MAP_DIRECT && renderer.capabilities.isWebGL2 && MAP_STRIPS)) return null;   W = Math.floor(W); H = Math.floor(H); 
    const j = open(W, H); if (!j) return null; if (BOOT_LINE && BOOT_HOLD) blPaint(j, po, S0);  let done = false;
    try { const it = make(chunk, j.cv, j.rc);
      for (;;) { let r; try { r = it.next(); } catch (e) { j.rc.fail('throw ' + e); break; } if (j.rc.bad || j.state === 2) break; while (j.pending && j.state !== 2) yield HATCH_WAIT; if (j.state === 2) break; if (!SHIP_BATCH || r.done || j.rc.n.length >= SHIP_BATCH.n) j.ship();  if (r.done) break; yield r.value; }
      if (j.rc.bad || j.state === 2) { if (j.rc.bad) console.warn('MAP_WORKER: painted here (' + j.rc.bad + ')'); return null; }
      const direct = MAP_DIRECT && renderer.capabilities.isWebGL2 && !!MAP_STRIPS, mw = 384, mh = Math.round(H * (384 / W)); 
      while (j.pending && j.state !== 2) yield HATCH_WAIT; if (j.state === 2 || j.wk !== w) return null; j.ship(); j.ts = performance.now(); if (j.bl) j.bl.e = performance.now(); try { w.postMessage({ t: 'end', id: j.id, mini: direct && !(po && po.noMini) ? { w: mw, h: mh, nb: 4 } : null }); } catch (e) { if (MAPW_LIVE) restart('end'); else fail('end'); return null; }
      const t0 = performance.now(), f0 = fgNow(); while (j.state === 0) { ST.out = true;  yield HATCH_WAIT; if (j.state !== 0) break; if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - t0 > 20000) { fail('timeout'); return null; } } if (j.bl) j.bl.t = performance.now(); if (j.state !== 1) return null; 
      if (!po && HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own) HS.ud.mapLate.kept = j.key ? { key: j.key, pre: false } : j.pk ? { key: j.pk, pre: true } : null; 
      if (MAPB_QUICK && !po && direct && (j.key || j.pk)) mapbSet(j.key || j.pk, !j.key, W, H);  if (window.__hkP && !po) window.__hkP(CID, HOLE_N, 'map', j.key || j.pk || '');  if (direct) { const ph = { width: W, height: H, __direct: { buf: new Uint8ClampedArray(j.buf), mini: j.mini ? { buf: new Uint8ClampedArray(j.mini), w: mw, h: mh } : null } }; j.buf = j.mini = null; done = true; ST.done++; ST.direct = (ST.direct || 0) + 1; return ph; } 
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }), im = new ImageData(new Uint8ClampedArray(j.buf), W, H); j.buf = null; CPU_CV.add(cv); 
      const B = Math.max(16, Math.floor(131072 / W)); for (let y = 0; y < H; y += B) { g.putImageData(im, 0, 0, 0, y, W, Math.min(B, H - y)); if (y + B < H) yield flushCv(cv); } 
      done = true; ST.done++; return cv; }
    finally { if (!done) { j.drop(); ST.fell++; ST.again = !!(MAPW_LIVE && j.again && !j.rc.bad && !bad); ST.why = j.rc.bad || (bad ? 'worker off' : j.again ? 'worker restarted (' + ST.rs + ')' : 'dropped'); } } }
  function* pv(o, buf) { 
    const wk = get(); if (!wk) return null; const id = ++seq, j = { id, state: 0, buf: null, pending: 0, wk, gen, t0: performance.now(), pv: true, lab: PJL.k }; jobs.set(id, j);
    try { wk.postMessage(Object.assign({ t: 'pv', id, buf: buf.buffer }, o), [buf.buffer]); } catch (e) { jobs.delete(id); if (buf.byteLength) return null; if (MAPW_LIVE) restart('post'); else fail('post'); return null; }
    let ok = false; try { const f0 = fgNow(); while (j.state === 0) { ST.out = true;  yield HATCH_WAIT; if (j.state !== 0) break; if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - j.t0 > 20000) fail('timeout'); }
      ok = j.state === 1 && !!j.buf; return ok ? j.buf : null; } finally { if (j.state === 0) jobs.delete(id); j.buf = null; } } 
  
  const TW = { v: null, q: [], fs: 0, faces: null, fGen: -1, fOk: false, ik: 0, IK: new WeakMap(), pr: 0, why: '', n: 0, here: 0, probeMs: 0 };
  const twDesc = b => { const o = {}; let i = 0; while (i < b.length) { const c = b.indexOf(':', i); if (c < 0) break; let j = c + 1, dp = 0, q = ''; for (; j < b.length; j++) { const h = b[j]; if (q) { if (h === q) q = ''; } else if (h === '"' || h === "'") q = h; else if (h === '(') dp++; else if (h === ')') dp--; else if (h === ';' && !dp) break; } o[b.slice(i, c).trim().toLowerCase()] = b.slice(c + 1, j).trim(); i = j + 1; } return o; }; 
  function twKick() { if (TW.fs) return; TW.fs = 1; 
    (async () => { const ln = [...document.querySelectorAll('link[rel="stylesheet"]')].find(l => /fonts\.googleapis\.com/.test(l.href)); if (!ln) throw new Error('no font sheet'); const css = await (await fetch(ln.href, { cache: 'force-cache' })).text(), F = [];
      for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) { const o = twDesc(m[1]), fam = (o['font-family'] || '').replace(/^\s*["']|["']\s*$/g, ''); if (!TEX_WORKER2.fonts.includes(fam) || !o.src) continue; const d = {}; for (const [k, v] of [['font-style', 'style'], ['font-weight', 'weight'], ['font-stretch', 'stretch'], ['unicode-range', 'unicodeRange'], ['font-display', 'display']]) if (o[k]) d[v] = o[k]; F.push({ f: fam, s: o.src, d }); }
      if (!F.length) throw new Error('no faces'); TW.faces = F; TW.fs = 2; twFontsSend(); })().catch(e => { TW.fs = 3; TW.why = 'fonts: ' + String(e && e.message || e).slice(0, 60); twProbe(); }); }
  function twFontsSend() { const wk = get(); if (!wk || !TW.faces) return; TW.fGen = gen; TW.fOk = false; try { wk.postMessage({ t: 'font', faces: TW.faces }); } catch (e) {} }
  function twFontAns(d) { if (TW.fGen !== gen) return; TW.fOk = !!d.ok; if (!d.ok) TW.why = 'worker fonts: ' + String(d.err || '').slice(0, 60); twProbe(); }
  function twVerdict(v, why) { TW.v = v; if (why) TW.why = why; if (!v) console.warn('TEX_WORKER2: textures painted here (' + why + ')'); const Q = TW.q; TW.q = []; for (const j of Q) twShip(j); }
  function twGL(src, flip) { 
    const gl = renderer.getContext(), t = gl.createTexture(), fb = gl.createFramebuffer(), rb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), px = new Uint8Array(262144);
    try { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null; gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, px); return gl.getError() === gl.NO_ERROR ? px : null; }
    finally { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rb); gl.deleteFramebuffer(fb); gl.deleteTexture(t); renderer.state.bindTexture(gl.TEXTURE_2D, null); } }
  function twProbe() { if (TW.pr) return; TW.pr = 1; 
    const go = () => { try { const t0 = performance.now(), I = FLAG_ART && FLAG_ART.img, im = I && I.complete && I.naturalWidth ? I : null, fl = !!(document.fonts && document.fonts.check('40px "Luckiest Guy"'));
        const A = document.createElement('canvas'); A.width = A.height = 256; twProbePaint(A.getContext('2d'), im); const a = twGL(A, true); A.width = A.height = 0; TW.probeMs = performance.now() - t0; if (!a) { twVerdict(false, 'probe: no GL read'); return; }
        const j = tex(null, g => twProbePaint(g, im), 256, 256, true); if (!j) { twVerdict(false, 'probe not recorded'); return; }
        j.cb = () => twIdle(() => gpqThen(() => { try { if (j.state !== 1 || !j.bm || j.bm.width !== 256 || j.bm.height !== 256) { twVerdict(false, 'probe: ' + (j.terr || 'lost')); return; } const t1 = performance.now(), u = twGL(j.bm, false); try { j.bm.close(); } catch (e) {} if (!u) { twVerdict(false, 'probe: no GL read'); return; }
            const eq = (y0, y1) => { for (let i = y0 * 1024; i < y1 * 1024; i++) if (a[i] !== u[i]) return false; return true; }, G = [0, 1, 2, 3].map(k => eq(192 - k * 64, 256 - k * 64));  TW.probeMs += performance.now() - t1; TW.probe = [G.map(Number).join(''), !!im, fl, TW.fOk];
            twVerdict(G[0] ? { clip: G[1], img: !!im && G[2], text: G[3] && fl && TW.fOk } : false, G[0] ? '' : 'probe: shapes differ'); } catch (e) { twVerdict(false, 'probe ' + (e && e.message)); } }));
        twShip(j, true); } catch (e) { twVerdict(false, 'probe ' + (e && e.message)); } };
    const f = document.fonts, idle = () => twIdle(() => gpqThen(go));  if (f && f.ready) f.ready.then(idle, idle); else idle(); } 
  const twIdle = (fn, n = 0) => { if (window.requestIdleCallback) requestIdleCallback(d => { if (d.timeRemaining() < 30 && n < 40) twIdle(fn, n + 1); else fn(); }); else setTimeout(fn, 0); }; 
  function twImg(j, im) { 
    if (!im || !((im instanceof HTMLImageElement && im.complete && im.naturalWidth) || im instanceof HTMLCanvasElement)) return null; let e = TW.IK.get(im);
    if (!e || e.gen !== gen) { const g0 = gen; e = { k: 1e6 + (++TW.ik), gen }; TW.IK.set(im, e); e.p = createImageBitmap(im).then(bm => { if (w && gen === g0) { w.postMessage({ t: 'img', k: e.k, bm }, [bm]); return true; } try { bm.close(); } catch (x) {} return false; }, () => false); }
    j.imgs.set(e.k, im); j.ip.push(e.p); return e.k; }
  function texOpen(c, W, H) { if (!TEX_WORKER2 || !renderer.capabilities.isWebGL2 || !get()) return null; twKick(); const j = { id: ++seq, state: 0, tw: true, c, W: c ? c.width : W, H: c ? c.height : H, wk: w, gen, t0: 0, sent: false, iw: false, imgs: new Map(), ip: [], bm: null, cb: null }; j.rc = new TexRec(j); j.img = im => twImg(j, im); return j; } 
  function texEnd(j, probe) { if (j.rc.bad) { console.warn('TEX_WORKER2: painted here (' + j.rc.bad + ')'); return false; } if (!probe) twShip(j); return j.state === 3 ? 0 : true; } 
  function tex(c, paint, W, H, probe) { const j = texOpen(c, W, H); if (!j) return null; try { paint(j.rc); } catch (e) { j.rc.fail('throw ' + (e && e.message)); } const r = texEnd(j, probe); return r ? j : r === 0 ? 0 : null; } 
  const twNo = (j, why) => { j.state = 2; j.terr = why; if (j.cb) try { j.cb(); } catch (e) {} };
  const twHere = j => { const rc = j.rc; texRun(j.c.getContext('2d'), rc.S, new Map(), j.imgs, rc.n, 0, rc.n.length, false); j.rc = null; TW.here++; }; 
  function twShip(j, probe) { if (j.state !== 0 || j.sent || !j.rc) return; const V = TW.v, rc = j.rc, fo = [...rc.fonts]; if (!probe && V === null) { if (TW.q.indexOf(j) < 0) { TW.q.push(j); j.queued = true; } return; } 
    if (TW.faces && TW.fGen !== gen) twFontsSend(); 
    if (!probe && (!V || (rc.tx >= 0 && !(V.text && TW.fOk && TW.fGen === gen && fo.every(f => document.fonts.check(f)))) || (rc.im >= 0 && !V.img) || (rc.cl >= 0 && !V.clip && !j.cpu ))) { if (j.c && !j.queued) { j.state = 3; twHere(j); } else twNo(j, !V ? 'off' : 'here'); return; } 
    const send = () => { if (j.state !== 0 || j.sent) return; const wk = get(); if (!wk) { twNo(j, 'no worker'); return; } const n = rc.n, nb = new Float64Array(n); 
      j.sent = true; j.iw = false; j.wk = wk; j.gen = gen; j.t0 = performance.now(); j.lab = PJL.k; jobs.set(j.id, j); try { wk.postMessage({ t: 'tx', cpu: j.cpu ? 1 : 0, id: j.id, w: j.W, h: j.H, n: nb, s: rc.S.slice(), fonts: !probe && rc.tx >= 0 ? fo : null }, [nb.buffer]); } catch (e) { jobs.delete(j.id); twNo(j, 'post'); } };
    if (rc.im >= 0) { const g0 = gen; j.iw = true; Promise.all(j.ip).then(ok => { if (j.state !== 0) return; if (gen !== g0 || !ok.every(Boolean)) { j.iw = false; twNo(j, 'picture'); return; } send(); }); } else send(); } 
  function* twApply(t) { 
    const j = t.__tw, c = t.image; t.__tw = null; if (!j || !c || !c.getContext) return; const f0 = fgNow();
    while (j.state === 0) { if (!j.sent && !(j.iw && fgNow() - f0 < 500)) { j.state = 2; j.terr = j.iw ? 'picture late' : 'not sent'; break; } yield HATCH_WAIT; if (j.state !== 0 || !j.sent) continue;
      if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - j.t0 > 20000) fail('timeout'); }
    if (j.state === 0) { j.state = 2; jobs.delete(j.id); }
    if (j.state === 1 && j.bm && j.bm.width === c.width && j.bm.height === c.height) { t.__twC = c; t.image = j.bm; t.__twBm = true; j.rc = null; TW.n++; }
    else { if (j.bm) try { j.bm.close(); } catch (e) {} TW.why2 = j.terr || 'size'; if (j.rc) twHere(j); }
    j.bm = null; t.version++; }
  const twOn = (t, j) => { if (j) { t.__tw = j; t.version = 0; } return t; }; 
  const twDrop = t => { if (t && t.__tw) t.__tw = null; }; 
  return { paint, pv, tex, texOpen, texEnd, twApply, twOn, twDrop, get tw() { return TW; }, ok: () => !!get(), get bad() { return bad; }, get busy() { return jobs.size; }, ask, get mute() { return LA.mute; }, la: LA,  end() { if (jobs.size) return; try { if (w) w.terminate(); } catch (e) {} w = null; bad = true; } , st: ST, post(m, tr) { const wk = get(); if (!wk) throw new Error('no worker'); wk.postMessage(m, tr || []); } }; })()); 
__SP.$5c356d13 = () => { try { window.__MAPW = MAPW; } catch (e) {}
};  
const MAP_DIRECT = true; 
const MAP_OFFSCREEN = true; 
__SP.offMapOK = () => ((() => { let ok = null; return () => { if (ok === null) { ok = false; try { ok = MAP_OFFSCREEN && typeof OffscreenCanvas === 'function' && !!new OffscreenCanvas(1, 1).getContext('2d'); } catch (e) { ok = false; } } return ok; }; })()); 
const CD_MOW = true; 
const CD_MOWC = { dark: '#95cb50', pale: '#a5d95c', mid: 'rgba(157,210,86,.6)' }; 
function cdMowLine(q) { 
  const P = q.P, L = AUGD.FWL || [], Q = AUGD.FWR || [], C = [], inP = (u, v) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, own = L.filter((l, i) => Q[i] && inP((l[0] + Q[i][0]) / 2, l[1])).length >= 4; let du = 0, dv = 1;
  if (own && L.length) { for (let i = 0; i < L.length; i++) if (Q[i] && L[i][1] >= q.b[2] - 2 && L[i][1] <= q.b[3] + 2) C.push([(L[i][0] + Q[i][0]) / 2, L[i][1]]); }
  if (C.length < 4) { C.length = 0; let mu = 0, mv = 0, a = 0, b = 0, c = 0; for (const [u, v] of P) { mu += u / P.length; mv += v / P.length; } for (const [u, v] of P) { a += (u - mu) ** 2; b += (u - mu) * (v - mv); c += (v - mv) ** 2; } const t = .5 * Math.atan2(2 * b, a - c); du = Math.cos(t); dv = Math.sin(t); if (dv < 0) { du = -du; dv = -dv; }
    let s0 = 1e9, s1 = -1e9, last = null; for (const [u, v] of P) { const s = (u - mu) * du + (v - mv) * dv; s0 = Math.min(s0, s); s1 = Math.max(s1, s); } for (let s = s0 + 1; s < s1; s += 4) { const X = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], sa = (A[0] - mu) * du + (A[1] - mv) * dv - s, sb = (B[0] - mu) * du + (B[1] - mv) * dv - s; if ((sa < 0) !== (sb < 0)) { const f = sa / (sa - sb), u = A[0] + (B[0] - A[0]) * f, v = A[1] + (B[1] - A[1]) * f; X.push((u - mu) * dv - (v - mv) * du); } } X.sort((x, y) => x - y); let best = null; for (let i = 0; i + 1 < X.length; i += 2) { const m = (X[i] + X[i + 1]) / 2, k = X[i + 1] - X[i] - (last == null ? 0 : Math.abs(m - last) * 1.5); if (!best || k > best[1]) best = [m, k]; } if (best) { last = best[0]; C.push([mu + s * du + last * dv, mv + s * dv - last * du]); } } }
  { const W = own && L.length ? L.map((l, i) => Q[i] ? [l[1], l[0], Q[i][0]] : null).filter(Boolean) : null, S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = S[S.length - 1], sg = Math.min(30, T / 6) || 1, A = C.map(p => p.slice()); 
    for (let i = 0; i < C.length; i++) { let m = 0, x = 0, u = 0, v = 0, xx = 0, xu = 0, xv = 0; for (let j = 0; j < A.length; j++) { const d = S[j] - S[i], k = Math.exp(-d * d / (2 * sg * sg)); m += k; x += k * d; u += k * A[j][0]; v += k * A[j][1]; xx += k * d * d; xu += k * d * A[j][0]; xv += k * d * A[j][1]; } const q2 = m * xx - x * x || 1; C[i] = [(u * xx - x * xu) / q2, (v * xx - x * xv) / q2]; }
    if (W && dv === 1) for (const p of C) { let b = W[0]; for (const w of W) if (Math.abs(w[0] - p[1]) < Math.abs(b[0] - p[1])) b = w; const k = (b[2] - b[1]) * .25; p[0] = Math.min(b[2] - k, Math.max(b[1] + k, p[0])); } for (let k = 0; k < 4; k++) for (let i = 1, a = C[0]; i + 1 < C.length; i++) { const b = C[i]; C[i] = [(a[0] + 2 * b[0] + C[i + 1][0]) / 4, (a[1] + 2 * b[1] + C[i + 1][1]) / 4]; a = b; } }
  const o = []; for (let i = 0; i + 1 < C.length; i++) { const A = C[i], B = C[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = Math.max(1, Math.round(l / .8)); for (let k = 0; k < n; k++) { const f = k / n, v = A[1] + (B[1] - A[1]) * f, w = .7 * Math.sin(v / 31 + A[0] * .02) + .09 * Math.sin(v * 2.3) + .07 * Math.sin(v * 5.1 + 1); o.push([A[0] + (B[0] - A[0]) * f + w * (B[1] - A[1]) / l, v - w * (B[0] - A[0]) / l]); } } if (C.length) o.push(C[C.length - 1]); return { o, du, dv }; }
function cdMowPaint(g, q, X, Y, ppy) {  const [u0, u1, v0, v1] = q.b, x0 = X(u0) - 4; g.fillStyle = CD_MOWC.dark; g.fillRect(x0, Y(v1) - 4, (u1 - u0) * ppy + 8, (v1 - v0) * ppy + 8); const { o, du, dv } = cdMowLine(q); if (o.length < 3) return; { let A = 0, l = 0; q.P.forEach((p, i) => { const n = q.P[(i + 1) % q.P.length]; A += p[0] * n[1] - n[0] * p[1]; }); for (let i = 1; i < o.length; i++) l += Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); if (Math.abs(A) / 2 < 9 * l) return; }  if (o[0][1] - v0 < 14 && dv > .3) { const f = o[0]; o.unshift([f[0] - du * 20, f[1] - dv * 20]); } const E = 400, a = o[0], b = o[o.length - 1], end = (p, k) => [p[0] + du * k, p[1] + dv * k], O = [...(q.b[3] - b[1] < 40 && dv > .3 ? [b, end(b, 40)] : [b])];
  g.beginPath(); o.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); for (const p of O) g.lineTo(X(p[0]), Y(p[1])); const e = O[O.length - 1]; g.lineTo(X(e[0] + dv * E), Y(e[1] - du * E)); g.lineTo(X(a[0] + dv * E), Y(a[1] - du * E)); g.closePath(); g.fillStyle = CD_MOWC.pale; g.fill();
  g.beginPath(); o.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.lineWidth = Math.max(1, .45 * ppy); g.lineJoin = 'round'; g.strokeStyle = CD_MOWC.mid; g.stroke(); }
const mapwOn = () => MAP_WORKER && S4_BG && !BUILD_SYNC && MAPW.ok(); 
function* paintCourseSteps(chunk = false) { if (MAP_READY && chunk && S4_BG && !BUILD_SYNC) { const r = yield* mrMap(); if (r) return r; }  if (chunk && mapwOn()) for (let k = 0; ; k++) { const it = mapwLane().paint(paintCourseSteps0, MAP.W, MAP.H, chunk);  const cv = yield* it; if (cv) { mrPainted(CID, HOLE.n);  return cv; } if (!(MAPW_LIVE && MAPW.st.again && k < MAPW_LIVE.retry && mapwOn())) break; MAPW.st.retried++; } mrPainted(CID, HOLE.n);    let pc = null; if (mapcSyncOn(chunk)) { try { pc = MAPC_PC !== undefined ? MAPC_PC : mapcSync(chunk); } catch (e) { pc = null; } MAPC_PC = undefined;  if (pc && pc.cv) return pc.cv; if (pc && pc.st) { if (pc.st.pre) MAPC_SNAP = c => mapcKeep(pc.st, c); try { const cv = yield* paintCourseSteps1(chunk); if (!pc.st.pre) mapcKeep(pc.st, cv); return cv; } finally { MAPC_SNAP = null; } } }  return yield* paintCourseSteps1(chunk); }
function* paintCourseSteps1(chunk) { const it0 = paintCourseSteps0(chunk); if (MAPFB) return yield* mapFbTag(it0, !chunk ? 'unsliced' : !MAP_WORKER ? 'off' : !S4_BG ? 'waited' : BUILD_SYNC ? 'boot' : MAPW.bad ? 'worker off: ' + (MAPW.st.off || '?') : (MAPW.st.why || 'here')); return yield* it0; }  
function* mapFbTag(it, why) { let v; try { for (;;) { try { MAPFB(why); } catch (e) {} const r = it.next(v); if (r.done) return r.value; v = yield r.value; } } finally { try { it.return(); } catch (e) {} } } 
function* paintCourseSteps0(chunk = false, wcv = null, wg = null) {  const P2D = wg ? wg.Path : Path2D; let brkN = 0; const brk = n => chunk && ++brkN % n === 0, S4 = BUILD_SLICE4 && chunk && S4_BG;  const fbOn = !!(MAP_FB_SLICE && S4 && !wg), fbT = () => fbOn && performance.now() - STEP_T0 > MAP_FB_SLICE.ms, slT = () => !!(MAP_FB_SLICE && S4) && performance.now() - STEP_T0 > MAP_FB_SLICE.ms, fnD = () => wg ? performance.now() - STEP_T0 > SLICE_FINE.ms : slT() && (flushCv(cv), true),  fbA = a => fbOn && (++a.c >= a.n || fbT()), fbE = a => { flushCv(cv); const dt = performance.now() - STEP_T0; a.n = Math.max(1, Math.min(a.max, Math.round(a.c * MAP_FB_SLICE.ms / Math.max(.25, dt)) || 1)); a.c = 0; };   
  let needleP = null; 
  const cv = wcv || (offMapOK() ? new OffscreenCanvas(MAP.W, MAP.H) : document.createElement('canvas')); if (!wcv) { cv.width = MAP.W; cv.height = MAP.H; }  const g = wg || cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined);  if (COURSE_CPU && !wcv) CPU_CV.add(cv); 
  const RJ = ROUGH_WORKER && chunk && !wg ? ROUGH.get(MAP) : null;  const R = RJ ? RJ.R : rng(7), ppy = MAP.ppy; const X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy;
  const path = (pts, close = true) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (close) g.closePath(); };
  const sketch = (pts, lw = 2.6, a = .85) => {
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath(); const j = pass ? 1.6 : .5;
      pts.forEach((p, i) => { const x = X(p[0]) + (R() - .5) * j, y = Y(p[1]) + (R() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.closePath(); g.lineWidth = pass ? lw * .55 : lw; g.strokeStyle = `rgba(29,42,26,${pass ? a * .45 : a})`; g.lineJoin = 'round'; g.stroke();
    }
  };
  const pxs = pts => { const a = new Float64Array(pts.length * 2); pts.forEach((p, i) => { a[i * 2] = X(p[0]); a[i * 2 + 1] = Y(p[1]); }); return a; }; 
  const hb = () => HATCH_BG && async && S4_BG && HATCHW.ok && !wg; 
  const lineSt = () => ({ cap: g.lineCap, join: g.lineJoin, ml: g.miterLimit, ga: g.globalAlpha, gco: g.globalCompositeOperation, dash: g.getLineDash(), doff: g.lineDashOffset });
  function* clipJob(clips, L, st) { 
    let x0 = 0, y0 = 0, x1 = cv.width, y1 = cv.height, hl = 0; const cb = [0, 0, cv.width, cv.height];
    for (const c of clips) { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const p of c) for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; } x0 = Math.max(x0, a); y0 = Math.max(y0, b); x1 = Math.min(x1, e); y1 = Math.min(y1, f); cb[0] = Math.max(cb[0], Math.floor(a)); cb[1] = Math.max(cb[1], Math.floor(b)); cb[2] = Math.min(cb[2], Math.ceil(e)); cb[3] = Math.min(cb[3], Math.ceil(f)); } 
    { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const l of L) { const s = l.s, m = l.lw / 2 + 2; for (let i = 0; i < s.length; i += 2) { const x = s[i], y = s[i + 1]; if (x - m < a) a = x - m; if (x + m > e) e = x + m; if (y - m < b) b = y - m; if (y + m > f) f = y + m; } for (let i = 0; i < s.length; i += 4) hl = Math.max(hl, Math.abs(s[i + 3] - s[i + 1]) + 2 * m); } x0 = Math.max(x0, a); y0 = Math.max(y0, b); x1 = Math.min(x1, e); y1 = Math.min(y1, f); }
    x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(cv.width, Math.ceil(x1) + 2); y1 = Math.min(cv.height, Math.ceil(y1) + 2); if (x1 <= x0 || y1 <= y0) return; 
    const W = cv.width, K = Math.max(1, Math.min(Math.ceil(W * (y1 - y0) / HATCH_BG_PX), Math.floor((y1 - y0) / (4 * hl + 1)))); 
    yield flushCv(cv); 
    for (let k = 0; k < K; k++) { const ya = y0 + Math.floor((y1 - y0) * k / K), yb = y0 + Math.floor((y1 - y0) * (k + 1) / K); let t0 = ya, t1 = yb;
      for (const l of L) { const s = l.s, m = l.lw / 2 + 2; for (let i = 0; i < s.length; i += 4) { const a = s[i + 1], b = s[i + 3], lo = a < b ? a : b, hi = a > b ? a : b; if (hi + m < ya || lo - m > yb) continue; if (lo - m < t0) t0 = lo - m; if (hi + m > t1) t1 = hi + m; } } 
      t0 = Math.max(0, Math.floor(t0) - 2); t1 = Math.min(cv.height, Math.ceil(t1) + 2); const d = { ch: 1, y: t0, h: t1 - t0, fa: ya, fb: yb, cb, L, st };
      const j = HATCHW.ok ? HATCHW.run(cv, null, d) : { state: 2 };
      try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
      let bm = j.bm; if (j.state !== 1) { bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; const tg = bm.getContext('2d', { willReadFrequently: true }); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); bandHatch(tg, d); } 
      g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; for (const c of clips) { g.beginPath(); for (const p of c) { for (let i = 0; i < p.length; i += 2) if (i) g.lineTo(p[i], p[i + 1]); else g.moveTo(p[i], p[i + 1]); g.closePath(); } g.clip(); }
      g.drawImage(bm, x0, ya - t0, x1 - x0, yb - ya, x0, ya, x1 - x0, yb - ya); g.restore(); if (j.state === 1) j.drop(); else bm.width = bm.height = 0; 
      if (k < K - 1) yield flushCv(cv); } }
  
  const AK = AUGD ? MAP.W * MAP.H / (1536 * 2752) : 1; 
  let RJD = false, async = false; if (RJ) { 
    const j = RJ.j; let turned = false; queueMicrotask(() => { turned = true; }); yield HATCH_WAIT;
    async = turned; if (turned) { try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); } } else j.drop();
    if (j.state === 1) { const W = cv.width, H = cv.height, K = HATCH_TILES; g.save(); g.imageSmoothingEnabled = false; g.drawImage(j.bm, 0, 0, 1, 1, 0, 0, 1, 1); g.restore(); yield flushCv(cv);  for (let k = 0; k < K; k++) { const y0 = Math.floor(H * k / K), y1 = Math.floor(H * (k + 1) / K); g.save(); g.imageSmoothingEnabled = false; g.drawImage(j.bm, 0, y0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); if (k < K - 1) yield flushCv(cv); } }
    else yield* roughDrawG(g, RJ.P, cv);
    ROUGH.free(MAP); ROUGH.end(g, RJ.P); brkN += RJ.P.bs.length; RJD = true; } 
  if (!RJD) {
  g.fillStyle = '#5c9c3a'; if (chunk && MAP_FILL_BANDS > 1) for (let k = 0; k < MAP_FILL_BANDS; k++) { const y0 = Math.floor(MAP.H * k / MAP_FILL_BANDS), y1 = Math.floor(MAP.H * (k + 1) / MAP_FILL_BANDS); g.fillRect(0, y0, MAP.W, y1 - y0); yield flushCv(cv); } else g.fillRect(0, 0, MAP.W, MAP.H); 
  for (let i = 0; i < 900 * AK; i++) { g.fillStyle = R() < .5 ? `rgba(40,110,40,${.05 + R() * .07})` : `rgba(150,200,80,${.04 + R() * .06})`; g.beginPath(); g.arc(R() * MAP.W, R() * MAP.H, 10 + R() * 60, 0, 7); g.fill(); if (brk(S4 ? 50 : 150)) yield flushCv(cv); }
  const hatchG = function* (n, col, lw) { g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); if (((i + 1) % HATCH_REC.n === 0 || (BUILD_TSLICE && (i & 255) === 255 && slT())) && i + 1 < n) yield; } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }; 
  const hatch = (n, col, lw) => { g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  async = false;  if (chunk && HATCH_ASYNC && HATCHW.ok && !wg) { flushCv(cv); let turned = false; queueMicrotask(() => { turned = true; }); yield HATCH_WAIT; async = turned; } 
  else yield (chunk && flushCv(cv));
  if (async) { 
    const segs = n => { const s = new Float64Array(Math.ceil(n) * 4); for (let i = 0, k = 0; i < n; i++, k += 4) { const x = R() * MAP.W, y = R() * MAP.H, a = -1.05 + (R() - .5) * .35, l = 4 + R() * 6; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } return s; };
    const L = [{ s: segs(16000 * AK), col: 'rgba(25,75,25,.25)', lw: 1.2 }, { s: segs(6000 * AK), col: 'rgba(180,225,110,.2)', lw: 1 }]; if (S4) yield; 
    if (HATCH_LEAN) { const W = cv.width, H = cv.height, K = HATCH_TILES; 
      for (let k = 0; k < K; k++) { const y0 = Math.floor(H * k / K), y1 = Math.floor(H * (k + 1) / K), t0 = Math.max(0, y0 - HATCH_PAD), t1 = Math.min(H, y1 + HATCH_PAD), j = HATCHW.ok ? HATCHW.run(cv, L, { y: t0, h: t1 - t0 }) : { state: 2 };
        try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
        let bm = j.bm; if (j.state !== 1) { bm = document.createElement('canvas'); bm.width = W; bm.height = t1 - t0; const tg = bm.getContext('2d'); tg.drawImage(cv, 0, t0, W, t1 - t0, 0, 0, W, t1 - t0); hatchTile(tg, L, t0, t1 - t0); }
        g.save(); g.imageSmoothingEnabled = false; g.drawImage(bm, 0, y0 - t0, W, y1 - y0, 0, y0, W, y1 - y0); g.restore(); if (j.state === 1) j.drop(); else bm.width = bm.height = 0; 
        if (k < K - 1) yield flushCv(cv); } }
    else { const j = HATCHW.run(cv, L);
    try { while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && (!j.turned || performance.now() - j.t0 > 8000)) j.drop(); } } finally { if (j.state === 0) j.drop(); }
    if (j.state === 1) { g.save(); g.globalCompositeOperation = 'copy'; g.drawImage(j.bm, 0, 0); g.restore(); j.drop(); }
    else for (let k = 0; k < 2; k++) { const s = L[k].s; g.beginPath(); for (let i = 0; i < s.length; i += 4) { g.moveTo(s[i], s[i + 1]); g.lineTo(s[i + 2], s[i + 3]); } g.strokeStyle = L[k].col; g.lineWidth = L[k].lw; g.stroke(); if (!k) yield flushCv(cv); } } }
  else if (HATCH_REC && wg && S4) { yield* hatchG(16000 * AK, 'rgba(25,75,25,.25)', 1.2); yield (chunk && flushCv(cv)); yield* hatchG(6000 * AK, 'rgba(180,225,110,.2)', 1); } 
  else { hatch(16000 * AK, 'rgba(25,75,25,.25)', 1.2); yield (chunk && flushCv(cv)); hatch(6000 * AK, 'rgba(180,225,110,.2)', 1); }
  yield (chunk && flushCv(cv)); if (ZIG_SPLIT && S4) { const p2 = new P2D(); for (let i = 0; i < 1800 * AK; i++) { const x = R() * MAP.W, y = R() * MAP.H; p2.moveTo(x - 2.5, y - 3); p2.lineTo(x, y + 1); p2.lineTo(x + 2.5, y - 3); } yield; g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke(p2); yield flushCv(cv); }  else { g.beginPath(); for (let i = 0; i < 1800 * AK; i++) { const x = R() * MAP.W, y = R() * MAP.H; g.moveTo(x - 2.5, y - 3); g.lineTo(x, y + 1); g.lineTo(x + 2.5, y - 3); } g.strokeStyle = 'rgba(29,42,26,.28)'; g.lineWidth = 1.1; g.stroke(); }
  for (let i = 0; i < 380 * AK; i++) { g.fillStyle = R() < .5 ? 'rgba(255,250,240,.85)' : 'rgba(255,214,70,.9)'; g.beginPath(); g.arc(R() * MAP.W, R() * MAP.H, 1.3 + R(), 0, 7); g.fill(); if (ZIG_SPLIT && S4 && i % 128 === 127) yield flushCv(cv); } 
  } 
  yield (chunk && flushCv(cv));
  
  if (!AUGD) { const HB = hb(); let DR = null;  g.save(); { const pts = []; for (let v = -40; v <= 390; v += 4) pts.push([pathU(v), v]); for (let v = 390; v >= -40; v -= 4) pts.push([bluffU(v), v]); path(pts); g.clip(); if (HB) DR = { c1: [pxs(pts)], c2: [] }; }
  { const band = (inset, col) => { for (const sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + inset), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); path(pts); g.fillStyle = col; g.fill(); } };
    band(0, 'rgba(30,95,30,.28)'); band(1.6, 'rgba(30,95,30,.24)'); if (ROUGH_SPLIT && S4 && !HB) yield flushCv(cv); 
    { g.save(); band(1.6, 'rgba(0,0,0,0)'); g.beginPath(); for (let sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + 1.6), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); } g.clip();
      if (HB) { for (let sd of [-1, 1]) { const pts = [[sd < 0 ? MAP.U0 : MAP.U1, 60]]; for (let v = 60; v <= 290; v += 2) pts.push([centerU(v) + sd * (deepB(v) + 1.6), v]); pts.push([sd < 0 ? MAP.U0 : MAP.U1, 290]); DR.c2.push(pxs(pts)); } 
        const s = new Float64Array(9000 * 4); for (let i = 0, k = 0; i < 9000; i++, k += 4) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } DR.L = [{ s, col: 'rgba(20,60,20,.3)', lw: 1.3 }]; DR.st = lineSt(); }
      else if (ROUGH_SPLIT && S4) { yield flushCv(cv); const p2 = new P2D(); for (let i = 0; i < 9000; i++) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; p2.moveTo(x, y); p2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } yield; g.strokeStyle = 'rgba(20,60,20,.3)'; g.lineWidth = 1.3; g.stroke(p2); } 
      else { g.beginPath(); for (let i = 0; i < 9000; i++) { const x = R() * MAP.W, y = Y(60 + R() * 230), a = -1.15 + (R() - .5) * .5, l = 7 + R() * 8; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(20,60,20,.3)'; g.lineWidth = 1.3; g.stroke(); } g.restore(); } } g.restore(); if (DR) yield* clipJob([DR.c1, DR.c2], DR.L, DR.st); }
  yield (chunk && flushCv(cv));
  if (LAB_DRY && AUGD && AUGD.LAB && AUGD.LAB.dry) { if (SLICE_FINE && S4) yield* labDryPaintG(g, X, Y, ppy, fnD); else labDryPaint(g, X, Y, ppy); } 
  
  if (FESCUE && AUGD && AUGD.fescue) { const Rf = rng(4041), tile = TILE_WORKER && chunk ? (yield* fescueTileG(g)) : fescueTile(g), lx = Math.cos(-1.2), ly = Math.sin(-1.2); 
    for (const q of AUGD.fescue) { const P = q.P; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(([u, v]) => { x0 = Math.min(x0, X(u)); x1 = Math.max(x1, X(u)); y0 = Math.min(y0, Y(v)); y1 = Math.max(y1, Y(v)); });
      g.save(); g.lineJoin = 'round'; path(P); g.lineWidth = 2.2 * ppy; g.strokeStyle = 'rgba(22,62,22,.34)'; g.stroke(); g.restore(); 
      g.save(); path(P); g.clip(); { const ox = Rf() * 384, oy = Rf() * 384; g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); } if (S4) yield flushCv(cv); 
      { const n = Math.ceil((x1 - x0) * (y1 - y0) / (ppy * ppy * (FESCUE_THICK ? 130 : 220))), SW = FESCUE_THICK ? 1.5 : 1; g.lineCap = 'round';  
        for (let i = 0; i < n; i++) { const cx = x0 + Rf() * (x1 - x0), cy = y0 + Rf() * (y1 - y0), L = (14 + Rf() * 26) * ppy, w = (2.5 + Rf() * 4.5) * ppy, ph = Rf() * 6.28, lt = Rf() < .55; g.beginPath();
          for (let k = 0; k <= 12; k++) { const s = (k / 12 - .5) * L, o = Math.sin(k / 12 * 6.28 + ph) * w * .5, px = cx + ly * -s + lx * o, py = cy + lx * s + ly * o; k ? g.lineTo(px, py) : g.moveTo(px, py); }
          g.strokeStyle = lt ? `rgba(246,226,156,${.26 * SW})` : `rgba(84,108,44,${.22 * SW})`; g.lineWidth = w; g.stroke(); if (S4 && brk(40)) yield flushCv(cv); } }
      g.restore(); if (S4) yield flushCv(cv); 
      { 
        const ink = [], col = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += .55 * ppy) { const t = d / L, px = X(a[0]) + (X(b[0]) - X(a[0])) * t + (Rf() - .5) * .5 * ppy, py = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (Rf() - .5) * .5 * ppy, an = -1.2 + (Rf() - .5) * .6, l = (.8 + Rf() * .9) * ppy, bl = [px, py, px + Math.cos(an) * l, py + Math.sin(an) * l]; ink.push(bl); col.push(bl); } }
        const st = (L, c, w) => { g.beginPath(); L.forEach(([a, b, e, d]) => { g.moveTo(a, b); g.lineTo(e, d); }); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
        if (BUILD_TSLICE && S4) { const stG = function* (L, c, w) { g.beginPath(); for (let k = 0; k < L.length; k++) { const [a, b, e, d] = L[k]; g.moveTo(a, b); g.lineTo(e, d); if ((k & 511) === 511 && slT()) yield; } g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }; 
          yield* stG(ink, 'rgba(29,42,26,.7)', 2.4); yield* stG(col.filter((_, i) => i % 2), '#e2c67d', 1.2); yield* stG(col.filter((_, i) => !(i % 2)), '#a99246', 1.2); } else {
        st(ink, 'rgba(29,42,26,.7)', 2.4); st(col.filter((_, i) => i % 2), '#e2c67d', 1.2); st(col.filter((_, i) => !(i % 2)), '#a99246', 1.2); } }
      sketch(P, 2.2, .5); yield (chunk && flushCv(cv)); } }
  function* labWaste(P, x0, x1, y0, y1, area) { 
    const K = labWasteCfg(AUGD), Rw = rng(1801 + Math.round(x0 * 7 + y0 * 3)), yd = ppy, A = area / (yd * yd), mot = K.mottle && K.mottle.length ? K.mottle : LAB_WASTE_DEF.mottle;
    const U = x => MAP.U0 + x / yd, V = y => MAP.V1 - y / yd, rx = () => x0 + Rw() * (x1 - x0), ry = () => y0 + Rw() * (y1 - y0);
    path(P); g.fillStyle = K.sand; g.fill(); if (S4) yield flushCv(cv);
    g.save(); path(P); g.clip();
    const fa = { n: 8, c: 0, max: 120 }, fd = { n: 4, c: 0, max: 60 }, fs = { n: 2, c: 0, max: 30 }, ft = { n: 2, c: 0, max: 1e9 }; for (let i = 0, n = A / 30; i < n; i++) { const r = (1.5 + Rw() * 4.5) * yd; g.fillStyle = labHexA(mot[(Rw() * mot.length) | 0], .28 + Rw() * .2); g.beginPath(); g.ellipse(rx(), ry(), r, r * (.55 + Rw() * .45), Rw() * 3, 0, 7); g.fill(); if (fbOn) { if (fbA(fa)) { fbE(fa); yield; } } else if (brk(120)) yield flushCv(cv); } 
    for (const Q of K.hummocks || []) { let hx = 1e9, hy = 1e9; for (const [u, v] of Q) { hx = Math.min(hx, X(u)); hy = Math.min(hy, Y(v)); } if (hx > x1 || hy > y1) continue;
      path(Q); g.fillStyle = labHexA(mot[0], .9); g.fill(); g.lineWidth = .5 * yd; g.strokeStyle = 'rgba(150,128,90,.3)'; g.stroke(); g.save(); g.translate(-.25 * yd, -.3 * yd); path(Q); g.lineWidth = .3 * yd; g.strokeStyle = 'rgba(255,255,250,.5)'; g.stroke(); g.restore(); }
    if (S4) yield flushCv(cv);
    if (+K.dabs > 0) for (let i = 0, n = A / 100 * K.dabs; i < n; i++) { const cx = rx(), cy = ry(), m = 4 + (Rw() * 12 | 0), sp = (1 + Rw() * 2.5) * yd, brown = Rw() < .35;
      g.fillStyle = brown ? 'rgba(124,94,60,.48)' : labHexA(K.scrub, .58); g.beginPath(); for (let j = 0; j < m; j++) { const a = Rw() * 6.283, d = sp * Math.sqrt(Rw()), r = (.3 + Rw() * .8) * yd, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
      g.fillStyle = 'rgba(52,58,36,.45)'; g.beginPath(); for (let j = 0; j < m; j++) { const a = Rw() * 6.283, d = sp * Math.sqrt(Rw()), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.moveTo(x + .16 * yd, y); g.arc(x, y, .16 * yd, 0, 7); } g.fill(); if (fbOn) { if (fbA(fd)) { fbE(fd); yield; } } else if (brk(60)) yield flushCv(cv); } 
    if (S4) yield flushCv(cv);
    for (const t of AUGD.TREE || []) { if (t[7] === 'bk' || t[7] === 9) continue; const x = X(t[0]), y = Y(t[1]), r = Math.max(2.2, t[2] * .85) * yd; if (x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1) continue; 
      const gr = g.createRadialGradient(x, y, r * .15, x, y, r); gr.addColorStop(0, labHexA(K.straw, .78)); gr.addColorStop(.6, labHexA(K.straw, .5)); gr.addColorStop(1, labHexA(K.straw, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.beginPath(); for (let j = 0, n = (r / yd) * (r / yd) * 5; j < n; j++) { const a = Rw() * 6.283, d = r * .85 * Math.sqrt(Rw()), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = Rw() * 6.283, l = (.25 + Rw() * .35) * yd; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); } g.strokeStyle = 'rgba(112,58,22,.5)'; g.lineWidth = 1; g.stroke(); if (fbOn) { if (fbA(fs)) { fbE(fs); yield; } } else if (brk(30)) yield flushCv(cv); } 
    if (S4) yield flushCv(cv);
    g.beginPath(); for (let i = 0, n = A * .9 * (LAB_PV_LOOK && K.litter != null ? +K.litter : 1); i < n; i++) { const x = rx(), y = ry(), b = Rw() * 6.283, l = (.2 + Rw() * .35) * yd; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); } g.strokeStyle = 'rgba(122,88,52,.45)'; g.lineWidth = 1; g.stroke(); 
    if (S4) yield flushCv(cv);
    if (BUILD_TSLICE && S4 && !AUGD._labWP) yield* labWastePtsG(AUGD); 
    const tc = K.tuftCol && K.tuftCol.length ? K.tuftCol : LAB_WASTE_DEF.tuftCol, TP = labWastePts(AUGD).filter(([u, v]) => { const x = X(u), y = Y(v); return x > x0 - 9 && x < x1 + 9 && y > y0 - 9 && y < y1 + 9; });
    for (let i = 0, n = A / 18 * (+K.tufts || 0); i < n; i++) TP.push([U(rx()), V(ry()), .5 + Rw() * .35, Rw() < .7 ? 0 : 1]); 
    g.fillStyle = 'rgba(66,58,36,.36)'; g.beginPath(); for (const [u, v, s] of TP) { const x = X(u) + .14 * yd, y = Y(v) + .12 * yd, r = .48 * s * yd; g.moveTo(x + r, y); g.ellipse(x, y, r, r * .72, 0, 0, 7); } g.fill();
    for (let k = 0; k < tc.length; k++) { g.beginPath(); for (const [u, v, s, tn] of TP) { if (tn % tc.length !== k) continue; const x = X(u), y = Y(v); for (let j = 0; j < 9; j++) { const a = j * .698 + u, l = (.3 + (j % 3) * .1) * s * yd; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } }
      g.strokeStyle = tc[k]; g.lineWidth = 1.2; g.stroke(); if (S4) yield flushCv(cv); }
    if (+K.edge > 0) { 
      const FW = (AUGD.FWY || []), inF = (u, v) => FW.some(Q => inPoly(u, v, Q)), E = clamp(+K.edge, 0, 1); g.beginPath();
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .2) continue; let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; if (inPoly(mu + nx * .4, mv + ny * .4, P)) { nx = -nx; ny = -ny; }
        for (let s = Rw() * 1.5; s < L; s += 1.6 - E + Rw() * 1.4) { const t = s / L, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; if (!inF(u + nx * .9, v + ny * .9)) continue;
          const l = 1.7 + (.3 + Rw() * 1.9) * E, w = .18 + Rw() * .22, tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, bend = (Rw() - .5) * .8, tipU = u - nx * l + tu * bend, tipV = v - ny * l + tv * bend;
          g.moveTo(X(u - tu * w), Y(v - tv * w)); g.lineTo(X(tipU), Y(tipV)); g.lineTo(X(u + tu * w), Y(v + tv * w)); g.closePath(); } }
      g.fillStyle = '#7dbd55'; g.fill(); g.strokeStyle = 'rgba(70,120,45,.45)'; g.lineWidth = 1; g.stroke(); }
    if (LAB_PV_LOOK && AUGD.LAB.sandTex) { const T = AUGD.LAB.sandTex, n = A * (+T.pits || 0); if (PV_PITS_FAST) { const B = new P2D(), H2 = []; for (let i = 0; i < n; i++) { const x = rx(), y = ry(), r = (.16 + Rw() * .2) * yd, an = Rw() * 3.14; pitAdd(B, x + r, y, x, y, r, r * .62, an); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); if (slT()) yield; } g.fillStyle = T.col; g.fill(B); g.fillStyle = T.hi; const B2 = new P2D(); for (let i = 0; i < H2.length; i += 4) { pitAdd(B2, H2[i] + H2[i + 2], H2[i + 1], H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3]); if (slT()) yield; } g.fill(B2); }  else { g.fillStyle = T.col; g.beginPath(); const H2 = []; for (let i = 0; i < n; i++) { const x = rx(), y = ry(), r = (.16 + Rw() * .2) * yd, an = Rw() * 3.14; g.moveTo(x + r, y); g.ellipse(x, y, r, r * .62, an, 0, 7); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); if (slT()) yield; } g.fill(); g.fillStyle = T.hi; g.beginPath(); for (let i = 0; i < H2.length; i += 4) { g.moveTo(H2[i] + H2[i + 2], H2[i + 1]); g.ellipse(H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3], 0, 7); if (slT()) yield; } g.fill(); }   if (S4) yield flushCv(cv); } 
    if (LAB_PV_TERRACE && AUGD.LAB.terraces) { const TR = AUGD.LAB.terraces, w = (TR.w || 1.5) * yd; for (const F of TR.faces) { let fx0 = 1e9, fx1 = -1e9, fy0 = 1e9, fy1 = -1e9; for (const [u, v] of F) { fx0 = Math.min(fx0, X(u)); fx1 = Math.max(fx1, X(u)); fy0 = Math.min(fy0, Y(v)); fy1 = Math.max(fy1, Y(v)); } if (fx0 > x1 + w || fx1 < x0 - w || fy0 > y1 + w || fy1 < y0 - w) continue; 
      const off = o => { const Q = []; for (let i = 0; i < F.length; i++) { const a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)], du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1; Q.push([X(F[i][0] + dv / l * o), Y(F[i][1] - du / l * o)]); } return Q; }, line = (Q, col, lw) => { g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
      line(off(TR.w * .62), TR.face, w * .7); line(off((TR.shadeW || .55) * .5 + .3), TR.shade, (TR.shadeW || .55) * yd); line(off(.05), TR.lip, (TR.lipW || .38) * yd); g.fillStyle = TR.lip; g.beginPath(); for (const [x, y] of off(.05)) for (let k = 0; k < 2; k++) { const px = x + (Rw() - .5) * .9 * yd, py = y + (Rw() - .5) * .9 * yd, r = (.12 + Rw() * .2) * (TR.lipW ? TR.lipW / .5 : 1) * yd; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); if (fbOn && fbA(ft)) { fbE(ft); yield; } } 
      if (S4) yield flushCv(cv); } 
    g.restore(); sketch(P, 1.4, .2); yield (chunk && flushCv(cv)); }
  if (CD_ON && AUGD && AUGD.course === 'countydown' && AUGD.LAB && AUGD.LAB.heath) cdHeathPaint(g, X, Y, ppy); 
  
  const bandRows = (xa, xb, ya, yb) => { xa = Math.max(0, Math.floor(xa) - 3); xb = Math.min(cv.width, Math.ceil(xb) + 3); ya = Math.max(0, Math.floor(ya) - 3); yb = Math.min(cv.height, Math.ceil(yb) + 3); const B = []; if (xb <= xa || yb <= ya) return B; const bh = Math.max(16, Math.floor(PAINT_BAND.px / (xb - xa))); for (let t = ya; t < yb; t += bh) B.push([xa, t, xb, Math.min(yb, t + bh)]); return B; }; 
  const bandClip = b => { g.save(); g.beginPath(); g.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.clip(); }; 
  const segsInG = function* (L, ta, tb, m) { g.beginPath(); for (let k = 0; k < L.length; k++) { const [a, b, e, d] = L[k]; if ((k & 511) === 511 && slT()) yield; if ((b > d ? b : d) + m < ta || (b < d ? b : d) - m > tb) continue; g.moveTo(a, b); g.lineTo(e, d); } }; 
  const segsIn = (L, ta, tb, m) => { g.beginPath(); for (const [a, b, e, d] of L) { if ((b > d ? b : d) + m < ta || (b < d ? b : d) - m > tb) continue; g.moveTo(a, b); g.lineTo(e, d); } }; 
  function* pineBand(P, x0, x1, y0, y1, area) { 
    const spill = []; for (let i = 0; i < P.length; i++) { if (BUILD_TSLICE && S4 && slT()) yield; const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += 2.2) { const t = d / L, x = X(a[0]) + (X(b[0]) - X(a[0])) * t + (R() - .5) * 1.6 * ppy, y = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (R() - .5) * 1.6 * ppy, an = R() * 6.283, l = 3 + R() * 4; spill.push([x, y, x + Math.cos(an) * l, y + Math.sin(an) * l]); } }
    const dab = []; for (let i = 0; i < area / 900; i++) { if (BUILD_TSLICE && S4 && (i & 63) === 63 && slT()) yield; const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 10 + R() * 26; dab.push([x, y, r, R() < .55]); brkN++; }
    const tile = needleP || (needleP = NEEDLE_SLICE && chunk ? yield* needleTileG(g) : needleTile(g)), ox = R() * 384, oy = R() * 384;
    const cone = []; for (let i = 0; i < area / 2500; i++) { if (BUILD_TSLICE && S4 && (i & 63) === 63 && slT()) yield; const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); cone.push([x, y, R() * 6.28]); brkN++; }
    let xa = x0, xb = x1, ya = y0, yb = y1; for (const [a, b, e, d] of spill) { xa = Math.min(xa, a, e); xb = Math.max(xb, a, e); ya = Math.min(ya, b, d); yb = Math.max(yb, b, d); }
    const nc = PINE_SLICE ? PINE_SLICE.nc : 40, nk = PINE_SLICE ? PINE_SLICE.nk : 150;
    for (const B of bandRows(xa, xb, ya, yb)) { const ta = B[1], tb = B[3]; bandClip(B);
      if (BUILD_TSLICE && S4) yield* segsInG(spill, ta, tb, 3); else segsIn(spill, ta, tb, 3); g.strokeStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.stroke(); yield flushCv(cv);
      path(P); g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; g.fill(); yield flushCv(cv);
      g.save(); path(P); g.clip(); let n = 0;
      for (const [x, y, r, c] of dab) { if (y + r + 2 < ta || y - r - 2 > tb) continue; g.fillStyle = c ? 'rgba(110,60,25,.16)' : 'rgba(242,192,115,.16)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (++n % nc === 0) yield flushCv(cv); else if (BUILD_TSLICE && (n & 7) === 0 && slT()) yield; }
      if (n % nc) yield flushCv(cv);
      g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); if (AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta')) { g.fillStyle = 'rgba(165,40,22,.45)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); }  yield flushCv(cv); n = 0;
      for (const [x, y, a] of cone) { if (y + 5 < ta || y - 5 > tb) continue; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6e3f1d'; g.beginPath(); g.ellipse(0, 0, 1.7, 2.7, 0, 0, 7); g.fill(); { g.strokeStyle = 'rgba(29,42,26,.8)'; g.lineWidth = .8; g.stroke(); } g.restore(); if (++n % nk === 0) yield flushCv(cv); else if (BUILD_TSLICE && (n & 7) === 0 && slT()) yield; }
      g.restore(); g.restore(); yield flushCv(cv); }
    g.strokeStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; } 
  for (const P of PINE) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(([u, v]) => { x0 = Math.min(x0, X(u)); x1 = Math.max(x1, X(u)); y0 = Math.min(y0, Y(v)); y1 = Math.max(y1, Y(v)); });
    const area = (x1 - x0) * (y1 - y0), strokeSet = (list, col, lw) => { g.beginPath(); list.forEach(([a, b, e, d]) => { g.moveTo(a, b); g.lineTo(e, d); }); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); };
    if (LAB_WASTE && AUGD && AUGD.LAB && AUGD.LAB.waste) { yield* labWaste(P, x0, x1, y0, y1, area); continue; } 
    if (PAINT_BAND && S4) { yield* pineBand(P, x0, x1, y0, y1, area); sketch(P, 2, .45); yield (chunk && flushCv(cv)); continue; } 
    { const spill = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])); for (let d = 0; d < L; d += 2.2) { const t = d / L, x = X(a[0]) + (X(b[0]) - X(a[0])) * t + (R() - .5) * 1.6 * ppy, y = Y(a[1]) + (Y(b[1]) - Y(a[1])) * t + (R() - .5) * 1.6 * ppy, an = R() * 6.283, l = 3 + R() * 4; spill.push([x, y, x + Math.cos(an) * l, y + Math.sin(an) * l]); } }
      strokeSet(spill, AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? 'rgba(196,112,62,.75)' : 'rgba(210,148,78,.75)', 1.1); } if (PINE_SLICE && S4) yield flushCv(cv); 
    path(P); g.fillStyle = AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta') ? '#b05a2e' : '#c08045'; g.fill(); if (S4) yield flushCv(cv); 
    g.save(); path(P); g.clip();
    for (let i = 0; i < area / 900; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 10 + R() * 26; g.fillStyle = R() < .55 ? 'rgba(110,60,25,.16)' : 'rgba(242,192,115,.16)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (brk(S4 ? (PINE_SLICE ? PINE_SLICE.nc : 40) : 120)) yield flushCv(cv); } if (PINE_SLICE && S4) yield flushCv(cv); 
    

    const tile = needleP || (needleP = NEEDLE_SLICE && chunk ? yield* needleTileG(g) : needleTile(g)), ox = R() * 384, oy = R() * 384; g.save(); g.translate(ox, oy); g.fillStyle = tile; g.fillRect(x0 - ox - 2, y0 - oy - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); if (AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta')) { g.fillStyle = 'rgba(165,40,22,.45)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); }  if (S4) yield flushCv(cv); 
    for (let i = 0; i < area / 2500; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.save(); g.translate(x, y); g.rotate(R() * 6.28); g.fillStyle = '#6e3f1d'; g.beginPath(); g.ellipse(0, 0, 1.7, 2.7, 0, 0, 7); g.fill(); { g.strokeStyle = 'rgba(29,42,26,.8)'; g.lineWidth = .8; g.stroke(); } g.restore(); if (brk(PINE_SLICE && S4 ? PINE_SLICE.nk : 150)) yield flushCv(cv); }
    g.restore(); sketch(P, 2, .45); yield (chunk && flushCv(cv)); }
  yield (chunk && flushCv(cv));
  if (AUG_AZ_ISLANDS && AUG_AZ_ISLANDS.paint && (AUGD && AUGD.course === 'augusta') && !(AUG_FMAP && AUGD.HOLE && AUG_FMAP[AUGD.HOLE.n]) && !(AUG_AZ_ISLANDS.skip || []).includes(AUGD.HOLE && AUGD.HOLE.n)) { 
    const K = AUG_AZ_ISLANDS, Rp = rng(7171), FL = { pink: '#ff6fae', magenta: '#e83a8c', white: '#fff6fa', coral: '#ff7d6e', blush: '#ffb6d2', crimson: '#d3203f', purple: '#a24fc4', rose: '#f2509a' }, MIX = ['#e83a8c', '#ff6fae', '#ff7d6e', '#fff6fa', '#e83a8c', '#d3203f', '#f2509a', '#a24fc4'], AZ = (AUGD.BUSHES || []).filter(b => !b.nl && FL[b.c]);
    const segD = (u, v, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1); return Math.hypot(u - a[0] - ex * t, v - a[1] - ey * t); };
    for (const P of PINE) { const inB = AZ.filter(b => inPoly(b.u, b.v, P)); if (inB.length < 3) continue; let ar = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(ar / 2) > K.isle) continue;
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of P) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } g.save(); path(P); g.clip(); let n = 0;
      for (let v = v0 + .6; v < v1; v += 1.15) for (let u = u0 + .6; u < u1; u += 1.15) { const ju = u + (Rp() - .5) * .7, jv = v + (Rp() - .5) * .7; if (!inPoly(ju, jv, P)) continue; let e = 1e9; for (let i = 0; i < P.length; i++) e = Math.min(e, segD(ju, jv, P[i], P[(i + 1) % P.length])); if (e < K.rim * .8) continue; let nb = null, nd = 1e9; for (const b of inB) { const d = Math.hypot(b.u - ju, b.v - jv); if (d < nd) { nd = d; nb = b; } } if (nd > K.nearIsle) continue;
        const x = X(ju), y = Y(jv), r = (.75 + Rp() * .45) * ppy; g.fillStyle = Rp() < .45 ? FL[nb.c] : MIX[(Rp() * MIX.length) | 0]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(40,80,30,.45)'; g.beginPath(); g.arc(x + r * .45, y + r * .4, r * .32, 0, 7); g.fill(); if (++n % 400 === 0) yield (chunk && flushCv(cv)); }
      g.restore(); yield (chunk && flushCv(cv)); } }
  if (AUG_STRAW_RING && (AUGD && AUGD.course === 'augusta')) { 
    const Rr = rng(5151), inB = (u, v) => PINE.some(P => inPoly(u, v, P)) || AUGD.fwy.some(q => inPB(u, v, q)) || AUGD.tees.some(q => inPB(u, v, q)) || BUNKERS.some(b => b.poly && inPoly(u, v, b.poly)) || inPoly(u, v, GREEN.sm || []);
    for (const t of TREES) { if (!t.lob || t.bk || t.u < MAP.U0 || t.u > MAP.U1 || t.v < MAP.V0 || t.v > MAP.V1) continue; const rr = 1.5 + Math.min(1.2, t.r * .22); let open = !inB(t.u, t.v); for (let k = 0; k < 6 && open; k++) { const a = k * 1.047; if (inB(t.u + Math.cos(a) * (rr + .6), t.v + Math.sin(a) * (rr + .6))) open = false; } if (!open) continue;
      const x = X(t.u), y = Y(t.v), r = rr * ppy; g.save(); g.beginPath(); for (let k = 0; k <= 20; k++) { const a = k / 20 * 6.283, q = r * (1 + (Rr() - .5) * .12); k ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .96) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .96); } g.closePath(); g.fillStyle = '#a9542a'; g.fill(); g.clip();
      g.lineCap = 'round'; for (const [col, m] of [['rgba(120,52,22,.7)', 1.6], ['rgba(214,128,70,.75)', 1.2]]) { g.beginPath(); for (let i = 0, n = Math.ceil(rr * rr * 5 * m); i < n; i++) { const a = Rr() * 6.283, d = r * Math.sqrt(Rr()), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = Rr() * 6.283, l = (.25 + Rr() * .35) * ppy; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); } g.strokeStyle = col; g.lineWidth = 1; g.stroke(); }
      g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 1.1; g.strokeStyle = 'rgba(29,42,26,.3)'; g.stroke(); }
    yield (chunk && flushCv(cv)); }
  
  if (AUGD && AUGD.rav) { const at = AUGD.rav, st = 1.25, cl = (u, v) => Math.sin(u * .23 + 2.1) * Math.cos(v * .19 + .3) + .7 * Math.sin((u - v) * .13 + 1.1) + .5 * Math.sin(u * .061 - v * .047), dk = ['#2f5e26', '#376a2b', '#2a5523', '#3f7430'], lf = [];
    const V1 = H9_BUSH.v1 + 3; for (const h9p of (H9_SLOPE ? [-1] : []).concat(H9_GREEN && H9_GREEN.base ? [0, 1] : [1])) for (let v = 3; v < V1; v += st) {  if (v > 3 && brk(2)) yield flushCv(cv); for (let u = MAP.U0; u < MAP.U1; u += st) { const z = at(u, v), zl = at.ref(v) - (H9_SCRUB === 'paint' ? H9_HAZ.d : 1.9) ; if (h9p < 0) { if (z <= zl || !(h9Slope(AUGD, u, v) || h9Lip(AUGD, u, v)) || AUGD.fwy.some(q => inPB(u, v, q))) continue;  g.fillStyle = H9_SLOPE.col[(cl(u, v) > .3) | 0]; g.beginPath(); g.ellipse(X(u), Y(v), st * ppy * .85, st * ppy * .85, 0, 0, 7); g.fill(); continue; }  if (z > zl || AUGD.fwy.some(q => inPB(u, v, q))) continue; const f = Math.min(1, (zl - z) / 1.6) * Math.min(1, Math.max(0, (V1 - v) / 10));
      if (!h9p) { g.fillStyle = H9_GREEN.base[(cl(u, v) > .3) | 0].replace('A', (.35 + .65 * f).toFixed(2)); g.beginPath(); g.ellipse(X(u), Y(v), st * ppy * .85, st * ppy * .85, 0, 0, 7); g.fill(); continue; }  if (cl(u, v) + R() * .7 < -1.15 + (1 - f) * 2.6 || (H9_BARE && h9Bare(u, v) + R() * .2 < H9_BUSH.bare + .08)) continue; const x = X(u + (R() - .5) * st), y = Y(v + (R() - .5) * st), r = st * ppy * (.75 + R() * .45);
      g.fillStyle = dk[Math.floor(R() * dk.length)]; g.beginPath(); g.ellipse(x, y, r, r * (.75 + R() * .3), R() * 3, 0, 7); g.fill(); if (R() < .7) lf.push(x + (R() - .5) * r, y + (R() - .5) * r); } }
    g.fillStyle = 'rgba(120,175,70,.55)'; for (let i = 0; i < lf.length; i += 2) { g.beginPath(); g.ellipse(lf[i], lf[i + 1], 2.4, 1.2, R() * 3, 0, 7); g.fill(); if (brk(600)) { yield flushCv(cv); g.fillStyle = 'rgba(120,175,70,.55)'; } }
    g.fillStyle = 'rgba(15,35,12,.35)'; for (let i = 0; i < lf.length; i += 4) { g.beginPath(); g.arc(lf[i] + 3, lf[i + 1] + 2, 1.6, 0, 7); g.fill(); if (brk(600)) { yield flushCv(cv); g.fillStyle = 'rgba(15,35,12,.35)'; } }
    yield (chunk && flushCv(cv)); }
  
  if (!AUGD) {
  const wp = elPts(WATER, 96);
  path(elPts(WATER, 96, 1.08)); g.fillStyle = '#9fd36a'; g.fill();
  path(wp); const wg = g.createRadialGradient(X(WATER.c[0]), Y(WATER.c[1]), 5, X(WATER.c[0]), Y(WATER.c[1]), WATER.ry * ppy); wg.addColorStop(0, '#3fb2e0'); wg.addColorStop(1, '#73d3f2'); g.fillStyle = wg; g.fill();
  g.save(); path(wp); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 22; i++) { const x = X(WATER.c[0] + (R() - .5) * 34), y = Y(WATER.c[1] + (R() - .5) * 56); g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x - 6, y - 5, x, y); g.quadraticCurveTo(x + 6, y + 5, x + 12, y); g.stroke(); }
  g.restore(); sketch(wp, 3, .9);
  }
  else { 
    if (LAB_BARRANCA && AUGD.WASH) labWashPaint(g, X, Y, ppy); 
    for (const q of AUGD.og) { g.save(); g.lineJoin = 'round'; path(q.P); g.lineWidth = 5.2 * ppy; g.strokeStyle = '#8fd255'; g.stroke(); path(q.P); g.fillStyle = '#a9ea6d'; g.fill(); g.restore(); sketch(q.P, 2, .55); } if (S4) yield flushCv(cv); 
    for (const q of AUGD.water) { if (LAB_BARRANCA && AUGD.BARR && AUGD.BARR.includes(AUGD.water.indexOf(q))) continue;  const P = q.P; if (!(LAB_SAW_BULKHEAD && AUGD.LAB && AUGD.LAB.bulkhead)) { g.save(); g.lineJoin = 'round'; path(P); g.lineWidth = 2.6 * ppy; g.strokeStyle = '#9fd36a'; g.stroke(); g.restore(); } 
      const OSW = (OSLER_DEV && AUGD.course === 'osler') || !!(LAB_WATER && AUGD.LAB && AUGD.LAB.darkWater),  MSH = !!(OSL_MARSH && AUGD.MARSH && AUGD.MARSH.includes(AUGD.water.indexOf(q))); path(P); g.fillStyle = MSH ? '#56703c' : ((LAB_SAW_WCOL && AUGD.LAB && AUGD.LAB.waterCol) || (OSW ? '#1d4566' : '#3fb2e0')); g.fill();  g.save(); path(P); g.clip(); g.lineJoin = 'round';
      path(P); g.lineWidth = 3.6 * ppy; g.strokeStyle = OSW ? 'rgba(52,104,140,.8)' : 'rgba(115,211,242,.8)'; g.stroke(); path(P); g.lineWidth = 1.6 * ppy; g.strokeStyle = OSW ? '#3f7aa3' : '#73d3f2'; g.stroke();
      g.strokeStyle = MSH ? 'rgba(28,48,20,.55)' : OSW ? 'rgba(200,225,240,.35)' : 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.lineCap = 'round';
      let area = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) area += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); area = Math.abs(area / 2);
      for (let i = 0, n = 0; i < area * 2 && n < Math.min(500, area / (MSH ? 8 : OSW ? 160 : 60)); i++) { const u = q.b[0] + R() * (q.b[1] - q.b[0]), v = q.b[2] + R() * (q.b[3] - q.b[2]); if (!inPoly(u, v, P)) continue; n++; const x = X(u), y = Y(v); g.beginPath(); if (MSH) { g.moveTo(x - 2, y + 4); g.lineTo(x - 1, y - 5); g.moveTo(x + 2, y + 4); g.lineTo(x + 3, y - 3); } else { g.moveTo(x - 12, y); g.quadraticCurveTo(x - 6, y - 5, x, y); g.quadraticCurveTo(x + 6, y + 5, x + 12, y); } g.stroke(); if (PAINT_PAUSE && S4 && n % PAINT_PAUSE.ripples === 0) yield flushCv(cv);  } 
      g.restore(); sketch(P, 3, .9);
      const Fq = AUGD.FOUNTAIN; if (Fq && inPoly(Fq.u, Fq.v, P)) { const fx = X(Fq.u), fy = Y(Fq.v), rr = rng(77); 
        g.save(); path(P); g.clip(); g.lineCap = 'round'; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(fx, fy, 1.5 * ppy, 0, 7); g.fill();
        g.globalAlpha = .5; g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
        for (const [r, w, a] of [[2.3, 2.4, .9], [3.3, 1.9, .7], [4.5, 1.5, .5]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w;
          for (let k = 0; k < 7; k++) { const a0 = k / 7 * 6.283 + rr() * .5, a1 = a0 + .5 + rr() * .35; g.beginPath(); g.arc(fx, fy, r * ppy * (.94 + rr() * .12), a0, a1); g.stroke(); } }
        g.restore(); } if (S4) yield flushCv(cv); } } 
  yield (chunk && flushCv(cv));
  
  if (!AUGD) {
  path(FW); g.lineWidth = 3.4 * ppy; g.strokeStyle = '#7dbb48'; g.lineJoin = 'round'; g.stroke();
  g.save(); path(FW); g.clip();
  for (let v = 86, k = 0; v < 290; v += 7, k++) { g.fillStyle = k % 2 ? '#a4d75a' : '#95cb4f'; g.fillRect(0, Y(v + 7), MAP.W, 7 * ppy + 1); }
  g.beginPath(); for (let i = 0; i < 2600; i++) { const x = R() * MAP.W, y = Y(90 + R() * 195), a = -1.05, l = 3 + R() * 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke();
  g.restore(); sketch(FW, 2.6, .8);
  }
  else { 
    for (const q of AUGD.fwy) { path(q.P); g.lineWidth = 3.4 * ppy; g.strokeStyle = '#7dbd55'; g.lineJoin = 'round'; g.stroke(); }
    for (const q of AUGD.fwy) { const [u0, u1, v0, v1] = q.b, x0 = X(u0) - 4, w = (u1 - u0) * ppy + 8, n = (u1 - u0) * (v1 - v0) / (240 * 195);
      g.save(); path(q.P); g.clip();
      if (CD_MOW && AUGD.course === 'countydown') cdMowPaint(g, q, X, Y, ppy);  else for (let v = Math.floor(v0 / 7) * 7, k = Math.floor(v0 / 7); v < v1; v += 7, k++) { g.fillStyle = k % 2 ? '#a4d75a' : '#95cb4f'; g.fillRect(x0, Y(v + 7), w, 7 * ppy + 1); }
      if (hb()) { const N = Math.ceil(2600 * n), s = new Float64Array(N * 4); for (let i = 0, k = 0; i < 2600 * n; i++, k += 4) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; s[k] = x; s[k + 1] = y; s[k + 2] = x + Math.cos(a) * l; s[k + 3] = y + Math.sin(a) * l; } const st = lineSt(); g.restore(); yield* clipJob([[pxs(q.P)]], [{ s, col: 'rgba(40,110,40,.18)', lw: 1 }], st); } 
      else if (PAINT_BAND && FWY_SPLIT && S4) { yield flushCv(cv); const L = []; for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; L.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l]); } g.restore(); yield; 
        for (const B of bandRows(x0 - 10, x0 + w + 10, Y(v1) - 10, Y(v0) + 10)) { bandClip(B); path(q.P); g.clip(); if (BUILD_TSLICE && S4) yield* segsInG(L, B[1], B[3], 2); else segsIn(L, B[1], B[3], 2); g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke(); g.restore(); yield flushCv(cv); } }
      else if (FWY_SPLIT && S4) { yield flushCv(cv); const p2 = new P2D(); for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; p2.moveTo(x, y); p2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } yield; g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke(p2); g.restore(); yield flushCv(cv); } 
      else { g.beginPath(); for (let i = 0; i < 2600 * n; i++) { const x = x0 + R() * w, y = Y(v0 + R() * (v1 - v0)), a = -1.05, l = 3 + R() * 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.18)'; g.lineWidth = 1; g.stroke();
      g.restore(); } sketch(q.P, 2.6, .8); yield (chunk && flushCv(cv)); } }
  yield (chunk && flushCv(cv));
  if (PEACH_SLOPES && AUGD && psBanks(AUGD)) { psPaint(g, X, Y, ppy); yield (chunk && flushCv(cv)); } 
  if (AUGD && COURSE_DEF[CID].obGrey && !(LAB_SA_OBPLAIN && AUGD.LAB && AUGD.LAB.noObGrey) && !(LAB_OB && AUGD.LAB && AUGD.LAB.ob && AUGD.LAB.ob.stakes)) for (const q of AUGD.ob) {  
    path(q.P); g.fillStyle = '#bdbab3'; g.fill(); const [u0, u1, v0, v1] = H2_WIDE && CID === 'hunt' && HOLE.n === 2 ? [q.b[0], Math.min(q.b[1], MAP.U1), q.b[2], Math.min(q.b[3], MAP.V1)]  : q.b;
    if (hb()) { const s = []; for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) s.push(x, Y(v1), x + (v1 - v0) * ppy, Y(v0)); yield* clipJob([[pxs(q.P)]], [{ s: Float64Array.from(s), col: 'rgba(29,42,26,.07)', lw: 2 }], lineSt()); } 
    else { g.save(); path(q.P); g.clip(); g.beginPath();
    if (S4 && OB_SPLIT2) { const xs = []; for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) xs.push(x); const n = Math.ceil(xs.length / OB_SPLIT2); g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2; for (let k = 0; k < xs.length; k += n) { g.beginPath(); for (const x of xs.slice(k, k + n)) { g.moveTo(x, Y(v1)); g.lineTo(x + (v1 - v0) * ppy, Y(v0)); } g.stroke(); if (k + n < xs.length) yield; } g.restore(); } 
    else { for (let x = X(u0) - (v1 - v0) * ppy; x < X(u1); x += 7) { g.moveTo(x, Y(v1)); g.lineTo(x + (v1 - v0) * ppy, Y(v0)); } g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2; g.stroke(); g.restore(); } } sketch(q.P, 2.2, .6); if (S4) yield flushCv(cv); } 
  if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead && AUGD.water) { const OSW = (OSLER_DEV && AUGD.course === 'osler') || !!(LAB_WATER && AUGD.LAB && AUGD.LAB.darkWater),  IP = LAB_SAW_ISLET && AUGD.LAB.islet && AUGD.LAB.islet.poly; for (const q of AUGD.water) { if (LAB_BARRANCA && AUGD.BARR && AUGD.BARR.includes(AUGD.water.indexOf(q))) continue;  const P = q.P; g.save(); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); if (IP) { IP.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); } g.clip('evenodd'); g.lineJoin = 'round'; for (const R2 of IP ? [P, IP] : [P]) { path(R2); g.lineWidth = 9 * ppy; g.strokeStyle = ((LAB_SAW_WCOL && AUGD.LAB && AUGD.LAB.waterCol) || (OSW ? '#1d4566' : '#3fb2e0')); g.stroke(); path(R2); g.lineWidth = 3.6 * ppy; g.strokeStyle = OSW ? 'rgba(52,104,140,.8)' : 'rgba(115,211,242,.8)'; g.stroke(); path(R2); g.lineWidth = 1.6 * ppy; g.strokeStyle = OSW ? '#3f7aa3' : '#73d3f2'; g.stroke(); } g.restore(); } } 
  if (LAB_SAW_TURF && AUGD && AUGD.LAB && AUGD.LAB.turfPath) { const T = AUGD.LAB.turfPath; g.save(); g.lineJoin = g.lineCap = 'round'; path(T.line, false); g.lineWidth = (T.w + .3) * ppy; g.strokeStyle = 'rgba(29,42,26,.55)'; g.stroke(); path(T.line, false); g.lineWidth = T.w * ppy; g.strokeStyle = '#3c7a35'; g.stroke(); g.restore(); } 
  
  if (!AUGD) { path(PRACTICE); g.fillStyle = '#8fd255'; g.fill(); const pg = PRACTICE.map(([u, v]) => { const cx = -92, cy = 235; return [cx + (u - cx) * .9, cy + (v - cy) * .92]; });
    path(pg); g.fillStyle = '#a9ea6d'; g.fill(); sketch(PRACTICE, 2.2, .7); }
  const road = (P, w, col, plain) => { g.save(); g.lineJoin = g.lineCap = 'round'; path(P, false); g.lineWidth = (w + .9) * ppy; g.strokeStyle = 'rgba(29,42,26,.85)'; g.stroke();
    path(P, false); g.lineWidth = w * ppy; g.strokeStyle = col || '#d9d3c4'; g.stroke(); if (!plain) { path(P, false); g.lineWidth = w * .25 * ppy; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3 * ppy, 4 * ppy]); g.stroke(); } g.restore(); }; 
  if (S4) yield flushCv(cv);  if (!AUGD) { road(PATH, 2.4); road(PATH2, 2.2); } else { if (OSL_ROADS && AUGD.ROADS) for (const R of AUGD.ROADS) road(R.line, R.w, (LAB_SA_ROAD && AUGD.LAB && R.col) || '#c4c1ba', !!(LAB_SA_ROAD && AUGD.LAB && R.plain)); for (const P of AUGD.PATHS) road(P, 2.2); }  
  if (AUG_PATH_BRIDGE && AUGD && AUGD.course === 'augusta' && AUGD.water.length) { 
    const wet = (u, v) => AUGD.water.some(q => inPB(u, v, q)), BRS = (AUGD.BRIDGE || []).map(B => [B.pts[0], B.pts[B.pts.length - 1]]);
    const nearBr = (u, v) => BRS.some(([a, b]) => { const bx = b[0] - a[0], by = b[1] - a[1], t = clamp(((u - a[0]) * bx + (v - a[1]) * by) / (bx * bx + by * by || 1), 0, 1); return Math.hypot(u - a[0] - bx * t, v - a[1] - by * t) < 3; });
    const runs = []; for (const P of AUGD.PATHS) { let run = null; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; if (wet(u, v)) (run || (run = [])).push([u, v]); else if (run) { runs.push(run); run = null; } } } if (run) runs.push(run); }
    for (const r of runs) { if (r.length < 8) continue; const m = r[r.length >> 1]; if (nearBr(m[0], m[1])) continue; 
      const ext = (p, q) => { const L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / L * 1.4, p[1] + (p[1] - q[1]) / L * 1.4]; }; 
      const B = [ext(r[0], r[2]), ...r, ext(r[r.length - 1], r[r.length - 3])], w = 2.2, Rb = rng(53 + r.length);
      g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
      g.save(); g.beginPath(); for (const q of AUGD.water) q.P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.clip(); g.translate(1.3 * ppy, 1 * ppy); path(B, false); g.lineWidth = (w + 3.2) * ppy; g.strokeStyle = 'rgba(16,52,78,.42)'; g.stroke(); g.restore(); 
      path(B, false); g.lineWidth = (w + 3.1) * ppy; g.strokeStyle = 'rgba(29,42,26,.92)'; g.stroke(); path(B, false); g.lineWidth = (w + 2.4) * ppy; g.strokeStyle = '#a99a80'; g.stroke(); 
      for (let i = 0; i < B.length - 1; i += 3) { const a = B[i], b = B[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nu = -(b[1] - a[1]) / L, nv = (b[0] - a[0]) / L; for (const sd of [-1, 1]) { const o = (w / 2 + .62) * sd; g.fillStyle = ['#c4b9a4', '#7e7668', '#b5ab98', '#6a6152'][(Rb() * 4) | 0]; g.beginPath(); g.ellipse(X(a[0] + nu * o), Y(a[1] + nv * o), .42 * ppy, .3 * ppy, Rb() * 3, 0, 6.283); g.fill(); } } 
      path(B, false); g.lineWidth = (w + .3) * ppy; g.strokeStyle = 'rgba(29,42,26,.85)'; g.stroke(); path(B, false); g.lineWidth = w * ppy; g.strokeStyle = '#d9d3c4'; g.stroke(); 
      path(B, false); g.lineWidth = w * .25 * ppy; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3 * ppy, 4 * ppy]); g.stroke(); g.restore(); } }
  if (AUG_SARAZEN === 'paint' && AUGD && AUGD.BRIDGE) for (const B of AUGD.BRIDGE) if (B.slab) { 
    const [A, Z] = [B.pts[0], B.pts[B.pts.length - 1]], L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), fu = (Z[0] - A[0]) / L, fv = (Z[1] - A[1]) / L, ru = fv, rv = -fu, W = B.w ?? 2.6, pw = B.pw ?? .5, Rb = rng(77);
    const quad = (x0, x1) => { g.beginPath(); [[A, x0], [Z, x0], [Z, x1], [A, x1]].forEach(([p, x], i) => { const u = p[0] + ru * x, v = p[1] + rv * x; i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)); }); g.closePath(); };
    g.save(); g.lineJoin = 'round'; quad(-W - pw - 1.3, -W - pw); g.fillStyle = 'rgba(24,52,24,.28)'; g.fill(); 
    quad(-W - pw, 0); g.lineWidth = .3 * ppy; g.strokeStyle = 'rgba(29,42,26,.92)'; g.stroke(); g.fillStyle = '#dccaa6'; g.fill(); 
    for (let s = .6; s < L; s += .9 + Rb() * .7) for (let x = -W + .15; x < -.2; x += .7 + Rb() * .5) { const u = A[0] + fu * s + ru * x, v = A[1] + fv * s + rv * x; g.fillStyle = ['#e6d6b6', '#d0b48f', '#caa289', '#c4977f', '#e0cba8'][(Rb() * 5) | 0]; g.fillRect(X(u) - .3 * ppy, Y(v) - .3 * ppy, .6 * ppy, .6 * ppy); } 
    quad(-W - pw, -W); g.fillStyle = '#c9b085'; g.fill(); g.lineWidth = .22 * ppy; g.stroke(); 
    for (let s = .3; s < L; s += .55) { const x = -W - pw * .5, u = A[0] + fu * s + ru * x, v = A[1] + fv * s + rv * x; g.fillStyle = ['#e4d2ab', '#b89d72', '#d8c194'][(Rb() * 3) | 0]; g.beginPath(); g.ellipse(X(u), Y(v), .22 * ppy, .16 * ppy, Rb() * 3, 0, 6.283); g.fill(); }
    g.restore(); }
  yield (chunk && flushCv(cv));
  
  if (AUGD && AUGD.bluff && AUGD.bluff.tw) { const B = AUGD.bluff, k = B.L / 430, wq = (w, s) => { const n = w.length - 1, i = clamp(s / (B.L || 1) * n, 0, n), i0 = Math.floor(i), i1 = Math.min(n, i0 + 1), f = i - i0; return w[i0] * (1 - f) + w[i1] * f; }, TW = s => wq(B.tw, s), SW = s => wq(B.sw, s), bandF = (fa, fb) => { const A = [], Z = []; for (let s = 0; s <= B.L + .01; s += 2) { A.push(B.at(s, fa(s))); Z.push(B.at(s, fb(s))); } return A.concat(Z.reverse()); }; 
    path(bandF(SW, s => SW(s) + 90)); g.fillStyle = '#2f7fb8'; g.fill(); path(bandF(TW, SW)); g.fillStyle = '#e4dccb'; g.fill(); path(bandF(s => SW(s) - 2.5, SW)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); 
    path(bandF(() => .4, TW)); g.fillStyle = '#5f8a3e'; g.fill(); path(bandF(() => .4, TW)); g.save(); g.clip();
    for (let i = 0; i < 210 * k; i++) { const s = R() * B.L, w = TW(s), d0 = 3 + R() * w * .6, len = 5 + R() * 9, a = B.at(s, d0), m = B.at(s + (R() - .5) * 4, d0 + len * .5), e = B.at(s + (R() - .5) * 6, d0 + len); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(e[0]), Y(e[1])); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } 
    const clump = (u, v, r, c) => { const q = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); q.forEach(([a, b, sc]) => { g.moveTo(X(u + a * r) + r * sc * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * sc * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'], dk = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e'];
    for (let i = 0; i < 520 * k; i++) { const s = R() * B.L, d = Math.pow(R(), 1.3) * 14, p = B.at(s, 1.2 + d); clump(p[0], p[1], (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } 
    for (let i = 0; i < 1500 * k; i++) { const s = R() * B.L, p = B.at(s, 1.5 + R() * Math.max(1, TW(s) - 3)); clump(p[0], p[1], 1.4 + R() * 1.6, dk[(R() * dk.length) | 0]); if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } 
    g.restore(); if (S4) yield flushCv(cv);
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let s = 0; s <= B.L + .01; s += 2) { const p = B.at(s, .4), x = X(p[0]) + (R() - .5) * (pass ? 1.6 : .5), y = Y(p[1]); s === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } 
  else if (AUGD && AUGD.bluff) { const B = AUGD.bluff, k = B.L / 430; 
    path(B.band(.4, 16.5)); g.fillStyle = '#6f9f47'; g.fill(); path(B.band(.4, 16.5)); g.save(); g.clip();
    for (let i = 0; i < 70 * k; i++) { const s = R() * B.L, d0 = 3 + R() * 6, len = 5 + R() * 7, a = B.at(s, d0), m = B.at(s + (R() - .5) * 4, d0 + len * .5), e = B.at(s + (R() - .5) * 6, d0 + len); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(e[0]), Y(e[1])); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } 
    const clump = (u, v, r, c) => { const q = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); q.forEach(([a, b, sc]) => { g.moveTo(X(u + a * r) + r * sc * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * sc * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'];
    for (let i = 0; i < 520 * k; i++) { const s = R() * B.L, d = Math.pow(R(), 1.3) * 14, p = B.at(s, 1.2 + d); clump(p[0], p[1], (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } 
    g.restore(); if (S4) yield flushCv(cv); 
    path(B.band(16, 23)); g.fillStyle = '#e4dccb'; g.fill(); path(B.band(21, 23)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); 
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let s = 0; s <= B.L + .01; s += 2) { const p = B.at(s, .4), x = X(p[0]) + (R() - .5) * (pass ? 1.6 : .5), y = Y(p[1]); s === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } 
  if (!AUGD) { const band = (a, b) => { const A = [], B = []; for (let v = -40; v <= 390; v += 2) { A.push([bluffU(v) + a, v]); B.push([bluffU(v) + b, v]); } return A.concat(B.reverse()); };
    path(band(.4, 16.5)); g.fillStyle = '#6f9f47'; g.fill();
    path(band(.4, 16.5)); g.save(); g.clip();
    for (let i = 0; i < 70; i++) { const v = -40 + R() * 430, u0 = bluffU(v) + 3 + R() * 6, len = 5 + R() * 7; g.beginPath(); g.moveTo(X(u0), Y(v)); g.quadraticCurveTo(X(u0 + len * .5), Y(v + (R() - .5) * 4), X(u0 + len), Y(v + (R() - .5) * 6)); g.lineWidth = (1.2 + R() * 1.6) * ppy; g.lineCap = 'round'; g.strokeStyle = 'rgba(176,132,84,.55)'; g.stroke(); } 
    const clump = (u, v, r, c) => { const k = [[0, 0, 1], [.55, .25, .72], [-.5, .3, .68], [.1, -.5, .6]]; g.beginPath(); k.forEach(([a, b, s]) => { g.moveTo(X(u + a * r) + r * s * ppy, Y(v + b * r)); g.arc(X(u + a * r), Y(v + b * r), r * s * ppy, 0, 7); });
      g.fillStyle = 'rgba(29,42,26,.85)'; g.save(); g.translate(.9, 1.1); g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X(u - r * .25), Y(v + r * .3), r * .38 * ppy, 0, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); };
    const cs = ['#4f8f36', '#5c9c3c', '#467f31', '#6aa846'];
    for (let i = 0; i < 520; i++) { const v = -40 + R() * 430, d = Math.pow(R(), 1.3) * 14, u = bluffU(v) + 1.2 + d; clump(u, v, (1 - d / 24) * (.8 + R() * 1.0), cs[(R() * cs.length) | 0]); if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } 
    if (HUNT_BLUFF && HUNT_BLUFF.paint) { const Rq = rng(6262), dk = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e']; for (let i = 0; i < HUNT_BLUFF.paint; i++) { const v = -40 + Rq() * 430, d = 1.5 + Rq() * 15; clump(bluffU(v) + d, v, 1.4 + Rq() * 1.6, dk[(Rq() * dk.length) | 0]); if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } } 
    g.restore(); if (S4) yield flushCv(cv); 
    path(band(16, 23)); g.fillStyle = '#e4dccb'; g.fill(); path(band(21, 23)); g.fillStyle = 'rgba(79,159,208,.75)'; g.fill(); 
    for (let pass = 0; pass < 2; pass++) { g.beginPath(); for (let v = -40; v <= 390; v += 2) { const x = X(bluffU(v) + .4) + (R() - .5) * (pass ? 1.6 : .5), y = Y(v); v === -40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = pass ? 1.4 : 2.6; g.strokeStyle = `rgba(29,42,26,${pass ? .38 : .85})`; g.lineJoin = 'round'; g.stroke(); } } 
  yield (chunk && flushCv(cv));
  
  for (const tee of AUGD ? AUGD.tees.map(q => q.P) : [[[-5, -7], [5, -7], [5, 7], [-5, 7]]]) { 
  const CDT = CD_ON && AUGD && AUGD.course === 'countydown';  if (CDT) { g.save(); g.lineJoin = 'round'; for (const [w, a] of [[3.4, .1], [2.2, .14], [1.2, .2]]) { path(tee); g.lineWidth = w * ppy; g.strokeStyle = `rgba(146,178,92,${a})`; g.stroke(); } g.restore(); }  path(tee); g.fillStyle = CDT ? '#9ac464' : '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); const tv0 = Math.min(...tee.map(p => p[1])), tv1 = Math.max(...tee.map(p => p[1])); for (let v = tv0, k = 0; v < tv1; v += 2.5, k++) { g.fillStyle = CDT ? (k % 2 ? '#95bf60' : '#a0ca69') : k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); if (!CDT) sketch(tee, 2.4, .8); else { const Rt = rng(Math.round(tv0 * 17 + tee[0][0] * 5) + 311), tu0 = Math.min(...tee.map(p => p[0])), tu1 = Math.max(...tee.map(p => p[0])); g.save(); path(tee); g.clip(); for (let i = 0; i < (tu1 - tu0) * (tv1 - tv0) * .5; i++) { const u = tu0 + Rt() * (tu1 - tu0), v = tv0 + Rt() * (tv1 - tv0), r = Rt(); g.beginPath(); g.ellipse(X(u), Y(v), (.18 + Rt() * .22) * ppy, (.08 + Rt() * .08) * ppy, Rt() * .6 - .3, 0, 7); g.fillStyle = r < .55 ? 'rgba(150,128,84,.5)' : r < .8 ? 'rgba(196,184,128,.45)' : 'rgba(118,150,72,.35)'; g.fill(); if (SLICE_FINE && S4 && (i & 63) === 63 && fnD()) yield; } g.restore(); if (SLICE_FINE && S4) yield* cdTeeBoardsG(g, tee, X, Y, ppy, fnD); else cdTeeBoards(g, tee, X, Y, ppy); } } 
  if (H1_FWD_TEE && !AUGD) { const tee = H1_FT, Rl = rng(1717); path(tee); g.fillStyle = '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); for (let v = 16.7, k = 0; v < 49.6; v += 2.5, k++) { g.fillStyle = k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); for (let pass = 0; pass < 2; pass++) { g.beginPath(); const j = pass ? 1.6 : .5; tee.forEach((p, i) => { const x = X(p[0]) + (Rl() - .5) * j, y = Y(p[1]) + (Rl() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.lineWidth = pass ? 2.4 * .55 : 2.4; g.strokeStyle = `rgba(29,42,26,${pass ? .8 * .45 : .8})`; g.lineJoin = 'round'; g.stroke(); } } 
  yield (chunk && flushCv(cv));
  
  path(elPts(FRINGE, 96)); g.fillStyle = '#8fd255'; g.fill(); sketch(elPts(FRINGE, 96), 1.6, .4);
  const gp = elPts(GREEN, 96); path(gp); g.fillStyle = '#a9ea6d'; g.fill();
  g.save(); path(gp); g.clip(); for (let k = 9; k > 0; k--) { path(GREEN.sm ? elPts(GREEN, 64, k / 9) : elPts(Object.assign({}, GREEN, { rx: GREEN.rx * k / 9, ry: GREEN.ry * k / 9 }), 64)); g.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(40,120,40,.05)'; g.fill(); } g.restore(); sketch(gp, 2.6, .85);
  yield (chunk && flushCv(cv));
  
  const bunk = b => { 
    const bp = elPts(b, 180), OSB = OSLER_DEV && AUGD && AUGD.course === 'osler', WSB = AUG_SAND_BRIGHT && (AUGD && AUGD.course === 'augusta');  if (b.sm && CD_ON && AUGD && AUGD.course === 'countydown') cdBunkRim(g, bp, X, Y, ppy, Math.round(b.c[0] * 13 + b.c[1] * 7) + 4100);  else if (b.sm) { g.save(); g.lineJoin = 'round'; path(bp); g.lineWidth = (OSB ? 2.8 : WSB ? 3.4 : 5.4) * ppy; g.strokeStyle = OSB ? 'rgba(46,96,34,.2)' : WSB ? 'rgba(40,88,30,.42)' : 'rgba(46,96,34,.35)'; g.stroke(); path(bp); g.lineWidth = (OSB ? 1.4 : WSB ? 1.5 : 2.6) * ppy; g.strokeStyle = WSB ? '#86c94f' : '#8fcf55'; g.stroke(); g.restore(); } else { path(elPts(b, 180, 1.3)); g.fillStyle = 'rgba(46,96,34,.35)'; g.fill(); path(elPts(b, 180, 1.14)); g.fillStyle = '#8fcf55'; g.fill(); } 
    path(bp); g.fillStyle = WSB ? '#fbfaf6' : PV_SANDCOL && AUGD && AUGD.LAB && AUGD.LAB.bunkerSand ? AUGD.LAB.bunkerSand : '#f6ecd4';  g.fill(); g.save(); path(bp); g.clip();
    g.fillStyle = WSB ? 'rgba(196,196,200,.4)' : 'rgba(205,180,130,.45)'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(X(b.c[0] + (R() - .5) * b.rx * 2.4), Y(b.c[1] + (R() - .5) * b.ry * 2.4), .6 + R() * .9, 0, 7); g.fill(); }
    g.lineWidth = (OSB ? 1.4 : 2.4) * ppy; g.strokeStyle = OSB ? 'rgba(176,146,96,.25)' : WSB ? 'rgba(128,146,176,.4)' : 'rgba(176,146,96,.42)'; g.translate(0, (OSB ? 1.2 : 2.2) * ppy); path(bp); g.stroke(); g.restore(); 
    if (AUGD && AUGD.LIP && AUGD.LIP.paint && AUGD.LIP.treated.includes(BUNKERS.indexOf(b))) { const BL = AUGD.LIP.paint, Rb = rng(Math.round(b.c[0] * 31 + b.c[1] * 7) + 911); g.save(); path(bp); g.clip(); g.lineJoin = 'round'; path(bp); g.lineWidth = BL.faceW * 2 * ppy; g.strokeStyle = BL.face; g.stroke(); path(bp); g.lineWidth = BL.shadeW * 2 * ppy; g.strokeStyle = BL.shade; g.stroke(); g.restore(); if (BL.gap < 1) { g.fillStyle = BL.lip; g.beginPath(); for (let i = 0; i < bp.length; i++) { const a = bp[i], c = bp[(i + 1) % bp.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let d = 0; d < L; d += BL.step) { if (Rb() < BL.gap) continue; const t = d / L, px = X(a[0] + (c[0] - a[0]) * t) + (Rb() - .5) * BL.jit * ppy, py = Y(a[1] + (c[1] - a[1]) * t) + (Rb() - .5) * BL.jit * ppy, r = (BL.r0 + Rb() * BL.r1) * ppy; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill(); } } 
    if (PV_LIPS && AUGD && AUGD.LAB && AUGD.LAB.bunkerLip) { const BL = AUGD.LAB.bunkerLip, Rb = rng(Math.round(b.c[0] * 31 + b.c[1] * 7) + 911); g.save(); path(bp); g.clip(); g.lineJoin = 'round'; path(bp); g.lineWidth = BL.faceW * 2 * ppy; g.strokeStyle = BL.face; g.stroke(); path(bp); g.lineWidth = BL.shadeW * 2 * ppy; g.strokeStyle = BL.shade; g.stroke(); g.restore(); g.fillStyle = BL.lip; g.beginPath(); for (let i = 0; i < bp.length; i++) { const a = bp[i], c = bp[(i + 1) % bp.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let d = 0; d < L; d += BL.step) { if (Rb() < BL.gap) continue; const t = d / L, px = X(a[0] + (c[0] - a[0]) * t) + (Rb() - .5) * BL.jit * ppy, py = Y(a[1] + (c[1] - a[1]) * t) + (Rb() - .5) * BL.jit * ppy, r = (BL.r0 + Rb() * BL.r1) * ppy; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill(); } 
    sketch(bp, 3, .9);
  }; if (S4) for (const b of BUNKERS) { bunk(b); if (brk(3)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; } else BUNKERS.forEach(bunk);
  yield (chunk && flushCv(cv));
  if (CD_ON && AUGD && AUGD.course === 'countydown' && AUGD.LAB && AUGD.LAB.wild) cdWildPaint(g, X, Y, ppy); 
  
  const sd = [0.62, -0.55]; let tk = 0;
  for (const t of TREES) { if (PAINT_PAUSE && S4 && tk && tk % PAINT_PAUSE.trees === 0) yield flushCv(cv); else if (BUILD_TSLICE && S4 && tk && slT()) yield; tk++; 
    const LSH = AUG_LONG_SHADOW && t.lob && (AUGD && AUGD.course === 'augusta') ? AUG_LONG_SHADOW : 0, cx = t.u + sd[0] * t.h * (LSH || .5), cy = t.v + sd[1] * t.h * (LSH || .5); 
    if (t.lob) { g.beginPath(); g.moveTo(X(t.u), Y(t.v)); g.lineTo(X(cx), Y(cy)); g.strokeStyle = LSH ? 'rgba(18,58,22,.3)' : 'rgba(18,58,22,.22)'; g.lineWidth = (LSH ? .85 : .6) * ppy; g.lineCap = 'round'; g.stroke(); } 
    g.save(); g.translate(X(cx), Y(cy)); g.rotate(Math.atan2(-sd[1], sd[0]));
    const rx = (t.lob ? t.r * 1.05 + 1 : t.r + t.h * .3) * ppy, ry = t.r * (t.lob ? .8 : .85) * ppy;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = SHADOW_PLAIN ? 'rgba(18,58,22,.37)' : 'rgba(18,58,22,.3)'; g.fill(); g.clip();
    if (!SHADOW_PLAIN) { g.beginPath(); for (let k = -rx; k < rx; k += 3.2) { g.moveTo(k, -ry); g.lineTo(k + ry, ry); } g.strokeStyle = 'rgba(18,50,20,.3)'; g.lineWidth = 1; g.stroke(); } 
    g.restore();
  }
  
  if (MAPC_PRE && wg && pinRot(CID)) wg.mark();  if (MAPC_SNAP && !wg) { const f = MAPC_SNAP; MAPC_SNAP = null; try { f(cv, g); } catch (e) {} } 
  mapCup(g);
  return cv;
}
function mapCup(g) { const ppy = MAP.ppy, X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy; g.beginPath(); g.arc(X(PIN.u), Y(PIN.v), .42 * ppy, 0, 7); g.fillStyle = 'rgba(60,140,40,.28)'; g.fill(); } 
let MAPC_SNAP = null; 
const mapcSyncOn = chunk => !!(MAPC_SYNC && MAP_CACHE && MAP_WORKER && chunk && BUILD_SYNC && !S4_BG && CID !== 'tut' && COURSE_DEF[CID] && !COURSE_DEF[CID].dev && HOLE_N === NINE.first(CID) && offMapOK() && !MAPW.bad && typeof indexedDB !== 'undefined'); 
function mapcNS() { let a = 0x811c9dc5 | 0; const t = 'sync|' + (navigator.userAgent || '') + '|' + (COURSE_CPU ? 1 : 0); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return 's2.' + (a >>> 0).toString(36) + '.'; } 
const MAPC_LATE = true; 
let MAPC_PC; 
function mapcKept(v, r, W, H) { 
  if (!(v && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4 && !!v.pre === r.pre)) return null;
  const cv = new OffscreenCanvas(MAP.W, MAP.H); cv.width = MAP.W; cv.height = MAP.H; const g = cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); if (COURSE_CPU) CPU_CV.add(cv); 
  g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); if (r.pre) mapCup(g); 
  try { MAPW.post({ t: 'touch', key: r.key, size: v.buf.byteLength }); } catch (e) {} return cv; }
const OWN_WORKER = true; 
const ownWait = () => { const A = HS && HS.ud && HS.ud.mapLate; return !!(A && (A.own ? !A.bad && performance.now() - A.t0 < 25000 : !A.P.t1 && OWN_WORKER && MAPW.ok())); };  
function ownKeep(A) { const r = A.kept; if (!r) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}; o[CID] = { h: HOLE_N, k: r.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} mapcQSet(r, A.W, A.H); } 
function ownUp(A, t0) { 
  let q; do { STEP_T0 = performance.now(); q = A.up.next(); if (!q.done && q.value === HATCH_WAIT) return false; } while (!q.done && performance.now() - t0 < BOOT_ASYNC.ms); if (!q.done) return false;
  A.up = null; HS.ud.mapLate = null; MINI.use(HS.mini); ownKeep(A); MAPW.st.sync = 'painted by the worker (' + Math.round(performance.now() - A.t0) + ' ms)'; BMARK('map: from the worker'); return true; }
function ownFirst(A) { 
  const P = A.mr, k = CID + '-' + HOLE.n; if (!P || !P.t1) return; A.mr = null; const r = P.v; if (!r || A.up || r.w !== Math.floor(MAP.W) || r.h !== Math.floor(MAP.H) || MRD.P.get(k) !== P) return; const it = A.it; A.it = null; try { if (it) it.return(); } catch (e) { console.error(e); } A.kept = null; MRD.log.push(k + ' its map was in first'); }
function ownPainted(A) {  const P = A.mr; if (!P) return; A.mr = null; P.gone = true; MRD.late++; if (P.t1) { P.v = null; for (const [k, o] of MRD.P) if (o === P) MRD.P.delete(k); } MRD.log.push(CID + '-' + HOLE.n + ' painted instead'); }
function ownMapStep(A) { 
  const bs = BUILD_SYNC, s4 = S4_BG, t0 = performance.now(), run = it => { let q; do q = it.next(); while (!q.done); return q.value; }; BUILD_SYNC = false; S4_BG = true;
  try { if (MR_RACE && A.up) return ownUp(A, t0); if (A.mr) ownFirst(A);  if (!A.it) A.it = mapPostG(BUILD_CHUNK2); let r; do { STEP_T0 = performance.now(); r = A.it.next(); if (!r.done && r.value === HATCH_WAIT) return false; } while (!r.done && performance.now() - t0 < (BOOT_WIDE && BOOT_HOLD ? BOOT_ASYNC.ms : 60));  if (!r.done) return false; if (A.mr) ownPainted(A); 
    HS.ud.mapLate = null; courseTex.image = r.value; courseTex.needsUpdate = true; HS.mini = BUILD_CHUNK3 ? run(MINI.makeG(4)) : MINI.make(); if (MR_RACE && BOOT_HOLD && courseTex.image.__direct) { A.up = mapStripsD(courseTex); HS.ud.mapLate = A; return ownUp(A, t0); }  if (courseTex.image.__direct) run(mapStripsD(courseTex)); MINI.use(HS.mini); ownKeep(A); MAPW.st.sync = 'painted by the worker (' + Math.round(performance.now() - A.t0) + ' ms)'; BMARK('map: from the worker'); return true; }
  catch (e) { console.error(e); A.bad = true; HS.ud.mapLate = A; return false; } finally { BUILD_SYNC = bs; S4_BG = s4; } }
const OWN_READ = 1200; 
function ownInstead(A, why) { if (!OWN_WORKER || !BOOT_HOLD || !MAPW.ok()) return false; const W = A.W, H = A.H; if (window.__mapcPF === A.P) window.__mapcPF = null; HS.ud.mapLate = { own: true, it: null, t0: performance.now(), W, H }; BMARK('map: ' + why + ', to the worker'); return true; }
function mapLateIn(force) { 
  const A = HS && HS.ud && HS.ud.mapLate; if (!A) return false; if (A.own) { if (!A.bad && ownMapStep(A)) return true; if (!force) return false; if (A.mr) ownPainted(A);  try { if (A.it) A.it.return(); } catch (e) {} A.P = { t0: 0, t1: 0, v: null }; A.r = { key: '', pre: false }; A.tm = 'the worker did not'; }  if (!A.P.t1 && !A.own) { if (A.w0 == null) A.w0 = performance.now(); if (performance.now() - A.w0 > OWN_READ && ownInstead(A, 'read late')) return false; } else if (!A.own && A.P.t1 && !(A.P.v && A.P.v.buf && A.P.v.w === A.W && A.P.v.h === A.H) && ownInstead(A, 'not kept after all')) return false;  if (!A.P.t1 && !force) return false; HS.ud.mapLate = null; if (window.__mapcPF === A.P) window.__mapcPF = null; const { P, r, W, H, tm } = A, bs = BUILD_SYNC, s4 = S4_BG, run = it => { let q; do q = it.next(); while (!q.done); return q.value; }; BUILD_SYNC = true; S4_BG = false;
  try { let kc = null; try { kc = mapcKept(P.t1 ? P.v : null, r, W, H); } catch (e) { console.error(e); } P.v = null; const why = kc ? 'kept (' + tm + '; taken in late, read in ' + Math.round(P.t1 - P.t0) + ' ms)' : 'painted (' + (P.t1 ? 'kept one unreadable' : 'not read in time') + '; ' + tm + ')'; BMARK(kc ? 'map: kept (late)' : 'map: painted late');
    let im = kc ? run(labPostPaintG(kc)) : null; if (!im) { MAPC_PC = !kc && P.t1 ? { st: { key: r.key, pre: r.pre, W, H } } : null; im = run(mapPostG(BUILD_CHUNK2)); }  MAPW.st.sync = why; courseTex.image = im; courseTex.needsUpdate = true;  HS.mini = BUILD_CHUNK3 ? run(MINI.makeG(4)) : MINI.make(); MINI.use(HS.mini); } finally { MAPC_PC = undefined; BUILD_SYNC = bs; S4_BG = s4; } return true; }
const mapcQSig = (W, H) => hkHash(hkSigOf(CID, HOLE_N, 'm') + '|' + mapcNS() + '|' + W + 'x' + H + '|' + (pinRot(CID) ? '' : PIN.u + ',' + PIN.v)); 
function mapcQSet(r, W, H) { if (!MAPC_QUICK) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}, e = o[CID], q = mapcQSig(W, H); if (!e || e.k !== r.key || e.h !== HOLE_N || (e.q === q && !!e.p === !!r.pre)) return; e.q = q; e.p = r.pre ? 1 : 0; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} } 
const MAPB_QUICK = true; 
const mapbOK = () => { try { return MAPC_QUICK && MAP_CACHE && CID !== 'tut' && !COURSE_DEF[CID].dev && HOLE_N === NINE.first(CID) && !(HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own); } catch (e) { return false; } };
function mapbGet(W, H) { if (!mapbOK()) return null; try { const e = (JSON.parse(localStorage.getItem('tp_mapc_b') || 'null') || {})[CID]; return e && e.h === HOLE_N && e.k && !!e.p === !!pinRot(CID) && e.q === mapcQSig(W, H) ? e : null; } catch (e) { return null; } }
function mapbSet(k, p, W, H) { if (!mapbOK() || !!p !== !!pinRot(CID)) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_b') || 'null') || {}; o[CID] = { h: HOLE_N, k, p: p ? 1 : 0, q: mapcQSig(W, H) }; localStorage.setItem('tp_mapc_b', JSON.stringify(o)); } catch (e) {} }
function mapcQuick(W, H) { 
  if (!MAPC_QUICK) return null; const P = window.__mapcPF; if (!P || P.c !== CID || P.h !== HOLE_N) return null; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null'), e = o && o[CID]; if (!e || e.k !== P.k || e.h !== HOLE_N || !e.q || e.q !== mapcQSig(W, H)) return null; const r = { key: e.k, pre: !!e.p };
    if (P.t1) { const cv = mapcKept(P.v, r, W, H); if (!cv) return null; window.__mapcPF = null; MAPW.st.sync = 'kept (known, read in ' + Math.round(P.t1 - P.t0) + ' ms)'; BMARK('map: kept (known)'); return { cv }; }
    return MAPC_LATE && BOOT_ASYNC && HS && HS.ud ? { late: { P, r, W, H, tm: 'known' } } : null; } catch (e) { return null; } }
function mapcSync(chunk) { 
  { const q = mapcQuick(Math.floor(MAP.W), Math.floor(MAP.H)); if (q) return q; } 
  const t0 = performance.now(), IM = [], job = { img(c) { if (!c || !(c instanceof HTMLCanvasElement || c instanceof OffscreenCanvas)) return null; let k = IM.indexOf(c); if (k < 0) { IM.push(c); k = IM.length - 1; } return k + 1; } };
  const rc = new RecCtx(job), W = Math.floor(MAP.W), H = Math.floor(MAP.H), wcv = { width: W, height: H, __rec: true, getContext: () => rc }, it = paintCourseSteps0(chunk, wcv, rc);
  for (;;) { const r = it.next(); if (r.done || rc.bad) break; } if (rc.bad) { MAPW.st.sync = 'not written down: ' + rc.bad; return null; }
  const imgH = k => { const c = IM[k - 1]; if (!c) return null; const o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); const u = new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; a = Math.imul(a ^ c.width, 16777619); a = Math.imul(a ^ c.height, 16777619); for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = Math.imul(b ^ u[i], 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
  const tr = performance.now(), r = mapcKeyOf(mapcNS(), W, H, null, [new Float64Array(rc.n)], rc.S, imgH); rc.n = []; if (!r) { MAPW.st.sync = 'no key'; return null; } mapcQSet(r, W, H); 
  const P = window.__mapcPF; window.__mapcPF = null; const v = P && P.k === r.key && P.c === CID && P.h === HOLE_N ? P.v : null, t1 = performance.now(), tm = Math.round(tr - t0) + '+' + Math.round(t1 - tr) + ' ms to write down + hash' + (P ? ', read ' + (P.t1 ? 'in ' + Math.round(P.t1 - P.t0) + ' ms' : 'not done') : ''); 
  const kc = mapcKept(v, r, W, H); if (kc) { MAPW.st.sync = 'kept (' + tm + ')'; BMARK('map: kept'); return { cv: kc }; }
  if (MAPC_LATE && BOOT_ASYNC && HS && HS.ud && P && P.k === r.key && P.c === CID && P.h === HOLE_N && !P.t1) { window.__mapcPF = P; return { late: { P, r, W, H, tm } }; } 
  MAPW.st.sync = 'painted (' + (P ? (P.k === r.key ? (P.t1 ? 'kept one unreadable' : 'not read in time') : 'changed') : 'none kept') + '; ' + tm + ')'; return P && P.k === r.key && !P.t1 ? null : { st: { key: r.key, pre: r.pre, W, H } }; } 
function mapcKeep(st, cv) { 
  try { if (!cv || cv.width !== st.W || cv.height !== st.H) return; const oc = new OffscreenCanvas(st.W, st.H); oc.getContext('2d', { willReadFrequently: true }).drawImage(cv, 0, 0); const bm = oc.transferToImageBitmap(); 
    MAPW.post({ t: 'put', key: st.key, bm, w: st.W, h: st.H, pre: st.pre ? 1 : 0 }, [bm]); } catch (e) { return; }
  try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}; o[CID] = { h: HOLE_N, k: st.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} mapcQSet({ key: st.key, pre: st.pre }, st.W, st.H);  }
function detailTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(3);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  g.beginPath(); for (let i = 0; i < 900; i++) { const x = R() * 256, y = R() * 256, l = 4 + R() * 7, a = -1.1 + (R() - .5) * .5; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.3; g.stroke();
  g.beginPath(); for (let i = 0; i < 140; i++) { const x = R() * 256, y = R() * 256; g.moveTo(x - 3, y - 4); g.lineTo(x, y + 1); g.lineTo(x + 3, y - 4); } g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso;  return t;
}
__SP.DETAIL = () => (memFree(detailTex(), () => detailTex().image)); 
__SP.$6992d980 = () => { SHARED.add(DETAIL);
};
const MP_FACE_BIG = true;
__SP.$d7328fad = () => { if (MP_FACE_BIG) document.documentElement.classList.add('mpFaceBig');
}; 
function lookMerge(o) { if (!LOOK_COURSE) return o; for (const k in LOOK_COURSE) o[k] = Object.assign({}, o[k], LOOK_COURSE[k]); return o; } 
const PV_TINT = { sky: ['#3f8fd6', '#68ace6', '#a8cfee', '#e7eff0'], fog: 0xe5edf0, g: [1.07, 1.04, .74] }; 
__SP.COURSE_TINT = () => lookMerge({  
  hunt: { sky: ['#5a93d1', '#99c3e4', '#d2e4ee', '#edf2f2'], fog: 0xeaf0f1, g: [.79, .925, 1.12] }, 
  augusta: { sky: ['#2a76c8', '#5d9bd8', '#a7cbe9', '#eaf0f0'], fog: 0xe6eef2, g: AUG_TURF || [1, 1.04, .72] },  
  ...(RIV_TINT ? { riviera: { sky: ['#7ea9cf', '#aac7dc', '#dbe0d8', '#f3e5c6'], fog: 0xf0e4c9, g: [1.05, 1.02, .88] } } : {}), 
  osler: { sky: ['#5f88b8', '#93b9d6', '#c9d5d6', '#ece8db'], fog: 0xebe8dd, g: [.945, .89, .81] }, ...(PV_TINT ? { pinevalley: PV_TINT } : {}), ...(CD_ON ? { countydown: { sky: CD_LOOK2 ? [[0, '#7eaad6'], [.2, '#9fc0e0'], [.4, '#c4d6e6'], [.58, '#e2e3df'], [.75, '#f3eadb'], [1, '#faf1e2']] : [[0, '#7c80a6'], [.1, '#a092a8'], [.2, '#cfaa9e'], [.3, '#ecc49a'], [.42, '#f9d6a2'], [.56, '#fde3b3'], [.75, '#fdebc8'], [1, '#fdf0da']], fog: CD_LOOK2 ? 0xebe6d8 : 0xf1dcb4, g: CD_LOOK2 ? [.99, .94, .68] : [1.03, .9, .64],  light: { hemi: 0xffdcb4, ground: 0x5d6a3c, hi: .58, sun: 0xffbf78, si: 1.1 }, cloud: CD_LOOK2 ? ['#fbf7f0', 'rgba(146,156,178,.42)', 'rgba(255,242,222,.5)'] : ['#fde6cb', 'rgba(124,108,134,.5)', 'rgba(255,204,150,.55)'], sea: CD_LOOK2 ? [0x3c6d93, 0xbccbd6] : [0x3f6f95, 0xecc597] } } : {}) });  




const HOME_LOOK = false; 
const HLOOK = { on: null, set(on) { if (!HOME_LOOK) return; if (on) { scene.fog.near *= HOME_LOOK.fk; scene.fog.far *= HOME_LOOK.fk; } if (on === this.on) return; this.on = on;
  const t = COURSE_TINT && COURSE_TINT[TINT.cid]; scene.fog.color.set(on ? HOME_LOOK.fog : (t ? t.fog : 0xece9dc)); hemiL.color.set(on ? HOME_LOOK.hemi : 0xfff3dc); sun.color.set(on ? HOME_LOOK.sun : 0xffe4b8); sun.intensity = on ? HOME_LOOK.si : 1;
  try { document.documentElement.classList.toggle('hlook', on); } catch (e) {} } };
const GB_DEFAULT = true; 
const GROUND_BATCH = GB_DEFAULT ? { multi: true, slots: 32, maxV: 65535 } : false;  
const GB_VS = ['uniform vec3 gbT[32]; attribute float gbI; ', 'float mo=morph; if(mo<0.0){ vec3 gq=gbT[int(gbI)]; p0.xy+=gq.xy; mo=gq.z; } if(mo<0.9999) p0.z=mix(hc,position.z,mo);']; 
const GBQ = { cur: null, gl: null, md: null, o: null, fr: null, ps: null, v: null, live: new Set(), pass: 0, sk: 0  }; 
const GROUND_CULL = true; 
function gbBlocks(u, X) { 
  const g = u.m.geometry, A = g.attributes, P0 = g.parameters, nx = P0 && P0.widthSegments, ny = P0 && P0.heightSegments, Q = 8; if (!nx || !ny || u.ic !== nx * ny * 6) return; const n1 = nx + 1, P = A.position.array, H = A.hc ? A.hc.array : null, bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q), B = new Float32Array(bx * by * 2), at = new Int32Array(bx), I = X.slice(u.i0, u.i0 + u.ic); let w = u.i0;
  for (let i = 0; i < bx; i++) { at[i] = w; const a = i * Q, b = Math.min(nx, a + Q); for (let t = 0; t < ny; t++) { const r = (t * nx + a) * 6, e = (t * nx + b) * 6; for (let q = r; q < e; q++) X[w++] = I[q]; } }
  for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) { let lo = Infinity, hi = -Infinity; for (let t = j * Q, te = Math.min(ny, t + Q); t <= te; t++) for (let c = i * Q, ce = Math.min(nx, c + Q); c <= ce; c++) { const k = t * n1 + c, h = P[k * 3 + 2]; if (h < lo) lo = h; if (h > hi) hi = h; if (H) { const y = H[k]; if (y < lo) lo = y; if (y > hi) hi = y; } } B[(j * bx + i) * 2] = lo - .1; B[(j * bx + i) * 2 + 1] = hi + .1; }
  u.bl = { Q, nx, ny, bx, by, B, at, sx: P0.width / nx, sy: P0.height / ny, x0: u.m.position.x - P0.width / 2, z0: u.m.position.z - P0.height / 2 }; }
function gbStrips(u, F, L, k) { 
  const b = u.bl, Q = b.Q, PL = F.planes, B = b.B; let sum = 0;
  for (let i = 0; i < b.bx; i++) { const xa = b.x0 + i * Q * b.sx, wd = Math.min(Q, b.nx - i * Q), xb = xa + wd * b.sx; let a = -1, z = -1;
    for (let j = 0; j < b.by; j++) { const za = b.z0 + j * Q * b.sy, zb = b.z0 + Math.min(b.ny, j * Q + Q) * b.sy, q = (j * b.bx + i) * 2, lo = B[q], hi = B[q + 1]; let inn = true;
      for (let p = 0; p < 6; p++) { const n = PL[p].normal; if (n.x * (n.x > 0 ? xb : xa) + n.y * (n.y > 0 ? hi : lo) + n.z * (n.z > 0 ? zb : za) + PL[p].constant < 0) { inn = false; break; } }
      if (inn) { if (a < 0) a = j; z = j; } }
    if (a >= 0) { const f = a * Q, n = (Math.min(b.ny, z * Q + Q) - f) * wd * 6; L.c[k] = n; L.o[k++] = (b.at[i] + f * wd * 6) * 2; sum += n; } }
  L.idx += sum; L.sk += u.ic - sum; return k; }
function gbMat(src) { 
  const U = Object.assign({}, src.uniforms, { morph: { value: -1 }, gbT: { value: new Float32Array(GROUND_BATCH.slots * 3) } }), m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: src.vertexShader, fragmentShader: src.fragmentShader });
  THREE.Material.prototype.copy.call(m, src); m.defines = Object.assign({}, src.defines); m.extensions = Object.assign({}, src.extensions); return m; } 
function* gbBuildG(mat) { 
  const GT = HS.ud.gtiles, N = GT ? GT.length : 0; if (!N || 2 * N > GROUND_BATCH.slots) return; const U = [], S = mat.uniforms.gbT.value;
  GT.forEach((T, k) => U.push({ m: T.coarse, s: N + k })); GT.forEach((T, k) => U.push({ m: T.fine, s: k }));
  for (const u of U) { const g = u.m.geometry; if (!g.index || !g.attributes.uv || u.m.children.length || g.attributes.position.count > GROUND_BATCH.maxV) return; const p = u.m.position; S[u.s * 3] = p.x; S[u.s * 3 + 1] = -p.z; S[u.s * 3 + 2] = 1; } 
  const B = []; let b = null; for (const u of U) { const g = u.m.geometry, n = g.attributes.position.count; if (!b || b.nv + n > GROUND_BATCH.maxV) B.push(b = { U: [], nv: 0, ni: 0 }); u.v0 = b.nv; u.i0 = b.ni; u.ic = g.index.count; u.ob = u.i0 * 2; b.nv += n; b.ni += u.ic; b.U.push(u); }
  gbHook(); const IX = new Map();
  for (const b of B) { const P = new Float32Array(b.nv * 3), V = new Float32Array(b.nv * 2), Hc = new Float32Array(b.nv), I = new Float32Array(b.nv), X = new Uint16Array(b.ni); yield;
    for (const u of b.U) { gbCopy(u, P, V, Hc, I, X); yield; gbIdx(u, X, IX); if (GROUND_CULL && GBQ.md && GROUND_BATCH.multi) { gbBlocks(u, X); yield; }  u.m.layers.mask = 0; u.m.userData.gbHide = true; yield; } 
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(V, 2)); geo.setAttribute('hc', new THREE.BufferAttribute(Hc, 1)); geo.setAttribute('gbI', new THREE.BufferAttribute(I, 1)); geo.setIndex(new THREE.BufferAttribute(X, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    const bm = new THREE.Mesh(geo, mat), n = b.U.length; bm.rotation.x = -Math.PI / 2; bm.renderOrder = b.U[0].m.renderOrder; bm.userData.groundBatch = true; 
    let nR = 0; for (const u of b.U) nR += u.bl ? u.bl.bx : 1;  bm.gbL = { U: b.U, n, ui: new Int32Array(n), cut: b.U.every(u => u.bl), sk: 0, c: new Int32Array(nR), o: new Int32Array(nR), z: new Float64Array(n), k: 0, idx: 0, all: b.ni, drawn: false, GT, S, pass: -1, cam: null }; bm.onBeforeRender = gbBefore; bm.onAfterRender = gbAfter; HS.add(bm); GBQ.live.add(bm); geo.addEventListener('dispose', () => GBQ.live.delete(bm)); } }
function gbCopy(u, P, V, Hc, I, X) { 
  const g = u.m.geometry, A = g.attributes, n = A.position.count, v0 = u.v0, ix = g.index.array, i0 = u.i0, ic = u.ic;
  P.set(A.position.array, v0 * 3); A.position.array = P.subarray(v0 * 3, (v0 + n) * 3); V.set(A.uv.array, v0 * 2); A.uv.array = V.subarray(v0 * 2, (v0 + n) * 2);
  if (A.hc) { Hc.set(A.hc.array, v0); A.hc.array = Hc.subarray(v0, v0 + n); } I.fill(u.s, v0, v0 + n); for (let i = 0; i < ic; i++) X[i0 + i] = ix[i] + v0; if (A.normal) g.deleteAttribute('normal'); }
function gbIdx(u, X, IX) { 
  const g = u.m.geometry, P0 = g.parameters, ix = g.index.array; if (!P0) return; const key = P0.widthSegments + 'x' + P0.heightSegments, sh = IX.get(key); if (!sh) { IX.set(key, ix); return; } if (sh === ix || sh.length !== ix.length || sh.constructor !== ix.constructor) return;
  const v0 = u.v0, i0 = u.i0; for (let i = 0; i < sh.length; i++) if (sh[i] + v0 !== X[i0 + i]) return; g.index.array = sh; }
function gbList(bm, cam, setF) { 
  const L = bm.gbL, S = L.S, GT = L.GT, warm = !bm.frustumCulled, F = GBQ.fr, PS = GBQ.ps, V = GBQ.v; for (let k = 0; k < GT.length; k++) { const m = GT[k].m; S[k * 3 + 2] = m < 1 ? m : 1; }
  if (setF && !warm) { PS.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(PS); } let k = 0, idx = 0; const nU = L.n;
  L.sk = 0; if (L.cut && !warm) {  let t = 0; const UI = L.ui; for (let i = 0; i < L.n; i++) { const m = L.U[i].m; if (!m.visible || !F.intersectsObject(m)) continue; const z = V.setFromMatrixPosition(m.matrixWorld).applyMatrix4(PS).z; let j = t++; while (j > 0 && L.z[j - 1] > z) { L.z[j] = L.z[j - 1]; UI[j] = UI[j - 1]; j--; } L.z[j] = z; UI[j] = i; }
    L.idx = 0; for (let i = 0; i < t; i++) k = gbStrips(L.U[UI[i]], F, L, k); L.k = k; L.pass = GBQ.pass; L.cam = cam; return warm; }
  for (let i = 0; i < nU; i++) { const u = L.U[i], m = u.m; let z = 0; if (!warm) { if (!m.visible || !F.intersectsObject(m)) continue; z = V.setFromMatrixPosition(m.matrixWorld).applyMatrix4(PS).z; }
    let j = k++; while (j > 0 && L.z[j - 1] > z) { L.z[j] = L.z[j - 1]; L.c[j] = L.c[j - 1]; L.o[j] = L.o[j - 1]; j--; } L.z[j] = z; L.c[j] = u.ic; L.o[j] = u.ob; idx += u.ic; }
  L.k = k; L.idx = idx; L.pass = GBQ.pass; L.cam = cam; return warm; }
function gbPre(sc, cam) { 
  GBQ.pass++; if (!GBQ.live.size) return; let f = true; for (const bm of GBQ.live) { let p = bm.parent; while (p && p !== sc) p = p.parent; if (!p) continue; if (!gbList(bm, cam, f)) { bm.visible = bm.gbL.k > 0; f = false; } } } 
function gbBefore(r, sc, cam) { const L = this.gbL; if (L.pass !== GBQ.pass || L.cam !== cam) gbList(this, cam, true); L.drawn = false; GBQ.cur = L; } 
function gbAfter() { const L = this.gbL; GBQ.cur = null; if (L.drawn) { renderer.info.render.triangles += (L.idx - L.all) / 3; GBQ.sk += L.sk / 3; } } 
function gbHook() { 
  if (GBQ.gl) return; GBQ.fr = new THREE.Frustum(); GBQ.ps = new THREE.Matrix4(); GBQ.v = new THREE.Vector3(); const gl = GBQ.gl = renderer.getContext(), o = GBQ.o = gl.drawElements; GBQ.md = gl.getExtension('WEBGL_multi_draw');
  const sb = scene.onBeforeRender; scene.onBeforeRender = function (r, sc, cam, rt) { gbPre(sc, cam); return sb.call(this, r, sc, cam, rt); };
  gl.drawElements = function (m, c, t, off) { const L = GBQ.cur; if (L === null) return o.call(this, m, c, t, off); GBQ.cur = null; L.drawn = true; if (!L.k) return; if (L.k === 1) return o.call(this, m, L.c[0], t, L.o[0]); if (GBQ.md && GROUND_BATCH.multi) GBQ.md.multiDrawElementsWEBGL(m, L.c, 0, t, L.o, 0, L.k); else for (let i = 0; i < L.k; i++) o.call(this, m, L.c[i], t, L.o[i]); }; }

const ART = { 
  hunt: { sky: { e: .46, at: [0, .5, .82, 1] } },
  augusta: { sky: { e: .46, at: [0, .55, .85, 1] }, water: [.34, 1] },
  riviera: { sky: { e: .46, at: [0, .52, .84, 1] } },
  osler: { sky: { e: .46, at: [0, .5, .82, 1] }, water: [.1, 1] },
  pinevalley: { sky: { e: .46, at: [0, .4, .68, .88, 1] }, water: [.4, .7] },
  countydown: { sky: { e: .46, at: [0, .36, .64, .82, .94, 1] } } };
const ARTU = { w: { x: 0, y: 0, z: 0, w: 0 }, s: { x: 1, y: 1, z: 1 }, a: null, hook: false }; 
const ART_FS0 = 'float aw=0.0; if(artW.x>0.0){ aw=smoothstep(0.015,0.07,c.b-c.g)*step(c.r,c.g+0.02); k*=1.0-aw; } '; 
const ART_FS1 = 'if(aw>0.0){ float far=smoothstep(12.0,240.0,vD); vec3 wc=mix(c,artS,artW.x*far); vec2 q=vec2(vW.x*0.055+artW.z,vW.y*0.16+artW.z*0.35); float g1=sin(q.x*6.283+1.7*sin(q.y*3.1))*sin(q.y*6.283+1.3*sin(q.x*2.3)+artW.z*2.0); float g2=sin(q.x*17.0-artW.z*3.0+2.0*sin(q.y*5.0))*sin(q.y*15.0+1.1*sin(q.x*7.0)); wc*=1.0+0.07*step(0.25,g1)-0.05*step(0.35,-g1); wc=mix(wc,mix(artS,vec3(1.0),0.5),artW.y*0.55*smoothstep(0.80,0.88,g2)*smoothstep(0.0,0.5,g1+0.35)*smoothstep(260.0,60.0,vD)); c=mix(c,wc,aw); } '; 
function artSky(cid, st) { const A = ART && ART[cid] && ART[cid].sky; if (!A) return st; const at = A.at; if (!at) return st; return Array.isArray(st[0]) ? st.map((q, i) => [at[i] != null ? at[i] : q[0], q[1]]) : st.map((c, i) => [at[i], c]); }
function artApply(cid) { 
  if (!ART) return; const A = ART[cid] || {}; ARTU.a = A; const W = A.water, sk = (COURSE_TINT && COURSE_TINT[cid] || {}).sky; ARTU.w.x = W ? W[0] : 0; ARTU.w.y = W ? W[1] : 0;
  if (W && sk) { const c = new THREE.Color(Array.isArray(sk[0]) ? sk[Math.min(2, sk.length - 1)][1] : sk[2]); ARTU.s.x = c.r; ARTU.s.y = c.g; ARTU.s.z = c.b; }
  if (!ARTU.hook) { ARTU.hook = true; const p = scene.onBeforeRender; scene.onBeforeRender = function (r, sc, cam, rt) { artFrame(cam); return p.call(this, r, sc, cam, rt); }; } }
const _artV = new THREE.Vector3();
function artFrame(cam) { 
  const b = scene.background, A = ARTU.a, S = A && A.sky, t = RM ? 0 : (performance.now() / 1000) % 3600; ARTU.w.z = t * .05; if (!b || !b.isTexture) return;
  if (!S) { if (b.repeat.y !== 1) { b.repeat.y = 1; b.offset.y = 0; } return; } cam.getWorldDirection(_artV); const tf = Math.tan(cam.fov * Math.PI / 360), h = Math.sqrt(Math.max(1e-6, 1 - _artV.y * _artV.y)), vh = .5 - .5 * _artV.y / h / tf, sp = S.e / (2 * tf); b.repeat.y = 1 / sp; b.offset.y = -vh / sp; }

const GMATS = [];
const TINT = { cid: null, cur: null, fk: 1, lk: null, apply(cid) { this.cid = cid; const t = COURSE_TINT && COURSE_TINT[cid]; SKY.draw(artSky(cid, t ? t.sky : ['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb'])); artApply(cid);  if (scene.fog) scene.fog.color.set(HOME_LOOK && HLOOK.on ? HOME_LOOK.fog : t ? t.fog : 0xece9dc); 
  this.cur = new THREE.Vector3(...(t ? t.g : [1, 1, 1])); { const Lt = t && t.light; hemiL.color.set(Lt ? Lt.hemi : 0xfff3dc); hemiL.groundColor.set(Lt ? Lt.ground : 0x4f7d35); hemiL.intensity = Lt ? Lt.hi : .55; sun.color.set(Lt ? Lt.sun : 0xffe4b8); sun.intensity = Lt ? Lt.si : 1; if (LOOK_COURSE) { const P = Lt && Lt.pos || [-55, 110, -60]; sun.position.set(P[0], P[1], P[2]); this.fk = t && t.fk || 1; this.lk = [t && t.gx || [1, 1, 0], t && t.grm || [1, 1, 1], t && t.smul || [1, 1, 1], t && t.gall || [1, 1, 1]]; } }   for (const m of GMATS) { m.uniforms.gmul.value.copy(m.userData.gmulOwn || this.cur); if (LOOK_COURSE) lookU(m); if (m.uniforms.artW) { m.uniforms.artW.value = ARTU.w; m.uniforms.artS.value = ARTU.s; } } } }; 
function lookU(m) { const L = TINT.lk; if (!L || !m.uniforms.gx) return; m.uniforms.gx.value.set(...L[0]); m.uniforms.grm.value.set(...L[1]); m.uniforms.smul.value.set(...L[2]); m.uniforms.gall.value.set(...L[3]); }  
const GF = { fO: 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){', fN: 'if(gmode>1.5){', tO: 'if(gmul!=vec3(1.0)){', tN: 'if(gmode>0.5){' }; 
function gfMode(U) { const ne = (v, a, b, c) => Math.fround(v.x) !== a || Math.fround(v.y) !== b || Math.fround(v.z) !== c; return { get value() { return U.gx && (ne(U.gx.value, 1, 1, 0) || ne(U.smul.value, 1, 1, 1) || ne(U.gall.value, 1, 1, 1)) ? 2 : ne(U.gmul.value, 1, 1, 1) ? 1 : 0; } }; } 
const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){ float gw=smoothstep(0.02,0.12,c.g-max(c.r,c.b)); float sl=dot(c,vec3(0.299,0.587,0.114)); float sw=(1.0-gw)*smoothstep(0.6,0.74,sl)*smoothstep(0.04,0.1,c.r-c.b); vec3 a=c*gmul; float l=dot(a,vec3(0.299,0.587,0.114)); a=mix(vec3(l),a,gx.x)*gx.y; a=mix(a,a*grm,gx.z*smoothstep(0.56,0.4,l)); c=mix(c,a,gw); c=mix(c,c*smul,sw); c*=gall; } else '; 
function groundMat(map, scale, cut) { 
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { gmul: { value: new THREE.Vector3(1, 1, 1) }, morph: { value: 1 }, map: { value: null }, detail: { value: null }, uvScale: { value: new THREE.Vector2(1, 1) }, gmap: { value: null }, gbox: { value: new THREE.Vector4(0, 0, 0, 0) } }, LOOK_COURSE ? { gx: { value: new THREE.Vector3(1, 1, 0) }, grm: { value: new THREE.Vector3(1, 1, 1) }, smul: { value: new THREE.Vector3(1, 1, 1) }, gall: { value: new THREE.Vector3(1, 1, 1) } } : {}, ART ? { artW: { value: ARTU.w }, artS: { value: ARTU.s } } : {}, cut ? { gcut: { value: new THREE.Vector4(0, 0, 0, 0) } } : {}]),
    vertexShader: `uniform vec2 uvScale; uniform float morph; attribute float hc; ${cut ? 'uniform vec4 gcut; ' : ''}${GROUND_BATCH ? GB_VS[0] : ''}varying vec2 vUv; varying vec2 vW; varying float vD;
      #include <fog_pars_vertex>
      void main(){ vUv=uv*uvScale; vec3 p0=position; ${GROUND_BATCH ? GB_VS[1] : 'if(morph<0.9999) p0.z=mix(hc,position.z,morph);'} vec4 wp=modelMatrix*vec4(p0,1.0);${cut ? ' if(gcut.z>0.0&&abs(wp.x-gcut.x)<gcut.z&&abs(wp.z-gcut.y)<gcut.w) wp.y-=' + (AUGD && AUGD.GFC ? AUGD.GFC.drop : CD_FINE.drop).toFixed(2) + ';' : ''} vW=wp.xz; vec4 mvPosition=viewMatrix*wp; vD=-mvPosition.z; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; ${TINT_FAST ? 'uniform float gmode; ' : ''}${LOOK_COURSE ? 'uniform vec3 gx; uniform vec3 grm; uniform vec3 smul; uniform vec3 gall; ' : ''}${ART ? 'uniform vec4 artW; uniform vec3 artS; ' : ''}varying vec2 vUv; varying vec2 vW; varying float vD;
      #include <fog_pars_fragment>
      void main(){ vec3 c; float ga=0.0; if(gbox.z>0.0){ vec2 gq=(vW-gbox.xy)/gbox.zw; if(gq.x>0.0&&gq.x<1.0&&gq.y>0.0&&gq.y<1.0){ vec4 gt=texture2D(gmap,vec2(gq.x,1.0-gq.y)); c=gt.rgb; ga=gt.a; } } if(ga<0.995){ vec3 m0=texture2D(map,vUv).rgb; c=ga>0.0?mix(m0,c,ga):m0; } float k=smoothstep(70.0,4.0,vD); ${ART ? ART_FS0 : ''}if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); } ${LOOK_COURSE ? (TINT_FAST ? LOOK_FS.replace(GF.fO, GF.fN) : LOOK_FS) : ''}${TINT_FAST ? GF.tN : GF.tO} float gw=smoothstep(0.02,0.12,c.g-max(c.r,c.b)); c=mix(c,c*gmul,gw); } ${ART ? ART_FS1 : ''}gl_FragColor=vec4(c,1.0);
      #include <fog_fragment>
      }`, fog: true
  });
  if (TINT_FAST) m.uniforms.gmode = gfMode(m.uniforms); 
  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone);  if (COURSE_TINT && TINT.cur) m.uniforms.gmul.value.copy(TINT.cur); if (LOOK_COURSE) lookU(m); m.uniforms.map.value = map; m.uniforms.detail.value = DETAIL; m.uniforms.uvScale.value.set(scale, scale); if (scale === 1 && GREENTEX) { m.uniforms.gmap.value = GREENTEX.tex; m.uniforms.gbox.value.copy(GREENTEX.box); } return m;
}

const GREEN_STYLE = 'BC'; 
function greenTex() { const it = greenTexG(false); for (;;) { const r = it.next(); if (r.done) return r.value; } } 
const GREEN_SLICE = { grain: 100, rows: 3 }; 
const CHECKER_PAUSE = false; 
function* greenTexG(ck) { if (GREEN_WORKER && ck && GREEN_STYLE && mapwOn() && !(BOOT_JOB && BOOT_ASYNC && !BOOT_ASYNC.green))  { const r = yield* greenTexW(); if (r) return r; } return yield* greenTexG0(ck); } 
function* greenTexW() { 
  if (!(MAP_DIRECT && MAP_STRIPS && renderer.capabilities.isWebGL2)) return null; const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const S = 1024, ppy = S / Math.max(u1 - u0, v1 - v0), W = Math.ceil((u1 - u0) * ppy), H = Math.ceil((v1 - v0) * ppy), mx = renderer.capabilities.maxTextureSize; if (!(W > 0 && H > 0 && W <= mx && H <= mx)) return null;
  let ph = null; for (let k = 0; ; k++) { ph = yield* (BOOT_WIDE ? mapwLane(true) : MAPW).paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true });  if (ph || !(MAPW_LIVE && MAPW.st.again && k < MAPW_LIVE.retry && mapwOn())) break; MAPW.st.retried++; }  if (!ph || !ph.__direct || ph.width !== W || ph.height !== H) return null;
  const tex = new THREE.CanvasTexture(ph); tex.anisotropy = Math.min(4, maxAniso); return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) }; } 
function* greenTexG0(ck, wcv = null, wg = null) { if (!GREEN_STYLE) return null;  const S4 = BUILD_SLICE4 && ck && S4_BG;  
  const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const S = 1024, ppy = S / Math.max(u1 - u0, v1 - v0), cv = wcv || document.createElement('canvas'); if (!wcv) { cv.width = Math.ceil((u1 - u0) * ppy); cv.height = Math.ceil((v1 - v0) * ppy); } 
  const g = wg || cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined), R = rng(21), X = u => (u - u0) * ppy, Y = v => (v1 - v) * ppy; 
  const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); };
  const ink = (pts, lw, a, j = .25) => { for (let pass = 0; pass < 2; pass++) { g.beginPath(); const jj = (pass ? 1.6 : .5) * j * ppy; pts.forEach((p, i) => { const x = X(p[0]) + (R() - .5) * jj, y = Y(p[1]) + (R() - .5) * jj; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.lineWidth = (pass ? lw * .55 : lw) * ppy; g.strokeStyle = `rgba(29,42,26,${pass ? a * .45 : a})`; g.lineJoin = 'round'; g.stroke(); } };
  const FR = elPts(FRINGE, 160), GR = elPts(GREEN, 160), gc = GREEN.c, GRs = k => GREEN.sm ? elPts(GREEN, 0, k) : elPts(Object.assign({}, GREEN, { rx: GREEN.rx * k, ry: GREEN.ry * k }), 160);
  const st = GREEN_STYLE;
  
  path(FR); g.fillStyle = '#8fd255'; g.fill(); if (S4) yield flushCv(cv); 
  g.save(); path(FR); g.clip();
  if (st.includes('A')) { g.beginPath(); for (let i = 0; i < 2600; i++) { const x = R() * cv.width, y = R() * cv.height, a = -1.05 + (R() - .5) * .4, l = (.25 + R() * .3) * ppy; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.strokeStyle = 'rgba(40,110,40,.22)'; g.lineWidth = .06 * ppy; g.stroke(); }
  if (st.includes('B') && !st.includes('C')) { for (let i = 0; i < 2200; i++) { g.fillStyle = R() < .5 ? 'rgba(40,110,40,.22)' : 'rgba(220,255,170,.25)'; g.beginPath(); g.arc(R() * cv.width, R() * cv.height, (.05 + R() * .07) * ppy, 0, 7); g.fill(); if (ck && i % 550 === 549) yield flushCv(cv); } }
  if (st.includes('C')) { g.beginPath(); for (let i = 0; i < 200; i++) { const th = i / 200 * Math.PI * 2, a = GREEN.sm ? AUGD.ring11[i] : elPts(Object.assign({}, FRINGE, { rx: GREEN.rx + 1.1, ry: GREEN.ry + 1.1 }), 200)[i]; const dx = a[0] - gc[0], dy = a[1] - gc[1], L = Math.hypot(dx, dy); g.moveTo(X(a[0] - dx / L * .45), Y(a[1] - dy / L * .45)); g.lineTo(X(a[0] + dx / L * .6), Y(a[1] + dy / L * .6)); } g.strokeStyle = 'rgba(40,110,40,.35)'; g.lineWidth = .1 * ppy; g.lineCap = 'round'; g.stroke(); }
  g.restore();
  if (ck) yield flushCv(cv);
  
  path(GR);
  if (st.includes('C')) { const gg = g.createRadialGradient(X(gc[0]), Y(gc[1]), 0, X(gc[0]), Y(gc[1]), GREEN.ry * 1.3 * ppy); gg.addColorStop(0, '#bdf283'); gg.addColorStop(1, '#9bdd60'); g.fillStyle = gg; } else g.fillStyle = '#a9ea6d';
  g.fill(); g.save(); path(GR); g.clip(); if (S4) yield flushCv(cv); 
  if (st.includes('A')) { g.translate(X(gc[0]), Y(gc[1])); g.rotate(-.6); const w = 2.3 * ppy; for (let k = -20; k < 20; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.11)' : 'rgba(40,120,40,.07)'; g.fillRect(k * w, -60 * ppy, w, 120 * ppy); } g.setTransform(1, 0, 0, 1, 0, 0); }
  if (S4) yield flushCv(cv);  if (st.includes('B')) { g.translate(X(gc[0]), Y(gc[1])); g.rotate(.5); const w = 2.6 * ppy; for (let a = -14; a < 14; a++) { if (S4 && CHECKER_PAUSE && a > -14 && (a + 14) % 7 === 0) yield flushCv(cv);  else if (S4 && CHECKER_RESET && a > -14 && (a + 14) % (GREEN_SLICE ? GREEN_SLICE.rows : 7) === 0) { g.setTransform(1, 0, 0, 1, 0, 0); yield flushCv(cv); g.translate(X(gc[0]), Y(gc[1])); g.rotate(.5); }  for (let b = -14; b < 14; b++) { const t = ((a + b) % 2 + 2) % 2, u = (a % 2 + 2) % 2; g.fillStyle = t ? (u ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.06)') : (u ? 'rgba(40,120,40,.06)' : 'rgba(40,120,40,.02)'); g.fillRect(a * w, b * w, w, w); } } g.setTransform(1, 0, 0, 1, 0, 0); } 
  if (S4) yield flushCv(cv);  if (st.includes('C')) { for (let k = .1; k < 1; k += .085) { path(GRs(k)); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = .14 * ppy; g.stroke(); } } if (S4 && GREEN_SLICE) yield flushCv(cv); 
  
  for (let i = 0; i < 2500; i++) { g.fillStyle = R() < .5 ? 'rgba(40,120,40,.06)' : 'rgba(255,255,255,.07)'; g.fillRect(R() * cv.width, R() * cv.height, .12 * ppy, .12 * ppy); if (ck && i % (S4 ? (GREEN_SLICE ? GREEN_SLICE.grain : 250) : 625) === (S4 ? (GREEN_SLICE ? GREEN_SLICE.grain : 250) - 1 : 624)) yield flushCv(cv); }
  g.restore();
  if (st !== 'A') { path(GRs(.965)); g.strokeStyle = 'rgba(255,252,235,.55)'; g.lineWidth = .16 * ppy; g.stroke(); } 
  if (st.includes('C')) { path(GRs(1.075)); g.setLineDash([.35 * ppy, .35 * ppy]); g.strokeStyle = 'rgba(29,42,26,.3)'; g.lineWidth = .08 * ppy; g.stroke(); g.setLineDash([]); }
  if (ck) yield flushCv(cv);
  ink(FR, .2, .4); if (S4 && GREEN_SLICE) yield flushCv(cv);  ink(GR, .34, .85); if (ck) { if (S4 && GREEN_SLICE) yield flushCv(cv); else flushCv(cv); }
  if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead && AUGD.water) { g.save(); g.globalCompositeOperation = 'destination-out'; for (const q of AUGD.water) { g.beginPath(); q.P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fill(); } g.restore(); } 
  if (LAB_GREEN_SAND && AUGD && AUGD.GSAND) for (const P of AUGD.GSAND) { const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), grow = k => P.map(([u, v]) => [c[0] + (u - c[0]) * k, c[1] + (v - c[1]) * k]); path(grow(1.45)); g.fillStyle = '#8fd255'; g.fill(); path(grow(1.45)); g.strokeStyle = 'rgba(29,42,26,.3)'; g.lineWidth = .08 * ppy; g.stroke(); path(P); g.fillStyle = '#f3e6c1'; g.fill(); g.save(); path(P); g.clip(); for (let i = 0; i < 300; i++) { g.fillStyle = R() < .5 ? 'rgba(190,160,110,.25)' : 'rgba(255,250,235,.4)'; g.fillRect(X(c[0]) + (R() - .5) * 12 * ppy, Y(c[1]) + (R() - .5) * 12 * ppy, .15 * ppy, .15 * ppy); } g.restore(); ink(P, .26, .8); } 
  if (wg) return null; 
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = Math.min(4, maxAniso); 
  return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) };
}
const MAP_ASIDE = true; 
function* mapAsideG() { 
  if (OWN_WORKER && MAPC_LATE && BOOT_ASYNC && HS && HS.ud && mapcSyncOn(BUILD_CHUNK2) && MAPW.ok()) { const W = Math.floor(MAP.W), H = Math.floor(MAP.H), q = mrHas(CID, HOLE.n) && mrOwn(CID, HOLE.n) ? null  : mapcQuick(W, H); if (q && q.late) { HS.ud.mapLate = q.late; return { width: W, height: H }; } if (q) MAPC_PC = q; else { window.__mapcPF = null; HS.ud.mapLate = { own: true, it: null, t0: performance.now(), W, H }; return { width: W, height: H }; } } else 
  if (MAPC_LATE && mapcSyncOn(BUILD_CHUNK2)) { let pc = null; try { pc = mapcSync(BUILD_CHUNK2); } catch (e) { pc = null; } if (pc && pc.late) { HS.ud.mapLate = pc.late; return { width: pc.late.W, height: pc.late.H }; } MAPC_PC = pc; } 
  if (!MAP_ASIDE || !mapwOn() || !HS || !HS.ud) return yield* mapPostG(BUILD_CHUNK2); const it = mapPostG(BUILD_CHUNK2); let done = false;
  try { for (;;) { MAPW.st.out = false; const r = it.next(); if (r.done) { done = true; return r.value; } if (MAPW.st.out) { done = true; HS.ud.mapAside = { it, tex: null }; return { width: Math.floor(MAP.W), height: Math.floor(MAP.H) }; } yield r.value; } } finally { if (!done) try { it.return(); } catch (e) {} } } 
function mapAsideStep() { 
  const A = HS && HS.ud && HS.ud.mapAside; if (!A) return null; const r = A.it.next(); if (r.done) { HS.ud.mapAside = null; A.tex.image = r.value; return null; } return r.value === HATCH_WAIT ? null : r; }
function mapAsideDrop(ud) { const A = ud && ud.mapAside; if (!A) return; ud.mapAside = null; try { A.it.return(); } catch (e) {} } 
function* courseSteps() { 
courseTex = new THREE.CanvasTexture(LAB_POST_SLICE ? yield* mapAsideG()   : labPostPaint(yield* paintCourseSteps(BUILD_CHUNK2)));  courseTex.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso;  if (TEX_FREE) courseTex.onUpdate = texFree; if (HS.ud.mapAside) HS.ud.mapAside.tex = courseTex;  if (HS.ud.mapLate) courseTex.version = 0; 
const course = new THREE.Mesh(new THREE.PlaneGeometry(MAP.U1 - MAP.U0, MAP.V1 - MAP.V0), groundMat(courseTex, 1, !!(AUGD && AUGD.GFD)));
if (GROUND_BATCH) course.userData.gbMat = gbMat(course.material); 
course.rotation.x = -Math.PI / 2; course.position.set((MAP.U0 + MAP.U1) / 2, 0, -(MAP.V0 + MAP.V1) / 2); HS.add(course);
yield* terrainSteps(course); }
const TERRAIN_TA = true; 


function planeTA(w, h, gx, gy) { 
  const g = new THREE.BufferGeometry(); g.type = 'PlaneGeometry'; g.parameters = { width: w, height: h, widthSegments: gx, heightSegments: gy };
  const r = w / 2, s = h / 2, a = Math.floor(gx), o = Math.floor(gy), l = a + 1, c = o + 1, sx = w / a, sy = h / o, P = new Float32Array(l * c * 3), N = new Float32Array(l * c * 3), U = new Float32Array(l * c * 2); let k = 0;
  for (let t = 0; t < c; t++) { const e = t * sy - s; for (let n = 0; n < l; n++, k++) { P[3 * k] = n * sx - r; P[3 * k + 1] = -e; N[3 * k + 2] = 1; U[2 * k] = n / a; U[2 * k + 1] = 1 - t / o; } }
  const I = new (l * c - 1 > 65535 ? Uint32Array : Uint16Array)(a * o * 6); k = 0;
  for (let t = 0; t < o; t++) for (let e = 0; e < a; e++) { const n0 = e + l * t, n1 = e + l * (t + 1), n2 = e + 1 + l * (t + 1), n3 = e + 1 + l * t; I[k++] = n0; I[k++] = n1; I[k++] = n3; I[k++] = n1; I[k++] = n2; I[k++] = n3; }
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return g; }
const TERR_HOT = true; 
function* terrainSteps(course) { 
  const NU = AUGD ? AUGD.MESH.NU : 160, NV = AUGD ? AUGD.MESH.NV : 280, Wd = MAP.U1 - MAP.U0, Hd = MAP.V1 - MAP.V0, du = Wd / NU, dv = Hd / NV, hgt = new Float32Array((NU + 1) * (NV + 1));
  const hRow = TERR_HOT ? j => { for (let i = 0; i <= NU; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); } : null; 
  const hkH = hRow ? hkGet(CID, HOLE_N, 'ht') : null; let hkOk = !!hkH && hkH.length === hgt.length; if (hkOk) { for (const j of [NV >> 2, NV >> 1, Math.floor(NV * .8)]) { hRow(j); const k = j * (NU + 1); for (let i = 0; i <= NU; i++) if (hgt[k + i] !== hkH[k + i]) { hkOk = false; break; } } if (hkOk) hgt.set(hkH); else HK.st.off++; } 
  if (!hkOk) for (let j = 0; j <= NV; j++) { if (hRow && TERR_COLS) { for (let i0 = 0; i0 <= NU; i0 += TERR_COLS) { if (i0) yield; const i1 = Math.min(NU, i0 + TERR_COLS - 1); for (let i = i0; i <= i1; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); } }  else if (hRow) hRow(j); else for (let i = 0; i <= NU; i++) hgt[j * (NU + 1) + i] = groundHeight(MAP.U0 + i * du, MAP.V0 + j * dv); if (TERR_ROW1 || (BUILD_CHUNK2 ? j % 2 === 1 : j % 8 === 7)) yield; }  if (hRow && AUGD) hkPut(CID, HOLE_N, 'ht', hkOk ? hkH : hgt.slice(), !hkOk);  if (LAB_SAW_BULKHEAD && AUGD && AUGD.LAB && AUGD.LAB.bulkhead) labSawDrop(hgt, NU, NV, du, dv); if (PV_POT && AUGD && AUGD.LAB && AUGD.LAB.pots) { pvPotDrop(hgt, NU, NV, du, dv); pvPotMesh(course.material); }  if (PV_DIG && AUGD && AUGD.LAB && AUGD.LAB.dig) { pvDigDrop(hgt, NU, NV, du, dv); if (PV_DIG1) pvDigMeshOne(course.material); else pvDigMesh(course.material); }  
  const H = (i, j) => hgt[clamp(j, 0, NV) * (NU + 1) + clamp(i, 0, NU)];
  const TU = AUGD ? AUGD.MESH.TU : 2, TV = AUGD ? AUGD.MESH.TV : 4, su = NU / TU, sv = NV / TV;
  HS.remove(course); course.geometry.dispose();
  for (let tj = 0; tj < TV; tj++) for (let ti = 0; ti < TU; ti++) {
    const tu = MAP.U0 + (ti + .5) * su * du, tv = MAP.V0 + (tj + .5) * sv * dv; let fine = null;
    for (const half of GROUND_LOD ? [0, 1] : [0]) {  if (BUILD_TSLICE && bsDue()) yield; 
    const geo = new (TERRAIN_TA ? planeTA : THREE.PlaneGeometry)(su * du, sv * dv, half ? Math.ceil(su / 2) : su, half ? Math.ceil(sv / 2) : sv), pa = geo.attributes.position, uv = geo.attributes.uv, nm = geo.attributes.normal;
    const vRun = TERR_HOT ? (k0, k1) => { for (let k = k0; k < k1; k++) { 
      const i = ti * su + Math.round((pa.getX(k) + su * du / 2) / du), j = tj * sv + Math.round((pa.getY(k) + sv * dv / 2) / dv);
      pa.setZ(k, H(i, j)); uv.setXY(k, i / NU, j / NV);
      const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * du), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * dv), l = Math.hypot(gx, gy, 1); nm.setXYZ(k, -gx / l, -gy / l, 1 / l); } } : null;
    if (vRun) { const KV = BUILD_TSLICE ? 256 : SLICE_MORE ? 2048 : 4096;  for (let k0 = 0; k0 < pa.count; k0 += KV) { const k1 = Math.min(pa.count, k0 + KV); vRun(k0, k1); if (BUILD_CHUNK2 && k1 === k0 + KV && (!BUILD_TSLICE || bsDue())) yield; } } 
    else for (let k = 0; k < pa.count; k++) {
      const i = ti * su + Math.round((pa.getX(k) + su * du / 2) / du), j = tj * sv + Math.round((pa.getY(k) + sv * dv / 2) / dv);
      pa.setZ(k, H(i, j)); uv.setXY(k, i / NU, j / NV);
      const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * du), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * dv), l = Math.hypot(gx, gy, 1); nm.setXYZ(k, -gx / l, -gy / l, 1 / l);
      if (BUILD_CHUNK2 && k % 4096 === 4095) yield; 
    }
    geo.computeBoundingSphere(); yield;
    const m = new THREE.Mesh(geo, course.material); m.rotation.x = -Math.PI / 2; m.position.set(tu, 0, -tv); m.userData.courseTile = true; if (AUGD) m.renderOrder = -2; HS.add(m);
    if (BUILD_TSLICE && bsDue()) yield; if (GROUND_SKIRT && GROUND_LOD) { const ed = [ti > 0, ti < TU - 1, tj > 0, tj < TV - 1]; let D = 0; 
      const e1 = (i0, j0, di, dj, n) => { for (let k = 0; k <= n; k++) { const i = i0 + di * k, j = j0 + dj * k; D = Math.max(D, Math.abs(H(i + di, j + dj) - H(i, j)), Math.abs(H(i - di, j - dj) - H(i, j))); } };
      if (ed[0]) e1(ti * su, tj * sv, 0, 1, sv); if (ed[1]) e1((ti + 1) * su, tj * sv, 0, 1, sv); if (ed[2]) e1(ti * su, tj * sv, 1, 0, su); if (ed[3]) e1(ti * su, (tj + 1) * sv, 1, 0, su);
      const sk = skirtGeo(geo, ed, .3 + D * 1.5); if (sk) { const s = new THREE.Mesh(sk, course.material); s.userData.skirt = true; if (AUGD) s.renderOrder = -2; m.add(s); } }
    if (!half) fine = m; else { m.visible = false; const GT = { fine, coarse: m, c: new THREE.Vector3(tu, geo.boundingSphere.center.z, -tv), r: Math.hypot(su * du, sv * dv) / 2, m: 1, set: false }; (HS.ud.gtiles || (HS.ud.gtiles = [])).push(GT);
      if (BUILD_TSLICE && bsDue()) yield; if (GROUND_MORPH) { 
        const fg = fine.geometry, fp = fg.attributes.position, cq = geo.attributes.position, P = geo.parameters, gx = P.widthSegments, gy = P.heightSegments, W = P.width, Hh = P.height, sw = W / gx, sh = Hh / gy, g1 = gx + 1, hcA = new Float32Array(fp.count);
        for (let k = 0; k < fp.count; k++) { const fx = (fp.getX(k) + W / 2) / sw, fy = (Hh / 2 - fp.getY(k)) / sh, ix = Math.min(gx - 1, Math.max(0, Math.floor(fx))), iy = Math.min(gy - 1, Math.max(0, Math.floor(fy))), sx = fx - ix, ty = fy - iy;
          const ha = cq.getZ(ix + g1 * iy), hb = cq.getZ(ix + g1 * (iy + 1)), hq = cq.getZ(ix + 1 + g1 * (iy + 1)), hd = cq.getZ(ix + 1 + g1 * iy); 
          hcA[k] = sx + ty <= 1 ? ha + sx * (hd - ha) + ty * (hb - ha) : hq + (1 - sx) * (hb - hq) + (1 - ty) * (hd - hq); if (BUILD_CHUNK2 && (k % (SLICE_MORE ? 2048 : 4096) === (SLICE_MORE ? 2047 : 4095) || (BUILD_TSLICE && (k & 255) === 255 && bsDue()))) yield; }
        fg.setAttribute('hc', new THREE.BufferAttribute(hcA, 1));
        fine.onBeforeRender = (r, sc, ca, g, mat) => { if (GT.m < 1 && mat.uniforms && mat.uniforms.morph) { mat.uniforms.morph.value = GT.m; mat.uniformsNeedUpdate = true; GT.set = true; } };
        fine.onAfterRender = (r, sc, ca, g, mat) => { if (GT.set) { mat.uniforms.morph.value = 1; mat.uniformsNeedUpdate = true; GT.set = false; } }; } } }
  }
  if (AUGD && AUGD.GFD) yield* cdFineMeshG(course.material); 
  if (GROUND_BATCH && !GROUND_SKIRT && course.userData.gbMat) yield* gbBuildG(course.userData.gbMat); 
}
function skirtGeo(geo, ed, D) { 
  const P = geo.parameters, gx = P.widthSegments, gy = P.heightSegments, pa = geo.attributes.position, uv = geo.attributes.uv, nm = geo.attributes.normal, pos = [], uvs = [], nms = [], idx = []; let n = 0;
  const lists = [[ed[0], k => k * (gx + 1), gy, -1, 0], [ed[1], k => k * (gx + 1) + gx, gy, 1, 0], [ed[2], k => gy * (gx + 1) + k, gx, 0, -1], [ed[3], k => k, gx, 0, 1]]; 
  for (const [on, at, cnt, ox, oy] of lists) { if (!on) continue;
    for (let k = 0; k < cnt; k++) { const a = at(k), b = at(k + 1), base = n;
      for (const [v, dz] of [[a, 0], [b, 0], [a, -D], [b, -D]]) { pos.push(pa.getX(v), pa.getY(v), pa.getZ(v) + dz); uvs.push(uv.getX(v), uv.getY(v)); nms.push(nm.getX(v), nm.getY(v), nm.getZ(v)); n++; }
      const bx = pa.getX(b) - pa.getX(a), by = pa.getY(b) - pa.getY(a), out = (by * -D) * ox - (bx * -D) * oy; 
      if (out > 0) idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); else idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3); } }
  if (!n) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nms, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; }
const NORM_SLICE = 6000; 
function normRun(P, I, A, i0, i1, v) {  const [pA, pB, pC, nA, nB, nC, cb, ab] = v;
  for (let i = i0; i < i1; i += 3) { const vA = I.getX(i + 0), vB = I.getX(i + 1), vC = I.getX(i + 2); pA.fromBufferAttribute(P, vA); pB.fromBufferAttribute(P, vB); pC.fromBufferAttribute(P, vC); cb.subVectors(pC, pB); ab.subVectors(pA, pB); cb.cross(ab);
    nA.fromBufferAttribute(A, vA); nB.fromBufferAttribute(A, vB); nC.fromBufferAttribute(A, vC); nA.add(cb); nB.add(cb); nC.add(cb); A.setXYZ(vA, nA.x, nA.y, nA.z); A.setXYZ(vB, nB.x, nB.y, nB.z); A.setXYZ(vC, nC.x, nC.y, nC.z); } }
function normFix(A, i0, i1, v) { for (let i = i0; i < i1; i++) { v.fromBufferAttribute(A, i); v.normalize(); A.setXYZ(i, v.x, v.y, v.z); } } 
function* normG(g, N) { 
  const I = g.index, P = g.getAttribute('position'); if (!I || !P) { g.computeVertexNormals(); return; } let A = g.getAttribute('normal');
  if (A === undefined) { A = new THREE.BufferAttribute(new Float32Array(P.count * 3), 3); g.setAttribute('normal', A); } else for (let i = 0, il = A.count; i < il; i++) A.setXYZ(i, 0, 0, 0);
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < I.count; i += N * 3) { normRun(P, I, A, i, Math.min(I.count, i + N * 3), v); yield; }
  for (let i = 0; i < A.count; i += N * 2) { normFix(A, i, Math.min(A.count, i + N * 2), v[0]); yield; } A.needsUpdate = true; }
function obOuter(outer, n, D) { 
  const og = outer.geometry, p = og.attributes.position.array, ix = og.index.array, R = D.filter(d => d <= H2_WIDE.far - MAP.U1).length, ob = new Uint8Array(n * D.length), keep = [], grey = [];
  for (let k = 0; k < n * R; k++) if (p[k * 3] > MAP.U1 - 1) ob[k] = lieAug(p[k * 3], -p[k * 3 + 2]) === 'ob' ? 1 : 0;
  for (let i = 0; i < ix.length; i += 3) (ob[ix[i]] && ob[ix[i + 1]] && ob[ix[i + 2]] ? grey : keep).push(ix[i], ix[i + 1], ix[i + 2]); if (!grey.length) return;
  const t = MEMS.get('obOuter') ? MEMS.get('obOuter').t : (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#bdbab3'; g.fillRect(0, 0, 128, 128); g.beginPath(); for (let x = -128; x < 256; x += 8) { g.moveTo(x - 8, -8); g.lineTo(x + 136, 136); } g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2 * 8 / 7; g.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; SHARED.add(t); MEMS.set('obOuter', { t }); return t; })();
  og.setIndex(keep); const gg = new THREE.BufferGeometry(); for (const a in og.attributes) gg.setAttribute(a, og.attributes[a]); gg.setIndex(grey); gg.computeBoundingSphere();
  const m = new THREE.Mesh(gg, groundMat(t, MAP.ppy / 112));  m.material.fog = outer.material.fog; HS.add(m); }
function buildOuter() { const it = buildOuterG(false); while (!it.next().done); } 
function* buildOuterG(ck) { 
  const t = MEM_SHARE && MEMS.get('outer') ? MEMS.get('outer').t : (() => { const oc = () => { 
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(9);
  g.fillStyle = '#5fa23d'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,110,40,${.05 + R() * .06})`; g.beginPath(); g.arc(R() * 256, R() * 256, 10 + R() * 30, 0, 7); g.fill(); }
  g.beginPath(); for (let i = 0; i < 500; i++) { const x = R() * 256, y = R() * 256; g.moveTo(x, y); g.lineTo(x + 3, y - 5); } g.strokeStyle = 'rgba(25,75,25,.25)'; g.lineWidth = 1.2; g.stroke();
  return c; }; const t = new THREE.CanvasTexture(oc()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; 
  if (MEM_SHARE) { SHARED.add(t); MEMS.set('outer', { t }); } memFree(t, oc, !MEM_SHARE); return t; })(); 
  if (AUGD) { 
    const u0 = MAP.U0 + .4, u1 = MAP.U1 - .4, v0 = MAP.V0 + .4, v1 = MAP.V1 - .4, base = [], side = (a, b, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 3)); for (let i = 0; i < k; i++) base.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k, n[0], n[1]]); };
    const corner = (p, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; base.push([p[0], p[1], Math.cos(a), Math.sin(a)]); } }; 
    corner([u0, v0], -Math.PI); side([u0, v0], [u1, v0], [0, -1]); corner([u1, v0], -Math.PI / 2); side([u1, v0], [u1, v1], [1, 0]); corner([u1, v1], 0); side([u1, v1], [u0, v1], [0, 1]); corner([u0, v1], Math.PI / 2); side([u0, v1], [u0, v0], [-1, 0]);
    const eh = base.map(([u, v]) => groundHeight(u, v)), far = eh.slice().sort((a, b) => a - b)[eh.length >> 1]; AUGD.hFar = far;
    const K = AUGD.lake, D = K ? [0, 3, 8, 16, 28, 45, 70, 110, 150, 190, 230, 270, 310, 350, 400, 450, 520, 600, 700, 1200, 2000]  : [0, 3, 8, 16, 28, 45, 70, 110, 170, 260, 420, 700, 1200, 2000], n = base.length, pos = new Float32Array(n * D.length * 3), uv = new Float32Array(n * D.length * 2), idx = []; let lo = 1e9;
    const CO = CID === 'hunt' && HOLE ? coastFor(HOLE.n) : null; let _ch = null;  if (ck) yield; const ring = (d, r) => base.forEach(([u, v, nu, nv], i) => { const pu = u + nu * d, pv = v + nv * d, hl = lerp(AUGD.hAt(pu, pv), far, smooth(20, 380, d)), ks = K ? K.s(pu, pv) : -1e9, h = CD_ON && r && K && AUGD.course === 'countydown' && (ks > 0 || AUGD.hAt(pu, pv) < K.y) ? Math.min(hl, K.y - 1.5)  : r ? (CO && (_ch = coastRingH(CO, pu, pv, d, hl)) != null) ? _ch : (AUGD.bluff && AUGD.bluff.past(pu, pv) > 23 && (!K || ks > -60) ? Math.min(hl, AUGD.bluff.lakeY - .8) : LAKE_OPT === 'D' ? (ks > -12 ? lerp(hl, (AUGD.bluff ? AUGD.bluff.lakeY : K.y) - 2, Math.min(1, (ks + 12) / 60)) : hl) : ks > 0 ? lerp(hl, (AUGD.bluff ? AUGD.bluff.lakeY : K.y) - 2, Math.min(1, ks / 110)) : hl) : eh[i],  y = h - .06 - Math.min(d, 6) * .01, k = r * n + i; lo = Math.min(lo, y); pos.set([pu, y, -pv], k * 3); uv.set([pu, pv], k * 2); }); if (ck) for (let r = 0; r < D.length; r++) { ring(D[r], r); if (RING_EACH || r % 3 === 2) yield; } else D.forEach(ring); 
    for (let r = 0; r < D.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, e = b + n; idx.push(a, e, b, a, c, e); } 
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(pos, 3)); og.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); og.setIndex(idx); if (ck) yield; if (ck && NORM_SLICE) yield* normG(og, NORM_SLICE); else og.computeVertexNormals(); og.computeBoundingSphere(); 
    const outer = new THREE.Mesh(og, groundMat(t, 1 / 36)); if (NO_DOMES && (!K || (CD_NORTH && AUGD.LAB && AUGD.LAB.north))) outer.material.fog = false;   outer.userData.sky = { y: lo, half: 1900, x: (u0 + u1) / 2, z: -(v0 + v1) / 2 }; if (LAB_RIVBACK && AUGD.LAB && AUGD.LAB.backdrop) labRivBackdrop();  if (CD_ON && AUGD.course === 'countydown') { if (CD_WARM1 && HS && HS.group) HS.group.userData.cdW1 = true;  if (CD_OUTER) { outer.material.userData.gmulOwn = new THREE.Vector3(CD_OUTER[0], CD_OUTER[1], CD_OUTER[2]); outer.material.uniforms.gmul.value.copy(outer.material.userData.gmulOwn); } if (CD_DEM && AUGD.LAB && AUGD.LAB.mourne && typeof CD_MTN !== 'undefined') cdMtnDem(); if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) { if (ck && CD_BACK_SLICE) yield; yield* cdMourneG(ck); } if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) { yield* cdNorthG(ck); if (ck && CD_BACK_SLICE) yield; }  if (CD_NEAR && AUGD.LAB && AUGD.LAB.near) cdNear();  }   if (LAB_CLUB && AUGD.LAB && AUGD.LAB.clubhouse) labClub();  HS.ud.outer = outer; HS.add(outer); if (H2_WIDE && CID === 'hunt' && HOLE.n === 2) obOuter(outer, n, D); if (LAB_BACKDROP && AUGD.LAB && (AUGD.LAB.canopyRing || AUGD.LAB.clubhouseCard)) labBackdrop(outer);  return; }
  const osh = new THREE.Shape(); osh.moveTo(-1900, -1900); osh.lineTo(bluffU(-40) + .5, -1900); for (let v = -40; v <= 390; v += 5) osh.lineTo(bluffU(v) + .5, v); osh.lineTo(bluffU(390) + .5, 1600); osh.lineTo(-1900, 1600); osh.closePath(); 
  const outer = new THREE.Mesh(new THREE.ShapeGeometry(osh), groundMat(t, 1 / 36)); if (NO_DOMES) outer.material.fog = false;  outer.rotation.x = -Math.PI / 2; outer.position.set(0, -0.8, 0); HS.ud.outer = outer; HS.add(outer);
}


let CULL = [];
 const CULL_FAST = true;
 __SP._cPL = () => (new Float64Array(24));
let _cFk = 1;
__SP._cf = () => (new THREE.Frustum());
__SP._cmx = () => (new THREE.Matrix4());
__SP._csp = () => (new THREE.Sphere());
__SP._ck = () => (new Float64Array(17).fill(NaN));
let _cPT = null;
__SP._cb = () => (new THREE.Vector3(1e9, 0, 0));
__SP._blk = () => (new Set());
const VAO_OWN = true; 
function vaoGeo(g) { if (!VAO_OWN || !g || !g.isBufferGeometry) return g; const w = new THREE.BufferGeometry(); for (const k in g.attributes) w.setAttribute(k, g.attributes[k]); if (g.index) w.setIndex(g.index); for (const r of g.groups) w.addGroup(r.start, r.count, r.materialIndex); w.drawRange.start = g.drawRange.start; w.drawRange.count = g.drawRange.count; w.boundingSphere = g.boundingSphere; w.boundingBox = g.boundingBox; w.userData = g.userData; w.name = g.name; w.__src = g; return w; } 
const STATIC_CULL = true; 
const SCL = { L: null, K: null, f: null, pm: null, m: null, v: null, s: null, b: null, kI: NaN }; 
function scReg(...os) { 
  if (!STATIC_CULL || !HS) return; for (const o of os) { if (!o || !o.isMesh || !o.geometry || !o.geometry.attributes.position) continue; const m = o.material, ink = m === inkMat || m === inkMatI; if (Array.isArray(m) || m.isShaderMaterial || (!ink && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile)) continue;
    (HS.sc || (HS.sc = [])).push({ o, ink, c: new Float64Array(4), mw: new Float64Array(16).fill(NaN), iv: -1, n: -1, gs: null }); } }
function scSph(e) { 
  const o = e.o, g = o.geometry, T = THREE; o.updateWorldMatrix(true, false); if (!e.gs) { const p = g.attributes.position, b = new T.Box3().setFromBufferAttribute(p), c = b.getCenter(new T.Vector3()), v = new T.Vector3(); let r = 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.distanceToSquared(c); if (d > r) r = d; } e.gs = new T.Sphere(c, Math.sqrt(r)); } 
  const W = o.matrixWorld, C = e.c; e.mw.set(W.elements); if (!o.isInstancedMesh) { SCL.s.copy(e.gs).applyMatrix4(W); C[0] = SCL.s.center.x; C[1] = SCL.s.center.y; C[2] = SCL.s.center.z; C[3] = SCL.s.radius; return; }
  const a = o.instanceMatrix.array, n = o.count, P = new Float64Array(n * 4), M = SCL.m, v = SCL.v; e.iv = o.instanceMatrix.version; e.n = n; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) { M.fromArray(a, i * 16).premultiply(W); v.copy(e.gs.center).applyMatrix4(M); const r = e.gs.radius * M.getMaxScaleOnAxis(), j = i * 4; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; P[j + 3] = r; if (v.x - r < x0) x0 = v.x - r; if (v.y - r < y0) y0 = v.y - r; if (v.z - r < z0) z0 = v.z - r; if (v.x + r > x1) x1 = v.x + r; if (v.y + r > y1) y1 = v.y + r; if (v.z + r > z1) z1 = v.z + r; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; let R = n ? 0 : -1; for (let j = 0; j < n * 4; j += 4) { const d = Math.sqrt((P[j] - cx) ** 2 + (P[j + 1] - cy) ** 2 + (P[j + 2] - cz) ** 2) + P[j + 3]; if (d > R) R = d; } C[0] = cx; C[1] = cy; C[2] = cz; C[3] = R; }
function scPass() { 
  const L = HS && HS.sc; if (!L || !L.length) return; const T = THREE; if (!SCL.f) { SCL.f = new T.Frustum(); SCL.pm = new T.Matrix4(); SCL.m = new T.Matrix4(); SCL.v = new T.Vector3(); SCL.s = new T.Sphere(); SCL.K = new Float64Array(32).fill(NaN); }
  const cw = camera.matrixWorld.elements, pj = camera.projectionMatrix.elements, K = SCL.K, kI = INK_MIN ? INKU.uInkMin.value * INKU.uPxView.value : 0; let same = SCL.L === L && SCL.kI === kI; SCL.L = L; SCL.kI = kI; 
  for (let i = 0; i < 16; i++) { if (K[i] !== cw[i]) { same = false; K[i] = cw[i]; } if (K[16 + i] !== pj[i]) { same = false; K[16 + i] = pj[i]; } }
  if (!same) { SCL.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); SCL.f.setFromProjectionMatrix(SCL.pm); } const cp = camera.position, S = SCL.s;
  for (const e of L) { const o = e.o; let ch = !!o.isInstancedMesh && (o.instanceMatrix.version !== e.iv || o.count !== e.n); if (!ch) { const w = o.matrixWorld.elements, mw = e.mw; for (let i = 0; i < 16; i++) if (w[i] !== mw[i]) { ch = true; break; } } 
    if (ch) scSph(e); else if (same) continue; const C = e.c; if (!(C[3] >= 0)) continue; 
    const d = Math.sqrt((C[0] - cp.x) ** 2 + (C[1] - cp.y) ** 2 + (C[2] - cp.z) ** 2); S.center.set(C[0], C[1], C[2]); S.radius = C[3] * 1.001 + .01 + (e.ink && kI > 0 ? kI * (d + C[3]) * 1.5 : 0); 
    const vis = SCL.f.intersectsSphere(S); if (o.visible !== vis) o.visible = vis; } }
function cullInst(geo, mat, items, opt = {}) { return bsRun(cullInstG(geo, mat, items, opt)); } 
function* cullInstG(geo, mat, items, opt = {}) {  
  mat = inkFor(mat, true); 
  const n = items.length, m = new THREE.InstancedMesh(vaoGeo(geo), mat, n), o = opt.off || { x: 0, y: 0, z: 0 };
  const all = new Float32Array(n * 16), cols = items.length && items[0].c ? new Float32Array(n * 3) : null, sph = new Float32Array(n * 4), tid = new Int32Array(n).fill(-1);
  const cuPut = (it, i) => { it.m.toArray(all, i * 16); m.setMatrixAt(i, it.m); if (cols) { it.c.toArray(cols, i * 3); m.setColorAt(i, it.c); } sph[i * 4] = it.p.x + o.x; sph[i * 4 + 1] = it.p.y + o.y; sph[i * 4 + 2] = it.p.z + o.z; sph[i * 4 + 3] = it.r; if (it.tid != null) tid[i] = it.tid; }; if (BUILD_TSLICE && n > 128) { for (let i = 0; i < n; i++) { cuPut(items[i], i); if ((i & 127) === 127 && bsDue()) yield; } } else items.forEach(cuPut); 
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (m.instanceColor) m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  if (opt.off) m.position.copy(opt.off); if (opt.ud) Object.assign(m.userData, opt.ud);
  const C = CULL_GC ? { m, all, cols, sph, tid, n, far: opt.hideBeyond || 1e9, farA: opt.farA || null,  lead: null, vl: null, nv: 0, fm: null, fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, fd2: opt.lodD ? opt.lodD * opt.lodD : 0 , crown: !!(opt.lod && opt.lod.userData.crown), fpi: undefined, crs: undefined, oo: undefined, occOK: undefined, os: undefined, lp1: undefined, lp2: undefined, lfc: undefined, gsrc: undefined, gpuG: undefined, cc: undefined, gs: undefined, pi: undefined, fsN: undefined, fsF: undefined, lf: undefined, lb: undefined, gq: undefined, gm: undefined } : { m, all, cols, sph, tid, n, far: opt.hideBeyond || 1e9, farA: opt.farA || null,  lead: null, vl: null, nv: 0, fm: null, fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, fd2: opt.lodD ? opt.lodD * opt.lodD : 0 , crown: !!(opt.lod && opt.lod.userData.crown) }; 
  { const P = HS.cull[HS.cull.length - 1], L = P && (P.lead || P); 
    if (L && L.n === n && L.far === C.far && !!L.m.userData.tuft === !!m.userData.tuft) { let same = true; for (let i = 0; i < n * 4 && same; i += 4) same = sph[i] === L.sph[i] && sph[i + 1] === L.sph[i + 1] && sph[i + 2] === L.sph[i + 2] && tid[i >> 2] === L.tid[i >> 2];
      if (same) { for (let i = 3; i < n * 4; i += 4) L.sph[i] = Math.max(L.sph[i], sph[i]); C.lead = L; L.cc = null;  } } }
  if (opt.lod) { const f = new THREE.InstancedMesh(vaoGeo(opt.lod), mat, n); f.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (cols) { f.setColorAt(0, new THREE.Color()); f.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    f.count = 0; f.visible = false; if (opt.off) f.position.copy(opt.off); if (opt.ud) Object.assign(f.userData, opt.ud); C.fm = f; C.fpi = new Int32Array(n).fill(-1); } 
  if (FLY_CROWN_PX && C.crown) { if (C.lead && C.lead.crs) C.crs = C.lead.crs; else { const a = C.crs = new Float32Array(n); for (let i = 0; i < n; i++) { const e = all.subarray(i * 16, i * 16 + 16); a[i] = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); } } } 
  if (TERRAIN_OCC) yield* occInstG(C, geo, opt.lod, o); 
  HS.cull.push(C); HS.add(m); if (C.fm) HS.add(C.fm); if (GROW_GPU && FAR_GROW && MOCK_FIXED_SLOTS && C.far < 1e9 && !C.fm) growOn(C);  if (LOD_FADE && C.fm && MOCK_FIXED_SLOTS) { C.lp1 = lfPool(m, n); C.lp2 = lfPool(C.fm, n); const gt = g => g.drawRange.count !== Infinity ? g.drawRange.count / 3 : (g.index ? g.index.count : g.attributes.position.count) / 3; C.lfc = gt(m.geometry) + gt(C.fm.geometry); }  return m;
}








const TERRAIN_OCC = true;
__SP.OCC = () => ({ NB: 1024, R0: 1.5, LR: Math.log(1.05), K: 0, CW: 3, M: .3, st: 0, go: false, it: null, gi: null, cull: null, u: 0, v: 0, y: 0, b0: 0, b1: 0, dh: 0, HB: null, need: null, needC: null });
__SP.$525059dd = () => { OCC.K = Math.ceil(Math.log(4000 / OCC.R0) / OCC.LR) + 1;
};
__SP._om = () => (new THREE.Matrix4());
__SP._ov = () => (new THREE.Vector3());
const occPA = (x, y) => y >= 0 ? (x >= 0 ? y / (x + y) : 1 - x / (y - x)) : (x < 0 ? 2 - y / (-x - y) : 3 + x / (x - y)); 
function occInst(C, geo, lod, off) { bsRun(occInstG(C, geo, lod, off)); } 
function* occInstG(C, geo, lod, off) { 
  const L = C.lead || C, mt = C.m.material, ok = !C.m.userData.tuft && !mt.transparent && mt.depthTest && mt.depthFunc === THREE.LessEqualDepth && ((mt.isMeshToonMaterial && mt.onBeforeCompile === THREE.Material.prototype.onBeforeCompile) || mt === inkMat || mt === inkMatI); 
  C.oo = [off.x, off.y, off.z]; L.occOK = L.occOK !== false && ok; if (!L.occOK) { L.os = null; return; } const S = L.os || (L.os = new Float32Array(L.n * 4));
  for (const g of lod ? [geo, lod] : [geo]) { if (!g.boundingSphere) g.computeBoundingSphere(); const gs = g.boundingSphere;
    for (let i = 0; i < C.n; i++) { if (BUILD_TSLICE && (i & 127) === 127 && bsDue()) yield; _om.fromArray(C.all, i * 16); _ov.copy(gs.center).applyMatrix4(_om); const x = _ov.x + off.x, y = _ov.y + off.y, z = _ov.z + off.z, r = gs.radius * _om.getMaxScaleOnAxis(), j = i * 4;
      if (!(S[j + 3] > 0)) { S[j] = x; S[j + 1] = y; S[j + 2] = z; S[j + 3] = r; continue; }
      const dx = x - S[j], dy = y - S[j + 1], dz = z - S[j + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), r0 = S[j + 3]; if (d + r <= r0) continue; if (d + r0 <= r) { S[j] = x; S[j + 1] = y; S[j + 2] = z; S[j + 3] = r; continue; }
      const R = (d + r0 + r) / 2, t = (R - r0) / d; S[j] += dx * t; S[j + 1] += dy * t; S[j + 2] += dz * t; S[j + 3] = R * 1.001 + .01; } } }
function* occGridG(grp) { 
  if (!grp) return null; const tiles = []; grp.traverse(o => { if (o.userData.courseTile) tiles.push(o); }); if (!tiles.length) return null;
  for (const t of tiles) { const m = t.material; if (t.parent !== grp || m.transparent || !m.depthWrite || !m.depthTest || m.side !== THREE.FrontSide || m.colorWrite === false) return null; } 
  let U0 = 1e9, U1 = -1e9, V0 = 1e9, V1 = -1e9; const W = [];
  for (const t of tiles) { t.updateMatrix(); const P = t.geometry.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { if (i % 2000 === 1999 || (BUILD_TSLICE && (i & 255) === 255 && occDue())) yield; _ov.fromBufferAttribute(P, i).applyMatrix4(t.matrix); A[i * 3] = _ov.x; A[i * 3 + 1] = _ov.y; A[i * 3 + 2] = -_ov.z; if (_ov.x < U0) U0 = _ov.x; if (_ov.x > U1) U1 = _ov.x; if (-_ov.z < V0) V0 = -_ov.z; if (-_ov.z > V1) V1 = -_ov.z; } W.push(A); yield; }
  const CW = OCC.CW, NU = Math.floor((U1 - U0) / CW), NV = Math.floor((V1 - V0) / CW), cmin = new Float32Array(NU * NV).fill(Infinity), cmax = new Float32Array(NU * NV).fill(-Infinity); yield;
  for (let q = 0; q < tiles.length; q++) { const A = W[q], I = tiles[q].geometry.index.array;
    for (let f = 0; f < I.length; f += 3) { const i0 = I[f] * 3, i1 = I[f + 1] * 3, i2 = I[f + 2] * 3, h0 = Math.min(A[i0 + 1], A[i1 + 1], A[i2 + 1]), h1 = Math.max(A[i0 + 1], A[i1 + 1], A[i2 + 1]);
      const ca = Math.max(0, Math.floor((Math.min(A[i0], A[i1], A[i2]) - U0) / CW)), cb = Math.min(NU - 1, Math.floor((Math.max(A[i0], A[i1], A[i2]) - U0) / CW)), ra = Math.max(0, Math.floor((Math.min(A[i0 + 2], A[i1 + 2], A[i2 + 2]) - V0) / CW)), rb = Math.min(NV - 1, Math.floor((Math.max(A[i0 + 2], A[i1 + 2], A[i2 + 2]) - V0) / CW));
      for (let cj = ra; cj <= rb; cj++) for (let ci = ca; ci <= cb; ci++) { const k = cj * NU + ci; if (h0 < cmin[k]) cmin[k] = h0; if (h1 > cmax[k]) cmax[k] = h1; }
      if (f % 4500 === 4497 || (BUILD_TSLICE && f % 384 === 381 && occDue())) yield; } }
  const T = [], byPos = new Map(); for (const t of tiles) { const k = t.position.x.toFixed(2) + ',' + t.position.z.toFixed(2), w = t.geometry.parameters.width / 2, h = t.geometry.parameters.height / 2; let e = byPos.get(k); 
    if (!e) { e = { u0: t.position.x - w, u1: t.position.x + w, v0: -t.position.z - h, v1: -t.position.z + h, m: [] }; byPos.set(k, e); T.push(e); } e.m.push(t); }
  return { U0, V0, NU, NV, cmin, cmax, T };
}
function occSeams(g) { 
  const DS = OCC.DS || (OCC.DS = new Float32Array(OCC.NB)), NB = OCC.NB, bw = 4 / NB, T = g.T; DS.fill(1e9);
  for (const e of T) { let k = 0; for (let i = 0; i < e.m.length; i++) if (e.m[i].visible) k |= 1 << i; e.k = k; if (!k) return false; } 
  for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) { const A = T[a], B = T[b]; if (A.k === B.k) continue; let x0, x1, y0, y1;
    if (Math.abs(A.u1 - B.u0) < .05 || Math.abs(B.u1 - A.u0) < .05) { x0 = x1 = Math.abs(A.u1 - B.u0) < .05 ? A.u1 : A.u0; y0 = Math.max(A.v0, B.v0); y1 = Math.min(A.v1, B.v1); }
    else if (Math.abs(A.v1 - B.v0) < .05 || Math.abs(B.v1 - A.v0) < .05) { y0 = y1 = Math.abs(A.v1 - B.v0) < .05 ? A.v1 : A.v0; x0 = Math.max(A.u0, B.u0); x1 = Math.min(A.u1, B.u1); } else continue;
    if (y1 < y0 - .05 || x1 < x0 - .05) continue; x0 -= OCC.u + .1; x1 -= OCC.u - .1; y0 -= OCC.v + .1; y1 -= OCC.v - .1; 
    const ex = x0 > 0 ? x0 : x1 < 0 ? -x1 : 0, ey = y0 > 0 ? y0 : y1 < 0 ? -y1 : 0, dm = Math.sqrt(ex * ex + ey * ey); if (dm < 1) return false; 
    const pc = occPA((x0 + x1) / 2, (y0 + y1) / 2); let lo = 9, hi = -9; for (const [px, py] of [[x0, y0], [x1, y1]]) { let d = occPA(px, py) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d; }
    for (let q = Math.floor((pc + lo) / bw); q <= Math.floor((pc + hi) / bw); q++) { const bb = ((q % NB) + NB) % NB; if (dm < DS[bb]) DS[bb] = dm; } }
  return true;
}
function occSpan(x, y, z, r) {  const du = x - OCC.u, dv = -z - OCC.v, dh2 = du * du + dv * dv; if (dh2 <= (r + .5) * (r + .5)) return false;
  const dh = Math.sqrt(dh2), s = r / dh, c = Math.sqrt(1 - s * s), pc = occPA(du, dv); let p1 = occPA(du * c - dv * s, dv * c + du * s) - pc, p2 = occPA(du * c + dv * s, dv * c - du * s) - pc;
  if (p1 > 2) p1 -= 4; else if (p1 < -2) p1 += 4; if (p2 > 2) p2 -= 4; else if (p2 < -2) p2 += 4; const bw = 4 / OCC.NB; OCC.b0 = Math.floor((pc + Math.min(p1, p2)) / bw); OCC.b1 = Math.floor((pc + Math.max(p1, p2)) / bw); OCC.dh = dh; return true; }
function occHid(S, j) { 
  const r = S[j + 3]; if (!occSpan(S[j], S[j + 1], S[j + 2], r)) return false; const dh = OCC.dh, dy = S[j + 1] - OCC.y, d2 = dh * dh + dy * dy - r * r; if (d2 <= 0) return false;
  const ta = dy / dh, tb = r / Math.sqrt(d2), den = 1 - ta * tb; if (den <= 0) return false; const te = (ta + tb) / den, dn = dh - r - .5; if (dn < OCC.R0) return false; 
  const NB = OCC.NB, K = OCC.K, HB = OCC.HB, k = Math.min(K - 1, Math.floor(Math.log(dn / OCC.R0) / OCC.LR)); for (let b = OCC.b0; b <= OCC.b1; b++) { const bb = ((b % NB) + NB) % NB; if (!(HB[bb * K + k] > te)) return false; } return true; }
function* occHorizonG(g) { 
  const cp = camera.position, cu = cp.x, cv = -cp.z, cy = cp.y, CW = OCC.CW, NB = OCC.NB, K = OCC.K, NU = g.NU, NV = g.NV, grp = CULL[0].m.parent;
  if (!grp || grp.parent !== scene || grp.position.lengthSq() || grp.quaternion.w !== 1 || grp.scale.x !== 1 || grp.scale.y !== 1 || grp.scale.z !== 1) return false; for (const C of CULL) if (C.m.parent !== grp || (C.oo && (C.m.position.x !== C.oo[0] || C.m.position.y !== C.oo[1] || C.m.position.z !== C.oo[2])) || C.m.quaternion.w !== 1 || C.m.scale.x !== 1 || C.m.scale.y !== 1 || C.m.scale.z !== 1) return false; 
  const ci0 = Math.floor((cu - g.U0) / CW), cj0 = Math.floor((cv - g.V0) / CW); if (!(ci0 >= 1 && cj0 >= 1 && ci0 <= NU - 2 && cj0 <= NV - 2)) return false; 
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (!(cy > g.cmax[(cj0 + dj) * NU + ci0 + di] + .05)) return false; 
  OCC.u = cu; OCC.v = cv; OCC.y = cy; const need = OCC.need || (OCC.need = new Uint8Array(NB)), needC = OCC.needC || (OCC.needC = new Int32Array(NB + 1)), HB = OCC.HB || (OCC.HB = new Float32Array(NB * K)); need.fill(0); let nn = 0;
  let nq = 0; for (const C of CULL) { if (C.lead || !C.os || !C.vl) continue; const S = C.os; for (let q = 0; q < C.nv; q++) { if (++nq % 1000 === 0 || (BUILD_TSLICE && (nq & 127) === 0 && occDue())) yield; const j = C.vl[q] * 4; if (!occSpan(S[j], S[j + 1], S[j + 2], S[j + 3])) continue; for (let b = OCC.b0; b <= OCC.b1; b++) { const bb = ((b % NB) + NB) % NB; if (!need[bb]) { need[bb] = 1; nn++; } } } }
  if (!nn || !occSeams(g)) return false; const DS = OCC.DS; needC[0] = 0; for (let b = 0; b < NB; b++) needC[b + 1] = needC[b] + need[b]; HB.fill(-1e9); const bw = 4 / NB, cmin = g.cmin; yield;
  for (let cj = 0; cj < NV; cj++) { const y0 = g.V0 + cj * CW - cv, y1 = y0 + CW, ey = y0 > 0 ? y0 : y1 < 0 ? -y1 : 0;
    for (let ci = 0; ci < NU; ci++) { const h = cmin[cj * NU + ci]; if (!(h < 1e9)) continue; const x0 = g.U0 + ci * CW - cu, x1 = x0 + CW, ex = x0 > 0 ? x0 : x1 < 0 ? -x1 : 0, tn2 = ex * ex + ey * ey; if (tn2 < 1) continue;
      const pc = occPA(x0 + CW / 2, y0 + CW / 2); let lo = 9, hi = -9, d;
      d = occPA(x0, y0) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x1, y0) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x0, y1) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      d = occPA(x1, y1) - pc; if (d > 2) d -= 4; else if (d < -2) d += 4; if (d < lo) lo = d; if (d > hi) hi = d;
      const bs = Math.ceil((pc + lo) / bw), be = Math.floor((pc + hi) / bw) - 1; if (be < bs) continue; 
      let any = false; if (bs >= 0 && be < NB) any = needC[be + 1] > needC[bs]; else for (let b = bs; b <= be && !any; b++) any = need[((b % NB) + NB) % NB] === 1; if (!any) continue;
      const tf = Math.sqrt(Math.max(x0 * x0, x1 * x1) + Math.max(y0 * y0, y1 * y1)), hl = h - OCC.M - cy, sl = hl / (hl < 0 ? Math.sqrt(tn2) : tf); 
      let kf = Math.ceil(Math.log(tf / OCC.R0) / OCC.LR); if (kf < 0) kf = 0; if (kf >= K) continue;
      for (let b = bs; b <= be; b++) { const bb = b < 0 ? b + NB : b >= NB ? b - NB : b; if (!need[bb] || tf > DS[bb]) continue; const q = bb * K + kf; if (sl > HB[q]) HB[q] = sl; } }
    if (cj % 4 === 3 || (BUILD_TSLICE && occDue())) yield; }
  for (let b = 0; b < NB; b++) { if (b % 128 === 127 || (BUILD_TSLICE && (b & 15) === 15 && occDue())) yield; if (!need[b]) continue; let m = -1e9; for (let k = 0; k < K; k++) { const q = b * K + k; if (HB[q] > m) m = HB[q]; HB[q] = m; } }
  return true;
}
function occTick() { 
  if (OCC.go) { OCC.go = false; return true; } if (OCC.st >= 2) return false; if (OCC.cull !== CULL) { OCC.cull = CULL; OCC.gi = null; OCC.it = null; OCC.st = 0; }
  const t0 = performance.now();  OCC.t0 = t0; 
  while (!CULL.occG) { if (!OCC.gi) OCC.gi = occGridG(CULL.length && CULL[0].m.parent); const r = OCC.gi.next(); if (r.done) { CULL.occG = r.value || 'none'; OCC.gi = null; } else if (performance.now() - t0 > 2) return false; }
  if (CULL.occG === 'none') { OCC.st = 3; return false; }
  for (;;) { if (!OCC.it) OCC.it = occHorizonG(CULL.occG); const r = OCC.it.next(); if (r.done) { OCC.it = null; OCC.st = r.value ? 2 : 3; OCC.go = OCC.st === 2; return false; } if (performance.now() - t0 > 2) return false; }
}
const HOME_FULL = true; 
const FAR_CROWN = 'fly'; 
const FAR_TRUNK = true; 
const AZ_INK_CUT = 200; 
const INTRO_NO_SNAP = true; 
const HOME_PR = 1.5;    
const OSL_HASH_FIX = true; 
const WAY_UNDER = 4; 
const GROUND_SKIRT = false; 
const OB_SPLIT2 = 4; 
const GROUND_MORPH = { band: 20 }; 
const GROUND_LOD = 120; 
const FAR_DEFAULT = true; 
const AZALEA_FAR = true; 
const SAY_DODGE = true; 
const ROUND_HOME_DIRECT = true; 
const FAR_ALWAYS = true; 
const FAR_CROWN7 = true; 


__SP.FARLOD = () => ({ on: FAR_ALWAYS || !!store.get('farSimple', FAR_DEFAULT), d2: 120 * 120, noteT: 0 }); 
__SP.$c4772591 = () => { $('#perf').addEventListener('click', () => { if (FAR_ALWAYS) return; FARLOD.on = !FARLOD.on; store.set('farSimple', FARLOD.on); _ck.fill(NaN); FARLOD.noteT = performance.now() + 1500; $('#perf').textContent = FARLOD.on ? 'far trees: simple' : 'far trees: full'; });
};
const FAR_GROW = true; 
const FLY_FAR = 2.5; 
const GROW_GPU = true; 
const FADE_K = { value: 1 }; 
const GHOST_LINE = { near: 45 };
__SP._gho = () => (new Set());
__SP.GHOST_MAT = () => (new THREE.MeshBasicMaterial({ color: 0x2f6b28, transparent: true, opacity: .28, depthWrite: false }));
__SP.$e90177c3 = () => { SHARED.add(GHOST_MAT);
}; 
const GHOST_GROW = true; 
const FLY_NO_HIDE = true; 
const CULL_ZOOM = true; 
__SP._cz = () => (new Float64Array(26));
let _czT = null;
function cullZoomOnly(same, save) { 
  const e = camera.matrixWorld.elements, b = ball.position; let v; if (CULL_GC) { v = CZV; v[0] = b.x; v[1] = b.y; v[2] = b.z; v[3] = updateCull.gk || 0; v[4] = G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3; v[5] = G.aimT; v[6] = FLY.on ? 1 : 0; v[7] = MENU.on ? 1 : 0; } else v = [b.x, b.y, b.z, updateCull.gk || 0, G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3, G.aimT, FLY.on ? 1 : 0, MENU.on ? 1 : 0]; 
  if (save) { for (let i = 12; i < 15; i++) _cz[i] = e[i]; for (let i = 0; i < 8; i++) _cz[16 + i] = v[i]; _czT = PLAN_TREE; _cz[25] = 1; return false; }
  if (same || !_cz[25] || _czT !== PLAN_TREE || G.view !== 'swing' || FLY.on || MENU.on) return false;
  for (let i = 12; i < 15; i++) if (_cz[i] !== e[i]) return false; for (let i = 3; i < 8; i++) if (_cz[16 + i] !== v[i]) return false; const bx = v[0] - _cz[16], by = v[1] - _cz[17], bz = v[2] - _cz[18]; return bx * bx + by * by + bz * bz <= 1e-4; } 





const CULL_CELLS = true;
const CULL_GC = true; 
const LFX = new Float64Array(6);  const CZV = new Float64Array(8);  const UCX = new Float64Array(4); 



const CULL_HOIST = true;


const EMPTY_SKIP = true;
function geoEmpty(g) { const ix = g.index, p = g.attributes.position; return (ix ? ix.count === 0 : !p || p.count === 0) || g.drawRange.count === 0; } 



const CELL_NUMKEY = true;
const CULL_INSIDE = true; 
const LF_NOALLOC = true;
 const LF_LD = [0, 2, 1];
const CULL_LIST = true; 
function cullIter(C, RJ) { 
  const cc = C.cc; if (!cc.cs) { const k = cc.k, of = cc.of, n = C.n, cs = new Int32Array(k + 1), ci = new Int32Array(n); for (let i = 0; i < n; i++) cs[of[i] + 1]++; for (let c = 0; c < k; c++) cs[c + 1] += cs[c]; const w = cs.slice(0, k); for (let i = 0; i < n; i++) ci[w[of[i]]++] = i; cc.cs = cs; cc.ci = ci; cc.it = new Int32Array(n); } 
  const cs = cc.cs, ci = cc.ci, it = cc.it; let m = 0; for (let c = 0; c < cc.k; c++) { if (RJ[c]) continue; for (let q = cs[c], e = cs[c + 1]; q < e; q++) it[m++] = ci[q]; } cc.itn = m; return it; }
function cullOrd(C, V, nv) { 
  const cc = C.cc, W = cc.bw || (cc.bw = new Int32Array((C.n + 31) >> 5)); for (let q = 0; q < nv; q++) { const i = V[q]; W[i >> 5] |= 1 << (i & 31); }
  let k = 0; for (let w = 0; w < W.length; w++) { let b = W[w]; if (!b) continue; W[w] = 0; const o = w << 5; while (b) { const t = b & -b; V[k++] = o + 31 - Math.clz32(t); b ^= t; } } }
const READ_HID = true; 
function cullCells(C) { 
  const n = C.n, S = C.sph, CS = 28, key = new Map(), of = new Int32Array(n); let k = 0;
  for (let i = 0; i < n; i++) { const j = i * 4, cu = Math.floor(S[j] / CS), cw = Math.floor(S[j + 2] / CS), q = CELL_NUMKEY && Math.abs(cu) < 1e6 && Math.abs(cw) < 1e6 ? cu * 4194304 + cw : cu + ',' + cw; let c = key.get(q); if (c === undefined) { c = k++; key.set(q, c); } of[i] = c; } 
  const cen = new Float64Array(k * 3), cnt = new Int32Array(k); for (let i = 0; i < n; i++) { const j = i * 4, c = of[i] * 3; cen[c] += S[j]; cen[c + 1] += S[j + 1]; cen[c + 2] += S[j + 2]; cnt[of[i]]++; }
  for (let c = 0; c < k; c++) { cen[c * 3] /= cnt[c]; cen[c * 3 + 1] /= cnt[c]; cen[c * 3 + 2] /= cnt[c]; }
  const R = new Float64Array(k), D = new Float64Array(k), rm = new Float64Array(k); 
  for (let i = 0; i < n; i++) { const j = i * 4, c = of[i], dx = S[j] - cen[c * 3], dy = S[j + 1] - cen[c * 3 + 1], dz = S[j + 2] - cen[c * 3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), r = S[j + 3]; if (d + r > R[c]) R[c] = d + r; if (d > D[c]) D[c] = d; if (r > rm[c]) rm[c] = r; }
  for (let c = 0; c < k; c++) { R[c] = R[c] * 1.001 + .05; D[c] = D[c] * 1.001 + .05; rm[c] = rm[c] * 1.001 + .05; } 
  C.cc = { k, of, cen, R, D, rm, rej: new Uint8Array(k), ins: new Uint8Array(k) }; return C.cc; } 
const HOME_BAND_CULL = { px: 10, safe: 1000, retry: 250 }; 
const HBC = { on: false, yT: 0, yB: 0, p: new Float32Array(8), key: 0, n: 0 }; 
function hbPlanes(e) {  const P = HBC.p; for (let k = 0; k < 2; k++) { const n = k ? HBC.yB : HBC.yT, a = e[1] - n * e[3], b = e[5] - n * e[7], c = e[9] - n * e[11], d = e[13] - n * e[15], l = Math.sqrt(a * a + b * b + c * c) || 1; P[k * 4] = a / l; P[k * 4 + 1] = b / l; P[k * 4 + 2] = c / l; P[k * 4 + 3] = d / l; } }
function hbIn(x, y, z, r) { const P = HBC.p; return P[0] * x + P[1] * y + P[2] * z + P[3] < -r && P[4] * x + P[5] * y + P[6] * z + P[7] > r; } 
function cullCellsRej(C, cx, cy, cz, fm) { 
  if (C.n < 48) return null; let cc = C.cc; 
  if (!cc) cc = cullCells(C); const { k, cen, R, D, rm, rej } = cc, ins = cc.ins, PLi = CULL_INSIDE && CULL_FAST && ins ? _cPL : null, far = C.far < 1e9 ? C.far * fm : 0; let any = 0;
  for (let c = 0; c < k; c++) { const x = cen[c * 3], y = cen[c * 3 + 1], z = cen[c * 3 + 2]; let r = 0;
    if (far) { const dx = x - cx, dy = y - cy, dz = z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d - D[c] > far + rm[c]) r = 1; }
    if (!r) { _csp.center.set(x, y, z); _csp.radius = R[c]; if (!_cf.intersectsSphere(_csp)) r = 1; }
    if (!r && HBC.on && hbIn(x, y, z, R[c])) r = 1; 
    if (PLi) { let a = r ? 0 : 1; if (a) { const rc = R[c]; for (let p = 0; p < 24; p += 4) if (PLi[p] * x + PLi[p + 1] * y + PLi[p + 2] * z + PLi[p + 3] < rc) { a = 0; break; } } ins[c] = a; } 
    rej[c] = r; any |= r; }
  return any ? rej : null; }
const INST_RANGE = true; 
function instR(a, lo, hi, w) { const u = a.updateRange; let o = lo * w, e = (hi + 1) * w; if (u.count !== -1 && a._pv === a.version) { o = Math.min(o, u.offset); e = Math.max(e, u.offset + u.count); } u.offset = o; u.count = e - o; a.needsUpdate = true; a._pv = a.version; } 

const MOCK_HYPOT_SQRT = true; 
const MOCK_FIXED_SLOTS = true; 
__SP.mkHyp2 = () => (MOCK_HYPOT_SQRT ? (a, b) => Math.sqrt(a * a + b * b) : Math.hypot);
__SP.mkHyp3 = () => (MOCK_HYPOT_SQRT ? (a, b, c) => Math.sqrt(a * a + b * b + c * c) : Math.hypot); 
const LOD_FADE = { ms: 300, hy: 4, cut: 20, px: 4, room: .97 }; 
const FLY_FAR_EASE = true; 
const LOD_CAP = { hunt: 363e3, augusta: 473e3, osler: 245e3, riviera: 473e3, pinevalley: 271e3, countydown: 473e3, top: 473e3 }; 
const FLY_LOD = { max: 240, up: 1.2, dn: 8, hold: 60, k: .9 }; 

const FLY_CROWN_EASE = true; 
const LF_BLK = true; 
const FLYLOD = { d: 0, wait: 0 }; 
function lodCap() { return Math.min(LOD_CAP.top, LOD_CAP[CID] || LOD_CAP.top); }
function lodTick(tri) { if (!tri) return; if (LOD_FADE) { const H = LFQ.th, o = H[LFQ.ti % 6]; H[LFQ.ti++ % 6] = tri; const pred = tri + (o && tri > o ? (tri - o) * 3 : 0); LFQ.bud = lodCap() * LOD_FADE.room - pred; LFQ.room = LFQ.bud > 0; } if (FLY_LOD) flyLodTick(tri); } 
function flyLodTick(tri) { if (!FLY_LOD || !tri) return; const b = Math.sqrt(FARLOD.d2); if (!FLY.on || MENU.on) { FLYLOD.d = b; FLYLOD.wait = 0; return; } if (FLYLOD.d < b) FLYLOD.d = b;
  const cap = lodCap() * FLY_LOD.k; if (tri > cap) { FLYLOD.d = Math.max(b, FLYLOD.d - Math.max(FLY_LOD.dn, (FLYLOD.d - b) * .3)); FLYLOD.wait = FLY_LOD.hold; } else if (FLYLOD.wait > 0) FLYLOD.wait--; else if (tri < cap * .94 && FLY.orbK < .5) FLYLOD.d = Math.min(FLY_LOD.max, FLYLOD.d + FLY_LOD.up); }  
__SP.LFQ = () => ({ now: 0, live: 0, cut: false, cp: null, pk: 1, pass: 0, room: true, sl: 0, bud: 1e9, th: new Float64Array(6), ti: 0 }); 
const LF_VS = 'attribute float aFade;\nvarying float vFade;', LF_FS = 'varying float vFade;\nfloat lfB(vec2 p) { p = floor(mod(p, 4.0)); vec2 h = floor(p * 0.5), l = p - 2.0 * h; return (4.0 * mod(2.0 * l.x + 3.0 * l.y, 4.0) + mod(2.0 * h.x + 3.0 * h.y, 4.0) + 0.5) / 16.0; }';
const GROW_CAM = true; 
const GCU = { u: null }; function gcU() { return GCU.u || (GCU.u = { value: new THREE.Vector3() }); } 
function growMat(src) { 
  const H = HS.cull, M = H.grm || (H.grm = new Map()), k = M.get(src); if (k) return k; if (src.isRawShaderMaterial) return null;
  const m = src.clone(); if (src.uniforms) m.uniforms = src.uniforms;  const ob = src.onBeforeCompile, sk = src.customProgramCacheKey ? src.customProgramCacheKey() : '';
  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.uniforms.uGrowK = FADE_K; if (GROW_CAM) sh.uniforms.uGrowCam = gcU();  const v = sh.vertexShader, i = v.indexOf('void main() {'); if (i < 0 || v.indexOf('void main() {', i + 1) >= 0) { console.error('GROW_GPU: no main'); return; }
    sh.vertexShader = v.slice(0, i) + 'attribute vec4 aGc;\nattribute float aGf;\nuniform float uGrowK;\n' + (GROW_CAM ? 'uniform vec3 uGrowCam;\n' : '') + 'void main() {\n#ifdef USE_INSTANCING\nmat4 gIM = instanceMatrix;\n{ float gd = length(aGc.xyz - ' + (GROW_CAM ? 'uGrowCam' : 'cameraPosition') + '), gfr = aGf * uGrowK + aGc.w, gt = clamp((gfr - gd) / max(20.0, aGf * .2), 0.0, 1.0), gk = gt * gt * (3.0 - 2.0 * gt); gIM[0].xyz *= gk; gIM[1].xyz *= gk; gIM[2].xyz *= gk; }\n#define instanceMatrix gIM\n#endif' + v.slice(i + 13); };
  m.customProgramCacheKey = () => 'grow|' + sk; M.set(src, m); return m; }
function growOn(C) { 
  const m = C.m, g = m.geometry; if (!g.__src) return; const gm = growMat(m.material); if (!gm) return; C.gsrc = m.material; m.material = gm; 
  g.setAttribute('aGc', new THREE.InstancedBufferAttribute(new Float32Array(C.n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aGf', new THREE.InstancedBufferAttribute(new Float32Array(C.n), 1).setUsage(THREE.DynamicDrawUsage)); C.gpuG = true; }
function lfMat(src) { 
  const M = CULL_BUILD_LFM(), k = M.get(src); if (k) return k; const m = src.clone(), ob = src.onBeforeCompile, tag = 'lodfade' + (ob === THREE.Material.prototype.onBeforeCompile ? '' : ob.toString().length + ':' + ob.toString().slice(-80));
  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + LF_VS).replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LF_FS).replace('void main() {', 'void main() {\n{ float lfb = lfB(gl_FragCoord.xy); if (vFade < 1.5) { if (lfb >= vFade) discard; } else if (lfb < vFade - 2.0) discard; }'); };
  m.customProgramCacheKey = () => tag; M.set(src, m); return m; }
function CULL_BUILD_LFM() { const H = HS.cull; return H.lfm || (H.lfm = new Map()); }
function lfPool(mesh, n) { 
  const g = mesh.geometry.__src || mesh.geometry;  if (geoEmpty(g)) return null; const H = HS.cull, P = H.lfp || (H.lfp = new Map()), o = mesh.position, col = !!mesh.instanceColor, key = g.uuid + '|' + mesh.material.uuid + '|' + (col ? 1 : 0) + '|' + o.x + ',' + o.y + ',' + o.z + '|' + mesh.renderOrder;
  let p = P.get(key); const cap = (p ? p.cap : 0) + n; if (p && p.m) { p.m.parent.remove(p.m); p.m.dispose(); }
  if (!p) { p = { q: [], cap: 0, m: null, src: mesh, col, qn: 0, qc: [], qi: null, qf: null }; P.set(key, p); }
  { const qi = new Int32Array(cap), qf = new Float64Array(cap); if (p.qi) { qi.set(p.qi); qf.set(p.qf); } p.qi = qi; p.qf = qf; } 
  const gw = new THREE.BufferGeometry(); for (const k in g.attributes) gw.setAttribute(k, g.attributes[k]); if (g.index) gw.setIndex(g.index); gw.setAttribute('aFade', new THREE.InstancedBufferAttribute(new Float32Array(cap), 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.InstancedMesh(gw, lfMat(mesh.material), cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (col) { m.setColorAt(0, new THREE.Color()); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  m.count = 0; m.visible = false; m.frustumCulled = false; m.renderOrder = mesh.renderOrder; m.position.copy(o); m.userData.lodFade = true; HS.add(m); p.m = m; p.cap = cap; return p; }
function lfOf(C) { 
  return C.lf || (C.lf = { s: new Uint8Array(C.n), v: new Int32Array(C.n).fill(-9), t0: new Float64Array(C.n), fr: new Uint8Array(C.n), to: new Uint8Array(C.n), ep: 0, fd: 0, fc: 0 }); }
const SHOT_LOD = { hold: true, stick: true }; 
function lfPick(C, L, i, F, S, cx, cy, cz, FD2) { 
  if (CULL_GC) { cx = LFX[0]; cy = LFX[1]; cz = LFX[2]; FD2 = LFX[3]; }  const LD = LF_NOALLOC ? LF_LD : [0, 2, 1]; let tgt = 1; const L0 = C.lead || C, blk = L0.lb && L0.lb[i] === LFQ.pass;  const was = L.v[i] === L.ep - 1 && !LFQ.cut; L.v[i] = L.ep;
  if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz), fc = L.fc, h = LF_NOALLOC ? LFQ.hy : FLY.on ? LOD_FADE.hy : 0;
    tgt = d * d <= FD2 ? 1 : d <= fc ? 2 : 0; if (was && LD[tgt] < LD[L.s[i]]) tgt = d <= Math.sqrt(FD2) + h ? 1 : d <= fc + h ? 2 : 0; if (LFQ.sl && was) { if (tgt === 1 && L.s[i] === 2 && LFQ.sl === 2) tgt = 2; else if (tgt === 2 && L.s[i] === 1 && SHOT_LOD.stick && LFQ.room) tgt = 1; }  }
  if (blk) tgt = 0; 
  if (!was || (!L.t0[i] && tgt !== L.s[i] && (!LFQ.room || S[i * 4 + 3] * LFQ.pk < LOD_FADE.px * Math.sqrt((S[i * 4] - cx) ** 2 + (S[i * 4 + 1] - cy) ** 2 + (S[i * 4 + 2] - cz) ** 2)))) { L.s[i] = tgt; L.t0[i] = 0; return tgt; } 
  const now = LFQ.now, T = LOD_FADE.ms;
  if (L.t0[i]) { if (tgt !== L.to[i]) { if (tgt === L.fr[i]) { L.fr[i] = L.to[i]; L.t0[i] = now - Math.max(0, T - (now - L.t0[i])); } else { L.fr[i] = L.to[i]; L.t0[i] = now; } L.to[i] = tgt; L.s[i] = tgt; } 
    const f = (now - L.t0[i]) / T; if (f >= 1) { L.t0[i] = 0; return tgt; } if (CULL_GC) LFX[4] = f; lfQ(C, i, L.fr[i], L.to[i], f); return 0; }
  if (tgt === L.s[i]) return tgt;
  const lfc = CULL_GC ? LFX[5] : C.lfc; if (LFQ.bud < lfc) { L.s[i] = tgt; return tgt; } LFQ.bud -= lfc;  
  L.fr[i] = L.s[i]; L.to[i] = tgt; L.s[i] = tgt; L.t0[i] = now || 1e-6; if (CULL_GC) LFX[4] = 0; lfQ(C, i, L.fr[i], tgt, 0); return 0; }
function lfQ(C, i, fr, to, f) { LFQ.live++; const a = fr === 1 ? C.lp1 : fr === 2 ? C.lp2 : null, b = to === 1 ? C.lp1 : to === 2 ? C.lp2 : null; if (CULL_GC) { f = LFX[4]; if (a) { const k = a.qn++; if (k < a.cap) { a.qc[k] = C; a.qi[k] = i; a.qf[k] = 2 + f; } } if (b) { const k = b.qn++; if (k < b.cap) { b.qc[k] = C; b.qi[k] = i; b.qf[k] = f; } } return; }  if (a) a.q.push(C, i, 2 + f); if (b) b.q.push(C, i, f); } 
function lfFlush() { 
  const P = CULL.lfp; if (!P) return; for (const p of P.values()) { const m = p.m, q = p.q, n = Math.min(CULL_GC ? p.qn : q.length / 3, p.cap); if (!n && !m.count) { q.length = 0; p.qn = 0; continue; }
    const im = m.instanceMatrix.array, ic = p.col ? m.instanceColor.array : null, af = m.geometry.attributes.aFade;
    for (let k = 0; k < n; k++) { const C = CULL_GC ? p.qc[k] : q[k * 3], i = CULL_GC ? p.qi[k] : q[k * 3 + 1], A = C.all, s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic && C.cols) { ic[k * 3] = C.cols[i * 3]; ic[k * 3 + 1] = C.cols[i * 3 + 1]; ic[k * 3 + 2] = C.cols[i * 3 + 2]; } af.array[k] = CULL_GC ? p.qf[k] : q[k * 3 + 2]; }
    m.count = n; m.visible = n > 0; if (n) { const u = m.instanceMatrix.updateRange; u.offset = 0; u.count = n * 16; m.instanceMatrix.needsUpdate = true; af.updateRange.offset = 0; af.updateRange.count = n; af.needsUpdate = true; if (ic) { m.instanceColor.updateRange.offset = 0; m.instanceColor.updateRange.count = n * 3; m.instanceColor.needsUpdate = true; } }
    q.length = 0; p.qn = 0; } }
const PLAY_FAR = 2.2; 
function flyFarK() { const P = MENU.on ? 1 : PLAY_FAR; return FLY_FAR > 1 && FLY.on ? (FLY_FAR_EASE ? P + (FLY_FAR - P) * (1 - FLY.homeK) : FLY_FAR) : P; } 
const TRI_MERGE = { crowns: false, trunks: true, mounds: false }; 
const FLY_CROWN_PX = 24; 
const FCQ = { on: false, kk: 0 }; 
function fcD2(C, i, FD2) { const d = C.crs[i] * FCQ.kk; return d * d > FD2 ? d * d : FD2; } 
const CULL_VH = true; 
const CVH = { h: -1 }; function cullVH() { if (!CULL_VH) return innerHeight; if (CVH.h < 0) { CVH.h = innerHeight; addEventListener('resize', () => { CVH.h = innerHeight; }); } return CVH.h; } 
function updateCull() {
  let ha = 0, hb = 0, hc = 0; 
  if (GROUND_LOD && HS && HS.ud && HS.ud.gtiles) { const cp = camera.position; for (const T of HS.ud.gtiles) { const d = cp.distanceTo(T.c) - T.r, far = d > GROUND_LOD + (GROUND_MORPH ? GROUND_MORPH.band : 0); if (T.coarse.visible !== far) { T.coarse.visible = far; T.fine.visible = !far; } if (GROUND_MORPH) T.m = far ? 0 : clamp((GROUND_LOD + GROUND_MORPH.band - d) / GROUND_MORPH.band, 0, 1); } } 
  if (HS && HS.ud && HS.ud.cdFine) cdFineCull(HS.ud.cdFine, camera.position); 
  { const fk = flyFarK(); if (FADE_K.value !== fk) FADE_K.value = fk; } 
  camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; let same = true;
  if (GROW_CAM) gcU().value.setFromMatrixPosition(camera.matrixWorld); 
  for (let i = 0; i < 16; i++) if (_ck[i] !== e[i]) { same = false; _ck[i] = e[i]; }
  if (_ck[16] !== camera.projectionMatrix.elements[5]) { same = false; _ck[16] = camera.projectionMatrix.elements[5]; }
  if (_cb.distanceToSquared(ball.position) > 1e-4) { same = false; _cb.copy(ball.position); }
  if (_cPT !== PLAN_TREE) { same = false; _cPT = PLAN_TREE; }
  if (GHOST_LINE) { const a = trPts[TR.segs], b = trPts[TR.segs >> 1], k = a.x + a.y * 3.1 + a.z * 7.3 + b.x * 11.7 + b.y * 13.9 + b.z * 17.3 + (tracer.visible ? 1e6 : 0) + (G.view === 'aim' ? 2e6 : 0); if (updateCull.gk !== k) { same = false; updateCull.gk = k; } } 
  if (FAR_CROWN === 'fly' && updateCull.fly !== FLY.on) { same = false; updateCull.fly = FLY.on; } if (HOME_FULL && updateCull.menu !== MENU.on) { same = false; updateCull.menu = MENU.on; }  
  if (LOD_FADE && LFQ.live) same = false; if ((FLY_LOD || FLY_CROWN_EASE) && FLY.on && (updateCull.fld !== FLYLOD.d || updateCull.fhk !== FLY.homeK || updateCull.fok !== FLY.orbK)) { same = false; updateCull.fld = FLYLOD.d; updateCull.fhk = FLY.homeK; updateCull.fok = FLY.orbK; }  if (FLY_FAR_EASE && updateCull.fk !== flyFarK()) { same = false; updateCull.fk = flyFarK(); } 
  if (HOME_BAND_CULL && updateCull.hb !== HBC.key) { same = false; updateCull.hb = HBC.key; } 
  if (STATIC_CULL) scPass(); 
  const zoomOnly = CULL_ZOOM && cullZoomOnly(same, false); 
  if (same) { if (!(TERRAIN_OCC && occTick())) return; } else if (TERRAIN_OCC && !zoomOnly) { OCC.st = 0; OCC.it = null; OCC.go = false; }  if (CULL_ZOOM && !zoomOnly) cullZoomOnly(same, true);  
  if (!zoomOnly) {  
    let _cEL = null;  if (!CULL_GC || _blk.size) _blk.clear(); const cx0 = camera.position.x, cy0 = camera.position.y, cz0 = camera.position.z, bx = ball.position.x, by = ball.position.y, bz = ball.position.z, dx = bx - cx0, dz = bz - cz0, L2 = dx * dx + dz * dz || 1e-6;
    const line = G.view !== 'aim' || G.aimT < .5, aimKeep = AIM_TREES_KEEP === true && !line; 
    if (!MENU.on) for (let i = 0; i < TREES.length; i++) { const t = TREES[i], tx = t.u, tz = -t.v; if (Math.abs(tx - cx0) > 70 && Math.abs(tx - bx) > 70) continue;
      const top = (t.gy ?? (t.gy = groundHeight(t.u, t.v))) + t.h; 
      if (t !== PLAN_TREE && cy0 < top + 4 && (CULL_GC && MOCK_HYPOT_SQRT ? (ha = tx - cx0, hb = tz - cz0, Math.sqrt(ha * ha + hb * hb)) : mkHyp2(tx - cx0, tz - cz0)) < (TREE_UNSTICK ? (CULL_GC ? t.ext ?? treeExt(t) : treeExt(t)) : t.r) + 1.5 && (!aimKeep || crownAt(t, cx0, -cz0, cy0, 1.2))) { _blk.add(i); continue; }
      if (TREE_UNSTICK && t === PLAN_TREE && crownAt(t, cx0, -cz0, cy0, 1.2)) { _blk.add(i); continue; }  
      if (AIM_TREES && !MENU.on && G.view !== 'flight' && !aimKeep && !(FLY_NO_HIDE && FLY.on)) { 
        let hit = false; const EL = CULL_HOIST ? (_cEL || (_cEL = (() => { const tg = !line && !AIM_TREES_KEEP ? targetUV() : null; return tg ? [[bx, by, bz, 1], [tg.u, groundHeight(tg.u, tg.v), -tg.v, 0]] : [[bx, by, bz, 1]]; })())) : null;  const tg = EL ? null : !line && !AIM_TREES_KEEP ? targetUV() : null; 
        for (const e of EL || (tg ? [[bx, by, bz, 1], [tg.u, groundHeight(tg.u, tg.v), -tg.v, 0]] : [[bx, by, bz, 1]])) { if (hit) break; if (!e[3] && t === PLAN_TREE) continue; 
          const sx = e[0] - cx0, sz = e[2] - cz0, l2 = sx * sx + sz * sz || 1e-6, kk = (CULL_GC ? (hc = ((tx - cx0) * sx + (tz - cz0) * sz) / l2, Math.max(0, Math.min(1, hc))) : clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1)); if ((CULL_GC && MOCK_HYPOT_SQRT ? (ha = cx0 + sx * kk - tx, hb = cz0 + sz * kk - tz, Math.sqrt(ha * ha + hb * hb)) : mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz)) > (CULL_GC ? t.ext ?? treeExt(t) : treeExt(t)) + .5) continue;
          for (let j = 1; j < 16; j++) { const f = j / 16; if (crownAt(t, cx0 + sx * f, -(cz0 + sz * f), cy0 + (e[1] - cy0) * f, .4)) { hit = true; break; } } }
        if (hit) { _blk.add(i); continue; } }
      if (!line || (FLY_NO_HIDE && FLY.on)) continue; 
      const k = (CULL_GC ? (hc = ((tx - cx0) * dx + (tz - cz0) * dz) / L2, Math.max(0, Math.min(1, hc))) : clamp(((tx - cx0) * dx + (tz - cz0) * dz) / L2, 0, 1)), qx = cx0 + dx * k - tx, qz = cz0 + dz * k - tz, segY = cy0 + (by - cy0) * k;
      if ((CULL_GC && MOCK_HYPOT_SQRT ? (ha = qx, hb = qz, Math.sqrt(ha * ha + hb * hb)) : mkHyp2(qx, qz)) < t.r + .8 && segY < top + .5 && t !== PLAN_TREE) _blk.add(i); }  if (CD_HEDGE_CLEAR && !MENU.on && !FLY.on) cdHedgeBlk(cx0, cy0, cz0, bx, by, bz); }
  if (!zoomOnly && (!CULL_GC || _gho.size)) _gho.clear(); if (!zoomOnly && GHOST_LINE && !MENU.on && !FLY.on && (G.view === 'swing' || G.view === 'aim') && tracer.visible) {  
    const cx0 = camera.position.x, cy0 = camera.position.y, cz0 = camera.position.z, bx = ball.position.x, bz = ball.position.z, N = GHOST_LINE.near, segs = TR.segs, st = Math.max(1, segs >> 4);
    for (let i = 0; i < TREES.length; i++) { const t = TREES[i], tx = t.u, tz = -t.v; if (_blk.has(i) || t === PLAN_TREE || Math.abs(tx - bx) > N || Math.abs(tz - bz) > N) continue; const ext = (CULL_GC ? t.ext ?? treeExt(t) : treeExt(t)); let hit = false;
      for (let q = st; q <= segs && !hit; q += st) { const P = trPts[q], sx = P.x - cx0, sz = P.z - cz0, l2 = sx * sx + sz * sz || 1e-6, kk = (CULL_GC ? (hc = ((tx - cx0) * sx + (tz - cz0) * sz) / l2, Math.max(0, Math.min(1, hc))) : clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1)); if ((CULL_GC && MOCK_HYPOT_SQRT ? (ha = cx0 + sx * kk - tx, hb = cz0 + sz * kk - tz, Math.sqrt(ha * ha + hb * hb)) : mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz)) > ext + .5) continue;
        for (let j = 1; j < 16; j++) { const f = j / 16; if (crownAt(t, cx0 + sx * f, -(cz0 + sz * f), cy0 + (P.y - cy0) * f, .3)) { hit = true; break; } } }
      if (hit) _gho.add(i); } }
  _cmx.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _cf.setFromProjectionMatrix(_cmx); if (HBC.on) hbPlanes(_cmx.elements);  if (CULL_FAST) { const PQ = _cf.planes; for (let p = 0; p < 6; p++) { const q = PQ[p]; _cPL[p * 4] = q.normal.x; _cPL[p * 4 + 1] = q.normal.y; _cPL[p * 4 + 2] = q.normal.z; _cPL[p * 4 + 3] = q.constant; } _cFk = flyFarK(); } 
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
  const lod = FARLOD.on, FD2 = FARLOD.d2;
  FCQ.on = !!(FLY_CROWN_PX && FLY.on && !(PV_TRI_CAP && CULL.tcFly)); if (FCQ.on) FCQ.kk = ((RECT.canvas && RECT.canvas.height) || innerHeight) / (Math.tan(camera.fov * Math.PI / 360) * FLY_CROWN_PX); 
  if (LOD_FADE) { LFQ.now = performance.now(); LFQ.live = 0; const p = camera.position; LFQ.cut = !LFQ.cp || LFQ.cp.distanceToSquared(p) > LOD_FADE.cut * LOD_FADE.cut || LFQ.hs !== CULL; LFQ.pk = (cullVH() || 844) / 2 / Math.tan(camera.fov * Math.PI / 360);  LFQ.pass++; LFQ.hy = FLY.on ? LOD_FADE.hy : 0; LFQ.sl = !SHOT_LOD || MENU.on || FLY.on ? 0 : SHOT_LOD.hold && G.view === 'flight' ? 2 : 1;   (LFQ.cp || (LFQ.cp = new THREE.Vector3())).copy(p); LFQ.hs = CULL; } 
  const occOn = TERRAIN_OCC && OCC.st === 2; 
  UCX[0] = cx; UCX[1] = cy; UCX[2] = cz; UCX[3] = FD2; for (const C of CULL) cullGroup(C, lod, occOn); 
  if (LOD_FADE) lfFlush(); 
  if (TREE_BATCH) tbPass(); 
  if (SWING_DRAWS && SWING_DRAWS.merge) mgPass(); 
}
const CD_HEDGE_CLEAR = { ahead: 22 }; 
function cdHedgeBlk(cx, cy, cz, bx, by, bz) { const I = AUGD && AUGD.LAB && AUGD.LAB.islands; if (!I || !I.isl) return; const H = I.hed || (I.hed = I.isl.filter(x => x[5] === 8).map(([u, v, a, b, r, k, h]) => [u, -v, Math.max(a, b), groundHeight(u, v) + h * 1.05])); if (!H.length) return;
  const dx = bx - cx, dz = bz - cz, L = Math.hypot(dx, dz) || 1e-3, inH = H.some(q => Math.hypot(q[0] - bx, q[1] - bz) < q[2] + 1.5), far = 1 + (inH ? CD_HEDGE_CLEAR.ahead / L : 0);
  for (let i = 0; i < H.length; i++) { const [x, z, a, top] = H[i]; if (cy < top + 1 && Math.hypot(x - cx, z - cz) < a + 1.5) { _blk.add(1e5 + i); continue; } const k = clamp(((x - cx) * dx + (z - cz) * dz) / (L * L), 0, far), w = k > 1 ? 1.5 : .8; if (Math.hypot(cx + dx * k - x, cz + dz * k - z) < a + w && cy + (by - cy) * Math.min(1, k) < top + .5) _blk.add(1e5 + i); } } 
function cullGroup(C, lod, occOn) { 
  const cx = UCX[0], cy = UCX[1], cz = UCX[2], FD2 = UCX[3];
    let lodC = lod && !(C.crown && FAR_CROWN === 'fly' && FLY.on && !(PV_TRI_CAP && CULL.tcFly) && !(FCQ.on && C.crs)) && !(HOME_FULL && MENU.on);   let FD2c = FD2; if (FLY.on && !MENU.on && lod) { const hk = FLY.homeK, b = Math.sqrt(FD2); if (!lodC) { if (FLY_CROWN_EASE && hk > 0) { lodC = true; FD2c = (b / hk) * (b / hk); } } else if (FLY_LOD && FLYLOD.d > b) { const d = b + (FLYLOD.d - b) * (1 - Math.max(smoother(clamp((FLY.orbK - .5) / .45, 0, 1)), smoother(Math.min(1, hk / .4)))); FD2c = d * d; } } if (lodC && C.fd2 && C.fd2 < FD2c) FD2c = C.fd2;    
    if (C.fm && !lodC && C.fm.visible) { C.fm.visible = false; C.fm.count = 0; }
    if (MENU.on && C.m.userData.tuft) { C.m.visible = false; return; } 
    const S = C.sph; let V, nv = 0;
    if (C.lead) { V = C.lead.vl; nv = C.lead.nv; } 
    else { V = C.vl || (C.vl = new Int32Array(C.n)); if (C.gq) C.gq.length = 0;
      const RJ = CULL_CELLS ? cullCellsRej(C, cx, cy, cz, flyFarK()) : null, CO = RJ && C.cc.of;  const IN = CULL_INSIDE && CULL_CELLS && CULL_FAST && C.n >= 48 && C.cc && C.cc.ins ? C.cc.ins : null, CO2 = IN && C.cc.of; 
      const IT = CULL_LIST && RJ && (!_gho.size || (CULL_LIST_GHOST && !C.crown)) ? cullIter(C, RJ) : null, NI = IT ? C.cc.itn : C.n; 
      const gFar = C.far, gFarA = C.farA, gTid = C.tid, gCrown = C.crown, gFk = _cFk; 
      for (let ii = 0; ii < NI; ii++) { const i = IT ? IT[ii] : ii;
        if (RJ && RJ[CO[i]]) { if (_gho.size && (CULL_GC ? gCrown : C.crown) && (CULL_GC ? gTid : C.tid)[i] >= 0 && !(_blk.size && _blk.has((CULL_GC ? gTid : C.tid)[i])) && _gho.has((CULL_GC ? gTid : C.tid)[i])) (C.gq || (C.gq = [])).push(i); continue; } 
        { const j = i * 4, x = S[j], y = S[j + 1], z = S[j + 2], r = S[j + 3]; if (_blk.size && (CULL_GC ? gTid : C.tid)[i] >= 0 && _blk.has((CULL_GC ? gTid : C.tid)[i])) { if (!(LF_BLK && LOD_FADE && FLY.on && C.fm && (C.lp1 || C.lp2))) continue; (C.lb || (C.lb = new Int32Array(C.n)))[i] = LFQ.pass; }  if (_gho.size && (CULL_GC ? gCrown : C.crown) && (CULL_GC ? gTid : C.tid)[i] >= 0 && _gho.has((CULL_GC ? gTid : C.tid)[i])) { (C.gq || (C.gq = [])).push(i); continue; }  if ((CULL_GC ? gFar : C.far) < 1e9) { const dx = x - cx, dy = y - cy, dz = z - cz, fr = (CULL_GC ? (gFarA ? gFarA[i] : gFar) : (C.farA ? C.farA[i] : C.far)) * (CULL_FAST ? (CULL_GC ? gFk : _cFk) : flyFarK()) + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 > fr * fr) continue; if (FAR_GROW) { const B = Math.max(20, (CULL_GC ? (gFarA ? gFarA[i] : gFar) : (C.farA ? C.farA[i] : C.far)) * .2), d = Math.sqrt(d2), gs = C.gs || (C.gs = new Float32Array(C.n)); if (d <= fr - B) gs[i] = 1; else if (CULL_GC) { const st = Math.max(0, Math.min(1, (d - fr) / ((fr - B) - fr))); gs[i] = st * st * (3 - 2 * st); } else gs[i] = smooth(fr, fr - B, d);  } } if (CULL_FAST) { const P = _cPL, nr = -r; if (!(IN && IN[CO2[i]]) && (P[0] * x + P[1] * y + P[2] * z + P[3] < nr || P[4] * x + P[5] * y + P[6] * z + P[7] < nr || P[8] * x + P[9] * y + P[10] * z + P[11] < nr || P[12] * x + P[13] * y + P[14] * z + P[15] < nr || P[16] * x + P[17] * y + P[18] * z + P[19] < nr || P[20] * x + P[21] * y + P[22] * z + P[23] < nr)) continue; }   else { _csp.center.set(x, y, z); _csp.radius = r; if (!_cf.intersectsSphere(_csp)) continue; } if (occOn && C.os && occHid(C.os, j)) continue; if (HBC.on && hbIn(x, y, z, r)) { HBC.n++; continue; }  }
        V[nv++] = i; }
      if (IT && nv > 1) cullOrd(C, V, nv); 
      C.nv = nv; }
    const im = C.m.instanceMatrix.array, ic = C.cols && C.m.instanceColor.array, A = C.all, Cc = C.cols; let k = 0, ch = false, lo = 1e9, hi = -1; const pi = C.pi || (C.pi = new Int32Array(C.n).fill(-1));
    const F = lodC ? C.fm : null, fim = F && F.instanceMatrix.array, fic = F && Cc && F.instanceColor.array, fpi = C.fpi; let kf = 0, chf = false, flo = 1e9, fhi = -1;
    if (MOCK_FIXED_SLOTS) { fsPass(C, V, nv, F, im, ic, A, Cc, fim, fic, cx, cy, cz, FD2c); k = FSR.k; ch = FSR.ch; lo = FSR.lo; hi = FSR.hi; kf = FSR.kf; chf = FSR.chf; flo = FSR.flo; fhi = FSR.fhi; } else 
    for (let q = 0; q < nv; q++) { const i = V[q];
      if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; if (d2f > (FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2)) { if (C.fcut2 && d2f > C.fcut2) continue;  if (fpi[kf] !== i) { fpi[kf] = i; chf = true; if (kf < flo) flo = kf; fhi = kf; const s0 = i * 16, d0 = kf * 16; for (let e = 0; e < 16; e++) fim[d0 + e] = A[s0 + e]; if (fic) { const s1 = i * 3, d1 = kf * 3; fic[d1] = Cc[s1]; fic[d1 + 1] = Cc[s1 + 1]; fic[d1 + 2] = Cc[s1 + 2]; } } kf++; continue; } }
      const gsv = FAR_GROW && C.far < 1e9 ? (C.lead || C).gs : null, gk = gsv ? gsv[i] : 1; if (gk < 1) { pi[k] = -1; ch = true; if (k < lo) lo = k; hi = k; const s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = (e < 11 && e % 4 !== 3) ? A[s0 + e] * gk : A[s0 + e]; if (ic) { const s1 = i * 3, d1 = k * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } k++; continue; } 
      if (pi[k] !== i) { pi[k] = i; ch = true; if (k < lo) lo = k; hi = k; const s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic) { const s1 = i * 3, d1 = k * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } } k++;
    }
    C.m.count = k; C.m.visible = k > 0 && !(EMPTY_SKIP && geoEmpty(C.m.geometry)); 
    if (GHOST_LINE && C.crown && C.m.material !== inkMat && C.m.material !== inkMatI) {  const gq = (C.lead || C).gq, ng = gq ? gq.length : 0; if (ng || C.gm) { let gm = C.gm; if (GHOST_GROW ? ng && (!gm || ng > gm.cap) : !gm && ng) { if (gm) { gm.parent.remove(gm); gm.dispose(); } const cap = GHOST_GROW ? Math.max(64, ng) : 64; gm = C.gm = new THREE.InstancedMesh(C.m.geometry, GHOST_MAT, cap); gm.cap = cap; gm.frustumCulled = false; gm.renderOrder = 2; gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); C.m.parent.add(gm); }
      const n = Math.min(ng, gm.cap), gim = gm.instanceMatrix.array; for (let q = 0; q < n; q++) { const s0 = gq[q] * 16; for (let e = 0; e < 16; e++) gim[q * 16 + e] = A[s0 + e]; } gm.count = n; gm.visible = n > 0; if (n) gm.instanceMatrix.needsUpdate = true; } } 
    if (ch && INST_RANGE) { instR(C.m.instanceMatrix, lo, hi, 16); if (ic) instR(C.m.instanceColor, lo, hi, 3); } 
    else if (ch) { C.m.instanceMatrix.updateRange.offset = 0; C.m.instanceMatrix.updateRange.count = k * 16; C.m.instanceMatrix.needsUpdate = true;
    if (ic) { C.m.instanceColor.updateRange.offset = 0; C.m.instanceColor.updateRange.count = k * 3; C.m.instanceColor.needsUpdate = true; } } 
    if (F) { F.count = kf; F.visible = kf > 0 && !(EMPTY_SKIP && geoEmpty(F.geometry)); 
      if (chf && INST_RANGE) { instR(F.instanceMatrix, flo, fhi, 16); if (fic) instR(F.instanceColor, flo, fhi, 3); }  else if (chf) { F.instanceMatrix.updateRange.offset = 0; F.instanceMatrix.updateRange.count = kf * 16; F.instanceMatrix.needsUpdate = true; if (fic) { F.instanceColor.updateRange.offset = 0; F.instanceColor.updateRange.count = kf * 3; F.instanceColor.needsUpdate = true; } } }
}
const SWING_DRAWS = { merge: true, sky: true, trCull: true }; 
const MG_KEYS = ['opacity', 'transparent', 'side', 'vertexColors', 'alphaTest', 'depthTest', 'depthWrite', 'depthFunc', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'fog', 'toneMapped', 'colorWrite', 'stencilWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'wireframe', 'flatShading', 'dithering', 'premultipliedAlpha', 'visible', 'emissiveIntensity', 'map', 'gradientMap', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap', 'onBeforeCompile', 'clippingPlanes', 'clipIntersection', 'combine', 'reflectivity', 'refractionRatio', 'skinning', 'morphTargets', 'morphNormals']; 
const MGF = new WeakMap(); let MGN = 0; const mgId = x => { if (x === null || x === undefined) return '-'; if (typeof x !== 'object' && typeof x !== 'function') return String(x); let v = MGF.get(x); if (v === undefined) { v = ++MGN; MGF.set(x, v); } return '#' + v; }; 
function mgKey(o) { 
  const m = o.material, g = o.geometry; if (!o.isInstancedMesh || o.__tb || o.userData.treeBatch || !m || Array.isArray(m) || m.transparent || m.isShaderMaterial || o.userData.tuft || o.userData.lodFade || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || !g || g.groups.length || Object.keys(g.morphAttributes).length) return null;
  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } 
  const s = g.__src || g, p = o.position, q = o.quaternion, c = o.scale, K = [m.type, mgId(s), g.drawRange.start, g.drawRange.count, m.color ? m.color.getHex() : '-', m.emissive ? m.emissive.getHex() : '-', m.customProgramCacheKey(), JSON.stringify(m.defines || null), o.renderOrder, mgId(o.parent), p.x, p.y, p.z, q.x, q.y, q.z, q.w, c.x, c.y, c.z, o.layers.mask, !!o.instanceColor, o.castShadow, o.receiveShadow];
  for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }
function mgBuild(L) { 
  const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = mgKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }
  const S = []; for (const a of by.values()) { if (a.length < 2) continue; a.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.material.id - y.material.id || x.id - y.id); 
    const o0 = a[0], cap = a.reduce((t, o) => t + o.instanceMatrix.count, 0), mm = new THREE.InstancedMesh(vaoGeo(o0.geometry.__src || o0.geometry), o0.material, cap); mm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (o0.instanceColor) { mm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); mm.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    mm.count = 0; mm.visible = false; mm.frustumCulled = false; mm.renderOrder = o0.renderOrder; mm.position.copy(o0.position); mm.quaternion.copy(o0.quaternion); mm.scale.copy(o0.scale); mm.layers.mask = o0.layers.mask; mm.userData.swdMerge = true; o0.parent.add(mm);
    S.push({ mm, mem: a.map(o => ({ o, n: -1, off: -1, va: -1, vc: -1 })) }); }
  return S; }
function mgDrop(S) { for (const s of S) { const M = s.mm; if (M.parent) M.parent.remove(M); M.dispose(); for (const e of s.mem) for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } 
const MGR = { s0: 0, s1: 0 }; function mgRg(t, n) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) return true; MGR.s0 = Math.floor(u.offset / w); MGR.s1 = Math.ceil((u.offset + u.count) / w); return false; } 
function mgPass() { 
  const L = CULL; if (!L || !L.length) return; let S = L.mg; if (!S || L.mgN !== L.length) { if (S) mgDrop(S); S = L.mg = mgBuild(L); L.mgN = L.length; }
  for (let i = 0; i < S.length; i++) mgSet(S[i]); }
function mgSet(s) { const M = s.mm, im = M.instanceMatrix.array, ic = M.instanceColor ? M.instanceColor.array : null; let off = 0, lo = Infinity, hi = -1;
  for (const e of s.mem) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;
    if (e.n < 0 || off !== e.off) s1 = n; 
    else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) { if (CULL_GC) { if (mgRg(a, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); if (c) { if (mgRg(c, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); } } } } else for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } 
    if (s1 > s0) { im.set(a.array.subarray(s0 * 16, s1 * 16), (off + s0) * 16); if (ic && c) ic.set(c.array.subarray(s0 * 3, s1 * 3), (off + s0) * 3); if (off + s0 < lo) lo = off + s0; if (off + s1 - 1 > hi) hi = off + s1 - 1; }
    a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } 
  M.count = off; M.visible = off > 0; if (hi >= lo) { instR(M.instanceMatrix, lo, hi, 16); if (ic) instR(M.instanceColor, lo, hi, 3); } }
const TB_DEFAULT = true;  
const TREE_BATCH = TB_DEFAULT ? { multi: true } : false;  
const TB_UP_MERGE = { gap: 64 }; 
const TBQ = { cur: null, gl: null, md: null, o: null, max: 64, up: 0, upN: 0 }; 
const TB_MAT = { MeshToonMaterial: 1, MeshLambertMaterial: 1, MeshBasicMaterial: 0 }; 
function tbObc(sh, r) { 
  if (this.tbObcBase) this.tbObcBase.call(this, sh, r); sh.uniforms.tbTex = { value: this.tbTex }; sh.uniforms.tbBase = { value: this.tbBase };
  sh.vertexShader = '#define USE_INSTANCING_COLOR\nattribute float tbShape;\nuniform highp sampler2D tbTex;\nuniform float tbBase[64];\nmat4 tbM;\nvec3 tbC;\n#define instanceMatrix tbM\n#define instanceColor tbC\n' + sh.vertexShader.replace('void main() {', 'void main() {\n\t{ int i = int(tbBase[int(tbShape)]) + gl_InstanceID; ivec2 q = ivec2((i - (i / 64) * 64) * 4, i / 64); vec4 a = texelFetch(tbTex, q, 0), b = texelFetch(tbTex, q + ivec2(1, 0), 0), d = texelFetch(tbTex, q + ivec2(2, 0), 0), e = texelFetch(tbTex, q + ivec2(3, 0), 0); tbC = vec3(a.w, b.w, d.w); a.w = 0.0; b.w = 0.0; d.w = 0.0; tbM = mat4(a, b, d, e); }');
  sh.fragmentShader = '#define USE_COLOR\n' + sh.fragmentShader; }
function tbCK() { return 'treeBatch|' + this.tbBaseKey; } 
function tbKey(o) { 
  const m = o.material, g = o.geometry, q = o.quaternion, c = o.scale; if (!o.isInstancedMesh || !m || Array.isArray(m) || !(m.type in TB_MAT) || m.transparent || m.vertexColors || o.userData.tuft || o.userData.lodFade || o.userData.swdMerge || o.userData.treeBatch || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || q.x || q.y || q.z || q.w !== 1 || c.x !== 1 || c.y !== 1 || c.z !== 1 || !g || Object.keys(g.morphAttributes).length) return null; 
  for (const k of ['map', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap']) if (m[k]) return null;
  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } const s = g.__src || g; if (!s.attributes.position || !s.attributes.normal || s.attributes.position.isInterleavedBufferAttribute || s.attributes.normal.isInterleavedBufferAttribute) return null; 
  const K = [m.type, m.customProgramCacheKey(), JSON.stringify(m.defines || null), m.emissive ? m.emissive.getHex() : '-', o.renderOrder, mgId(o.parent), o.layers.mask, o.castShadow, o.receiveShadow]; for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }
function tbBuild(L) { 
  if (!renderer.capabilities.isWebGL2) return []; const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = tbKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }
  const S = []; for (const a of by.values()) { const sh = new Map(); for (const o of a) { const g = o.geometry, s = g.__src || g, k = mgId(s) + ':' + g.drawRange.start + ':' + g.drawRange.count; let e = sh.get(k); if (!e) sh.set(k, e = { g: s, ds: g.drawRange.start, dc: g.drawRange.count, mem: [] }); e.mem.push(o); }
    if (sh.size < 2) continue; const all = [...sh.values()]; for (let i = 0; i < all.length; i += TBQ.max) S.push(tbMake(all.slice(i, i + TBQ.max))); } 
  return S; }
function tbMake(sh) { 
  tbHook(); const o0 = sh[0].mem[0], m0 = o0.material, nrm = true;  let nv = 0, ni = 0, cap = 0;
  for (const s of sh) { const g = s.g, n = g.index ? g.index.count : g.attributes.position.count, a = Math.max(0, s.ds), b = Math.min(n, s.dc === Infinity ? n : a + s.dc); s.i0 = a; s.ic = Math.max(0, b - a); nv += g.attributes.position.count; ni += s.ic; }
  const pos = new Float32Array(nv * 3), nor = nrm ? new Float32Array(nv * 3) : null, sid = new Float32Array(nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), base = new Float32Array(64); let vo = 0, io = 0;
  sh.forEach((s, si) => { const g = s.g, P = g.attributes.position, N = nrm ? g.attributes.normal : null, I = g.index; for (let i = 0; i < P.count; i++) { const k = (vo + i) * 3; pos[k] = P.getX(i); pos[k + 1] = P.getY(i); pos[k + 2] = P.getZ(i); if (N) { nor[k] = N.getX(i); nor[k + 1] = N.getY(i); nor[k + 2] = N.getZ(i); } sid[vo + i] = si; }
    s.off = io; for (let j = 0; j < s.ic; j++) idx[io + j] = (I ? I.getX(s.i0 + j) : s.i0 + j) + vo; io += s.ic; vo += P.count;
    s.mem.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.id - y.id);  s.base = cap; base[si] = cap; s.n = 0;
    s.E = s.mem.map(o => { o.updateMatrix(); const e = o.matrix.elements, c = o.material.color; o.__tb = true; cap += o.instanceMatrix.count; return { o, n: -1, off: -1, va: -1, vc: -1, cr: c.r, cg: c.g, cb: c.b, tx: e[12], ty: e[13], tz: e[14] }; }); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('tbShape', new THREE.BufferAttribute(sid, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  const rows = Math.max(1, Math.ceil(cap / 64)), D = new Float32Array(rows * 1024), tex = new THREE.DataTexture(D, 256, rows, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;
  const mat = m0.clone(); mat.color.setRGB(1, 1, 1); mat.onBeforeCompile = tbObc; mat.customProgramCacheKey = tbCK; mat.tbObcBase = m0.onBeforeCompile; mat.tbBaseKey = m0.customProgramCacheKey(); mat.tbTex = tex; mat.tbBase = base;  
  const bm = new THREE.InstancedMesh(geo, mat, 1); bm.frustumCulled = false; bm.renderOrder = o0.renderOrder; bm.layers.mask = o0.layers.mask; bm.castShadow = o0.castShadow; bm.receiveShadow = o0.receiveShadow; bm.visible = false; bm.userData.treeBatch = true;
  const n = sh.length, L = { c: new Int32Array(n), o: new Int32Array(n), n: new Int32Array(n), k: 0, tri: 0, rep: ni / 3, drawn: false }; bm.tbL = L; bm.onBeforeRender = tbBefore; bm.onAfterRender = tbAfter; o0.parent.add(bm);
  return { bm, sh, D, tex, rows, be: idx.BYTES_PER_ELEMENT, R: [] }; }
function tbBefore() { TBQ.cur = this.tbL; this.tbL.drawn = false; } 
function tbAfter() { const L = this.tbL; TBQ.cur = null; if (L.drawn) renderer.info.render.triangles += L.tri - L.rep; } 
function tbHook() { 
  if (TBQ.gl) return; const gl = TBQ.gl = renderer.getContext(), o = TBQ.o = gl.drawElementsInstanced; TBQ.md = gl.getExtension('WEBGL_multi_draw');
  gl.drawElementsInstanced = function (m, c, t, off, n) { const L = TBQ.cur; if (L === null) return o.call(this, m, c, t, off, n); TBQ.cur = null; L.drawn = true; if (!L.k) return; if (TBQ.md && TREE_BATCH.multi) TBQ.md.multiDrawElementsInstancedWEBGL(m, L.c, 0, t, L.o, 0, L.n, 0, L.k); else for (let i = 0; i < L.k; i++) o.call(this, m, L.c[i], t, L.o[i], L.n[i]); }; }
function tbDrop(S) { for (const B of S) { const M = B.bm; if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); B.tex.dispose(); M.dispose(); for (const s of B.sh) for (const e of s.E) { e.o.__tb = false; for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } } 
function tbPrep(L) { if (!L) return; if (L.tb && L.tbN === L.length) return; if (L.tb) tbDrop(L.tb); L.tb = tbBuild(L); L.tbN = L.length; L.mgN = -1; } 
function tbPass() { const L = CULL; if (!L || !L.length) return; if (!L.tb || L.tbN !== L.length) tbPrep(L); for (let i = 0; i < L.tb.length; i++) tbSet(L.tb[i]); } 
function tbSet(B) { 
  const D = B.D, R = B.R, L = B.bm.tbL; R.length = 0; let k = 0, tri = 0;
  for (let si = 0; si < B.sh.length; si++) { const s = B.sh[si]; let off = 0;
    for (const e of s.E) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;
      if (e.n < 0 || off !== e.off) s1 = n; 
      else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) { if (CULL_GC) { if (mgRg(a, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); if (c) { if (mgRg(c, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); } } } } else for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } 
      if (s1 > s0) { const A = a.array, C = c ? c.array : null, d0 = s.base + off; for (let i = s0; i < s1; i++) { const d = (d0 + i) * 16, j = i * 16; for (let q = 0; q < 16; q++) D[d + q] = A[j + q]; D[d + 12] += e.tx; D[d + 13] += e.ty; D[d + 14] += e.tz; if (C) { D[d + 3] = e.cr * C[i * 3]; D[d + 7] = e.cg * C[i * 3 + 1]; D[d + 11] = e.cb * C[i * 3 + 2]; } else { D[d + 3] = e.cr; D[d + 7] = e.cg; D[d + 11] = e.cb; } }
        const lo = d0 + s0, hi = d0 + s1 - 1; if (R.length && lo - R[R.length - 1] <= (TB_UP_MERGE ? TB_UP_MERGE.gap : 16)) R[R.length - 1] = Math.max(R[R.length - 1], hi); else R.push(lo, hi); } 
      a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } 
    s.n = off; if (off) { L.c[k] = s.ic; L.o[k] = s.off * B.be; L.n[k] = off; k++; tri += off * s.ic / 3; } }
  L.k = k; L.tri = tri; B.bm.visible = k > 0; if (R.length) tbUp(B); }
function tbUp(B) { 
  const t = B.tex, P = renderer.properties.get(t); if (!P.__webglTexture || P.__version !== t.version) return; const gl = TBQ.gl, R = B.R, D = B.D; renderer.state.bindTexture(gl.TEXTURE_2D, P.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  if (TB_UP_MERGE) { for (let r = 0; r < R.length; r += 2) { const lo = R[r], hi = R[r + 1], r0 = lo >> 6, r1 = hi >> 6; if (r0 === r1) { gl.texSubImage2D(gl.TEXTURE_2D, 0, (lo & 63) * 4, r0, (hi - lo + 1) * 4, 1, gl.RGBA, gl.FLOAT, D, lo * 16); TBQ.up += (hi - lo + 1) * 64; } else { const nr = r1 - r0 + 1; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r0, 256, nr, gl.RGBA, gl.FLOAT, D, r0 * 1024); TBQ.up += nr * 4096; } TBQ.upN++; } return; } 
  for (let r = 0; r < R.length; r += 2) { let s = R[r]; const hi = R[r + 1]; while (s <= hi) { const row = s >> 6, c0 = s & 63; if (!c0 && hi - s + 1 >= 64) { const nr = (hi - s + 1) >> 6; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 256, nr, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += nr * 4096; s += nr * 64; } else { const e = Math.min(hi, (row << 6) + 63); gl.texSubImage2D(gl.TEXTURE_2D, 0, c0 * 4, row, (e - s + 1) * 4, 1, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += (e - s + 1) * 64; s = e + 1; } TBQ.upN++; } } }
const SKYL = { on: false, R: null }; 
function skyLast() { 
  const R = renderer.renderLists.get(scene, 0); if (R !== SKYL.R) { SKYL.R = R; if (!R.__skyl) { R.__skyl = true; const u0 = R.unshift; R.unshift = function (o, g, m, go, z, gr) { u0(o, g, m, go, z, gr); if (m && m.name === 'BackgroundMaterial' && !m.transparent) { const L = R.opaque; if (SKYL.on && L.length > 1 && L[0].material === m) { L.push(L.shift()); m.depthTest = true; } else m.depthTest = false; } }; } }
  SKYL.on = true; }
const CULL_LIST_GHOST = true; 
const FSR = { k: 0, ch: false, lo: 1e9, hi: -1, kf: 0, chf: false, flo: 1e9, fhi: -1 };
function fsSet(n) { return { at: new Int32Array(n), of: new Int32Array(n).fill(-1), st: new Int32Array(n), dt: new Uint8Array(n), sc: new Uint8Array(n), cnt: 0, ep: 0 }; } 
function fsPack(Z, V, nv) { 
  let lo = 1e9, hi = -1, s = 0; while (s < Z.cnt) { const i = Z.at[s]; if (Z.st[i] === Z.ep) { s++; continue; } Z.of[i] = -1; const last = --Z.cnt; if (s < last) { const j = Z.at[last]; Z.at[s] = j; Z.of[j] = s; Z.dt[s] = 1; if (s < lo) lo = s; if (s > hi) hi = s; } }
  for (let q = 0; q < nv; q++) { const i = V[q]; if (Z.st[i] !== Z.ep || Z.of[i] >= 0) continue; const t = Z.cnt++; Z.at[t] = i; Z.of[i] = t; Z.dt[t] = 1; if (t < lo) lo = t; if (t > hi) hi = t; }
  FSR._lo = lo; FSR._hi = hi; }
function fsPass(C, V, nv, F, im, ic, A, Cc, fim, fic, cx, cy, cz, FD2) { 
  const n = C.n, S = C.sph, Z = C.fsN || (C.fsN = fsSet(n)), ZF = F ? (C.fsF || (C.fsF = fsSet(n))) : null; Z.ep++; if (ZF) ZF.ep++; const gsv = FAR_GROW && C.far < 1e9 && !C.gpuG ? (C.lead || C).gs : null; 
  if (F && !C.fpi) C.fpi = new Int32Array(C.n).fill(-1); if (!F && C.fsF && C.fsF.cnt) { C.fsF.cnt = 0; C.fsF.of.fill(-1); } 
  const LF = LOD_FADE && C.fm && (C.lp1 || C.lp2) ? lfOf(C) : null; if (LF) { LF.ep++; LF.fc = C.fcut2 ? Math.sqrt(C.fcut2) : Infinity; } 
  if (CULL_GC && LF) { LFX[0] = cx; LFX[1] = cy; LFX[2] = cz; LFX[5] = C.lfc; } const crs = C.crs, fcut2 = C.fcut2; 
  for (let q = 0; q < nv; q++) { const i = V[q]; if (LF) { let g; if (CULL_GC) { if (FCQ.on && crs) { const d = crs[i] * FCQ.kk; LFX[3] = d * d > FD2 ? d * d : FD2; } else LFX[3] = FD2;  g = lfPick(C, LF, i, F, S, 0, 0, 0, 0); } else g = lfPick(C, LF, i, F, S, cx, cy, cz, FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2);  if (g === 1) Z.st[i] = Z.ep; else if (g === 2) ZF.st[i] = ZF.ep; continue; }  if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; let fd2 = FD2; if (FCQ.on && (CULL_GC ? crs : C.crs)) { if (CULL_GC) { const d = crs[i] * FCQ.kk; fd2 = d * d > FD2 ? d * d : FD2; } else fd2 = fcD2(C, i, FD2); } if (d2f > fd2) {  if (CULL_GC ? fcut2 && d2f > fcut2 : C.fcut2 && d2f > C.fcut2) continue; ZF.st[i] = ZF.ep; continue; } } Z.st[i] = Z.ep; }
  fsPack(Z, V, nv); let lo = FSR._lo, hi = FSR._hi;
  if (gsv) for (let s = 0; s < Z.cnt; s++) { const i = Z.at[s], g = gsv[i]; if (g < 1 || Z.sc[s]) { Z.dt[s] = 1; if (s < lo) lo = s; if (s > hi) hi = s; } } 
  const GA = C.gpuG && hi >= lo ? C.m.geometry.attributes : null, gca = GA && GA.aGc.array, gfa = GA && GA.aGf.array, GL0 = C.lead || C, gFar = GL0.far, gFarA = GL0.farA; 
  const mk = INST_SPARSE && hi >= lo ? ispMk(im, 16) : null, mkc = mk && ic ? ispMk(ic, 3) : null, mga = mk && GA ? ispMk(gca, 4) : null, mgf = mk && GA ? ispMk(gfa, 1) : null; 
  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0; if (mk) { mk[s] = 1; if (mkc) mkc[s] = 1; if (mga) { mga[s] = 1; mgf[s] = 1; } } const i = Z.at[s], s0 = i * 16, d0 = s * 16, gk = gsv ? gsv[i] : 1; if (GA) { const S = GL0.sph, j = i * 4, q = s * 4; gca[q] = S[j]; gca[q + 1] = S[j + 1]; gca[q + 2] = S[j + 2]; gca[q + 3] = S[j + 3]; gfa[s] = CULL_GC ? (gFarA ? gFarA[i] : gFar) : GL0.farA ? GL0.farA[i] : GL0.far; }  if (gk < 1) { for (let e = 0; e < 16; e++) im[d0 + e] = (e < 11 && e % 4 !== 3) ? A[s0 + e] * gk : A[s0 + e]; Z.sc[s] = 1; } else { for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; Z.sc[s] = 0; } if (ic) { const s1 = i * 3, d1 = s * 3; ic[d1] = Cc[s1]; ic[d1 + 1] = Cc[s1 + 1]; ic[d1 + 2] = Cc[s1 + 2]; } }
  if (GA) { instR(GA.aGc, lo, hi, 4); instR(GA.aGf, lo, hi, 1); } 
  FSR.k = Z.cnt; FSR.ch = hi >= lo; FSR.lo = lo; FSR.hi = hi; FSR.kf = 0; FSR.chf = false; FSR.flo = 1e9; FSR.fhi = -1;
  if (ZF) { fsPack(ZF, V, nv); const fl = FSR._lo, fh = FSR._hi, fmk = INST_SPARSE && fh >= fl ? ispMk(fim, 16) : null, fmkc = fmk && fic ? ispMk(fic, 3) : null;  for (let s = fl; s <= fh; s++) { if (!ZF.dt[s]) continue; ZF.dt[s] = 0; if (fmk) { fmk[s] = 1; if (fmkc) fmkc[s] = 1; } const i = ZF.at[s], s0 = i * 16, d0 = s * 16; for (let e = 0; e < 16; e++) fim[d0 + e] = A[s0 + e]; if (fic) { const s1 = i * 3, d1 = s * 3; fic[d1] = Cc[s1]; fic[d1 + 1] = Cc[s1 + 1]; fic[d1 + 2] = Cc[s1 + 2]; } } FSR.kf = ZF.cnt; FSR.chf = fh >= fl; FSR.flo = fl; FSR.fhi = fh; } }
