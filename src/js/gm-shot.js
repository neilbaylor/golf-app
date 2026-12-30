'use strict'; /* Tee Party: game code, part 'shot' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
/* ---- turf: divots on iron shots (bigger the more loft), a big sand splash out of a bunker ---- */
__SP.TURF = () => ((() => {
  const tex = (draw) => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const scarTex = tex(g => { g.beginPath(); g.ellipse(32, 64, 26, 58, 0, 0, 7); g.fillStyle = '#1d2a1a'; g.fill(); g.beginPath(); g.ellipse(32, 64, 21, 52, 0, 0, 7); g.fillStyle = '#7a5332'; g.fill();
    g.fillStyle = 'rgba(60,38,20,.55)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(14 + Math.random() * 36, 18 + Math.random() * 92, 1 + Math.random() * 2, 0, 7); g.fill(); } g.strokeStyle = 'rgba(160,120,80,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 20); g.lineTo(32, 108); g.stroke(); });
  const craterTex = tex(g => { g.beginPath(); g.ellipse(32, 64, 28, 60, 0, 0, 7); g.fillStyle = 'rgba(190,150,70,.85)'; g.fill(); g.beginPath(); g.ellipse(32, 70, 20, 44, 0, 0, 7); g.fillStyle = '#e8c97c'; g.fill(); g.strokeStyle = '#1d2a1a'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(32, 64, 28, 60, 0, 0, 7); g.stroke(); });
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const mk = t => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; };
  const scars = Array.from({ length: 8 }, () => mk(scarTex)), crater = mk(craterTex); let si = 0, craterW = null; /* (AUG_SAND_BRIGHT: the white crater's texture, made on first use) */
  // the flying chunk of turf: green top, brown underside, ink hull
  const chunk = new THREE.Group(), cg = new THREE.BoxGeometry(1, .35, 1.6);
  const top = new THREE.Mesh(cg, [toon(0x7a5332), toon(0x7a5332), toon(0x5aab43), toon(0x6a4528), toon(0x7a5332), toon(0x7a5332)]);
  const hull = new THREE.Mesh(cg, inkMat); hull.scale.setScalar(1.22); chunk.add(hull, top); chunk.visible = false; scene.add(chunk);
  const C = { on: false, v: new THREE.Vector3(), w: new THREE.Vector3(), rest: 0 };
  function strike(club, lie, yaw) {
    const fx = Math.sin(yaw), fz = -Math.cos(yaw), B = new THREE.Vector3(G.ball.u, groundHeight(G.ball.u, G.ball.v), -G.ball.v);
    if (lie === 'sand') { // explosion: a fan of sand thrown forward and up, and a crater left behind
      for (let i = 0; i < 26; i++) { const sp = 2.5 + Math.random() * 5, side = (Math.random() - .5) * 3.2; puff(B.clone().setY(B.y + .15 + Math.random() * .2), .45 + Math.random() * .8, .9 + Math.random() * .6, Math.random() < .5 ? (WSAND() ? 0xf7f6f1 : 0xf5dc93) : (WSAND() ? 0xdde1e7 : 0xe8c97c), new THREE.Vector3(fx * sp - fz * side, 2.5 + Math.random() * 4.5, fz * sp + fx * side)); }
      if (AUG_SAND_BRIGHT) { if (WSAND() && !craterW) craterW = tex(g => { g.beginPath(); g.ellipse(32, 64, 28, 60, 0, 0, 7); g.fillStyle = 'rgba(150,160,178,.8)'; g.fill(); g.beginPath(); g.ellipse(32, 70, 20, 44, 0, 0, 7); g.fillStyle = '#e4e6ea'; g.fill(); g.strokeStyle = '#1d2a1a'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(32, 64, 28, 60, 0, 0, 7); g.stroke(); }); crater.material.map = WSAND() ? craterW : craterTex; } /* AUG_SAND_BRIGHT */
      crater.position.set(B.x + fx * .25, groundHeight(G.ball.u + fx * .25, G.ball.v - fz * .25) + .03, B.z + fz * .25); crater.rotation.set(0, -yaw, 0); crater.scale.set(.75, 1, 1.3); crater.visible = true; return;
    }
    if (lie === 'pine') { for (let i = 0; i < 20; i++) puff(B.clone().setY(B.y + .08 + Math.random() * .12), .16 + Math.random() * .22, .55 + Math.random() * .35, [0xc28642, 0xecbd74, 0x7a4a24][i % 3], new THREE.Vector3(fx * (1 + Math.random() * 2.2) + (Math.random() - .5) * 1.2, .8 + Math.random() * 1.4, fz * (1 + Math.random() * 2.2) + (Math.random() - .5) * 1.2)); return; } /* pine straw: a spray of needles, no divot */
    if (FESCUE && lie === 'fescue') { for (let i = 0; i < 22; i++) puff(B.clone().setY(B.y + .1 + Math.random() * .2), .18 + Math.random() * .26, .6 + Math.random() * .4, [0xd8bb6a, 0xecd391, 0x6f8a3a, 0xb89d4c][i % 4], new THREE.Vector3(fx * (1.2 + Math.random() * 2.4) + (Math.random() - .5) * 1.4, 1 + Math.random() * 1.8, fz * (1.2 + Math.random() * 2.4) + (Math.random() - .5) * 1.4)); return; } /* FESCUE: a spray of straw and grass, no divot */
    if (club < 3 || ['pitch', 'flop', 'putt'].includes(G.mode) || !(lie === 'fairway' || lie === 'tee' || lie === 'fringe' || lie === 'rough' || lie === 'deep')) return; // woods sweep it; no divot
    const k = clamp((club - 3) / 9, 0, 1), len = .16 + .4 * k, wid = .08 + .1 * k, ahead = .05 + len * .5;
    const sc = scars[si++ % scars.length], px = B.x + fx * ahead, pz = B.z + fz * ahead;
    sc.position.set(px, groundHW(px, pz) + .02, pz); sc.rotation.set(0, -yaw, 0); sc.scale.set(wid, 1, len); sc.visible = true;
    // dirt spray + the chunk itself
    for (let i = 0; i < 4 + Math.round(4 * k); i++) puff(new THREE.Vector3(px, groundHW(px, pz) + .1, pz), .18 + .2 * k, .5, 0x8a5a35, new THREE.Vector3(fx * (1.5 + Math.random() * 2) + (Math.random() - .5), 1 + Math.random() * 1.5, fz * (1.5 + Math.random() * 2) + (Math.random() - .5)));
    chunk.position.set(px, groundHW(px, pz) + .05, pz); chunk.scale.set(wid * .9, wid * .9, len * .55); chunk.rotation.set(0, -yaw, 0); chunk.visible = true;
    const sp = 4 + 4 * k; C.v.set(fx * sp, 3 + 3 * k, fz * sp); C.w.set(8 + Math.random() * 6, Math.random() * 4, Math.random() * 3); C.on = true; C.rest = 0;
  }
  function update(dt) {
    if (!C.on) return;
    chunk.position.addScaledVector(C.v, dt); C.v.y -= 9.8 * dt; chunk.rotation.x += C.w.x * dt; chunk.rotation.z += C.w.z * dt;
    const gy = groundHW(chunk.position.x, chunk.position.z) + chunk.scale.y * .2;
    if (chunk.position.y < gy) { chunk.position.y = gy; if (C.v.y < -1) { C.v.y *= -.25; C.v.x *= .4; C.v.z *= .4; C.w.multiplyScalar(.3); } else { C.v.set(0, 0, 0); C.w.set(0, 0, 0); chunk.rotation.x = Math.round(chunk.rotation.x / Math.PI) * Math.PI; chunk.rotation.z = 0; C.on = false; } }
  }
  function clear() { crater.visible = false; chunk.visible = false; C.on = false; }
  function wipe() { clear(); for (const m of scars) m.visible = false; } /* a new hole: no divots left from the last one */
  return { strike, update, clear, wipe };
})());
// comet trail: rebuilt every frame from the flight curve itself, so it is perfectly smooth at any frame rate
const RB = { segs: 40, rad: 7 };
__SP.cometAlpha = () => ((() => { const c = document.createElement('canvas'); c.width = 128; c.height = 4; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#000'); gr.addColorStop(.55, '#888'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 128, 4); return new THREE.CanvasTexture(c); })());
function ribbonGeo() { const n = (RB.segs + 1) * (RB.rad + 1), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const uv = new Float32Array(n * 2); let k = 0; for (let s = 0; s <= RB.segs; s++) for (let j = 0; j <= RB.rad; j++) { uv[k++] = s / RB.segs; uv[k++] = j / RB.rad; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const idx = []; for (let s = 0; s < RB.segs; s++) for (let j = 0; j < RB.rad; j++) { const a = s * (RB.rad + 1) + j, b = a + RB.rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } geo.setIndex(idx); return geo; }
__SP.comet = () => (new THREE.Mesh(ribbonGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff, alphaMap: cometAlpha, transparent: true, depthWrite: false })));
__SP.cometInk = () => (new THREE.Mesh(ribbonGeo(), new THREE.MeshBasicMaterial({ color: INK, alphaMap: cometAlpha, transparent: true, depthWrite: false, side: THREE.BackSide })));
__SP.$c78e326e = () => { comet.frustumCulled = cometInk.frustumCulled = false;
};
__SP.$5e8764aa = () => { cometInk.userData.ink = true;
};
__SP.$20dacc92 = () => { comet.renderOrder = 7;
};
__SP.$dd9f63ff = () => { cometInk.renderOrder = 6;
};
__SP.$21bd1bf9 = () => { comet.visible = cometInk.visible = false;
};
__SP.$8bb9fda1 = () => { scene.add(comet, cometInk);
};
__SP.cPts = () => (Array.from({ length: RB.segs + 1 }, () => new THREE.Vector3()));
/* COMET_FAST (gp611): the flying ball's comet tail and its ink copy are rebuilt every frame of a flight; like TUBE_FAST, the shared frame at each sample and the ring's
   cosines/sines are now worked out once (the same expressions) and both meshes written in one pass, with no per-frame arrays. false = as v611 */
const COMET_FAST = true;
let COMET_CS = null;
function updateComet(S, tHead) {
  const tail = Math.max(0, tHead - .16 * S.tEnd);
  for (let s = 0; s <= RB.segs; s++) { const q = S.P(lerp(tail, tHead, s / RB.segs)); cPts[s].set(q.u, q.y, -q.v); }
  if (COMET_FAST && comet.geometry.attributes.position.array.length === cometInk.geometry.attributes.position.array.length) { /* COMET_FAST */
    const PA = comet.geometry.attributes.position.array, PB = cometInk.geometry.attributes.position.array, NR = RB.rad;
    if (!COMET_CS || COMET_CS.n !== NR) { const c = new Float64Array(NR + 1), sn = new Float64Array(NR + 1); for (let j = 0; j <= NR; j++) { const an = j / RB.rad * Math.PI * 2; c[j] = Math.cos(an); sn[j] = Math.sin(an); } COMET_CS = { n: NR, c, sn }; }
    const CC = COMET_CS.c, SS = COMET_CS.sn; let i = 0;
    for (let s = 0; s <= RB.segs; s++) {
      const a = cPts[Math.max(0, s - 1)], b = cPts[Math.min(RB.segs, s + 1)]; _t.subVectors(b, a); if (_t.lengthSq() < 1e-8) _t.set(0, 0, -1); _t.normalize();
      _n1.crossVectors(_t, _up); if (_n1.lengthSq() < 1e-6) _n1.set(1, 0, 0); _n1.normalize(); _n2.crossVectors(_n1, _t).normalize();
      const f = s / RB.segs, dc = camera.position.distanceTo(cPts[s]), w = dc * .0042 * (.15 + .85 * Math.pow(f, 1.3)), m = Math.min(w, .35), r0 = m + 0, r1 = m + (m * .45 + dc * .0006), p = cPts[s];
      for (let j = 0; j <= NR; j++) { const ca = CC[j], sa = SS[j], c0 = ca * r0, s0 = sa * r0, c1 = ca * r1, s1 = sa * r1;
        PA[i] = p.x + _n1.x * c0 + _n2.x * s0; PB[i++] = p.x + _n1.x * c1 + _n2.x * s1; PA[i] = p.y + _n1.y * c0 + _n2.y * s0; PB[i++] = p.y + _n1.y * c1 + _n2.y * s1; PA[i] = p.z + _n1.z * c0 + _n2.z * s0; PB[i++] = p.z + _n1.z * c1 + _n2.z * s1; }
    }
    comet.geometry.attributes.position.needsUpdate = true; cometInk.geometry.attributes.position.needsUpdate = true; return; }
  for (const [mesh, extra] of [[comet, 0], [cometInk, 1]]) {
    const P = mesh.geometry.attributes.position.array; let i = 0;
    for (let s = 0; s <= RB.segs; s++) {
      const a = cPts[Math.max(0, s - 1)], b = cPts[Math.min(RB.segs, s + 1)]; _t.subVectors(b, a); if (_t.lengthSq() < 1e-8) _t.set(0, 0, -1); _t.normalize();
      _n1.crossVectors(_t, _up); if (_n1.lengthSq() < 1e-6) _n1.set(1, 0, 0); _n1.normalize(); _n2.crossVectors(_n1, _t).normalize();
      const f = s / RB.segs, dc = camera.position.distanceTo(cPts[s]), w = dc * .0042 * (.15 + .85 * Math.pow(f, 1.3)); // constant on-screen width
      const r = Math.min(w, .35) + (extra ? Math.min(w, .35) * .45 + dc * .0006 : 0);
      for (let j = 0; j <= RB.rad; j++) { const an = j / RB.rad * Math.PI * 2, c = Math.cos(an) * r, si = Math.sin(an) * r; P[i++] = cPts[s].x + _n1.x * c + _n2.x * si; P[i++] = cPts[s].y + _n1.y * c + _n2.y * si; P[i++] = cPts[s].z + _n1.z * c + _n2.z * si; }
    }
    mesh.geometry.attributes.position.needsUpdate = true;
  }
}
/* ---- PERFECT sizzle (v340, Neil): a PERFECT swing that carries SZ_YD or more lights up. A flame comet, ember sparks and a warm ball for the climb, the PERFECT sticker and a small impact shake.
   PERFECT = the game's own verdict (G.mood 'perfect': tempo in the window, plus a pure strike or pin-high power), no flub, no overswing. Tested on CARRY: it is known at impact, and a tree knock-down never counts.
   One reused ribbon (fill + ink hull) and one Points pool, rebuilt in place: no per-frame allocations, all hidden when idle. ---- */
const SIZZLE = true; /* ROLLBACK: false -> no sizzle at all (before v340) */
const SZ_YD = 200, SZ_TOP_YD = 300; /* carry (yd) that earns the sizzle; the shake grows from SZ_YD up to its max at SZ_TOP_YD */
const SZ_SHAKE_LO = .12, SZ_SHAKE_HI = .6, SZ_SHAKE_T = .3; /* impact shake: degrees at SZ_YD, degrees at SZ_TOP_YD+ (eased in, so it stays small near 200), seconds to decay */
const SZ_BURN = .55, SZ_LEN = .1; /* flame at full strength for this share of the climb, then gone by the apex; its length (share of the flight) */
__SP.SZ = () => ((() => {
  const N = RB.segs, M = 12, TAU = Math.PI * 2; /* 12 sides, not RB.rad's 7: the climb is seen end-on from the chase cam, where a 7-sided tube reads as an octagon */
  const tube = () => { const n = (N + 1) * (M + 1), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const uv = new Float32Array(n * 2), idx = []; let k = 0; for (let s = 0; s <= N; s++) for (let j = 0; j <= M; j++) { uv[k++] = s / N; uv[k++] = j / M; } for (let s = 0; s < N; s++) for (let j = 0; j < M; j++) { const a = s * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); return geo; }; /* ribbonGeo's layout at M sides */
  const grad = (stops) => { const c = document.createElement('canvas'); c.width = 256; c.height = 4; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 256, 0); for (const [o, col] of stops) gr.addColorStop(o, col); g.fillStyle = gr; g.fillRect(0, 0, 256, 4); return new THREE.CanvasTexture(c); };
  /* u runs tail (0) to ball (1): flat sticker bands, red-orange at the tail to gold at the ball */
  const flameTex = grad([[0, 'rgba(255,74,28,0)'], [.16, 'rgba(255,74,28,1)'], [.4, '#ff5a1f'], [.4, '#ff8a1c'], [.66, '#ff8a1c'], [.66, '#ffb526'], [.84, '#ffb526'], [.84, '#ffdc4f'], [1, '#ffeb7a']]);
  const inkA = grad([[0, '#000'], [.2, '#fff'], [1, '#fff']]);
  const mk = (mat, ord, ink) => { const m = new THREE.Mesh(tube(), mat); m.frustumCulled = false; m.renderOrder = ord; m.visible = false; m.userData.ink = ink; m.geometry.attributes.position.setUsage(THREE.StreamDrawUsage); scene.add(m); return m; };
  const fill = mk(new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false }), 9, false);
  const hull = mk(new THREE.MeshBasicMaterial({ color: INK, alphaMap: inkA, transparent: true, depthWrite: false, side: THREE.BackSide }), 8, false); /* ink:false keeps the realistic-look toggle (which shows every ink mesh on the way back) off it: update() alone decides, hidden when idle and in the realistic look */
  const CO = Float32Array.from({ length: M + 1 }, (_, j) => Math.cos(j / M * TAU)), SI = Float32Array.from({ length: M + 1 }, (_, j) => Math.sin(j / M * TAU)); /* the ring's corners, worked out once */
  const pts = Array.from({ length: N + 1 }, () => new THREE.Vector3()), tg = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), prev = new THREE.Vector3();
  /* ember sparks: tiny 4-point star stickers (gold fill, ink rim), a fixed pool in one Points draw */
  const NP = 28, pPos = new Float32Array(NP * 3), pLife = new Float32Array(NP).fill(1), pRot = new Float32Array(NP), pVel = new Float32Array(NP * 3), pRate = new Float32Array(NP);
  for (let i = 0; i < NP; i++) pRot[i] = Math.random() * TAU;
  const pg = new THREE.BufferGeometry(), aPos = new THREE.BufferAttribute(pPos, 3).setUsage(THREE.StreamDrawUsage), aLife = new THREE.BufferAttribute(pLife, 1).setUsage(THREE.StreamDrawUsage);
  pg.setAttribute('position', aPos); pg.setAttribute('aLife', aLife); pg.setAttribute('aRot', new THREE.BufferAttribute(pRot, 1));
  const sparkMat = new THREE.ShaderMaterial({ uniforms: { uPx: { value: 12 }, uInk: { value: new THREE.Color(INK) } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aLife; attribute float aRot; uniform float uPx; varying float vLife; varying float vRot;\nvoid main() { vLife = aLife; vRot = aRot; if (aLife >= 1.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = uPx * (.8 + .45 * fract(aRot * 3.7)) * (1. - aLife * .5); }',
    fragmentShader: 'uniform vec3 uInk; varying float vLife; varying float vRot;\nvoid main() { vec2 p = (gl_PointCoord - .5) * 2.; float c = cos(vRot + vLife * 4.), s = sin(vRot + vLife * 4.); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);\n  float d = pow(abs(p.x), .62) + pow(abs(p.y), .62); if (d > 1.) discard;\n  vec3 col = d > .68 ? uInk : mix(mix(vec3(1., .97, .78), vec3(1., .84, .27), smoothstep(.0, .25, vLife)), vec3(1., .47, .12), smoothstep(.3, .85, vLife));\n  gl_FragColor = vec4(col, 1. - smoothstep(.7, 1., vLife)); }' });
  const sparks = new THREE.Points(pg, sparkMat); sparks.frustumCulled = false; sparks.renderOrder = 10; sparks.visible = false; scene.add(sparks);
  const el = $('#szStamp'), sub = el.querySelector('small'); let S0 = null, acc = 0, live = 0, nextP = 0, tinted = null, stTO = 0;
  function start(S, perfect, msgs) {
    if (!SIZZLE || !perfect || S.putt || S.lieLand === 'trees' || !(S.carry >= SZ_YD)) return false;
    const A = S.air; let ia = 0; for (let i = 1; i < A.length; i++) if (A[i].y > A[ia].y) ia = i;
    const f = clamp((S.carry - SZ_YD) / (SZ_TOP_YD - SZ_YD), 0, 1);
    S.sz = { tA: clamp(A[ia].t / A[A.length - 1].t, .2, 1), amp: (SZ_SHAKE_LO + (SZ_SHAKE_HI - SZ_SHAKE_LO) * f * f) * Math.PI / 180, age: 0 };
    S0 = S; acc = 0; prev.copy(ball.position);
    sub.textContent = msgs.filter(m => m !== 'PERFECT TEMPO').join(' · ');
    clearTimeout(stampTO); $('#stamp').classList.remove('go'); $('#stamp')._off = performance.now(); /* the PERFECT sticker owns the spot */
    const on = el.classList.contains('go') || performance.now() - (el._off || 0) < 50; el.classList.remove('go'); if (on || !LAY_LEAN) restyle(el); /* (v4.05, as showStamp's: not up: nothing to restart) */ el.classList.add('go'); clearTimeout(stTO); stTO = setTimeout(() => { el.classList.remove('go'); el._off = performance.now(); }, 950);
    return true;
  }
  function shake(S, dt) { /* after the chase camera has placed itself: a decaying wobble of the view only, so camFollow / lookFollow smoothing never sees it */
    const z = S.sz; if (RM || z.age >= SZ_SHAKE_T) return; z.age += dt; const e = Math.max(0, 1 - z.age / SZ_SHAKE_T), a = z.amp * e * e, w = z.age * TAU;
    camera.rotateX(Math.sin(w * 21) * a); camera.rotateY(Math.sin(w * 16 + 1.1) * a * .8); camera.rotateZ(Math.sin(w * 11 + .5) * a * .45);
  }
  function ribbon(S, t, k, now) {
    const tail = Math.max(0, t - SZ_LEN);
    const A = S.air, T = A[A.length - 1].t; let lo = 0;
    for (let s = 0; s <= N; s++) { /* S.P without its object: walk the flight samples forward (they rise with s) */
      const tt = lerp(tail, t, s / N) * T; while (lo < A.length - 2 && A[lo + 1].t <= tt) lo++;
      const a = A[lo], b = A[Math.min(lo + 1, A.length - 1)], u = b.t > a.t ? clamp((tt - a.t) / (b.t - a.t), 0, 1) : 0;
      pts[s].set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + BALL_R, a.z + (b.z - a.z) * u); }
    for (let inkR = 0; inkR < 2; inkR++) {
      const mesh = inkR ? hull : fill, P = mesh.geometry.attributes.position.array; let i = 0;
      for (let s = 0; s <= N; s++) {
        const a = pts[Math.max(0, s - 1)], b = pts[Math.min(N, s + 1)]; tg.subVectors(b, a); if (tg.lengthSq() < 1e-8) tg.set(0, 0, -1); tg.normalize();
        n1.crossVectors(tg, UP); if (n1.lengthSq() < 1e-6) n1.set(1, 0, 0); n1.normalize(); n2.crossVectors(n1, tg).normalize();
        const f = s / N, dc = camera.position.distanceTo(pts[s]), head = Math.sqrt(Math.min(1, (1 - f) / .08)); /* rounds into the ball */
        const lick = 1 + .3 * Math.sin(f * 15 - now * 24) * (1 - f * .7); /* cartoon flame edge, flickering */
        const w = Math.min(dc * .016, 1.6) * (.06 + .94 * Math.pow(f, 1.6)) * head * lick * k, r = w + (inkR ? dc * .0024 * Math.min(1, w * 5 / Math.max(.05, dc * .016)) : 0);
        for (let j = 0; j <= M; j++) { const c = CO[j] * r, si = SI[j] * r; P[i++] = pts[s].x + n1.x * c + n2.x * si; P[i++] = pts[s].y + n1.y * c + n2.y * si; P[i++] = pts[s].z + n1.z * c + n2.z * si; }
      }
      mesh.geometry.attributes.position.needsUpdate = true;
    }
  }
  function spawn() {
    const i = nextP; nextP = (nextP + 1) % NP; const vs = ball.scale.x * BALL_R, o = i * 3, bp = ball.position;
    tg.subVectors(bp, prev); const L = tg.length(); if (L > 1e-5) tg.divideScalar(L); else tg.set(0, 0, 0);
    const ax = Math.random() * TAU, el2 = (Math.random() - .3) * 1.4, sp = 1.8 + Math.random() * 2.8;
    pPos[o] = bp.x + (Math.random() - .5) * vs; pPos[o + 1] = bp.y + (Math.random() - .5) * vs; pPos[o + 2] = bp.z + (Math.random() - .5) * vs;
    pVel[o] = Math.cos(ax) * sp - tg.x * 3; pVel[o + 1] = el2 * sp + 1.2 - tg.y * 3; pVel[o + 2] = Math.sin(ax) * sp - tg.z * 3;
    pLife[i] = 0; pRate[i] = 1 / (.45 + Math.random() * .3);
  }
  function stop() { S0 = null; fill.visible = hull.visible = false; if (tinted) { tinted.color.setRGB(1, 1, 1); ball.material.color.setRGB(1, 1, 1); halo.material.color.setRGB(1, 1, 1); tinted = null; } }
  function update(dt) {
    if (!S0 && !live) return;
    if (S0) {
      const S = G.shot;
      if (S !== S0 || G.view !== 'flight' || S.phase !== 'air') stop();
      else {
        const t = Math.min(S.t, 1), tA = S.sz.tA, k = 1 - smoother(clamp((t / tA - SZ_BURN) / (1 - SZ_BURN), 0, 1)), warm = 1 - clamp(t / tA, 0, 1);
        if (k > .002) { ribbon(S, t, k, performance.now() / 1000); fill.material.opacity = Math.min(1, k * 1.6); hull.material.opacity = Math.min(1, k * 1.6); fill.visible = true; hull.visible = true; }
        else fill.visible = hull.visible = false;
        tinted = ball.material; ball.material.color.setRGB(1, 1 - .2 * warm, 1 - .45 * warm); halo.material.color.setRGB(1, 1 - .32 * warm, 1 - .7 * warm); /* glows orange off the face, cools to white by the apex */
        if (k > .2) { acc += dt; let n = 0; while (acc > .05 && n++ < 2) { acc -= .05; spawn(); } if (acc > .05) acc = 0; }
        prev.copy(ball.position);
        if (k <= .002 && warm <= 0) stop();
      }
    }
    let n = 0;
    for (let i = 0; i < NP; i++) { if (pLife[i] >= 1) continue; const o = i * 3; pLife[i] = Math.min(1, pLife[i] + dt * pRate[i]); const dr = 1 - Math.min(.9, dt * 2.2);
      pVel[o] *= dr; pVel[o + 1] = pVel[o + 1] * dr - 7 * dt; pVel[o + 2] *= dr; pPos[o] += pVel[o] * dt; pPos[o + 1] += pVel[o + 1] * dt; pPos[o + 2] += pVel[o + 2] * dt; if (pLife[i] < 1) n++; }
    if (n || live) { aPos.needsUpdate = aLife.needsUpdate = true; sparkMat.uniforms.uPx.value = 16 * renderer.getPixelRatio(); }
    live = n; sparks.visible = n > 0;
  }
  return { start, shake, update, stop };
})());
__SP._rg = () => (new THREE.Vector3());
__SP._land = () => (new THREE.Vector3());
__SP._bc = () => (new THREE.Vector3());
__SP.camFollow = () => (new THREE.Vector3());
__SP.lookFollow = () => (new THREE.Vector3());
__SP._pos = () => (new THREE.Vector3());
__SP._fd = () => (new THREE.Vector3());
__SP._des = () => (new THREE.Vector3());
__SP._lk = () => (new THREE.Vector3());
__SP.distEl = () => ($('#distNum'));
let distShown = null;
const HUD_PIN_DIST = true; /* ROLLBACK: false -> the big top-left number is the planned shot again and counts the ball's own travel in flight (before v345). On: it is always how far the ball is from the HOLE, every mode, yards (feet when putting, like the putt pill), counting down in flight, and the word HOLE once the ball drops (Neil, 14 Nov: "how far to hole, not how far your club goes / is going") */
const hudDist = () => HUD_PIN_DIST ? pinDist() : G.D;
function setDist(yd, holed) { const n = HUD_PIN_DIST && holed ? 'HOLE' : G.mode === 'putt' ? Math.round(yd * 3) : Math.round(yd); if (n !== distShown) { setTxt(distEl, n); /* TEXT_DATA */ if (HUD_PIN_DIST && (n === 'HOLE') !== (distShown === 'HOLE')) holeWord(n === 'HOLE'); distShown = n; } } // yards in, feet shown when putting
/* HOLE_FIT (perfaudit 11-30): holeWord fitted HOLE by stepping the font down 2 px at a time, reading scrollWidth after each step: one forced layout per step, in the frame the
   ball drops (44 ms of one frame at 4x CPU on Augusta). The size it settles on depends only on the word, the box's width, the starting size and the fonts, so it is kept per
   (text, clientWidth, starting size, fonts status, viewport) and set straight away the next time: one layout read instead of a dozen. The first fit runs the same loop as before,
   so every size it sets is the size v726 would set. false = as v726 */
const HOLE_FIT = true;
__SP.HF_C = () => (new Map());
function holeWord(on) { /* HUD_PIN_DIST: HOLE takes the number's spot (shrunk to fit if the theme's font is wide); the yards/club line under it hides, keeping its space so nothing jumps */
  $('#dist').classList.toggle('holed', on); distEl.style.fontSize = ''; if (!on) return;
  const cs = getComputedStyle(distEl); let f = parseFloat(cs.fontSize); const hk = HOLE_FIT ? [distEl.textContent, distEl.clientWidth, f, cs.fontFamily, cs.letterSpacing, document.fonts ? document.fonts.status : '', innerWidth, innerHeight, devicePixelRatio].join('|') : null; /* HOLE_FIT */
  if (hk && HF_C.has(hk)) { const c = HF_C.get(hk); if (c !== f) distEl.style.fontSize = c + 'px'; return; }
  while (f > 24 && distEl.scrollWidth > distEl.clientWidth + 1) { f -= 2; distEl.style.fontSize = f + 'px'; } if (hk) HF_C.set(hk, f); }
const HOLE_PREFIT = true; /* perf836 (Neil: 'HOLE could already be there'): HOLE's fitted size is worked out ahead of time (under the start-up cover, again after the fonts arrive, a resize or a rotation), by holeWord itself on the real number, put back before anything is painted; the hole-out then finds it in HF_C (HOLE_FIT) and does one layout read instead of the fit loop (~21 ms at 4x CPU the first time). The same size, the same pixels. false = as v840 */
const HPF = { n: 0, t: 0, fw: false, why: '' };
function holePrefit(why) { /* HOLE_PREFIT: holeWord's own fit with HOLE in the number, all in one task (nothing painted in between), then the number as it was */
  try { if (!HOLE_PREFIT || !HOLE_FIT || !HUD_PIN_DIST || distShown === 'HOLE') return false; const D = $('#dist'); if (!D || D.classList.contains('holed') || distEl.style.fontSize !== '') return false;
    if (document.fonts && document.fonts.status !== 'loaded') { if (!HPF.fw) { HPF.fw = true; document.fonts.ready.then(() => { HPF.fw = false; hpfLater('fonts'); }); } return false; } /* (the key holds the fonts' status: fitted before they load, it would never match) */
    if (!distEl.clientWidth) return false; const txt = distEl.textContent; distEl.textContent = 'HOLE'; try { holeWord(true); } finally { holeWord(false); distEl.textContent = txt; } HPF.n++; HPF.why = why; return true; } catch (e) { return false; } }
function hpfLater(why) { clearTimeout(HPF.t); HPF.t = setTimeout(() => { const ric = window.requestIdleCallback; if (ric) ric(() => holePrefit(why), { timeout: 2000 }); else holePrefit(why); }, 400); } /* HOLE_PREFIT: after things settle */
__SP.$3ec21a6c = () => { if (HOLE_PREFIT) { addEventListener('resize', () => hpfLater('resize')); addEventListener('orientationchange', () => hpfLater('rotate')); }
};
/* ---- the landing camera for missed shots (Neil: "when shots aren't on target the broadcast camera is confusing where you're landing"). A miss is filmed so the ball AND
   one reference stay in frame: a big miss left/right gets a TOWER shot (high, behind the aim point, looking past it at the ball, the aim ring shown as a ghost); an approach
   that finishes short/long/beside the green gets the GREEN-SIDE REVERSE (from beyond the pin, looking back over the flag at the ball). Good shots keep v339's angle. */
const CAM_SMART = true; /* ROLLBACK: false -> the landing camera is exactly v339's for every shot */
const CAM_MISS_YD = 15, CAM_MISS_FRAC = .08, CAM_OFF_FW_YD = 8; /* tower: the finish (or landing) is off the aim line by more than max(15 yd, 8% of carry), or it is off the fairway it was aimed at and > 8 yd off line */
const CAM_GS_MIN = 8, CAM_GS_MAX = 60, CAM_GS_AIM = 12; /* green-side reverse: aimed within 12 yd of the green, finishes off the green 8-60 yd from the pin */
const CAM_FIT_X = .72, CAM_FIT_TOP = .6, CAM_FIT_BOT = .62; /* ball + reference must sit inside this share of the half-frame (NDC): side margin, the top HUD, the bottom readout */
const CAM_BALL_GND = .8; /* while a miss camera holds, the ball on the ground stays at least this share of the in-air readable size (~6 px), since these cameras stand 40-120 yd off */
const CAM_TOWER_ELS = [38, 44, 50, 56], CAM_TOWER_EL0 = 46, CAM_TOWER_TEE = .25; /* tower: looking down 38-56 deg (prefers ~46: reads like a map), placed beyond the aim point, leaning this much back toward the tee */
const CAM_BALL_MARK = true, CAM_MARK_PX = 22; /* ROLLBACK: false -> no sticker ring round the ball on a miss camera. Ring radius on screen, CSS px */
const CAM_GHOST = .4; /* the aim ring's ghost on a tower shot: this share of the ring's normal opacity */
const CAM_LEAD = true, CAM_RISE = true, CAM_ARC = true; /* ROLLBACKS (false -> as before). LEAD: on a miss the look carries the ball's own motion so it can't trail the ball off the edge of the frame while the camera swings. RISE: that camera climbs before it slides across, so it goes over the trees, not through them. ARC: it swings round the landing on a circle instead of cutting straight across, so a reverse angle never flies in under the ball */
const CAM_TAKE = { v: 'AC', A: { pit: 38, rate: null, edge: null, aim: 12, near: 60, pinOff: 30 }, B: { s0: .2, s1: .78, minS0: .12, cap: 125, h: [.5, .1], lift: .25, clear: 7, pinch: .35 }, C: { lead: 1.5, min: .5, max: .74, dolly: .14, rise: 1.2, up: [0, 4, 9], far: [1, 1.3], clear: 4 }, on: { gap: 7, gapH: .3, side: 3.5 } }; /* CAM_TAKE (v1.36 PROPOSAL, Neil 17 Dec: the follow camera that "flips around before the ball lands"): the flight camera's turn-around to a spot beyond the landing looking back (bcast, the near-the-green spot when it lands past the flag, the miss camera's green-side reverse) went in a straight line under the ball just after the apex (drives 1300-2100 deg/s, the ball off screen 3-6 frames). v (letters combine; Neil picked 'AC', 17 Dec: "I like A+C I think"): 'A' today's turn kept only where it reads (Neil 17 Dec: "the camera turning 180 degrees works well, like on a low drive that goes by the camera ... doesn't work as well on a shot falling short of the green"): any of the three turns, for any club, whose path, played out at the strike (as today's code would fly it), never looks up more than A.pit deg as it passes the ball (it goes by beside the ball, not under it; rate: deg/s and edge: the ball's offset in frame, null = not tested: a low ball that whooshes past turns fast and reads well) and whose end is readable: not short of the green it was aimed at (aim point within A.aim yd of the green, the miss camera's 'short'), and on an approach (landing within A.near yd of the flag) the flag within A.pinOff deg of the end view's aim; (a camera that looks on but still passes under or by the ball on its way and loses it, e.g. the near-the-green spot short of a long-carry landing, goes to the same spot the look-on way, never past the ball); anywhere else B or C (if in v), else the look-on take (behind and beside the landing looking on, never past the ball: on.gap + on.gapH x its height yd behind it); 'B' the turn as an orbit round the ball from s0 to s1 of the flight (earlier if it would pass cap deg/s, at most minS0; else a smaller turn), handed to the still end spot over h ([start as a share of the orbit, end s1 + h[1]]), lift x the ball's height higher and pinch of the way in mid-orbit (the horizon stays in, the camera stays over the fairway); 'C' a cut at the apex (lead s before landing at least, min..max of the flight) to a landing camera on the end spot (bcast: either side; up yd higher and far x further out where the view of the drop needs it), starting dolly x further out and rise yd up and pushing in to it; no tree crown within clear yd of either. Never with the pin cam (it has its own fly-in). null = as v1.31 */
function ctkTrees(S, L) { const x0 = Math.min(S.B.u, L.x) - 70, x1 = Math.max(S.B.u, L.x) + 70, z0 = Math.min(-S.B.v, L.z) - 70, z1 = Math.max(-S.B.v, L.z) + 70; return TREES.filter(t => !t.face && t.u > x0 && t.u < x1 && -t.v > z0 && -t.v < z1); } /* CAM_TAKE: the trees near the shot (once) */
function ctkFree(C, TR, m = 0) { if (C.x > bluffU(-C.z) - 3 || C.y < groundHW(C.x, C.z) + 2) return false; for (const t of TR) if (Math.hypot(C.x - t.u, C.z + t.v) < t.r + 1.5 + m && C.y < (t.gy ?? (t.gy = groundHeight(t.u, t.v))) + t.h + 2 + m * .5) return false; return true; } /* a camera spot: not over the bluff, under the ground or in a tree */
function ctkSeen(C, X, TR) { const sx = X.x - C.x, sz = X.z - C.z, sl = sx * sx + sz * sz || 1; for (let i = 1; i < 12; i++) { const k = i / 12 * .94, x = C.x + sx * k, z = C.z + sz * k; if (C.y + (X.y - C.y) * k < groundHW(x, z) + .3) return false; }
  for (const t of TR) { const k = clamp(((t.u - C.x) * sx + (-t.v - C.z) * sz) / sl, 0, .97), d = Math.hypot(C.x + sx * k - t.u, C.z + sz * k + t.v); if (d > t.r * .95) continue; const y = C.y + (X.y - C.y) * k, g = t.gy ?? (t.gy = groundHeight(t.u, t.v)); if (y > g + t.h * .3 && y < g + t.h) return false; } return true; } /* nothing solid between C and X (pickCam's test) */
function ctkOrb(T, bx, bz, cy, hb, tau, fd, rgt, out) { const u = clamp((tau - T.s0) / Math.max(1e-3, T.s1 - T.s0), 0, 1), e = u * u * (3 - 2 * u), th = lerp(T.th0, T.th, e), R = lerp(T.R0, T.R, e) * (1 - CAM_TAKE.B.pinch * Math.sin(Math.PI * u)), c = Math.cos(th), s = Math.sin(th) * T.sg; /* B: round the ball (its ground point), from behind it (th 0) to the end spot's angle, then eased onto that spot */
  out.set(bx + (-fd.x * c + rgt.x * s) * R, lerp(cy + T.y0, T.E.y, e) + (T.up || 0) * smoother(clamp(u / .3, 0, 1)) + CAM_TAKE.B.lift * Math.max(0, hb) * Math.sin(Math.PI * u), bz + (-fd.z * c + rgt.z * s) * R); /* (up: over the trees on the way, gone by the end spot) */ out.lerp(T.E, smoother(clamp((tau - T.h0) / Math.max(1e-3, T.h1 - T.h0), 0, 1))); out.y = Math.max(out.y, groundHW(out.x, out.z) + 2.5); return out; }
function ctkOnSpot(S, fd, rgt, L, aL, TR) { const O = CAM_TAKE.on, px = PIN.u - L.x, pz = -PIN.v - L.z, pa = px * fd.x + pz * fd.z; let back = 9 + Math.min(S.carry, 150) * .04; if (Math.hypot(px, pz) < 45 && pa < 0) back = Math.max(back, -pa + 9); /* landing past a nearby flag: short of the flag, looking on over it */
  const sd = S.landSide || 1; for (const s of [sd, -sd, 0]) for (const up of [0, 4, 8]) { const C = new THREE.Vector3(L.x - fd.x * back + rgt.x * s * O.side, 0, L.z - fd.z * back + rgt.z * s * O.side); C.y = groundHW(C.x, C.z) + 4 + aL * .06 + Math.max(0, back - 15) * .12 + up; if (ctkFree(C, TR)) return C; } return null; }
function ctkSim(S, fd, L, E, tau) { /* CAM_TAKE A: today's flight camera (the chase lerped to the end spot from half the flight), played out from now to the landing: the worst look up, turn rate and ball offset in frame */
  const c = camFollow.clone(), l = lookFollow.clone(), d = new THREE.Vector3(), b = new THREE.Vector3(), h = 1 / 30, tv = Math.tan(camera.fov * Math.PI / 360), th = tv * (camera.aspect || .46); let yp = null, pit = 0, rate = 0, edge = 0, sw = 0;
  for (let t = tau; t <= 1; t += h / S.dur) { const q = S.P(Math.min(t, 1)), gb = groundHW(q.u, -q.v), hb = Math.max(0, q.y - gb); b.set(q.u, q.y, -q.v); const w = clamp((t - .5) / .3, 0, 1), ws = w * w * (3 - 2 * w);
    d.copy(b).addScaledVector(fd, -11 - t * 4 - hb * .2); d.y = Math.max(groundHW(d.x, d.z) + 3.5, q.y * .5 + 4 + gb * .5); const x0 = d.x, y0 = d.y, z0 = d.z; d.lerp(E, ws);
    if (S.lcam) { if (CAM_RISE) d.y = Math.max(d.y, y0 + (E.y - y0) * (1 - (1 - ws) * (1 - ws))); if (CAM_ARC && ws > 0 && ws < 1) { const ax = x0 - L.x, az = z0 - L.z, bx = E.x - L.x, bz = E.z - L.z, a0 = Math.atan2(ax, az); let da = Math.atan2(bx, bz) - a0; da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI; sw = sw || Math.sign(da) || 1; if (Math.sign(da) === -sw) da += sw * 2 * Math.PI; const an = a0 + da * ws, r = lerp(Math.hypot(ax, az), Math.hypot(bx, bz), ws); d.x = L.x + Math.sin(an) * r; d.z = L.z + Math.cos(an) * r; d.y = Math.max(d.y, groundHW(d.x, d.z) + 3); } } /* (the miss camera's rise and arc) */
    c.lerp(d, 1 - Math.exp(-h * (2.6 + ws * 1.5))); d.copy(b); d.y -= hb * .22 * (1 - ws); l.lerp(d, 1 - Math.exp(-h * 7));
    const fx = l.x - c.x, fy = l.y - c.y, fz = l.z - c.z, fh = Math.hypot(fx, fz), yw = Math.atan2(fx, fz); pit = Math.max(pit, Math.atan2(fy, fh) * 180 / Math.PI); if (yp !== null) { let dy = yw - yp; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; rate = Math.max(rate, Math.abs(dy) / h * 180 / Math.PI); } yp = yw;
    const fl = Math.hypot(fh, fy) || 1, Fx = fx / fl, Fy = fy / fl, Fz = fz / fl, rx = -Fz, rz = Fx, rl = Math.hypot(rx, rz) || 1, ux = -Fy * Fx / rl, uy = fh / fl, uz = -Fy * Fz / rl, bx = b.x - c.x, by = b.y - c.y, bz = b.z - c.z, z = bx * Fx + by * Fy + bz * Fz;
    edge = Math.max(edge, z < .5 ? 9 : Math.max(Math.abs((bx * rx + bz * rz) / rl / z / th), Math.abs((bx * ux + by * uy + bz * uz) / z / tv))); }
  return { pit: Math.round(pit), rate: Math.round(rate), edge: +edge.toFixed(2) }; }
function ctkPlan(S, fd, rgt, L, E, tree, tau) { const V = CAM_TAKE.v || '', T = S.ctk = { k: 'today', why: '' }; /* CAM_TAKE: once a shot, as soon as the miss camera is known */
  if (S.pc || S.putt || tree || S.carry <= 60) { T.why = S.pc ? 'pin cam' : 'no swing'; return; }
  const ex = E.x - L.x, ez = E.z - L.z, el = Math.hypot(ex, ez) || 1, al = ex * fd.x + ez * fd.z, la = ex * rgt.x + ez * rgt.z, kind = T.kind = S.lcam ? S.lcam.kind : S.nearGreen ? 'near' : 'bcast';
  if (kind === 'tower') { T.why = 'tower'; return; } if (al / el < .17) { /* the end view looks on (no turn-around); with A, still played out: one that passes under the ball goes on to the same spot behind it */
    if (V.includes('A')) { const sim = T.sim = ctkSim(S, fd, L, E, tau); if (sim.pit > CAM_TAKE.A.pit || sim.edge > 1) { T.k = 'on'; T.E = E.clone(); T.why = sim.pit > CAM_TAKE.A.pit ? 'passes under' : 'loses the ball'; return; } } T.why = 'looks on'; return; }
  const aL = S.apex * (S.lk || SHOT_LIFT), A = CAM_TAKE.A, TR = ctkTrees(S, L), fall = () => { if (V.includes('A')) { const C = ctkOnSpot(S, fd, rgt, L, aL, TR); if (C) { T.k = 'on'; T.E = C; return; } } T.k = 'today'; };
  if (V.includes('A')) { const Q = CAM_TAKE.A, gL = greenGap(L.x, -L.z), short = kind === 'short' || (greenGap(S.B.u + G.dir.u * G.D, S.B.v + G.dir.v * G.D) <= Q.aim && gL > 0 && (L.x - PIN.u) * fd.x + (L.z + PIN.v) * fd.z < 0), sim = T.sim = ctkSim(S, fd, L, E, tau); /* today's turn, played out before it happens: the same test for every club */
    const px = PIN.u - E.x, pz = -PIN.v - E.z, vx = L.x - E.x, vz = L.z - E.z; let pa = Math.atan2(px, pz) - Math.atan2(vx, vz); pa = Math.abs(pa - Math.round(pa / (2 * Math.PI)) * 2 * Math.PI) * 180 / Math.PI; const behind = Math.hypot(PIN.u - L.x, -PIN.v - L.z) < Q.near && pa > Q.pinOff; /* an approach whose end view has the flag behind it or off the side */
    if (!short && !behind && sim.pit <= Q.pit && (Q.rate == null || sim.rate <= Q.rate) && (Q.edge == null || sim.edge <= Q.edge)) { T.why = 'reads well'; return; } T.why = short ? 'short of the green' : behind ? 'flag behind' : 'looks up ' + sim.pit; }
  T.E = E.clone(); T.sg = Math.sign(la) || S.landSide || 1;
  if (V.includes('C')) { const Q = CAM_TAKE.C; let ta = .5, ym = -1e9; for (let i = 1; i < 40; i++) { const q = S.P(i / 40); if (q.y > ym) { ym = q.y; ta = i / 40; } }
    T.tc = Math.max(tau, clamp(Math.max(ta + .04, 1 - Q.lead / S.dur), Q.min, Q.max)); const X = []; for (let i = 0; i <= 8; i++) { const q = S.P(T.tc + (1 - T.tc) * i / 8); X.push(new THREE.Vector3(q.u, q.y, -q.v)); } let cw = 'spot';
    for (const sg of kind === 'bcast' ? [1, -1] : [1]) for (const up of Q.up) for (const far of Q.far) { const Ec = new THREE.Vector3(L.x + fd.x * al * far + rgt.x * la * sg * far, 0, L.z + fd.z * al * far + rgt.z * la * sg * far); Ec.y = E.y - groundHW(E.x, E.z) + groundHW(Ec.x, Ec.z) + up; /* the landing camera: the end spot (bcast: either side), further out and higher where the view needs it */
      const E0 = new THREE.Vector3(L.x + (Ec.x - L.x) * (1 + Q.dolly), Ec.y + Q.rise, L.z + (Ec.z - L.z) * (1 + Q.dolly)); if (!ctkFree(Ec, TR, Q.clear) || !ctkFree(E0, TR, Q.clear)) continue; cw = 'view'; if (!X.every(x => ctkSeen(E0, x, TR) && ctkSeen(Ec, x, TR))) continue;
      T.E = Ec; T.E0 = E0; T.k = 'cut'; return; }
    T.why += ' cut blocked ' + cw; } /* C: a clear view of the drop from the landing camera */
  if (V.includes('B')) { const Q = CAM_TAKE.B, s1 = Q.s1, rad = Q.cap * Math.PI / 180; for (const sg of kind === 'bcast' ? [T.sg, -T.sg] : [T.sg]) for (const up of [0, 6, 12, 20]) { const Ee = sg === T.sg ? E : new THREE.Vector3(L.x + fd.x * al - rgt.x * la, E.y, L.z + fd.z * al - rgt.z * la);
      let th = Math.atan2(Math.abs(la), -al), s0 = Math.max(Q.minS0, Math.min(Q.s0, s1 - th * 1.5 / (rad * S.dur))), Ef = Ee; s0 = Math.max(s0, tau); const thMax = rad * (s1 - s0) * S.dur / 1.5; /* earlier on a short flight; still too quick: a smaller turn */
      if (th > thMax) { th = thMax; Ef = new THREE.Vector3(L.x + (-fd.x * Math.cos(th) + rgt.x * sg * Math.sin(th)) * el, 0, L.z + (-fd.z * Math.cos(th) + rgt.z * sg * Math.sin(th)) * el); Ef.y = groundHW(Ef.x, Ef.z) + (E.y - groundHW(E.x, E.z)); }
      const O = { E: Ef, sg, th, R: el, s0, s1, h0: lerp(s0, s1, Q.h[0]), h1: Math.min(.95, s1 + Q.h[1]), th0: 0, R0: 0, y0: 0, up }, P = new THREE.Vector3(); let ok = ctkFree(Ef, TR), bi = ok ? -1 : 99;
      for (let i = 0; i <= 12 && ok; i++) { const t = s0 + (1 - s0) * i / 12, q = S.P(t), g = groundHW(q.u, -q.v), hb = Math.max(0, q.y - g); O.R0 = 15 + t * 4 + hb * .2; ctkOrb(O, q.u, -q.v, Math.max(g + 3.5, q.y * .5 + 4 + g * .5), hb, t, fd, rgt, P); ok = ctkFree(P, TR, Q.clear) && ctkSeen(P, new THREE.Vector3(q.u, q.y, -q.v), TR); if (!ok) bi = i; }
      if (ok) { Object.assign(T, O); T.k = 'orbit'; return; } T.why += ' orbit blocked ' + sg + '/' + up + '@' + bi; } } /* B: the orbit's path clear of trees, the ground and the bluff (bcast: either side) */
  fall(); } /* (B / C blocked, or A alone: the look-on take with A, else today's) */
function rollCamPlan(S, fd, rgt, L, TR) { /* ROLL_CAM: once a shot: null unless the ball comes back toward the player by min yd; else the camera's two spots (C0 as it lands, C1 as it stops) and how far along the roll goes */
  const Q = ROLL_CAM, gp = S.gnd && S.gnd.pts; if (!Q || !gp || gp.length < 4) return null; const al = p => (p.x - L.x) * fd.x + (p.z - L.z) * fd.z, la = p => (p.x - L.x) * rgt.x + (p.z - L.z) * rgt.z, e = gp[gp.length - 1]; let mx = 0, im = 0; for (let i = 0; i < gp.length; i++) { const a = al(gp[i]); if (a > mx) { mx = a; im = i; } }
  const ae = al(e), back = mx - ae; if (back < Q.min) return null; const le = la(e), a1 = ae - Q.near, a0 = Math.max(a1, mx - Q.near - Q.keep), see = [im, .25, .5, .75, 1].map(k => gp[k === im ? im : Math.round(im + (gp.length - 1 - im) * k)]);
  const spot = (a, l, pts) => { for (const up of Q.ups) for (const s of S.carry > 60 ? [S.landSide || 1, -(S.landSide || 1), 0] : [0, 1, -1]) { const C = new THREE.Vector3(L.x + fd.x * a + rgt.x * (l + s * Q.side), 0, L.z + fd.z * a + rgt.z * (l + s * Q.side)); C.y = groundHW(C.x, C.z) + Q.h + up; if (C.y < e.y + 2.5 || !ctkFree(C, TR)) continue;
      let ok = true; for (const p of pts) { for (let k = .15; k < .95 && ok; k += .1) { const x = C.x + (p.x - C.x) * k, z = C.z + (p.z - C.z) * k; if (C.y + (p.y + .1 - C.y) * k < groundHW(x, z) + .05) ok = false; } if (!ok) break; } if (ok) return C; } return null; };
  const C1 = spot(a1, le * .6, a0 > a1 ? see.slice(2) : see), C0 = a0 > a1 + .5 ? spot(a0, 0, see.slice(0, 3)) : C1; return C0 && C1 ? { C0, C1, mx, back, al, tm: gp[im].t, f: 0 } : null; }
function rollCam(S, pos, chase, tau, tree) { /* ROLL_CAM: over the flight the camera comes to C0, there before the ball lands; from the ball's furthest point on it only ever backs, as far along as the ball has come */
  const T = S.rcm; if (S.phase === 'air') { const w = smoother(clamp((tau - .2) / .65, 0, 1)); chase.lerp(T.C0, w); } else { if (S.rollT >= T.tm) T.f = Math.max(T.f, clamp((T.mx - T.al(pos)) / T.back, 0, 1)); chase.copy(T.C0).lerp(T.C1, T.f); }
  chase.y = Math.max(chase.y, groundHW(chase.x, chase.z) + 2.5); }
function camTake(S, pos, fd, rgt, L, E, chase, cx0, cy0, cz0, tau, hb, tree, ws) { /* CAM_TAKE: re-aims the flight camera's target (chase) for the chosen take; today's take leaves it alone */
  if (S.ctk === undefined) { if (CAM_SMART && S.lcam === undefined) return; ctkPlan(S, fd, rgt, L, E, tree, tau); }
  if (ROLL_CAM && S.rcm === undefined && S.ctk) S.rcm = S.pc || tree || S.putt || !(S.ctk.k === 'on' || (S.ctk.k === 'today' && /no swing|looks on/.test(S.ctk.why))) ? null : rollCamPlan(S, fd, rgt, L, ctkTrees(S, L)); if (S.rcm) { chase.set(cx0, cy0, cz0); return rollCam(S, pos, chase, tau, tree); } /* ROLL_CAM */
  const T = S.ctk, air = S.phase === 'air'; if (!T || T.k === 'today') return;
  if (T.k === 'on') { chase.set(cx0, cy0, cz0).lerp(T.E, ws); if (air) { const O = CAM_TAKE.on, ba = (pos.x - L.x) * fd.x + (pos.z - L.z) * fd.z, ca = (chase.x - L.x) * fd.x + (chase.z - L.z) * fd.z, lim = ba - O.gap - hb * O.gapH; if (ca > lim) chase.addScaledVector(fd, lim - ca); } chase.y = Math.max(chase.y, groundHW(chase.x, chase.z) + 2.5); return; } /* A: on to the look-on spot, always behind the ball */
  if (T.k === 'orbit') { if (air && tau < T.s0) return; if (!T.go) { T.go = true; const ex = camFollow.x - pos.x, ez = camFollow.z - pos.z; T.th0 = Math.atan2((ex * rgt.x + ez * rgt.z) * T.sg, -(ex * fd.x + ez * fd.z)); T.R0 = Math.hypot(ex, ez); T.y0 = camFollow.y - cy0; T.s0 = tau; T.h0 = Math.max(T.h0, tau); T.snap = true; } /* starts exactly where the follow camera is */
    if (air) ctkOrb(T, pos.x, pos.z, cy0, hb, tau, fd, rgt, chase); else chase.copy(T.E); return; }
  if (T.k === 'cut') { if (air && tau < T.tc) return; if (!T.cut) T.cut = 1; chase.copy(T.E0).lerp(T.E, air ? smoother(clamp((tau - T.tc) / Math.max(1e-3, 1 - T.tc), 0, 1)) : 1); T.snap = true; } } /* C: the landing camera, pushing in */
const CAM_LOOK_T0 = .78; /* in the air the look stays on the ball; it only leans toward the reference over the last ~22% of the flight (and fully once it's down) */
__SP._lcd = () => (new THREE.Vector3());
__SP._lpv = () => (new THREE.Vector3());
function pickCam(S, fd) { const g = pickCamG(S, fd); let r; while (!(r = g.next()).done); return r.value; } /* PICKCAM_SLICE: the search as one call (the generator straight through) */
function* pickCamG(S, fd) { /* once per shot, at the strike (S.land / S.end / S.gnd are all known): null keeps v339's broadcast angle */
  if (S.putt || S.carry <= 60 || S.endLie === 'green' || S.lieLand === 'trees' || S.lieLand === 'water' || S.endLie === 'water') return null; /* putts, short game (no swing round), a ball that finds the green, tree knock-downs, water and the cliff keep their own cameras */
  const B = S.B, du = G.dir.u, dv = G.dir.v, T = { u: B.u + du * G.D, v: B.v + dv * G.D }; /* the aim point (targetUV() at the strike) */
  const lat = p => Math.abs((p.u - B.u) * dv - (p.v - B.v) * du), miss = Math.max(lat(S.end), lat(S.land)), onFw = l => l === 'fairway' || l === 'fringe' || l === 'green' || l === 'tee';
  const W3 = (u, v, up) => new THREE.Vector3(u, groundHW(u, -v) + up, -v), E = W3(S.end.u, S.end.v, BALL_R), Ld = W3(S.land.u, S.land.v, BALL_R);
  const gp = S.gnd && S.gnd.pts, mid = gp && gp.length > 2 ? gp[gp.length >> 1] : null, q = S.P(.93), air = new THREE.Vector3(q.u, q.y, -q.v);
  const balls = [[E, 1], [Ld, 1], [air, 1.3]]; if (mid) balls.push([new THREE.Vector3(mid.x, mid.y + BALL_R, mid.z), 1]); /* where the ball is while this camera holds: [point, margin scale] */
  const dPin = Math.hypot(S.end.u - PIN.u, S.end.v - PIN.v);
  let o = null;
  if (!S.holed && S.endLie !== 'green' && dPin >= CAM_GS_MIN && dPin <= CAM_GS_MAX && greenGap(T.u, T.v) <= CAM_GS_AIM) { /* green-side reverse: from beyond the pin, looking back at the ball over the flag */
    const P0 = W3(PIN.u, PIN.v, 0), along = (S.end.u - PIN.u) * (PIN.u - B.u) + (S.end.v - PIN.v) * (PIN.v - B.v);
    o = { kind: along < 0 ? 'short' : 'long', refs: [P0, W3(PIN.u, PIN.v, 4.4)], look: W3(PIN.u, PIN.v, 1.2), a: .42, az0: Math.atan2(P0.x - E.x, P0.z - E.z), span: 50, offPref: 14, els: [14, 20, 26, 33], el0: 22, rMax: 110, clear: 2.5, minPin: 7 };
  } else if (miss > Math.max(CAM_MISS_YD, CAM_MISS_FRAC * S.carry) || (onFw(lieAt(T.u, T.v)) && !onFw(S.endLie) && miss > CAM_OFF_FW_YD)) { /* tower: high, behind the aim point, looking past it at the ball */
    const T0 = W3(T.u, T.v, 0), tx = T0.x - E.x, tz = T0.z - E.z, tl = Math.hypot(tx, tz) || 1, px = tx / tl - fd.x * CAM_TOWER_TEE, pz = tz / tl - fd.z * CAM_TOWER_TEE; /* preferred: straight on past the aim point from the ball (a touch back toward the tee), so ball and ring stack up the tall frame: ring near, ball beyond */
    o = { kind: 'tower', refs: [T0], look: T0, a: .5, az0: Math.atan2(px, pz), span: 180, offPref: 0, els: CAM_TOWER_ELS, el0: CAM_TOWER_EL0, elW: 12, rMax: 170, clear: 8, minPin: 0, T: T0 };
  }
  if (!o) return null;
  const tv = Math.tan(26 * Math.PI / 180), th = tv * (camera.aspect || .46), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _d = new THREE.Vector3(), _l = new THREE.Vector3();
  const fits = C => { for (const [b, m] of balls) { _l.copy(b).lerp(o.look, o.a); _f.subVectors(_l, C).normalize(); _r.crossVectors(_f, _UP).normalize(); _u.crossVectors(_r, _f); /* the look is pulled from the ball toward the reference */
      for (const p of [b, ...o.refs]) { _d.subVectors(p, C); const z = _d.dot(_f); if (z < 2) return false; const x = _d.dot(_r) / (z * th), y = _d.dot(_u) / (z * tv); if (Math.abs(x) > CAM_FIT_X * m || y > CAM_FIT_TOP * m || y < -CAM_FIT_BOT * m) return false; } } return true; };
  const at = (az, el, R, out) => { _l.copy(E).lerp(o.look, o.a); const ce = Math.cos(el), y0 = _l.y; out.set(_l.x + Math.sin(az) * ce * R, y0 + Math.sin(el) * R, _l.z + Math.cos(az) * ce * R); return out; };
  const tgy = t => t.gy ?? (t.gy = groundHeight(t.u, t.v));
  const cx = (E.x + o.look.x) / 2, cz = (E.z + o.look.z) / 2, rr = o.rMax * 1.3 + E.distanceTo(o.look) / 2 + 20, TR = TREES.filter(t => !t.face && Math.abs(t.u - cx) < rr + t.r && Math.abs(-t.v - cz) < rr + t.r); /* only the trees near enough to matter (one pass): Augusta has thousands */
  const seen = (C, X) => { const sx = X.x - C.x, sz = X.z - C.z, sl = sx * sx + sz * sz || 1; /* nothing solid between the camera and X: the ground, or a tree's canopy */
    for (let i = 1; i < 16; i++) { const k = i / 16 * .94, x = C.x + sx * k, z = C.z + sz * k; if (C.y + (X.y - C.y) * k < groundHW(x, z) + .3) return false; }
    for (const t of TR) { const k = clamp(((t.u - C.x) * sx + (-t.v - C.z) * sz) / sl, 0, .97), d = Math.hypot(C.x + sx * k - t.u, C.z + sz * k + t.v); if (d > t.r * .95) continue;
      const y = C.y + (X.y - C.y) * k, g = tgy(t); if (y > g + t.h * .3 && y < g + t.h) return false; } return true; };
  const ok = C => { if (C.x > bluffU(-C.z) - 3 || C.y < groundHW(C.x, C.z) + o.clear) return false; /* never out over the bluff, never under the ground */
    for (const t of TR) { if (Math.hypot(C.x - t.u, C.z + t.v) < t.r + 1.5 && C.y < tgy(t) + t.h + 2) return false; } /* never in a tree */
    if (o.minPin && Math.hypot(C.x - PIN.u, C.z + PIN.v) < o.minPin) return false;
    return seen(C, E) && seen(C, Ld) && o.refs.every(p => seen(C, _d.copy(p).setY(p.y + .4))); };
  const cands = [];
  for (let off = -o.span; off <= o.span; off += 10) for (const elD of o.els) { yield; if (o.span >= 180 && off === -180) continue;
    const az = o.az0 + off * Math.PI / 180, el = elD * Math.PI / 180; let lo = 6, hi = o.rMax; if (!fits(at(az, el, hi, _c))) continue;
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (fits(at(az, el, m, _c))) hi = m; else lo = m; } /* the nearest distance that fits the FOV with the margin */
    cands.push({ az, el, R: hi * 1.04, cost: hi / 60 + (1 - Math.cos((Math.abs(off) - o.offPref) * Math.PI / 180)) * 3 + Math.abs(elD - o.el0) / (o.elW || 40) }); }
  cands.sort((a, b) => a.cost - b.cost);
  for (const c of cands.slice(0, 40)) for (const k of [1, 1.15, 1.3]) { yield; const C = at(c.az, c.el, c.R * k, new THREE.Vector3()); if (ok(C)) return { kind: o.kind, pos: C, ref: o.look.clone(), a: o.a, T: o.T || null, gs: o.T ? Math.max(1, C.distanceTo(o.T) / 75) : 1 }; } /* a tree or the bluff in the way: back off a little, else the next best */
  return null; /* nowhere clean to stand: v339's angle */
}
const PC_BARS = true; /* v974 (Neil 13 Dec: "bring the bars back") */ /* PC_BARS (v891, Neil 12 Dec: "bars off for pin cam. Maybe we'll bring them back but want to see"): the pin cam's cinema bars. true = as v890 */
const TIPS_OFF = true; /* v996 (Neil 13 Dec): tips 1-3 off (first-swing, tap-to-aim, aim view); fast-forward and swing-cancel messages kept. false = as v995 */
const PIN_CAM = { ft: 7, end: 10, near: 9, nearLand: 20, hs: [1.1, 1.8, 2.6, 3.6], lead: 1, slow: .4, ease: .35, back: [7, 10, 13], side: [1.2, -1.2, 3, -3], h: 1.1, fov: 50, top: .3, fx: true }; /* Neil 11-29 ("if you hit a full shot that is going to land within 7 feet of the pin could we have a different camera angle take over and maybe some other kind of effect"; picked A, the pin cam, "also with E"): a full swing (full, power, punch) whose landing spot is within ft feet of the pin (known at the strike) cuts, lead s of flight before it lands, to a low camera (h yd up) back yd past the pin and side yd off the line, looking back up the shot (fov), level with a spot 40 yd back and 9 up, the flag a third in from the side, turning and tilting up only to keep the ball top of the frame out of the screen's top edge (top: margin, as a share of the half-height) and back down as it drops. The flight eases to slow x speed over ease s and stays slow to the touch-down, then speeds back up for the roll; cinema bars slide in. fx (E): an ink burst with yellow halftone where it lands, a sun glint on the ball in the air, and a sticker from where it finishes ("Kick in!" to 3 ft, "Stuffed!" to 6 ft, else "Dart!"; none when it goes in: that has its own stamp). Holding to fast-forward drops the slow-mo. Not in the tutorial, not off a tree or into water. The camera spot must clear the ball's roll, trees and the bluff and see the landing over the green's slopes, or there's no pin cam. null = as v669 */
/* PIN_CAM2 (Neil 30 Nov 00:51, "happens a bit quick and the camera seems a bit static"; picked 1-6 of the brainstorm, "make sure sound matches"):
   longer: it cuts in lead s of flight before the touch-down (was PIN_CAM.lead, 1); the slow-mo starts slowAt s out (ease s to PIN_CAM.slow) and sinks further to deep right at the
   touch-down (from deepAt s out, over deepEase s), holds deep for rollHold s of the roll and comes back to speed over rollUp s; at rest it holds hold ms more before the card.
   moving: through the descent the camera pushes in (push: share of its distance to the pin) and arcs arc degrees round the flag, away from the line, so the flag, trees and green
   slide past each other; every spot on the way is checked like the first one (bluff, trees, the roll, a slope hiding the landing) and it takes a smaller or no arc where it must.
   After the touch-down it follows the roll down to grass level: folH yd up, folD yd behind where the ball stops (the cup when it's holed), looking at the ball and the cup.
   sound: the touch-down's pitch follows the deeper slow-mo down to sndFloor (so it stays a knock on a phone speaker), and the breath in (pre s) ends on the touch-down at the new
   pace. null = the pin cam as v693. */
/* PC_HOLED (Neil 30 Nov 07:28): a full shot that goes in always gets the pin cam, wherever it landed (the other rules, like full swings only and no tutorial, still apply). false = holed shots follow the distance rule */
const PC_HOLED = true;
/* PIN_CAM3 (Neil 30 Nov 11:36-11:41, "pin cam still seems a bit boring ... the camera might be too low now and it's too static"; picked 1, 2, 3 and 5): on top of PIN_CAM2,
   1 high to low: the camera starts hTop yd up as it cuts in and cranes down to hLow yd (or the spot's own height, if a raised green needed more) by the touch-down;
   2 a big orbit: arc degrees round the flag through the descent (PIN_CAM2: 16), still checked spot by spot along the way (it takes less where trees or the bluff are);
   3 it follows the ball: the view is aimed between the ball and the flag (ball: the ball's share), not anchored on the flag;
   5 a zoom punch at the touch-down: the lens tightens to punch.fov in punch.in s, then eases out to punch.rest over punch.out s as it follows the roll down.
   The slow-mo and its sounds keep PIN_CAM2's timing. null = as v714. */
const PC_NICE = { v: 'BD', safe: { top: .68, bot: -.7, side: .75 }, w: { B: 4.5, C: 7, D: 5.5, BD: 4.5 }, barsOut: .4, cup: .3, fill: .72, pullRoll: [1.2, 1.1], wRoll: 7, B: { R: [17, 13, 21, 10], off: [18, -18, 32, -32, 0, 48, -48], h: [3.2, 4.5, 6], fov: 34, fovLand: 30.5, fovHold: 28, pull: [1.2, 1.1], dolly: .2, drift: 10, rise: .8, follow: .25, hold: 1500 }, C: { far: 1.35, pull: [1.2, .9], hLow: 2.4, hs: { t: .14, r: .04 }, punch: 12, shake: .07, side: 7, slide: [30, 15, 45, 0], sideH: 2.3, orbit: 40, hold: 1700 }, D: { pull: [.4, .35], back: [8, 6, 11], side: [10, 7, 13], h: [3, 4.2, 5.5], putt: [9, 7.5, 11], puttH: 2.8, ay: -.42, fov: 46, punch: 3, fovHold: 46, hold: 1600 }, BD: { pull: [1.2, 1.1], k: [.75, .45], fov: 46, ay: -.42, hold: 1600 } }; /* PC_NICE (Neil 13 Dec, the pin cam "even nicer", Neil picks): v picks the take (Neil picked 'BD'): 'BD' B's drop with D's ending (B's spots and drop; as it rolls out it swings round to D's putt line, k: how much of the swing the roll and the hold each carry, fov and ay its lens and framing at the end), 'B' broadcast (a still tower view behind the green, longer lens, follows the ball down, slow zoom in on the hold), 'C' hero (v998's crane and arc ending higher, an impact frame at the touch-down, runs beside the roll, swings round on the hold), 'D' putt line (short of the green to one side, ball over the shoulder, then round to behind the ball on the line to the cup); all keep the ball under the HUD on the way down, end with the horizon in shot and slide the bars off just before the card. fill: the share of the width the ball and the cup may span after the touch-down before the lens widens; pull: how far the view may turn off its aim to keep the ball in ([yaw, tilt up] in half-widths and half-heights of the view; pullRoll after the touch-down); far (C): how much further out than v998 the crane path runs; cup: how far the roll's aim leans from the ball to the cup from the touch-down (to half by the stop); safe: the clear part of the screen (-1..1) the ball is kept in; w: how quickly the aim follows (rad/s, critically damped; wRoll at least, after the touch-down); hold: ms at rest before the card (plus 650). null = as v998 */
const PC_HANDOFF = { hold: 700, bars: .5, glide: .6, far: 25, turn: 150, fade: [120, 200] }; /* PC_HANDOFF (v1.27, Neil 16 Dec: the pin cam's hand-off to the shot card "doesn't look very refined", picked all three; the glide: "the next shot is usually a putt right beside the hole ... make it smooth"): hold: ms at rest before the card (plus 650) for a shot not holed (was the take's, BD 1600); bars: s the bars take to slide out, as the card shows (its drop is .5 s; was barsOut s before it); the pin cam's picture stays put behind the shot card (no 1.5 s glide under it) and, when the card goes, glides to the next shot's view over glide s (the short way round, no roll; a putt or chip straight to its overhead / aim view); further apart than far yd, a turn of more than turn degrees or a tree or the ground in the way: a dip to sky instead, fade [in, out] ms. null = as v1.26 */
const PC_FLOW = { v: 'A', lead: .5, tau: 1.1, A: { push: .3, rise: 2, aim: .6 }, B: { frac: .6, max: 40, push: .08, rise: .6, aim: .3 }, glide: 1, turn: .6 }; /* PC_FLOW (v1.29, Neil 16 Dec on v1.27: "Pin cam still isn't 'smooth', there is a little pause that's odd. Let's have it be smooth the whole time"): from lead s before the ball stops until the putt view settles the camera never stops: a slow drift over the pin cam's pose (a critically damped step: from rest, fastest at tau s, then dying away toward its end framing without stopping), through the card; v: 'A' push-in (push of the way in toward the ball and the hole, up rise yd, the aim aim of the way down to them), 'B' orbit (round the hole toward the putt line's side, frac of the way, at most max degrees, a clear side; push, rise and aim as A's, smaller); closing the card glides on from the drift's own speed over glide s (a quintic Hermite: the drift's place and speed in, no kick, the next view exactly at the end; the turn round in the first turn of it; the lens and the putt / chip view blend on the same smoother ease). Not after a holed ball or a gimme. null = as v1.28 (the v1.27 hand-off) */
const PC_SMOOTH = { rise: .15, swing: .5, after: 2, rate: 1.15 }; /* PC_SMOOTH (v1.32, Neil 17 Dec: "There is still a small 'almost stop' before we show the post shot card that should just be one smooth transition"): for a ball not holed, the pin cam's moves after the touch-down (BD's swing round to the putt line, the step toward the ball, the aim's lean to the cup, PC_FLOW's drift) run on one clock from the touch-down instead of the roll's progress and the hold: each one's pace rises over rise s, then dies away on an exponential tail timed from the roll ahead (known at the touch-down): the swing's over swing x the roll's time (0.6-2 s), the drift's over the roll's time + after s, so it is still going at about half its pace when the card comes; rate: the flight's own pace (frame() plays the flight at 1.15x), which the take keeps behind the card (it slowed by 13% there) and which the glide's start speed is read in, so the camera slows steadily through the ball stopping and the card coming (no ease to rest at the stop, no second start after it), and the take itself runs on behind the card. null = as v1.31 */
const PC_FLYIN = { dur: 1, turn: .65, look: .25, side: 22, back: 8, up: 6, clear: 5, hTop: 40 }; /* PC_FLYIN (Neil 3 Dec 13:16, "pin view still feels very static, could we transition into pin view", picked A, fly-in): the pin cam no longer cuts in. Over dur s (real time) the camera flies from where the follow camera was, ahead along the shot in a low arc (arc: its peak as a share of the trip, between hMin and hMax yd up), to the pin view's spot on a curve that swings out side yd beside the landing spot (back yd short of it, up yd above the higher end, higher where a crown near the way needs clear yd, at most hTop over the ground), so it never passes straight over the landing; it looks round to the ball (in the first look of the way) and to the pin view's own aim over the last part (from turn). null = the cut, as v785 */
const PIN_CAM_ORBIT = { from: .5, deg: 60, dur: 2.4, hold: 800, fill: .7, up: .6 }; /* PIN_CAM_ORBIT (Neil 30 Nov 13:25, "after it lands and is starting to settle, could the camera rotate around a bit so you can see another perspective on how close it is"): from halfway through the roll the camera swings deg degrees round the spot between where the ball stops and the cup, over dur s, at the same low height, still looking at the ball and the cup; the side with no trees, bluff or rising ground in the way (neither: no swing). The close-up holds hold ms longer to finish the swing. fill: it backs off as it goes so the ball and the cup span at most this share of the view's width; up: yd it rises. null = as v716 */
const PIN_QUICK = true; /* PIN_QUICK (Neil 30 Nov 21:44, "the pin cam still seems a bit boring, like it's waiting for the ball a bit too long"): it cuts in later (1.25 s of flight before the touch-down, was 2) and the slow motion starts later (from 0.6 s out, the deepest from 0.25 s, was 1 and 0.35), so about 2 s of screen time before the landing instead of ~3.5, with the crane and arc moving faster over it; and the view leans further toward the falling ball (ball .7, was .55) and may tilt up further to catch it (up .9, was .55), so it's in shot sooner. false = as v737 */
const PIN_CAM3_FIT = { share: .6, arcs: [[1, 1], [.7, 1], [.45, 1], [-.45, 1], [-.7, 1], [.25, 1], [-.25, 1], [0, 1], [0, .5]] }; /* PIN_CAM3_FIT (Neil 30 Nov 12:18, "in the after pin cam we don't see the ball land, is that intentional?" no): on a phone held upright the view is only ~24 degrees wide, and the 50-degree arc could end 5 yd from the flag with the flag and the landing spot 28 degrees apart, so the view held the flag and the touch-down happened off screen. The arc now ends only where the flag and the landing spot both sit inside share of the view's width (a smaller arc, else none), and over the last third of the drop the view turns to between them (PIN_CAM3_LAND). null = as v715 */
__SP.PIN_CAM3 = () => ({ hTop: 9, hLow: 1.5, back: 12, arc: 50, push: .25, ball: PIN_QUICK ? .7 : .55, up: PIN_QUICK ? .9 : .55, fol: 5, punch: { fov: 40, in: .16, out: 1.2, rest: 47 } }); /* up: the view never tilts up more than this share of its half-height above the flag's foot (the green stays in shot); fol: the roll's grass spot this many yd behind the ball */
__SP.PIN_CAM2 = () => ({ lead: PIN_QUICK ? 1.25 : 2, slowAt: PIN_QUICK ? .6 : 1, deep: .25, deepAt: PIN_QUICK ? .25 : .35, deepEase: PIN_QUICK ? .2 : .3, rollHold: .25, rollUp: .9, hold: 1100, push: .22, arc: 16, folD: 3.2, folH: .5, sndFloor: .4, pre: .65 });
const PIN_CAM_SND = { k: .75, sub: .42, air: .22, mid: .16, swell: .07, pre: .5, echo: [[.13, .3, 1400], [.29, .14, 900]] }; /* Neil 11-29 ("Do 2 for pin cam. Make it really nice"): the pin cam's landing in slow motion, landing sounds only. The touch-down plays slowed down: every part of it (pitch, filters, the noise itself) at r^k of its pitch (.4x -> about half) and stretched to match, with a sub drop under it (sub), a push of low air (air) and two darker, quieter repeats of the knock (echo: [delay s, level, low-pass Hz]) for room. pre s before it lands, a rising breath of air (swell) leads into it. The bounces after it come back up to pitch as the roll speeds back up. null = the normal landing sounds, as v673 */
__SP.WHY = () => ({ last: null, log: (() => { try { return JSON.parse(localStorage.getItem('tp_pcwhy') || '[]'); } catch (e) { return []; } })() }); /* (kept on the phone across visits: the last 20) */ /* PC_WHY (Neil 11-29 23:37: 5 ft on Augusta 1, no pin cam): each shot landing within 30 ft that got no pin cam notes why (not a full swing, the distances, or every camera spot blocked, by what); window.__PC.why and the ?prof report */
__SP.PC = () => ((() => {
  const bars = $('#pcBars'), burst = $('#pcBurst'), stk = $('#pcStk'), glint = $('#pcGlint'), _v = new THREE.Vector3(), _t = new THREE.Vector3(), _lw = new THREE.Vector3(); let shown = false;
  const scr = (x, y, z) => { _v.set(x, y, z).project(camera); const R = RECT.canvas, A = RECT.app; return [(_v.x + 1) / 2 * R.width + R.left - A.left, (1 - _v.y) / 2 * R.height + R.top - A.top, _v.z < 1 && Math.abs(_v.x) < 1.3 && Math.abs(_v.y) < 1.3]; };
  const at = (el, p) => { el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; };
  const C2s = (rem) => { const C = PIN_CAM, D = PIN_CAM2; return lerp(1, C.slow, smoother(clamp((D.slowAt - rem) / C.ease, 0, 1))) * lerp(1, D.deep / C.slow, smoother(clamp((D.deepAt - rem) / D.deepEase, 0, 1))); }; /* PIN_CAM2: the rate rem s (of flight) out */
  const C2left = rem => { let t = 0; const n = 12; for (let i = 0; i < n; i++) t += rem / n / C2s(rem * (i + .5) / n); return t; }; /* real s to the touch-down */
  function path2(S, cu, cv, hh) { const D = PIN_CAM2, P = S.pc, gp = S.gnd.pts, pu = PIN.u, pv = PIN.v; /* PIN_CAM2: the push-in and arc through the descent, and the grass-level spot it follows the roll to */
    const fit = (u, v, y, tu, tv, ty, near) => { if (u > bluffU(v) - 3) return false; if (TREES.some(t => !t.face && Math.hypot(t.u - u, t.v - v) < (t.r || 1) + 1.5)) return false; for (const q of gp) if (Math.hypot(q.x - u, -q.z - v) < near) return false;
      for (let i = 1; i < 8; i++) { const k = i / 8, x = u + (tu - u) * k, w = v + (tv - v) * k; if (groundHW(x, -w) + .25 > y + (ty - y) * k) return false; } return true; };
    const a0 = Math.atan2(cv - pv, cu - pu), R0 = Math.hypot(cu - pu, cv - pv), d = S.rd, sg = Math.sign(d.u * (cv - pv) - d.v * (cu - pu)) || 1, lu = S.land.u, lv = S.land.v, ly = groundHW(lu, -lv) + .3;
    const E3 = PIN_CAM3, hAt = k => E3 ? lerp(E3.hTop, Math.max(hh, E3.hLow), smoother(k)) : hh; /* PIN_CAM3: high to low */
    const spot = (a, R, k = 1) => { const u = pu + Math.cos(a) * R, v = pv + Math.sin(a) * R; return { u, v, y: groundHW(u, -v) + hAt(k) }; };
    P.a0 = a0; P.R0 = R0; P.hh = hh; P.hAt = hAt; P.da = 0; P.pk = 0;
    const FIT = PIN_CAM3_FIT, hvF = PIN_CAM.fov * Math.PI / 360, hhF = Math.atan(Math.tan(hvF) * RECT.canvas.width / Math.max(1, RECT.canvas.height)), sepOK = (u, v) => { if (!FIT) return true; let a = Math.atan2(pu - u, pv - v) - Math.atan2(lu - u, lv - v); a -= Math.round(a / (2 * Math.PI)) * 2 * Math.PI; return Math.abs(a) <= hhF * 2 * FIT.share; }; /* PIN_CAM3_FIT */
    for (const [ar, pk] of FIT ? FIT.arcs : [[1, 1], [.7, 1], [.45, 1], [-.45, 1], [-.7, 1], [0, 1], [0, .5]]) { const da = sg * ar * (E3 ? E3.arc : D.arc) * Math.PI / 180, R1 = Math.max(4, R0 * (1 - (E3 ? E3.push : D.push) * pk)); let ok = true; { const q = spot(a0 + da, R1); if (!sepOK(q.u, q.v)) continue; }
      for (const k of [0, .2, .4, .6, .8, 1]) { const q = spot(a0 + da * k, R0 + (R1 - R0) * k + (E3 ? E3.back * (1 - smoother(k)) : 0), k); if (!fit(q.u, q.v, q.y, lu, lv, ly, 2.5)) { ok = false; break; } } if (ok) { P.da = da; P.R1 = R1; break; } }
    if (P.R1 == null) P.R1 = R0;
    const c1 = spot(a0 + P.da, P.R1), E = S.holed ? { u: pu, v: pv } : S.end, ey = groundHW(E.u, -E.v) + .15, b = Math.atan2(c1.v - E.v, c1.u - E.u); P.g = null; P.E = E;
    for (const o of [0, 25, -25, 50, -50]) { const a = b + o * Math.PI / 180, fd = PIN_CAM3 ? PIN_CAM3.fol : D.folD, u = E.u + Math.cos(a) * fd, v = E.v + Math.sin(a) * fd, y = groundHW(u, -v) + D.folH; if (fit(u, v, y, E.u, E.v, ey, 1)) { P.g = new THREE.Vector3(u, y, -v); break; } } if (!P.g && PIN_CAM_ORBIT) P.g = new THREE.Vector3(c1.u, c1.y, -c1.v); } /* (PIN_CAM_ORBIT: no spot to follow the roll to: it stays where it is, but still turns to the ball and the cup and swings round) */
  function arm(S, full) { off(); if (PC_HANDOFF) hstop(); if (burst.classList.contains('go')) burst.classList.remove('go'); if (stk.classList.contains('go')) stk.classList.remove('go'); S.pc = null; const C = PIN_CAM;
    const lf0 = Math.hypot(S.land.u - PIN.u, S.land.v - PIN.v) * 3; WHY.last = null; const why = r => { if (lf0 < 30) { WHY.last = { at: new Date().toISOString().slice(11, 19), hole: CID + ' ' + HOLE.n, mode: G.mode, landFt: Math.round(lf0), r }; WHY.log.push(WHY.last); if (WHY.log.length > 20) WHY.log.shift(); try { localStorage.setItem('tp_pcwhy', JSON.stringify(WHY.log)); } catch (e) {} } }; /* PC_WHY: why a close one got no pin cam */
    if (!C || !full || S.putt || (typeof TUT_PLAY !== 'undefined' && TUT_PLAY && CID === 'tut') || S.lieLand === 'water' || S.lieLand === 'trees' || S.lieLand === 'ob' || !(S.carry >= 40)) { why(!full ? 'not a full swing (' + G.mode + ')' : S.putt ? 'putt' : CID === 'tut' ? 'tutorial' : !(S.carry >= 40) ? 'short carry' : 'lie ' + S.lieLand); return; }
    { const lf = Math.hypot(S.land.u - PIN.u, S.land.v - PIN.v) * 3, ef = S.holed ? 0 : Math.hypot(S.end.u - PIN.u, S.end.v - PIN.v) * 3; if (!(PC_HOLED && S.holed) && !((lf <= C.ft && (C.end == null || ef <= C.end)) || (C.near != null && ef <= C.near && lf <= (C.nearLand ?? 1e9)))) { why('distance: landed ' + Math.round(lf) + ' ft, finished ' + Math.round(ef) + ' ft'); return; } } /* lands within ft and finishes within end, or (near: or it finishes within near ft having landed within nearLand ft: Neil 11-29 23:48 "finishes within 8 ft, as long as it landed within 20 ft", then "9ft within 20"; was off from 23:00) */ /* Neil 11-29: "it should stay close to get pin cam": "within 10ft for finish": it has to finish within end ft too (a holed one always counts). null = lands close is enough, as v670 */
    const rj = { bluff: 0, tree: 0, roll: 0, slope: 0 }; const d = S.rd, n = { u: -d.v, v: d.u }, gp = S.gnd.pts, gyP = groundHW(PIN.u, -PIN.v), lgy = groundHW(S.land.u, -S.land.v);
    for (const hh of (C.hs || [C.h])) for (const b of C.back) for (const sd of C.side) { const cu = PIN.u + d.u * b + n.u * sd, cv = PIN.v + d.v * b + n.v * sd, cy = groundHW(cu, -cv) + hh; /* (hs, Neil 11-29 22:54: a shot to a foot with no pin cam: behind a raised green the low camera can't see over the bank, and with every spot blocked there was no pin cam; it now climbs a step at a time until it can see the landing) */
      if (cu > bluffU(cv) - 3) { rj.bluff++; continue; }
      if (TREES.some(t => !t.face && Math.hypot(t.u - cu, t.v - cv) < (t.r || 1) + 1.5)) { rj.tree++; continue; }
      let ok = true; for (const q of gp) if (Math.hypot(q.x - cu, -q.z - cv) < 2.5) { ok = false; break; } if (!ok) { rj.roll++; continue; } /* the roll comes past the camera */
      for (let i = 1; i < 8 && ok; i++) { const k = i / 8, x = cu + (S.land.u - cu) * k, v = cv + (S.land.v - cv) * k; if (groundHW(x, -v) + .25 > cy + (lgy + .3 - cy) * k) ok = false; } if (!ok) { rj.slope++; continue; } /* a slope hides the landing */
      const lu = PIN.u - d.u * 40, lv = PIN.v - d.v * 40; S.pc = { on: false, r: 1, landed: false, skip: false, pos: new THREE.Vector3(cu, cy, -cv), fix: new THREE.Vector3(lu, gyP + 9, -lv), fixG: new THREE.Vector3(lu, gyP + 1.5, -lv), look: new THREE.Vector3(), lt: 0,
        word: S.holed ? '' : (() => { const f = Math.hypot(S.end.u - PIN.u, S.end.v - PIN.v) * 3; return f <= 3 ? 'Kick in!' : f <= 6 ? 'Stuffed!' : 'Dart!'; })() }; if (PIN_CAM2) path2(S, cu, cv, hh); if (PC_NICE && PC_NICE.v) nvPlan(S); /* PC_NICE */ return; } why('no camera spot (blocked: ' + Object.entries(rj).filter(e => e[1]).map(e => e[0] + ' ' + e[1]).join(', ') + ')'); }
  function rate(S, dt) { const P = S.pc, C = PIN_CAM; P.rdt = dt; /* (PC_FLYIN: real time) */ if (G.ff || G.ffR) P.skip = true; if (P.skip) return dt;
    if (P.nv && P.nv.v === 'C' && S.phase !== 'air' && PIN_CAM2) { const D = PIN_CAM2, h = PC_NICE.C.hs; P.lt += dt; const t = P.lt - h.t; P.r = t < 0 ? h.r : t < D.rollHold ? D.deep : lerp(D.deep, 1, smoother(clamp((t - D.rollHold) / D.rollUp, 0, 1))); return dt * P.r; } /* PC_NICE C: the impact frame (h.t s nearly frozen at the touch-down), then the v998 roll pace */
    if (S.phase === 'air' && PIN_CAM2) { const rem = (1 - S.t) * S.dur; if (rem > PIN_CAM2.lead) return dt; P.r = C2s(rem); /* PIN_CAM2 */
      if (PIN_CAM_SND && P.on && !P.sw) { const w = C2left(rem); if (w <= PIN_CAM2.pre) { P.sw = true; if (SOUND) SND.pcPre(ball.position, w); } } return dt * P.r; }
    if (PIN_CAM2 && S.phase !== 'air') { const D = PIN_CAM2; P.lt += dt; P.r = P.lt < D.rollHold ? D.deep : lerp(D.deep, 1, smoother(clamp((P.lt - D.rollHold) / D.rollUp, 0, 1))); return dt * P.r; }
    if (S.phase === 'air') { const rem = (1 - S.t) * S.dur; if (rem > C.lead) return dt; P.r = lerp(1, C.slow, smoother(clamp((C.lead - rem) / C.ease, 0, 1)));
      if (PIN_CAM_SND && P.on && !P.sw) { const w = rem / (1.15 * P.r); if (w <= PIN_CAM_SND.pre) { P.sw = true; if (SOUND) SND.pcPre(ball.position, w); } } /* PIN_CAM_SND: the breath in, ending on the touch-down */
      return dt * P.r; }
    P.lt += dt; P.r = lerp(C.slow, 1, smoother(clamp(P.lt / .6, 0, 1))); return dt * P.r; } /* back up to speed over .6 s of the roll */
  function cam(S, pos, dt) { const P = S.pc, C = PIN_CAM, D = PIN_CAM2; if (!P.on) { if (S.phase === 'air' && (1 - S.t) * S.dur > (D ? D.lead : C.lead)) return; P.on = true; shown = true; if (PC_BARS) bars.classList.add('on'); if (PC_FLYIN && S.phase === 'air') P.fi = { t: 0, p0: camera.position.clone(), d0: camera.getWorldDirection(new THREE.Vector3()), fov0: camera.fov }; }
    if (P.nv) { nvCam(S, pos, dt); return; } /* PC_NICE */
    if (D && P.R1 != null) { if (S.phase === 'air') { const k = smoother(clamp(1 - (1 - S.t) * S.dur / D.lead, 0, 1)), a = P.a0 + P.da * k, R = P.R0 + (P.R1 - P.R0) * k, Rb = R + (PIN_CAM3 ? PIN_CAM3.back * (1 - smoother(k)) : 0), u = PIN.u + Math.cos(a) * Rb, v = PIN.v + Math.sin(a) * Rb; P.pos.set(u, groundHW(u, -v) + (P.hAt ? P.hAt(k) : P.hh), -v); P.c1 = P.pos.clone(); /* (PIN_CAM3 back: starts further out while it's high, so it looks across the green, not straight down) */ /* PIN_CAM2: push in and arc (PIN_CAM3: and crane down) */
        if (PIN_CAM3) { const gyP = groundHW(PIN.u, -PIN.v), E3 = PIN_CAM3, c = P.pos, hv = C.fov * Math.PI / 360, hh = Math.atan(Math.tan(hv) * (RECT.canvas.width / Math.max(1, RECT.canvas.height)));
          const wr = a => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI, yF = Math.atan2(PIN.u - c.x, -PIN.v - c.z), yB = Math.atan2(pos.x - c.x, pos.z - c.z), eF = Math.atan2(gyP + 1 - c.y, Math.hypot(PIN.u - c.x, -PIN.v - c.z)), eB = Math.atan2(pos.y - c.y, Math.hypot(pos.x - c.x, pos.z - c.z));
          const yaw = yF + clamp(wr(yB - yF) * E3.ball, -hh * .5, hh * .5), el = eF + clamp((eB - eF) * E3.ball, -hv * .5, hv * E3.up); /* PIN_CAM3: the flag is the subject and always in shot; the view leans toward the ball as far as that allows */
          _t.set(c.x + Math.sin(yaw) * Math.cos(el) * 30, c.y + Math.sin(el) * 30, c.z + Math.cos(yaw) * Math.cos(el) * 30);
          { const w = smoother(clamp((k - .62) / .3, 0, 1)); if (w > 0) { const lu = S.land.u, lv = S.land.v, mx = (lu + PIN.u) / 2, mz = -(lv + PIN.v) / 2, my = (groundHW(lu, -lv) + gyP) / 2 + .4, d0 = _t.distanceTo(c) || 1, dx = mx - c.x, dy = my - c.y, dz = mz - c.z, dl = Math.hypot(dx, dy, dz) || 1; _t.lerp(_lw.set(c.x + dx / dl * d0, c.y + dy / dl * d0, c.z + dz / dl * d0), w); } } /* PIN_CAM3_LAND (Neil 30 Nov 12:18, "we don't see the ball land"): over the last third of the drop the view turns to the spot between where it lands and the flag, so the touch-down is in shot */
          if (!P.lk) { P.lk = true; P.look.copy(_t); } else P.look.lerp(_t, 1 - Math.exp(-dt * 10)); /* PIN_CAM3: aimed between the ball and the flag */
          camFollow.copy(P.pos); lookFollow.copy(P.look); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.position.copy(P.pos); camAim(P.look); /* CAM_UP */ camera.updateMatrixWorld(); if (P.fi) flyIn(P, S, pos); /* PC_FLYIN */
          if (C.fx) { const g = scr(pos.x, pos.y, pos.z); if (g && g[2]) { glint.classList.add('on'); if (ANIM_PARK_PLAY) pparkGlint(true); /* ANIM_PARK_PLAY */ at(glint, [g[0] - 9, g[1] - 9]); } else glint.classList.remove('on'); } return; } }
      else if (P.g && P.c1) { const gp = S.gnd.pts, T = gp[gp.length - 1].t, k = smoother(clamp(S.rollT / Math.max(.01, T), 0, 1)); P.pos.lerpVectors(P.c1, P.g, k); const gy = groundHW(P.pos.x, P.pos.z) + .3; if (P.pos.y < gy) P.pos.y = gy; /* follow the roll down to the grass */
        if (S.phase === 'done') { P.ht = (P.ht || 0) + dt; const e = smoother(clamp(P.ht / 1.6, 0, 1)) * .1; P.pos.x += (pos.x - P.pos.x) * e; P.pos.z += (pos.z - P.pos.z) * e; } /* the hold: a last little creep in */
        if (PIN_CAM_ORBIT && P.E) { const O = PIN_CAM_ORBIT, cx = (P.E.u + PIN.u) / 2, cz = -(P.E.v + PIN.v) / 2, rot = (a, o) => { const dx = P.pos.x - cx, dz = P.pos.z - cz, c = Math.cos(a), n = Math.sin(a); o.u = cx + dx * c - dz * n; o.z = cz + dx * n + dz * c; return o; };
          if (P.ob == null && S.rollT / Math.max(.01, T) >= O.from) { P.ob = 0; P.obT = 0; for (const sg of [1, -1]) { let ok = true; for (const f of [.34, .67, 1]) { const q = rot(sg * O.deg * Math.PI / 180 * f, {}), u = q.u, v = -q.z; if (u > bluffU(v) - 3 || TREES.some(t => !t.face && Math.hypot(t.u - u, t.v - v) < (t.r || 1) + 1.5) || groundHW(u, -v) + .3 > P.pos.y + 1.2) { ok = false; break; } } if (ok) { P.ob = sg; break; } } }
          if (P.ob) { P.obT += dt; const w = smoother(clamp(P.obT / O.dur, 0, 1)), q = rot(P.ob * O.deg * Math.PI / 180 * w, {}); P.obW = w; const gap = Math.hypot(P.E.u - PIN.u, P.E.v - PIN.v), hhF = Math.atan(Math.tan(camera.fov * Math.PI / 360) * RECT.canvas.width / Math.max(1, RECT.canvas.height)), r0 = Math.hypot(q.u - cx, q.z - cz) || 1, rT = Math.max(r0, gap / (2 * Math.tan(hhF * O.fill))), rr = lerp(r0, rT, w) / r0; P.pos.x = cx + (q.u - cx) * rr; P.pos.z = cz + (q.z - cz) * rr; P.pos.y += O.up * w; const gy2 = groundHW(P.pos.x, P.pos.z) + .3; if (P.pos.y < gy2) P.pos.y = gy2; } } /* (it steps back as it goes round, so the ball and the cup both fit side by side, and rises up a little) */ /* PIN_CAM_ORBIT */
        const pb = Math.hypot(pos.x - PIN.u, -pos.z - PIN.v), m = lerp(pb < 8 ? .4 : 0, .5, PIN_CAM_ORBIT && P.ob ? (P.obW || 0) : 0); /* (PIN_CAM_ORBIT: round the side it looks halfway between the ball and the cup) */ _t.set(pos.x + (PIN.u - pos.x) * m, pos.y + (groundHW(PIN.u, -PIN.v) + .1 - pos.y) * m, pos.z + (-PIN.v - pos.z) * m); /* the ball, and the cup when it's close */
        if (!P.lk) { P.lk = true; P.look.copy(_t); } else P.look.lerp(_t, 1 - Math.exp(-dt * 7)); camFollow.copy(P.pos); lookFollow.copy(P.look); camera.fov = PIN_CAM3 ? (q => { const t = P.lt || 0; return t < q.in ? lerp(C.fov, q.fov, smoother(t / q.in)) : lerp(q.fov, q.rest, smoother(clamp((t - q.in) / q.out, 0, 1))); })(PIN_CAM3.punch) : C.fov; /* PIN_CAM3: the zoom punch at the touch-down */ camera.updateProjectionMatrix(); camera.position.copy(P.pos); camAim(P.look); /* CAM_UP */ camera.updateMatrixWorld();
        if (C.fx) { glint.classList.remove('on'); if (!P.landed) { P.landed = true; burst.classList.add('go'); if (P.word) { stk.textContent = P.word; stk.classList.add('go'); } } if (P.landed) { const L = scr(S.land.u, groundHW(S.land.u, -S.land.v), -S.land.v); at(burst, L); } }
        return; } }
    const air = S.phase === 'air', F = air ? P.fix : P.fixG, c = P.pos, hv = C.fov * Math.PI / 360, ar = RECT.canvas.width / Math.max(1, RECT.canvas.height), hh = Math.atan(Math.tan(hv) * ar);
    const yP = Math.atan2(PIN.u - c.x, -PIN.v - c.z); let yL = Math.atan2(F.x - c.x, F.z - c.z) - yP; yL -= Math.round(yL / (2 * Math.PI)) * 2 * Math.PI; const yF = yP + Math.sign(yL || 1) * hh * .55, yB = Math.atan2(pos.x - c.x, pos.z - c.z), eF = Math.atan2(F.y - c.y, Math.hypot(F.x - c.x, F.z - c.z)), eB = Math.atan2(pos.y - c.y, Math.hypot(pos.x - c.x, pos.z - c.z));
    let dy = yB - yF; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; const yaw = yF + Math.sign(dy) * Math.max(0, Math.abs(dy) - hh * .8), el = Math.max(eF, eB - hv * (1 - C.top)); /* the level view unless the ball would leave it: then just enough to keep it in */
    _t.set(c.x + Math.sin(yaw) * Math.cos(el) * 30, c.y + Math.sin(el) * 30, c.z + Math.cos(yaw) * Math.cos(el) * 30); if (!P.lk) { P.lk = true; P.look.copy(_t); } else P.look.lerp(_t, 1 - Math.exp(-dt * 9));
    camFollow.copy(P.pos); lookFollow.copy(P.look); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.position.copy(P.pos); camAim(P.look); /* CAM_UP */ camera.updateMatrixWorld(); if (P.fi) flyIn(P, S, pos); /* PC_FLYIN */
    if (!C.fx) return;
    const g = air ? scr(pos.x, pos.y, pos.z) : null; if (g && g[2]) { glint.classList.add('on'); if (ANIM_PARK_PLAY) pparkGlint(true); /* ANIM_PARK_PLAY */ at(glint, [g[0] - 9, g[1] - 9]); } else glint.classList.remove('on');
    if (!air && !P.landed) { P.landed = true; burst.classList.add('go'); if (P.word) { stk.textContent = P.word; stk.classList.add('go'); } } /* (cleared at the strike: a fresh start with no forced layout) */
    if (P.landed) { const L = scr(S.land.u, groundHW(S.land.u, -S.land.v), -S.land.v); at(burst, L); }
    if (S.phase === 'done' && !PIN_CAM2 && bars.classList.contains('on')) bars.classList.remove('on'); } /* (PIN_CAM2: the bars stay through the hold) */
  const _fe = new THREE.Vector3(), _fd = new THREE.Vector3();
  const _fc = new THREE.Vector3();
  function flyIn(P, S, pos) { /* PC_FLYIN: from where the follow camera was, swoop out to the side of the shot and round to the pin view on a curve (a quadratic through a point beside the landing spot, high enough to clear any crown near it), keeping the falling ball in view, then settle onto the pin view's own aim */
    const F = P.fi, Q = PC_FLYIN; if (!F || F.done) return; F.t += P.rdt || 1 / 60; const u = clamp(F.t / Q.dur, 0, 1); if (u >= 1) { F.done = true; return; }
    const T = camera.position; if (!F.c) { const d = S.rd, lu = S.land.u, lv = S.land.v, sg = Math.sign(d.u * (-T.z - lv) - d.v * (T.x - lu)) || 1; /* (the side the pin view sits on) */
      let cu = lu - d.v * Q.side * sg - d.u * Q.back, cv = lv + d.u * Q.side * sg - d.v * Q.back, cy = Math.max(F.p0.y, T.y) + Q.up; /* beside and a little short of the landing spot */
      for (let i = 0; i <= 8; i++) { const k = i / 8, x = F.p0.x + (cu - F.p0.x) * k, z = F.p0.z + (-cv - F.p0.z) * k; for (const t of TREES) { if (t.face) continue; if (Math.hypot(t.u - x, t.v + z) < (t.r || 2) + 4) cy = Math.max(cy, groundHeight(t.u, t.v) + (t.h || 10) + Q.clear); } }
      F.c = new THREE.Vector3(cu, Math.min(cy, groundHW(cu, -cv) + Q.hTop), -cv); F.lk = new THREE.Vector3().copy(F.p0).addScaledVector(F.d0, 30); }
    const k = smoother(u), w0 = (1 - k) * (1 - k), w1 = 2 * k * (1 - k), w2 = k * k; _fe.set(F.p0.x * w0 + F.c.x * w1 + T.x * w2, F.p0.y * w0 + F.c.y * w1 + T.y * w2, F.p0.z * w0 + F.c.z * w1 + T.z * w2); const gy = groundHW(_fe.x, _fe.z) + 1.5; if (_fe.y < gy) _fe.y = gy;
    const a1 = smoother(clamp(u / Q.look, 0, 1)), a2 = smoother(clamp((u - Q.turn) / (1 - Q.turn), 0, 1)); _t.copy(F.lk).lerp(pos, a1).lerp(P.look, a2); /* look: from ahead of the follow camera to the ball, then to the pin view's own aim */
    const fv = lerp(F.fov0, camera.fov, k); camFollow.copy(_fe); lookFollow.copy(_t); camera.position.copy(_fe); camAim(lookFollow); /* CAM_UP */ if (Math.abs(camera.fov - fv) > .01) { camera.fov = fv; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); } /* (the flight camera applies camFollow / lookFollow after this) */
  /* PC_NICE (Neil 13 Dec, "make the pin cam even nicer"): takes on the pin view, picked by PC_NICE.v (B broadcast, C hero, D putt line, BD: B's drop with D's ending); P.nv is the plan made at the strike (no plan: the v998 pin cam) */
  const _nS = { y: 0, p: 0 }, _nT0 = { y: 0, p: 0 }, _nO = { y: 0, p: 0 }, _nA = new THREE.Vector3(), _nB = new THREE.Vector3(), _nL = new THREE.Vector3(), _nP = new THREE.Vector3(), _nC = new THREE.Vector3(), _nT = { y: 0, p: 0 };
  function nvClear(S, u, v, y, tg, near, trs) { if (u > bluffU(v) - 3 || y < groundHW(u, -v) + .6) return false; if (trs.some(t => Math.hypot(t.u - u, t.v - v) < (t.r || 1) + 1.5)) return false;
    for (const q of S.gnd.pts) if (Math.hypot(q.x - u, -q.z - v) < near) return false;
    for (const p of tg) for (let i = 1; i < 10; i++) { const k = i / 10, x = u + (p[0] - u) * k, w = v + (p[1] - v) * k, h = y + (p[2] - y) * k; if (groundHW(x, -w) + .25 > h) return false; for (const t of trs) if (Math.hypot(t.u - x, t.v - w) < (t.r || 1) * .8 && h < t.gy + (t.h || 10)) return false; } return true; } /* the spot itself (bluff, trees, the roll, under the ground) and a clear sight line to each target (no slope or tree between) */
  function nvStep(u, v, y, trs) { return !(u > bluffU(v) - 3 || y < groundHW(u, -v) + .5 || trs.some(t => Math.hypot(t.u - u, t.v - v) < (t.r || 1) + 1)); } /* a spot on the way */
  function nvPutt(S, c0, E, trs, Q) { const pu = PIN.u, pv = PIN.v, gyP = groundHW(pu, -pv), d = S.rd, R = Math.PI / 180, eu = E.u - pu, ev = E.v - pv, el = Math.hypot(eu, ev), ba = el > .6 ? Math.atan2(ev, eu) : Math.atan2(-d.v, -d.u), tgE = [[E.u, E.v, groundHW(E.u, -E.v) + .15], [pu, pv, gyP + .3]]; let c1 = null; /* the putt line: behind the ball, looking at the cup */
    for (const r of Q.putt) { for (const o of [0, 25, -25, 50, -50]) { const a = ba + o * R, u = E.u + Math.cos(a) * r, v = E.v + Math.sin(a) * r, y = groundHW(u, -v) + Q.puttH; if (nvClear(S, u, v, y, tgE, 1, trs)) { c1 = { u, v, y }; break; } } if (c1) break; } if (!c1) return null;
    const a0 = Math.atan2(c0.v - E.v, c0.u - E.u), r0 = Math.hypot(c0.u - E.u, c0.v - E.v), r1 = Math.hypot(c1.u - E.u, c1.v - E.v); let da = Math.atan2(c1.v - E.v, c1.u - E.u) - a0; da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI; /* round the ball, the way with nothing in it */
    for (const w of [da, da - Math.sign(da || 1) * 2 * Math.PI]) { let good = Math.abs(w) < 4.2; for (let i = 1; i < 6 && good; i++) { const k = i / 6, a = a0 + w * k, r = r0 + (r1 - r0) * k; good = nvStep(E.u + Math.cos(a) * r, E.v + Math.sin(a) * r, c0.y + (c1.y - c0.y) * k, trs); } if (good) return { c1, pol: { a0, da: w, r0, r1 } }; } return null; }
  function nvPlan(S) { const P = S.pc, V = PC_NICE.v, Q = PC_NICE[V]; P.nv = null; if (!Q || !PIN_CAM2 || !PIN_CAM3 || P.R1 == null) return;
    const pu = PIN.u, pv = PIN.v, gyP = groundHW(pu, -pv), lu = S.land.u, lv = S.land.v, E = S.holed ? { u: pu, v: pv } : S.end, d = S.rd, n = { u: -d.v, v: d.u }, R = Math.PI / 180;
    const trs = TREES.filter(t => !t.face && Math.abs(t.u - pu) < 75 && Math.abs(t.v - pv) < 75 && Math.hypot(t.u - pu, t.v - pv) < 75).map(t => ({ u: t.u, v: t.v, r: t.r, h: t.h, gy: groundHeight(t.u, t.v) })); /* (the trees that could stand between: once) */
    const tg = [[lu, lv, groundHW(lu, -lv) + .3], [E.u, E.v, groundHW(E.u, -E.v) + .15], [pu, pv, gyP + .3], [pu, pv, gyP + 2.4]], tgE = [[E.u, E.v, groundHW(E.u, -E.v) + .15], [pu, pv, gyP + .3]];
    const sd = Math.sign(n.u * (P.pos.x - pu) + n.v * (-P.pos.z - pv)) || 1; /* the side the v998 spot is on */
    const N = { v: V, hold: PC_HANDOFF && !S.holed ? PC_HANDOFF.hold : Q.hold, E, gyP }; /* (PC_HANDOFF: its hold) */ let ok = false;
    if (V === 'B' || V === 'BD') { const Q = PC_NICE.B, ab = Math.atan2(d.v, d.u); /* behind the pin, looking back up the shot */
      for (const r of Q.R) { for (const of of Q.off) { for (const h of Q.h) { const a = ab + sd * of * R, u = pu + Math.cos(a) * r, v = pv + Math.sin(a) * r, y = groundHW(u, -v) + h; if (!nvClear(S, u, v, y, tg, 2.5, trs)) continue;
        const a0 = a - sd * Q.drift * R, r0 = r * (1 + Q.dolly), u0 = pu + Math.cos(a0) * r0, v0 = pv + Math.sin(a0) * r0, y0 = Math.max(y, groundHW(u0, -v0) + h) + Q.rise; let good = nvClear(S, u0, v0, y0, tg.slice(0, 1), 2.5, trs);
        for (let i = 1; i < 4 && good; i++) { const k = i / 4; good = nvStep(u0 + (u - u0) * k, v0 + (v - v0) * k, y0 + (y - y0) * k, trs); } if (!good) continue; N.c0 = { u: u0, v: v0, y: y0 }; N.c1 = { u, v, y }; ok = true; break; } if (ok) break; } if (ok) break; }
      if (ok && V === 'BD') { const pp = nvPutt(S, N.c1, E, trs, PC_NICE.D); N.pt = pp && pp.c1; N.pol = pp && pp.pol; } } /* BD: from where B's drop ends, round to D's putt line (none clear: B's own ending) */
    else if (V === 'D') { for (const bk of Q.back) { for (const s of [sd, -sd]) { for (const w of Q.side) { for (const h of Q.h) { const u = lu - d.u * bk + n.u * s * w, v = lv - d.v * bk + n.v * s * w, y = groundHW(u, -v) + h; /* short of the landing, off to one side */
        if (!nvClear(S, u, v, y, tg, 2, trs)) continue; N.c0 = { u, v, y }; ok = true; break; } if (ok) break; } if (ok) break; } if (ok) break; }
      if (ok) { const pp = nvPutt(S, N.c0, E, trs, Q); N.c1 = pp && pp.c1; N.pol = pp && pp.pol; } }
    else if (V === 'C') { ok = true; N.far = 1; for (const f of [Q.far, (1 + Q.far) / 2]) { let good = true; for (const k of [0, .25, .5, .75, 1]) { const a = P.a0 + P.da * k, r = (P.R0 + (P.R1 - P.R0) * k) * f + PIN_CAM3.back * (1 - smoother(k)), u = pu + Math.cos(a) * r, v = pv + Math.sin(a) * r, y = groundHW(u, -v) + lerp(PIN_CAM3.hTop, Math.max(P.hh, Q.hLow), smoother(k)); good = k < 1 ? nvStep(u, v, y, trs) : nvClear(S, u, v, y, tg, 2.5, trs); if (!good) break; } if (good) { N.far = f; break; } } /* the v998 path, pulled out (far) so the flag isn't right on top of it, where that's clear too */
      const rl = Math.hypot(E.u - lu, E.v - lv), ru = rl > .5 ? (E.u - lu) / rl : d.u, rv = rl > .5 ? (E.v - lv) / rl : d.v, a1 = P.a0 + P.da, c1 = { u: pu + Math.cos(a1) * P.R1 * N.far, v: pv + Math.sin(a1) * P.R1 * N.far }; N.g = null;
      const ac = Math.atan2(c1.v - E.v, c1.u - E.u), rc = Math.hypot(c1.u - E.u, c1.v - E.v), r = Math.min(Q.side, Math.max(4, rc * .8)), cands = []; /* the roll's spot: slid round from the drop's end spot toward where it rolls (a short turn, no whip pan), closer in, at eye height */
      for (const o of Q.slide) for (const s of [1, -1]) { const a = ac + s * o * R, u = E.u + Math.cos(a) * r, v = E.v + Math.sin(a) * r; cands.push({ u, v, y: groundHW(u, -v) + Q.sideH, o, k: o ? (u - c1.u) * ru + (v - c1.v) * rv : 0 }); }
      cands.sort((x, y) => Q.slide.indexOf(x.o) - Q.slide.indexOf(y.o) || y.k - x.k); for (const q of cands) if (nvClear(S, q.u, q.v, q.y, tgE, 1, trs)) { N.g = { u: q.u, v: q.v, y: q.y }; break; }
      N.ob = 0; const cx = (E.u + pu) / 2, cv = (E.v + pv) / 2, gs = N.g || { ...c1, y: groundHW(c1.u, -c1.v) + Q.hLow }; for (const s of [1, -1]) { let good = true; for (const f of [.34, .67, 1]) { const a = s * Q.orbit * R * f, dx = gs.u - cx, dv = gs.v - cv; good = good && nvStep(cx + dx * Math.cos(a) - dv * Math.sin(a), cv + dx * Math.sin(a) + dv * Math.cos(a), gs.y, trs); } if (good) { N.ob = s; break; } } } /* the hold's swing round: the side with room */
    if (ok) P.nv = N; }
  function nvAim(c, A, ay, B, fov, o, pl) { const hv = fov * Math.PI / 360, hh = Math.atan(Math.tan(hv) * RECT.canvas.width / Math.max(1, RECT.canvas.height)), Z = PC_NICE.safe, tv = Math.tan(hv), dxA = A.x - c.x, dzA = A.z - c.z;
    let yaw = Math.atan2(dxA, dzA), pitch = Math.atan2(A.y - c.y, Math.hypot(dxA, dzA)) - Math.atan(ay * tv); /* the anchor sits at height ay on the screen (-1 bottom, 1 top) */
    if (B) { const dxB = B.x - c.x, dzB = B.z - c.z, yb = Math.atan2(dxB, dzB), pb = Math.atan2(B.y - c.y, Math.hypot(dxB, dzB)); let dy = yb - yaw; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI;
      if (Math.abs(dy) < 1.1) { const lim = Math.atan(Z.side * Math.tan(hh)), y0 = yaw, p0 = pitch; if (dy > lim) yaw += dy - lim; else if (dy < -lim) yaw += dy + lim; yaw = y0 + clamp(yaw - y0, -hh * pl[0], hh * pl[0]);
        const top = Math.atan(Z.top * tv), bot = Math.atan(Z.bot * tv); if (pb - pitch > top) pitch = pb - top; if (pb - pitch < bot) pitch = pb - bot; pitch = p0 + clamp(pitch - p0, -hv * .6, hv * pl[1]); } } /* the ball stays in the clear part of the screen (under the HUD, over the bottom bar): the least turn that keeps it in (none while it's still behind the camera) */
    o.y = yaw; o.p = pitch; return o; }
  function nvSpring(N, t, w, rdt) { if (!N.sp) { N.sp = { y: t.y, p: t.p, vy: 0, vp: 0 }; return N.sp; } const s = N.sp, h = 1 / 60; let dy;
    for (let e = rdt; e > 1e-6; e -= h) { const st = Math.min(h, e); dy = t.y - s.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; s.vy += (w * w * dy - 2 * w * s.vy) * st; s.vp += (w * w * (t.p - s.p) - 2 * w * s.vp) * st; s.y += s.vy * st; s.p += s.vp * st; } return s; } /* a critically damped follow: it eases into and out of every turn (no snap when one starts) */
  function nvFollow(N, A, w, rdt) { if (!N.as) { N.as = A.clone(); N.av = new THREE.Vector3(); return N.as; } const s = N.as, v = N.av, h = 1 / 60; for (let e = rdt; e > 1e-6; e -= h) { const st = Math.min(h, e); v.x += (w * w * (A.x - s.x) - 2 * w * v.x) * st; v.y += (w * w * (A.y - s.y) - 2 * w * v.y) * st; v.z += (w * w * (A.z - s.z) - 2 * w * v.z) * st; s.addScaledVector(v, st); } return s; } /* the aim point, the same way, in the world: the camera's own moves never lag the aim, only the point it looks at does */
  function nvCam(S, pos, dt) { const P = S.pc, N = P.nv, Q = PC_NICE[N.v], C = PIN_CAM, D = PIN_CAM2, rdt = P.rdt || dt, air = S.phase === 'air', gp = S.gnd.pts, T = gp[gp.length - 1].t, E = N.E, gyP = N.gyP;
    const k = air ? smoother(clamp(1 - (1 - S.t) * S.dur / D.lead, 0, 1)) : 1, rk = air ? 0 : clamp(S.rollT / Math.max(.01, T), 0, 1), lt = N.lt = air ? 0 : (N.lt || 0) + rdt; if (S.phase === 'done') N.ht = (N.ht || 0) + rdt;
    const hk = smoother(clamp((N.ht || 0) / ((650 + N.hold) / 1000), 0, 1)), cupY = gyP + .12, A = _nA, c = P.pos; let fov = C.fov, ay = -.25;
    if (air) { const lu = S.land.u, lv = S.land.v; A.set((lu + PIN.u) / 2, (groundHW(lu, -lv) + gyP) / 2 + .3, -(lv + PIN.v) / 2); } /* the drop: between where it lands and the flag */
    else { const f = sampleAt(gp, Math.min(T, S.rollT + .35)); _nL.set(f.x, groundHW(f.x, f.z) + .12, f.z); A.copy(_nL).lerp(_nB.set(PIN.u, cupY, -PIN.v), S.holed ? smoother(rk) : PC_NICE.cup + (.5 - PC_NICE.cup) * (PC_SMOOTH ? pcRd(lt, pcT(N, T).bs) : smoother(rk))); /* (PC_SMOOTH: the lean to the cup on the touch-down clock) */ } /* the roll: a little ahead of the ball, then between the ball and the cup (the cup when it drops) */
    if (N.v === 'B' || N.v === 'BD') { const Q = PC_NICE.B, c0 = N.c0, c1 = N.c1; c.set(c0.u + (c1.u - c0.u) * k, c0.y + (c1.y - c0.y) * k, -(c0.v + (c1.v - c0.v) * k)); /* a slow dolly in and drift through the drop */
      if (!air) { const f = Q.follow * (PC_SMOOTH && !S.holed ? pcRd(lt, pcT(N, T).bs) : smoother(rk)); /* (PC_SMOOTH) */ c.x += (pos.x - c.x) * f; c.z += (pos.z - c.z) * f; c.y = Math.max(c.y, groundHW(c.x, c.z) + 1.5); } /* then a little way after the roll */
      fov = air ? Q.fov : lt < .07 ? lerp(Q.fov, Q.fovLand, smoother(lt / .07)) : lerp(Q.fovLand, Q.fov, smoother(clamp((lt - .07) / .6, 0, 1))); if (S.phase === 'done' && N.v === 'B') fov = lerp(Q.fov, Q.fovHold, hk); ay = -.3; /* a small zoom punch at the touch-down, a slow zoom in through the hold */
      if (N.v === 'BD' && !air && N.pol) { const Z = PC_NICE.BD, m = PC_SMOOTH && !S.holed ? pcRd(lt, pcT(N, T).bs) : smoother(clamp(Z.k[0] * smoother(rk) + Z.k[1] * hk, 0, 1)), p = N.pol, a = p.a0 + p.da * m, r = p.r0 + (p.r1 - p.r0) * m; _nC.set(E.u + Math.cos(a) * r, c1.y + (N.pt.y - c1.y) * m, -(E.v + Math.sin(a) * r)); c.lerp(_nC, PC_SMOOTH && !S.holed ? m : smoother(m)); /* (PC_SMOOTH: the swing round on the touch-down clock, no ease to rest at the stop or at its end) */ c.y = Math.max(c.y, groundHW(c.x, c.z) + .6); fov = lerp(fov, Z.fov, m); ay = lerp(-.3, Z.ay, m); } } /* BD: as it rolls out, from B's pan round to D's putt line: the place, the aim and the lens blended, no cut */
    else if (N.v === 'D') { const c0 = N.c0, c1 = N.c1; c.set(c0.u, c0.y, -c0.v); /* short of the green, off to one side: it comes in over the shoulder and runs on to the flag */
      if (!air && c1) { const m = smoother(clamp(.75 * smoother(rk) + .45 * hk, 0, 1)), p = N.pol, a = p.a0 + p.da * m, r = p.r0 + (p.r1 - p.r0) * m; c.set(E.u + Math.cos(a) * r, c0.y + (c1.y - c0.y) * m, -(E.v + Math.sin(a) * r)); c.y = Math.max(c.y, groundHW(c.x, c.z) + .6); } /* round to the putt line as it rolls out */
      fov = air ? Q.fov : Q.fov - Q.punch * Math.sin(Math.PI * clamp(lt / .8, 0, 1)); if (S.phase === 'done') fov = lerp(Q.fov, Q.fovHold, hk); ay = air ? -.2 : Q.ay; }
    else { const E3 = PIN_CAM3; if (air) { const a = P.a0 + P.da * k, r = (P.R0 + (P.R1 - P.R0) * k) * N.far + E3.back * (1 - smoother(k)), u = PIN.u + Math.cos(a) * r, v = PIN.v + Math.sin(a) * r; c.set(u, groundHW(u, -v) + lerp(E3.hTop, Math.max(P.hh, Q.hLow), smoother(k)), -v); (N.c1 || (N.c1 = new THREE.Vector3())).copy(c); A.lerp(_nB.set(PIN.u, gyP + 1, -PIN.v), .35); } /* the v998 crane and arc, ending higher (the horizon in shot) */
      else { const c1 = N.c1 || c, g = N.g; if (g) { const m = smoother(rk); c.set(c1.x + (g.u - c1.x) * m, c1.y + (g.y - c1.y) * m, c1.z + (-g.v - c1.z) * m); } else c.copy(c1); /* along beside the roll */
        if (S.phase === 'done' && N.ob) { const cx = (E.u + PIN.u) / 2, cz = -(E.v + PIN.v) / 2, a = N.ob * Q.orbit * Math.PI / 180 * hk, dx = c.x - cx, dz = c.z - cz; c.x = cx + dx * Math.cos(a) - dz * Math.sin(a); c.z = cz + dx * Math.sin(a) + dz * Math.cos(a); c.y = Math.max(c.y, groundHW(c.x, c.z) + .6); } /* the hold: round the ball and the cup */
        if (S.holed && S.phase === 'done') { const f = .3 * hk; c.x += (PIN.u - c.x) * f; c.z += (-PIN.v - c.z) * f; } } /* holed: in on the cup */
      const hs = Q.hs.t; fov = air ? C.fov : lt < .06 ? lerp(C.fov, C.fov - Q.punch, smoother(lt / .06)) : lt < hs ? C.fov - Q.punch : lerp(C.fov - Q.punch, C.fov - 4, smoother(clamp((lt - hs) / .9, 0, 1))); ay = air ? -.2 : -.3; } /* the impact: a hard zoom punch held through the freeze */
    if (S.holed && S.phase === 'done') A.lerp(_nB.set(PIN.u, cupY + 1.2, -PIN.v), hk * .55); /* holed: the hold looks up the flag, through the confetti */
    if (!air && !S.holed) { const hh = Math.atan(Math.tan(fov * Math.PI / 360) * RECT.canvas.width / Math.max(1, RECT.canvas.height)); let g = Math.atan2(pos.x - c.x, pos.z - c.z) - Math.atan2(PIN.u - c.x, -PIN.v - c.z); g = Math.abs(g - Math.round(g / (2 * Math.PI)) * 2 * Math.PI); const need = Math.atan(Math.tan(g / 2) / PC_NICE.fill); if (need > hh) fov = Math.min(70, Math.atan(Math.tan(need) * RECT.canvas.height / Math.max(1, RECT.canvas.width)) * 360 / Math.PI); } /* the ball and the cup both in: the lens widens when they'd spread past fill of the width */
    const w = air ? PC_NICE.w[N.v] : Math.max(PC_NICE.w[N.v], PC_NICE.wRoll), As = nvFollow(N, A, w, rdt), pl = air ? Q.pull : PC_NICE.pullRoll, a0 = nvAim(c, As, ay, null, fov, _nT0, pl), a1 = nvAim(c, As, ay, air || !S.holed || rk < .9 ? pos : null, fov, _nT, pl); let oy = a1.y - a0.y; oy -= Math.round(oy / (2 * Math.PI)) * 2 * Math.PI; _nO.y = oy; _nO.p = a1.p - a0.p;
    const so = nvSpring(N, _nO, w, rdt), s = _nS; s.y = a0.y + so.y; s.p = a0.p + so.p; _nP.copy(c); /* the aim: exactly at the (followed) aim point, plus the turn that keeps the ball in, followed */
    if (N.v === 'C' && !air) { const a = Q.shake * Math.max(0, 1 - lt / .35); if (a > 0) { _nP.x += Math.sin(lt * 71) * a; _nP.y += Math.sin(lt * 53 + 1) * a; } } /* and a short shake */
    P.look.set(_nP.x + Math.sin(s.y) * Math.cos(s.p) * 30, _nP.y + Math.sin(s.p) * 30, _nP.z + Math.cos(s.y) * Math.cos(s.p) * 30);
    if (PC_FLOW && PC_FLOW.v && PC_HANDOFF && !air && !S.holed) { if (!N.fl && (PC_SMOOTH || S.phase === 'done' || (T - S.rollT) / 1.25 / Math.max(.05, P.r || 1) < PC_FLOW.lead) && !pcGimmeEnd(S)) N.fl = flowInit(S, _nP); if (N.fl) { const D = N.fl; (N.bp || (N.bp = new THREE.Vector3())).copy(pos); D.bP.copy(_nP); D.bL.copy(P.look); D.t = PC_SMOOTH ? lt : D.t + rdt; if (PC_SMOOTH) D.bd = pcT(N, T).bd; /* (PC_SMOOTH: the drift from the touch-down) */ flowPose(D, _nP, P.look); flowTrack(D, _nP, P.look, PC_SMOOTH ? rdt / PC_SMOOTH.rate : rdt); } /* (PC_SMOOTH: its speed in real time, for the glide) */ } /* PC_FLOW: the drift */
    camFollow.copy(_nP); lookFollow.copy(P.look); camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(_nP); camAim(P.look); /* CAM_UP */ camera.updateMatrixWorld(); if (P.fi) flyIn(P, S, pos); /* PC_FLYIN: the fly-in lands on this view */
    if (C.fx) { if (air) { const g = scr(pos.x, pos.y, pos.z); if (g && g[2]) { glint.classList.add('on'); if (ANIM_PARK_PLAY) pparkGlint(true); at(glint, [g[0] - 9, g[1] - 9]); } else glint.classList.remove('on'); }
      else { glint.classList.remove('on'); if (!P.landed) { P.landed = true; burst.classList.add('go'); if (P.word) { stk.textContent = P.word; stk.classList.add('go'); } } at(burst, scr(S.land.u, groundHW(S.land.u, -S.land.v), -S.land.v)); } } /* the same glint, burst and sticker as v998 */
    if (S.phase === 'done' && !N.off && !PC_HANDOFF && N.ht > (650 + N.hold) / 1000 - PC_NICE.barsOut) { N.off = true; bars.classList.remove('on'); } } /* the bars slide away just before the card */
  /* PC_HANDOFF: the pin cam's picture held behind the shot card (held: updateCamera waits), then from that pose to the next shot's view (blend, on the view updateCamera works out): a glide, or far apart a dip */
  const fade = $('#pcFade'), res = $('#result'), _hd = new THREE.Vector3();
  if (PC_HANDOFF) { bars.classList.add('hand'); bars.style.setProperty('--pcOut', PC_HANDOFF.bars + 's'); if (fade) { fade.style.setProperty('--pcFi', PC_HANDOFF.fade[0] / 1000 + 's'); fade.style.setProperty('--pcFo', PC_HANDOFF.fade[1] / 1000 + 's'); } }
  function hand() { const P = G.shot && G.shot.pc; G.pcHold = { st: 'card', fl: PC_FLOW && PC_FLOW.v && P && P.nv && P.nv.fl || null }; }
  /* PC_FLOW: the drift (a critically damped step over the pin cam's pose: A in toward the ball and the hole, B round the hole toward the putt line), and the spring the glide rides on */
  const _fP = new THREE.Vector3(), _fL = new THREE.Vector3(), _fA = new THREE.Vector3(), cstep = (t, w) => 1 - (1 + w * t) * Math.exp(-w * t);
  function flowArc(c, hx, hz, a) { for (const f of [.5, 1]) { const b = a * f, dx = c.x - hx, dz = c.z - hz, x = hx + dx * Math.cos(b) - dz * Math.sin(b), z = hz + dx * Math.sin(b) + dz * Math.cos(b); if (c.y < groundHW(x, z) + .8) return false; for (const t of TREES) { if (t.face) continue; if (Math.hypot(t.u - x, t.v + z) < (t.r || 2) + 1.5 && c.y < groundHeight(t.u, t.v) + (t.h || 10)) return false; } } return true; } /* the way round: no tree or rising ground */
  function flowInit(S, c) { const Q = PC_FLOW, V = Q[Q.v]; if (!V) return null; const b = S.end, F = new THREE.Vector3((b.u + PIN.u) / 2, 0, -(b.v + PIN.v) / 2); F.y = groundHW(F.x, F.z) + .15;
    const D = { t: 0, F, V, th: 0, hx: PIN.u, hz: -PIN.v, bP: new THREE.Vector3(), bL: new THREE.Vector3(), lp: null, ya: null, wy: 0, wp: 0, vP: new THREE.Vector3() };
    if (Q.v === 'B') { let d = Math.atan2(-b.v - D.hz, b.u - D.hx) - Math.atan2(c.z - D.hz, c.x - D.hx); d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; const th = Math.sign(d) * Math.min(Math.abs(d) * V.frac, V.max * Math.PI / 180); for (const f of [1, .5, .25]) if (flowArc(c, D.hx, D.hz, th * f)) { D.th = th * f; break; } } /* round toward the side the putt is played from (behind the ball, on its line to the hole) */
    return D; }
  function flowPose(D, P, L) { const V = D.V, p = PC_SMOOTH ? pcRd(D.t, D.bd || 3) : cstep(D.t, 1 / PC_FLOW.tau), dF = D.F.distanceTo(P); _fA.subVectors(L, P).normalize(); L.copy(P).addScaledVector(_fA, dF); /* the aim as a point at the ball and the hole's distance */
    if (D.th) { const a = D.th * p, c = Math.cos(a), s = Math.sin(a); for (const X of [P, L]) { const dx = X.x - D.hx, dz = X.z - D.hz; X.x = D.hx + dx * c - dz * s; X.z = D.hz + dx * s + dz * c; } } /* B: the view turned round the hole */
    P.x += (D.F.x - P.x) * V.push * p; P.z += (D.F.z - P.z) * V.push * p; P.y = Math.max(P.y + V.rise * p, groundHW(P.x, P.z) + .6); L.lerp(D.F, V.aim * p); }
  function flowTrack(D, P, L, dt) { const a = yp(_fA.subVectors(L, P), {}); if (D.lp && dt > 1e-4) { D.vP.subVectors(P, D.lp).divideScalar(dt); let dy = a.y - D.ya.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; D.wy = dy / dt; D.wp = (a.p - D.ya.p) / dt; } (D.lp || (D.lp = new THREE.Vector3())).copy(P); D.ya = a; } /* its speed and turn, for the glide to start from */
  function flowHeld(D, dt) { D.t += dt; _fP.copy(D.bP); _fL.copy(D.bL); flowPose(D, _fP, _fL); flowTrack(D, _fP, _fL, dt); camera.position.copy(_fP); camLook.copy(_fL); pcOrient(camLook); } /* behind the card: the drift goes on over the pin cam's last pose */
  const pcRd = (t, b) => { const a = PC_SMOOTH.rise, c = a * b / (a + b); return t <= 0 ? 0 : (b * (1 - Math.exp(-t / b)) - c * (1 - Math.exp(-t / c))) / (b - c); }; /* PC_SMOOTH: 0 -> 1, its pace rising over rise s from 0, then dying away over b s (never a stop, never a second start) */
  function pcT(N, T) { if (N.bs == null) { const ts = T / 1.25 + .5; N.bs = clamp(ts * PC_SMOOTH.swing, .6, 2); N.bd = ts + PC_SMOOTH.after; } return N; } /* PC_SMOOTH: the tails, from the roll's time ahead (its length at 1.25x, plus the slow motion's ~0.5 s) */
  function pcRun(H, dt) { const S = G.shot, P = S && S.pc, N = P && P.nv; if (!N || !N.bp || N.fl !== H.fl || S.phase !== 'done') return false; P.rdt = dt * PC_SMOOTH.rate; nvCam(S, N.bp, dt); /* (at the flight's pace: no slow-down as the card comes) */ camLook.copy(lookFollow); return true; } /* PC_SMOOTH: behind the card, the pin cam's take (and the drift over it) carries on as in flight */
  function pcOrient(L) { camAim(L); /* CAM_UP */ } /* PC_FLOW's one orientation call (the drift behind the card; the glide is oriented by updateCamera's own lookAt) */
  const hq = (s, T) => { const s3 = s * s * s, h0 = 1 - s3 * (10 - 15 * s + 6 * s * s); return [h0, (s - s3 * (6 - 8 * s + 3 * s * s)) * T, 1 - h0]; }; /* quintic Hermite weights: from a value at a speed (no acceleration) to a goal at rest over T s */
  function herm(o, x0, v0, g, s, T) { const [h0, h1, h2] = hq(s, T); o.set(x0.x * h0 + v0.x * h1 + g.x * h2, x0.y * h0 + v0.y * h1 + g.y * h2, x0.z * h0 + v0.z * h1 + g.z * h2); return o; }
  function hstop() { G.pcHold = null; if (fade && fade.classList.contains('on')) fade.classList.remove('on'); }
  function held(dt) { const H = G.pcHold, Q = PC_HANDOFF; if (G.camHold || MENU.on || FLY.on || G.drop) { hstop(); return false; } /* (multiplayer's own hold, home, a fly-over, a drop: as before) */
    if (H.st === 'card') { if (G.view === 'result' && !res.hidden) { if (H.fl && !(PC_SMOOTH && pcRun(H, dt))) flowHeld(H.fl, dt); return true; } /* (PC_FLOW: the drift goes on) */ /* the card is up: the picture stays */
      if (G.camTween) { hstop(); return false; } H.st = 'go'; H.t = 0; H.k = 0; H.am0 = H.am = G.aimT; return false; } /* the card went (a tap, its timer, multiplayer's) */
    if (H.st === 'glide' && H.sp) { H.t += dt; H.k = smoother(clamp(H.t / PC_FLOW.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); } /* PC_FLOW: the lens and the view blend on the glide's ease */
    else if (H.st === 'glide') { H.t += dt; H.k = smoother(clamp(H.t / Q.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); } /* (a putt's or chip's own view comes in with the glide, not 1.05 s after it: the aim blend rides on it) */
    else if (H.st === 'fade' && !H.sw && performance.now() - H.ft >= Q.fade[0] + 20) { H.sw = true; H.am = G.aimGoal; } return false; } /* (the dip: under full cover, straight to it) */
  const yp = (d, o) => { o.y = Math.atan2(d.x, d.z); o.p = Math.atan2(d.y, Math.hypot(d.x, d.z)); o.d = d.length(); return o; }, _hA = { y: 0, p: 0, d: 0 };
  function blend(pos, look, dt) { const H = G.pcHold, Q = PC_HANDOFF, c = camera.position; if (H.st === 'card') return;
    if (H.fin) { G.pcHold = null; if (!G.aimGoal) G.camEndT = performance.now(); return; } /* (as when a glide lands) */
    if (H.st === 'go') { H.p0 = c.clone(); H.l0 = camLook.clone(); H.a = yp(_hd.subVectors(camLook, c), {}); H.f0 = camera.fov; const B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - H.a.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI;
      let far = c.distanceTo(pos) > Q.far || (Math.abs(B.p) < 1.2 && Math.abs(dy) > Q.turn * Math.PI / 180); /* (looking nearly straight down, the turn doesn't count) */
      for (let i = 1; i <= 3 && !far; i++) { const k = i / 4, x = c.x + (pos.x - c.x) * k, y = c.y + (pos.y - c.y) * k, z = c.z + (pos.z - c.z) * k; if (y < groundHW(x, z) + .3) far = true; else for (const t of TREES) { if (t.face) continue; if (Math.hypot(t.u - x, t.v + z) < (t.r || 2) + 1 && y < groundHeight(t.u, t.v) + (t.h || 10)) { far = true; break; } } } /* the way there: under the ground or through a tree */
      H.st = far && fade ? 'fade' : 'glide'; if (H.st === 'fade') { fade.classList.add('on'); H.ft = performance.now(); } else if (H.fl) { const a0 = yp(_hd.subVectors(camLook, c), {}); H.sp = { p: c.clone(), v: H.fl.vP.clone(), y0: a0.y, p0: a0.p, d0: a0.d, wy: H.fl.wy || 0, wp: H.fl.wp || 0 }; H.t = dt; } } /* (PC_FLOW: the glide starts from the drift's place, aim and speed) */
    if (H.st === 'glide' && H.sp) { const Z = H.sp, T = PC_FLOW.glide, u = clamp((H.t || 0) / T, 0, 1); if (u >= 1) { H.k = 1; H.fin = true; return; } /* (there: exactly the next view) */
      const B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - Z.y0; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; const [h0, h1, h2] = hq(u, T), Ty = T * PC_FLOW.turn, [, y1, y2] = hq(clamp((H.t || 0) / Ty, 0, 1), Ty), yw = Z.y0 + Z.wy * y1 + dy * y2, pt = Z.p0 * h0 + Z.wp * h1 + B.p * h2, dd = Z.d0 * h0 + B.d * h2; /* the aim: pitch on the glide's curve, the turn (the short way round) done in the first turn of it, while the view still looks out, not down (near straight down a turn spins the picture) */
      herm(pos, Z.p, Z.v, pos, u, T); pos.y = Math.max(pos.y, groundHW(pos.x, pos.z) + .5); look.set(pos.x + Math.sin(yw) * Math.cos(pt) * dd, pos.y + Math.sin(pt) * dd, pos.z + Math.cos(yw) * Math.cos(pt) * dd); return; } /* PC_FLOW: from the drift, on to the next view (the place on the same curve; oriented by updateCamera's lookAt) */
    if (H.st === 'fade') { if (!H.sw) { pos.copy(H.p0); look.copy(H.l0); H.k = 0; return; } fade.classList.remove('on'); H.k = 1; H.fin = true; return; } /* under full cover: straight to the next view, then the dip goes */
    const k = H.k, A = H.a, B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - A.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; /* the short way round */
    const yw = A.y + dy * k, pt = A.p + (B.p - A.p) * k, dd = A.d + (B.d - A.d) * k; pos.lerpVectors(H.p0, pos, k); if (k < 1) pos.y = Math.max(pos.y, groundHW(pos.x, pos.z) + .5);
    look.set(pos.x + Math.sin(yw) * Math.cos(pt) * dd, pos.y + Math.sin(pt) * dd, pos.z + Math.cos(yw) * Math.cos(pt) * dd); if (k >= 1) H.fin = true; } /* the place, the aim and the lens eased together (a smoother ease in and out) */
  function off() { if (!shown) return; shown = false; bars.classList.remove('on'); glint.classList.remove('on'); }
  return { arm, rate, cam, off, hand, hstop, held, blend };
})());
__SP.$6d89b5c0 = () => { window.__PC = { cfg: PIN_CAM, why: WHY };
}; /* PIN_CAM test hook */
function camAim(L) { /* CAM_UP: aim the play camera at L (as camera.lookAt) with its screen-up carried over from the last frame near vertical */
  if (!CAM_UP) { camera.lookAt(L); return; }
  const F = CAM_UP, C = CAMU, P = camera.position, dx = L.x - P.x, dz = L.z - P.z, dy = P.y - L.y, hh = Math.hypot(dx, dz), d = Math.hypot(hh, dy);
  const same = C.fn === C.n, fresh = !C.u || C.n - C.fn > 2, cut = fresh || (!same && Math.hypot(P.x - C.px, P.y - C.py, P.z - C.pz) > F.cut + .2 * d), bud = same ? 0 : F.rate * Math.PI / 180 * Math.max(0, C.dt); /* (a second aim in one frame turns no further) */
  const still = !cut && !same && Math.hypot(P.x - C.px, P.y - C.py, P.z - C.pz) + Math.hypot(L.x - C.lx, L.y - C.ly, L.z - C.lz) < 1e-3 * d + 1e-4; /* a view at rest: nothing to carry through, so it settles onto the plain lookAt's picture */
  C.fn = C.n; C.px = P.x; C.py = P.y; C.pz = P.z; C.lx = L.x; C.ly = L.y; C.lz = L.z; const U = C.u || (C.u = new THREE.Vector3(0, 0, -1));
  const sg = dy < 0 ? -1 : 1, ay = Math.abs(dy); /* looking up (a high ball over a low camera): the same, mirrored (the plain lookAt's up is then the look's direction reversed) */
  if (ay <= .02 * hh || d < 1e-6) { if (hh > 1e-9) U.set(sg * dx / hh, 0, sg * dz / hh); C.steep = false; camera.lookAt(L); return; } /* about level: the plain lookAt */
  if (cut || hh < 1e-9 * d) { if (hh >= 1e-9 * d && hh / ay >= F.lo) U.set(sg * dx / hh, 0, sg * dz / hh); else if (cut) { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); u.y = 0; if (u.lengthSq() > 1e-8) U.copy(u.normalize()); else if (hh > 0) U.set(sg * dx / hh, 0, sg * dz / hh); } C.steep = hh / ay < F.b1; camera.up.copy(U); camera.lookAt(L); camera.up.set(0, 1, 0); return; } /* a cut: the plain lookAt's picture (straight down: the picture the camera had) */
  const r = hh / ay, sx = sg * dx / hh, sz = sg * dz / hh, ang = Math.atan2(U.x * sz - U.z * sx, U.x * sx + U.z * sz), sm = (a, b) => { const w = clamp((r - a) / (b - a), 0, 1); return w * w * (3 - 2 * w); };
  if (r >= F.b1 && !C.steep) U.set(sx, 0, sz); /* clear of vertical and caught up: exactly the plain lookAt */
  else { const w = r >= F.b1 || (still && r >= F.lo) ? 1 : Math.abs(ang) > Math.PI / 2 ? Math.min(sm(F.lo, F.hi), sm(F.b0, F.b1)) : sm(F.lo, F.hi), m = bud * w; /* (looking back against it: held until well clear of vertical) */
    if (Math.abs(ang) <= m) U.set(sx, 0, sz); else if (m > 0) { const a = Math.sign(ang) * m, c = Math.cos(a), s = Math.sin(a), x = U.x * c - U.z * s, z = U.x * s + U.z * c; U.set(x, 0, z).normalize(); } }
  C.steep = r < F.b1 || U.x * sx + U.z * sz < .99999; camera.up.copy(U); camera.lookAt(L); camera.up.set(0, 1, 0); }
function puttCamLook(S, dt) { /* PUTT_CAM_UP: the screen's up held while the camera looks (nearly) straight down; the plain lookAt once it is clear of vertical */
  const P = camera.position, dx = camLook.x - P.x, dz = camLook.z - P.z, dy = P.y - camLook.y, hh = Math.hypot(dx, dz), r = dy > 1e-6 ? hh / dy : 1;
  if (!S.cup) { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); u.y = 0; if (u.lengthSq() < 1e-8) u.set(dx, 0, dz); if (u.lengthSq() < 1e-8) u.set(0, 0, -1); S.cup = u.normalize(); } /* the overhead view's own screen-up (last frame's picture), flattened */
  const w = clamp((r - PUTT_CAM_UP.lo) / (PUTT_CAM_UP.hi - PUTT_CAM_UP.lo), 0, 1), k = w * w * (3 - 2 * w), U = S.cup;
  if (PUTT_CAM_UP.hold && hh > 1e-6 && U.x * dx + U.z * dz < 0) { camera.up.copy(U); camera.lookAt(camLook); camera.up.set(0, 1, 0); return; } /* v1.17 hold: the look points back against the screen-up: keep the picture as it is until it comes round */
  if (k >= 1 && hh > 1e-6) { U.set(dx / hh, 0, dz / hh); camera.lookAt(camLook); return; } /* clear of vertical: exactly the plain lookAt (its up is this direction) */
  if (k > 0 && hh > 1e-6) { const a = 1 - Math.pow(1 - k, Math.max(0, dt) * 60); U.x += (dx / hh - U.x) * a; U.z += (dz / hh - U.z) * a; const l = Math.hypot(U.x, U.z); if (l > 1e-6) { U.x /= l; U.z /= l; } else U.set(dx / hh, 0, dz / hh); } /* easing over to the look's own direction, at the same rate at any frame rate */
  camera.up.copy(U); camera.lookAt(camLook); camera.up.set(0, 1, 0); }
const PUTT_STEADY = { on: !/[?&]noputtsteady\b/.test(location.search) }; /* on for everyone since v3.80 (Neil 29 Dec 13:28; ?noputtsteady = off) (v3.76, Neil 29 Dec 12:25; tools/patches/v3_76_putt_steady.py): on a putt the picture keeps the heading it had at the strike instead of turning with the break */
function puttHead(S, fd) { if (S.phd) return S.phd; const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), l = camera.getWorldDirection(new THREE.Vector3()); u.y = 0; l.y = 0; const v = u.lengthSq() > l.lengthSq() ? u : l; if (v.lengthSq() < 1e-6) v.copy(fd); return S.phd = v.normalize(); } /* PUTT_STEADY: the way up the screen, on the ground, at the strike */
function updateFlight(dt) {
  const S = G.shot; const pos = _pos; if (PIN_CAM && S.pc) dt = PC.rate(S, dt); /* PIN_CAM: slow-mo on the close one */
  if (S.phase === 'air') {
    S.t += dt / S.dur; const t = Math.min(S.t, 1); const q = S.P(t); pos.set(q.u, q.y, -q.v);
    { // spin you can read: faster (still below the strobe point), and the axis tilt exaggerated so a draw/fade visibly leans
      const h = Math.hypot(S.axis.x, S.axis.z) || 1, ta = clamp(Math.atan2(-S.axis.y, h) * 2.6, -.95, .95), c = Math.cos(ta) / h;
      _ax.set(S.axis.x * c, -Math.sin(ta), S.axis.z * c); ball.rotateOnWorldAxis(_ax, clamp(12 + S.spin * .0042, 14, 50) * dt); }
    comet.visible = cometInk.visible = true; updateComet(S, t);
    S.puffAcc += dt; if (S.tq === 'perfect' && S.puffAcc > .09 && t > .04) { S.puffAcc = 0; puff(pos, .3 + q.y * .012, .7, 0xffd23f); }
    setDist(HUD_PIN_DIST ? Math.hypot(q.u - PIN.u, q.v - PIN.v) : Math.hypot(q.u - S.B.u, q.v - S.B.v));
    if (S.t >= 1) {
      S.phase = 'roll'; S.squash = 1; if (SOUND) SND.land(S, pos); /* SND_LAND: by surface, how hard it came down and how far from the camera */
      if (S.lieLand === 'water' && ravAt(S.land.u, S.land.v)) { for (let i = 0; i < 10; i++) puff(pos.clone(), .8 + Math.random() * .8, 1, hzPuff(S.land.u, S.land.v), new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 2, (Math.random() - .5) * 4)); sfx('plop'); } /* into Hunt 9's ravine scrub (H9_HAZARD): a burst of leaves, no splash */
      else if (S.lieLand === 'water') { for (let i = 0; i < 12; i++) puff(pos.clone().setY(pos.y + .2), .8 + Math.random(), .9, 0x8fd3ff, new THREE.Vector3((Math.random() - .5) * 3, 2 + Math.random() * 3, (Math.random() - .5) * 3)); sfx('splash'); }
      else if (S.lieLand === 'sand') { for (let i = 0; i < 8; i++) puff(pos.clone().setY(pos.y + .15), .6 + Math.random() * .6, .8, WSAND() ? 0xf7f6f1 : 0xf5dc93, new THREE.Vector3((Math.random() - .5) * 2.5, 1.5 + Math.random() * 2, (Math.random() - .5) * 2.5)); sfx('plop'); }
      else if (S.lieLand === 'trees') { for (let i = 0; i < 10; i++) puff(pos.clone(), .8 + Math.random() * .8, 1, 0x6cbf48, new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 2, (Math.random() - .5) * 4)); sfx('plop'); }
      else { puff(pos.clone().setY(pos.y + .1), .85, .5, 0xffffff, null, .6); sfx('plop'); } /* the touch-down ring: small and soft */
      if (S.lieLand === 'water' || S.lieLand === 'trees') callLie(S, S.lieLand, S.land); else S.callPending = true; /* splash / timber right away; anything else is called where it stops */
    }
  } else {
    const gp = S.gnd.pts, T = gp[gp.length - 1].t; S.rollT += dt * (S.putt ? 2.7 : 1.25); // putts play back quick so the greens feel fast
    const a = sampleAt(gp, Math.min(S.rollT, T)); _fwd.set(pos.x, 0, pos.z); pos.set(a.x, a.y + BALL_R - (S.lieLand === 'sand' ? .03 : 0), a.z);
    ballInCup(S.holed && Math.hypot(a.x - PIN.u, -a.z - PIN.v) < CUP.R + .02 && a.y < groundHeight(PIN.u, PIN.v) - .01);
    while (S.ev < S.gnd.events.length && S.gnd.events[S.ev].t <= S.rollT) { const ty = S.gnd.events[S.ev].type; if (SOUND) SND.ev(S, S.ev, ty, pos); /* SND_LAND: bounces, the cup, lips, rolling into water */ if (S.ev > 0 && ty === 'bounce') { S.squash = .7; sfx('plop'); } if (ty === 'holed') { sfx('plop'); flag.jiggle = 1.4; { const tp = G.stroke - HOLE.par, cn = !CONFETTI_SCALE ? 170 : (G.stroke === 1 || tp <= -3) ? 420 : tp === -2 ? 340 : tp === -1 ? 170 : tp === 0 ? 40 : 0; if (cn) setTimeout(() => CONFETTI.burst(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v, cn), 200); } showStamp('IN THE HOLE!', ''); AV.say(holedLine(), { mood: onPace(0) ? 'happy' : 'neutral', force: true }); } if (ty === 'lip') { AV.say(line('lip'), { mood: 'sad', force: true }); flag.jiggle = 1; } if (ty === 'hop') { AV.say(line('hop'), { mood: 'sad', force: true }); } S.ev++; }
    const mv = _ax.set(pos.x - _fwd.x, 0, pos.z - _fwd.z), sp = mv.length(); // rolling: turn about (up × travel); backing up spins it the other way
    if (sp > 1e-5) { mv.divideScalar(sp); ball.rotateOnWorldAxis(_fwd.crossVectors(_UP, mv).normalize(), sp / BALL_R * (S.putt ? 3.6 : 1.8)); } // the big cartoon ball turns quicker than true rolling so the roll reads as fast
    setDist(HUD_PIN_DIST ? Math.hypot(pos.x - PIN.u, -pos.z - PIN.v) : Math.hypot(pos.x - S.B.u, -pos.z - S.B.v), _bic);
    if (S.callPending && S.rollT >= T - 1 * 1.25) { S.callPending = false; if (!S.holed) callLie(S, S.endLie, S.end); } /* just before it stops: where it ended up, not where it landed */
    if (S.rollT >= T && S.phase !== 'done') { S.phase = 'done'; G.finTO = setTimeout(() => { G.finTO = 0; finishShot(); }, 650 + (PIN_CAM && PIN_CAM2 && S.pc && S.pc.on && !S.pc.skip ? (S.pc.nv ? S.pc.nv.hold : PIN_CAM2.hold + (PIN_CAM_ORBIT && S.pc.ob ? PIN_CAM_ORBIT.hold : 0)) : 0) + (PC_GIMME_WAIT && S.pc && S.pc.on && pcGimmeEnd(S) ? PC_GIMME_WAIT : 0)); } /* (v0.65 PC_GIMME_WAIT) */ /* (PC_NICE: its own hold) */ /* PIN_CAM2: the hold on the close one */
    if (CARD_PREBUILD && S.holed && S.phase === 'done') cardPreStep(S); else if (CARD_SHOT && !S.holed && S.phase === 'done') cardShotStep(S); /* CARD_SHOT: the shot card, the same way */ /* CARD_PREBUILD: the hole card, a piece a frame, while finishShot's 650 ms run */
  }
  if (S.phase !== 'air') { const cm = comet.material, ci = cometInk.material; cm.opacity = ci.opacity = Math.max(0, (cm.opacity ?? 1) - dt * 2.2); cm.transparent = ci.transparent = true; if (cm.opacity <= 0) comet.visible = cometInk.visible = false; }
  else { comet.material.opacity = cometInk.material.opacity = 1; }
  // keep the ball readable in the air: never smaller than ~6 px radius on screen (eases back to true size near the ground)
  const camD = camera.position.distanceTo(pos), rMin = 7.5 / (RECT.canvas.height / 2) * camD * Math.tan(camera.fov * Math.PI / 360);
  const want = S.phase === 'air' ? clamp(rMin / BALL_R, 1, 14) : CAM_SMART && S.lcam ? clamp(rMin * CAM_BALL_GND / BALL_R, 1, 14) : 1; S.vs = lerp(S.vs || ball.userData.k || 1, want, 1 - Math.exp(-dt * 10));
  let qs = 0; if (S.squash > 0) { S.squash = Math.max(0, S.squash - dt * 5); qs = Math.sin(S.squash * Math.PI) * .35; }
  ball.scale.set(S.vs * (1 + qs * .6), S.vs * (1 - qs), S.vs * (1 + qs * .6));
  halo.visible = S.phase === 'air'; if (halo.visible) { halo.position.copy(pos); halo.scale.setScalar(BALL_R * S.vs * 4.2); }
  ball.position.copy(pos); const sk = WATER_ROLLIN && S.sinkT != null && S.phase !== 'air' ? clamp((S.rollT - S.sinkT) / .4, 0, 1) : 0; /* WATER_ROLLIN: rolled into the water: sinking */ if (CAM_SMART && S.lcam && !(S.lieLand === 'water' && S.phase !== 'air')) ball.position.y = Math.max(pos.y, groundHW(pos.x, pos.z) + S.vs * BALL_R);
  if (sk > 0) { ball.position.y = lerp(ball.position.y, groundHW(pos.x, pos.z) - S.vs * BALL_R * 1.4, sk); if (!S.splashed && HAZ_WORDS && ravAt(S.end.u, S.end.v)) { S.splashed = true; for (let i = 0; i < 10; i++) puff(pos.clone().setY(groundHW(pos.x, pos.z) + .2), .8 + Math.random() * .8, 1, hzPuff(S.end.u, S.end.v), new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 2, (Math.random() - .5) * 4)); sfx('plop'); } /* HAZ_WORDS: rolled into a dry penalty area: leaves, no splash */ if (!S.splashed) { S.splashed = true; for (let i = 0; i < 12; i++) puff(pos.clone().setY(groundHW(pos.x, pos.z) + .2), .8 + Math.random(), .9, 0x8fd3ff, new THREE.Vector3((Math.random() - .5) * 3, 2 + Math.random() * 3, (Math.random() - .5) * 3)); sfx('splash'); } } /* the miss cameras keep the ball readable on the ground too: sit the bigger ball on the turf */ ballShadow.position.set(pos.x, groundHW(pos.x, pos.z) + .012, pos.z); ballShadow.scale.setScalar(1 + pos.y * .02); ballShadow.material.opacity = clamp(.35 - pos.y * .006, .08, .35);
  ballShadow.visible = !(S.lieLand === 'water' && S.phase !== 'air') && !(sk > 0);
  // chase cam
  // camera: chase off the tee, then swing round to a broadcast angle at the landing zone looking back up the shot
  const fd = _fd.set(G.dir.u, 0, -G.dir.v).normalize(), rgt = _rg.set(-fd.z, 0, fd.x);
  const tau = S.phase === 'air' ? Math.min(S.t, 1) : 1;
  const hb = S.phase === 'air' ? Math.max(0, pos.y - groundHW(pos.x, pos.z)) : 0; /* ball height above the ground under it */
  const chase = _des.copy(pos).addScaledVector(fd, -11 - tau * 4 - hb * .2); chase.y = Math.max(groundHW(chase.x, chase.z) + 3.5, pos.y * .5 + 4 + groundHW(pos.x, pos.z) * .5); /* hang back and stay low as it climbs: the ball soars above a visible ground */
  const L = _land.set(S.land.u, 0, -S.land.v);
  if (S.landSide == null) { /* which side of the landing to film from: the side the ball runs to, unless trees or the bluff are in the way there */
    const base = S.carry > 60 ? (Math.sign(-(S.end.u - S.land.u) * rgt.x - (S.end.v - S.land.v) * -rgt.z) || 1) : 1;
    const cost = sd => { const bx = L.x + fd.x * (9 + S.carry * .05) + rgt.x * sd * (9 + S.carry * .03), bz = L.z + fd.z * (9 + S.carry * .05) + rgt.z * sd * (9 + S.carry * .03); let c = bx > bluffU(-bz) - 2 ? 6 : 0;
      for (const t of TREES) { if (t.face) continue; const tx = t.u, tz = -t.v, ex = L.x - bx, ez = L.z - bz, k = clamp(((tx - bx) * ex + (tz - bz) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(bx + ex * k - tx, bz + ez * k - tz); if (d < t.r * 1.1) c += k < .15 ? 3 : 1; } return c; }; /* a tree at the camera (or between it and the ball) costs */
    S.landSide = S.carry > 60 && cost(-base) < cost(base) ? -base : base; }
  const side = S.landSide;
  const bcast = _bc.copy(L).addScaledVector(fd, 9 + S.carry * .05).addScaledVector(rgt, side * (9 + S.carry * .03)); bcast.y = groundHW(bcast.x, bcast.z) + 4.5 + S.apex * (S.lk || SHOT_LIFT) * .08;
  if (S.nearGreen ?? (S.nearGreen = greenGap(S.land.u, S.land.v) <= 25)) { // landing by the green: stand on the far side of the ball from the pin so the green is in the shot
    const gx = PIN.u - S.land.u, gz = -PIN.v + S.land.v, gl = Math.hypot(gx, gz) || 1, back = 9 + Math.min(S.carry, 150) * .04;
    bcast.set(L.x - gx / gl * back - gz / gl * 3.5 * side, 0, L.z - gz / gl * back + gx / gl * 3.5 * side); bcast.y = groundHW(bcast.x, bcast.z) + 4 + S.apex * (S.lk || SHOT_LIFT) * .06; }
  if (CAM_SMART && S.lcam === undefined) { if (PICKCAM_SLICE && S.phase === 'air' && tau < PICKCAM_SLICE.by) { if (!S.lcG) S.lcG = pickCamG(S, fd.clone()); const t0 = performance.now(); let r; do { r = S.lcG.next(); } while (!r.done && performance.now() - t0 < PICKCAM_SLICE.ms); if (r.done) { S.lcam = r.value; S.lcG = null; } } else if (S.lcG) { let r; while (!(r = S.lcG.next()).done); S.lcam = r.value; S.lcG = null; } else S.lcam = pickCam(S, fd); } /* PICKCAM_SLICE */ /* a miss: the tower or the green-side reverse (chosen once, cached like landSide) */
  if (CAM_SMART && S.lcam) bcast.copy(S.lcam.pos);
  { const lim = bluffU(-bcast.z) - 3; if (bcast.x > lim) { bcast.x = lim; bcast.y = Math.max(bcast.y, groundHW(bcast.x, bcast.z) + 4.5); } } /* never film from out over the bluff */
  const cliff = S.lieLand === 'water' && S.land.u > bluffU(S.land.v) - 1; /* over the bluff: it falls a few hundred feet to the lake */
  const tree = S.lieLand === 'trees' || cliff, w = S.carry > 60 && !tree ? clamp((tau - .5) / .3, 0, 1) : 0, ws = w * w * (3 - 2 * w); /* a tree cut the flight short: no swing round to a landing angle (it would end up in the branches); stay on the chase */
  const cy0 = chase.y, cx0 = chase.x, cz0 = chase.z; chase.lerp(bcast, ws); if (CAM_SMART && CAM_RISE && S.lcam) chase.y = Math.max(chase.y, cy0 + (bcast.y - cy0) * (1 - (1 - ws) * (1 - ws))); /* a miss camera rises ahead of its slide */
  if (CAM_SMART && CAM_ARC && S.lcam && ws > 0 && ws < 1) { const ax = cx0 - L.x, az = cz0 - L.z, bx = bcast.x - L.x, bz = bcast.z - L.z, a0 = Math.atan2(ax, az); let d = Math.atan2(bx, bz) - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; /* round the landing, the short way, and keep that way once picked (no flip near 180 deg) */
    S.lcam.sw = S.lcam.sw || Math.sign(d) || 1; if (Math.sign(d) === -S.lcam.sw) d += S.lcam.sw * 2 * Math.PI; const an = a0 + d * ws, r = lerp(Math.hypot(ax, az), Math.hypot(bx, bz), ws); chase.x = L.x + Math.sin(an) * r; chase.z = L.z + Math.cos(an) * r; chase.y = Math.max(chase.y, groundHW(chase.x, chase.z) + 3); }
  if (CAM_TAKE && CAM_TAKE.v && !S.putt && !cliff) camTake(S, pos, fd, rgt, L, bcast, chase, cx0, cy0, cz0, tau, hb, tree, ws); /* CAM_TAKE */
  if (CAM_SMART) { const gr = ghostRing, on = !!(S.lcam && S.lcam.T) && ws > .01; gr.visible = on; if (on) { gr.position.copy(S.lcam.T); gr.scale.setScalar(S.lcam.gs); for (const m of gr.children) m.material.opacity = m.userData.op * CAM_GHOST * ws; } } /* the aim ring, as a faint ghost, while the tower holds */
  if (CAM_SMART) { const mk = ballMark, f = CAM_BALL_MARK && S.lcam ? ws * (S.phase === 'air' ? smoother(clamp((tau - CAM_LOOK_T0) / (1 - CAM_LOOK_T0), 0, 1)) : 1) : 0; mk.visible = f > .01; if (mk.visible) { mk.position.copy(ball.position); mk.material.opacity = f; mk.scale.setScalar(CAM_MARK_PX * 128 / 40 * camD * Math.tan(camera.fov * Math.PI / 360) / (RECT.canvas.height / 2)); } } /* the ball's sticker ring: same size on screen wherever the camera stands, drawn over the trees */
  if (CAM_SMART && S.lcam && !S.rcm && ws > 0) { const k = (1 - Math.exp(-dt * 7)) * (S.fromTop ? smoother(clamp((S.age || 0) / .45, 0, 1)) : 1); lookFollow.addScaledVector(_lcd.subVectors(S.lcam.ref, pos), S.lcam.a * ws * (S.phase === 'air' ? smoother(clamp((tau - CAM_LOOK_T0) / (1 - CAM_LOOK_T0), 0, 1)) : 1) * k / (1 - k)); } /* pull the look from the ball toward the reference: with the follow below this is exactly following pos + a*ws*(ref - pos). */
  if (CAM_SMART && CAM_LEAD && S.lcam) { if (S.lpv) lookFollow.addScaledVector(_lpv.subVectors(pos, S.lpv), S.phase === 'air' ? smoother(clamp((tau - .25) / .25, 0, 1)) : 1); (S.lpv || (S.lpv = new THREE.Vector3())).copy(pos); } /* lead: this frame's step goes onto the look before the follow below, so the look keeps up with the ball (no lag); eased in from mid-climb so it's caught up before the swing starts */
  if (S.putt) { chase.copy(pos).addScaledVector(PUTT_STEADY.on ? puttHead(S, fd) : fd, -.75); chase.y = groundHW(pos.x, pos.z) + 6.6; }
  if (cliff) { const lim = bluffU(-chase.z) - 3; if (chase.x > lim) chase.x = lim; chase.y = Math.max(chase.y, TERRAIN_BASE + 7); } /* stay up on the clifftop and watch it drop to the water */
  const ein = S.fromTop ? smoother(clamp((S.age = (S.age || 0) + dt) / .45, 0, 1)) : 1; /* leaving the overhead view: start from rest */
  const k1 = (1 - Math.exp(-dt * (S.phase === 'air' ? (S.rcm ? 5 : 2.6 + ws * 1.5) : tree ? .6 : S.rcm ? 4 : 2))) * ein; camFollow.lerp(chase, k1); /* after a tree knocks it down: barely creep forward, just watch it drop */ if (S.ctk && S.ctk.snap) camFollow.copy(chase); /* CAM_TAKE: the orbit and the landing camera are placed exactly */
  _lk.copy(pos); _lk.y -= hb * .22 * (1 - ws); lookFollow.lerp(_lk, (1 - Math.exp(-dt * 7)) * ein); /* aim a little under a high ball so the course stays in frame */ if (S.ctk && S.ctk.cut === 1) { S.ctk.cut = 2; lookFollow.copy(_lk); } /* CAM_TAKE C: the cut starts on the ball */ else if (S.ctk && S.ctk.go && S.phase === 'air') lookFollow.lerp(_lk.setY(_lk.y + hb * .1 * (1 - ws)), smoother(clamp((tau - S.ctk.s0) * S.dur / .4, 0, 1))); /* CAM_TAKE B: through the orbit the look rides on the ball (caught up over 0.4 s), so the narrow portrait frame never loses it */
  S.kick = Math.max(0, (S.kick ?? (S.putt ? 0 : 7)) - dt * 9); S.fx = Math.max(0, (S.fx ?? Math.max(0, camera.fov - 52 - S.kick)) - dt * 4); camera.fov = 52 + S.kick * ein + S.fx; camera.updateProjectionMatrix();
  if (PUTT_STEADY.on && S.putt) { const h = puttHead(S, fd), e = (lookFollow.x - camFollow.x) * -h.z + (lookFollow.z - camFollow.z) * h.x; camFollow.x -= h.z * e; camFollow.z += h.x * e; } /* PUTT_STEADY: level with the look sideways, so the picture can't turn */
  if (PIN_CAM && S.pc) PC.cam(S, pos, dt); /* PIN_CAM: the low camera by the flag takes over */
  camera.position.copy(camFollow); camLook.copy(lookFollow); if (CAM_UP) camAim(camLook); /* CAM_UP: every flight, every putt */ else if (PUTT_CAM_UP && S.fromTop) puttCamLook(S, dt); else camera.lookAt(camLook);
  if (S.sz) SZ.shake(S, dt); /* PERFECT sizzle: a small impact shake on top of the settled view (v340) */
}
const CARD_FAST2 = true; /* sd626 (Neil's tablet ?prof logs: finishShot 19-21 ms, in its timeout and in the frame; at 6x CPU here up to 14 ms, of which up to 9.6 ms was the next shot's caddie set-up: CARD_FAST's single first step ran on into the club pick (autoMode, pickClub, clubWind) before its first pause): a sliced set-up now pauses once more, right after the ball and lie are set, before the club pick, so the shot card's timeout only places the ball; the pick runs in the following frames' caddie slices as the rest already did. The same set-up, the same numbers (the club and mode were only ever applied when the pick finished). false = as v626 */
const CARD_PREBUILD = true; /* cf585 (Neil: the hole-out stutters): the end-of-hole card's ~45 new elements (the scorecard rows, the stat boxes, the buttons) were created as it showed, so the frame it appeared in also worked out all their styles and layout (+26 ms on that frame at 4x CPU, with the confetti at its peak). A holed ball's card is now built in the frames between the ball stopping and finishShot (650 ms), a piece a frame, inside the card while it is still hidden and laid out off-screen (moved far left, its drop animation held). finishShot then finds the very same HTML already there and only shows it, at the same moment, with the same drop. If anything differs (or it didn't finish in time) finishShot writes it as before. false = as v585 */
const CARDPRE = { S: null, k: 0, at: {} };
function cardPreStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = null; P.at = {}; P.g = false; P.grid = P.svg = null; } if (P.k > (HOLED_SPLIT ? 5 : 3) || !r.hidden) return; /* only into a hidden card */ /* (HOLED_SPLIT: one more step) */
  try {
    if (P.k === 0) { /* this frame: only the strings: finishShot's log entry for a holed ball (no gimme, no pick-up), its card and its buttons */
      const ob = S.endLie === 'ob' && S.lieLand !== 'water', water = S.endLie === 'water' || S.lieLand === 'water' || ob, endU = S.end.u, endV = S.end.v, toPin = Math.hypot(PIN.u - endU, PIN.v - endV), total = Math.hypot(endU - S.B.u, endV - S.B.v), lie = water ? 'water' : S.endLie, rav = water && !ob && ravAt(endU, endV);
      const e = { n: G.stroke, club: S.putt ? 'Putter' : club().name, mode: G.mode, putt: !!S.putt, carry: Math.round(S.carry), total: Math.round(total), lie: ob ? 'ob' : water ? (rav ? ravLie(endU, endV) : 'water') : S.lieLand === 'trees' ? 'trees' : lie, pin: toPin, holed: !!S.holed, gimme: !!P.g }; const L2 = P.g ? [e, { n: G.stroke + 1, club: 'Putter', putt: true, gimme: true, conceded: true, lie: 'green', pin: 0, holed: true }] : [e]; /* HOLED_SPLIT: a gimme: the putt and the conceded one, as finishShot logs them */
      if (P.g) G.stroke++; try { P.card = holeCard((G.log || []).concat(L2)); } finally { if (P.g) G.stroke--; } P.cut = P.card.indexOf('</ol>') + 5; /* (a gimme: the card counts the conceded stroke, as finishShot's does) */ if (HOLED_SPLIT) { P.grid = resGridHtml(S, lie, water, toPin, total, true); const sw = G.lastSwing; P.svg = sw && sw.pts.length >= 2 ? swingSvgHtml(sw) : null; } /* HOLED_SPLIT: the (hidden) shot boxes and swing sketch too, as finishShot makes them */
      const btns = [['Quit', 'quit', 'quit'], HOLE_N < NINE.last(CID) ? ['Next hole ›', 'nexthole', true] : ROUND.holes.length ? ['Finish round', 'finish', true] : ['Play again', 'restart', true]];
      P.btns = btns.map(([l, a, go]) => `<button class="btn${go === 'quit' ? ' quit' : go ? ' go' : ''}" data-a="${a}"${go === 'hide' ? ' hidden' : ''}>${l}</button>`).join(''); P.k = 1; return; }
    const c = $('#resCard'), b = $('#resBtns');
    if (P.k === 1) { resCrest(); /* v3.30 */ r.classList.add('pre'); r.classList.add('final'); r.classList.remove('round'); if (P.cut > 5) { c.innerHTML = P.card.slice(0, P.cut); P.k = 2; } else { c.innerHTML = P.card; P.at.card = [c.firstElementChild, c.lastElementChild]; P.k = 3; } return; } /* the scorecard rows */
    if (P.k === 2) { c.insertAdjacentHTML('beforeend', P.card.slice(P.cut)); P.at.card = [c.firstElementChild, c.lastElementChild]; P.k = 3; return; } /* the stat boxes */
    if (P.k === 3) { b.innerHTML = P.btns; P.at.btns = [b.firstElementChild, b.lastElementChild]; P.k = 4; } /* the buttons */
    else if (P.k === 4 && HOLED_SPLIT) { P.k = 5; if (P.grid != null) { const g = $('#resGrid'); g.innerHTML = P.grid; P.at.grid = [g.firstElementChild, g.lastElementChild]; } if (P.svg != null) { const v = $('#resSwingSvg'); v.innerHTML = P.svg; P.at.svg = [v.firstElementChild, v.lastElementChild]; } hspPre(S, P.g ? G.stroke + 1 : G.stroke); } /* HOLED_SPLIT: the next frame: the word, the sub line fitted, the place */
    else if (P.k === 5 && HOLED_SPLIT) { P.k = 6; if (PAR_AT_CARD && HSP.S === S) try { const st = P.g ? G.stroke + 1 : G.stroke; HSP.par = hudParPre(hudParT({ n: HOLE_N, len: (ROUND.holes || []).length, d: st - HOLE.par })); } catch (er) { HSP.par = null; console.error(er); } } /* HOLED_SPLIT: and the frame after: the pink score's fit for the coming score (put back at once) */
  } catch (e) { P.k = 9; console.error(e); } }
const CARD_SHOT = true; /* pf591 (Neil, iPhone: "frame rate always seems to drop just before a modal pops up ... like post shot modal"): the shot card's ~40 new elements (the stat boxes, the tempo bar, the swing sketch's strokes, the button) were made as it showed, so the frame it appeared in also worked out all their styles and layout (+16 ms style, +10 ms layout on that frame at 4x CPU) and the card's drop started one heavy frame late. Like CARD_PREBUILD's hole card, the same markup is now put in, a piece a frame, during the 650 ms between the ball stopping and finishShot, inside the card while it is still hidden and laid out off-screen; finishShot finds the very same markup there and only shows it, at the same moment, with the same drop. Anything different (a gimme, a pick-up, a holed ball, a changed swing) and finishShot writes it as before. false = as v591 */
function cardShotStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = P.grid = P.svg = null; P.at = {}; P.g = false; } if (P.g) { cardPreStep(S); return; } /* HOLED_SPLIT: a gimme: the hole card */ if (P.k > 3 || !r.hidden) return; /* CARD_SHOT: only into a hidden card */
  try {
    if (P.k === 0) { /* the strings, as finishShot will make them for a ball that's not in (no gimme, no pick-up) */
      const ob = S.endLie === 'ob' && S.lieLand !== 'water', water = S.endLie === 'water' || S.lieLand === 'water' || ob, endU = S.end.u, endV = S.end.v, toPin = Math.hypot(PIN.u - endU, PIN.v - endV), total = Math.hypot(endU - S.B.u, endV - S.B.v), lie = water ? 'water' : S.endLie;
      const holed = lie === 'green' && toPin < .06, gimme = !holed && !water && lie === 'green' && toPin * 3 < 4.5 && !(TUT_PLAY && CID === 'tut' && G.stroke < 4), pickup = MAX_TRIPLE && !(TUT_PLAY && CID === 'tut') && !holed && !gimme && G.stroke + (water ? 1 : 0) >= HOLE.par + 2;
      if (holed || gimme || pickup) { if (HOLED_SPLIT && gimme && !holed && !pickup) { P.g = true; P.k = 0; cardPreStep(S); return; } /* HOLED_SPLIT: a gimme's hole card, prebuilt as a holed ball's */ P.k = 9; return; } /* it ends the hole: finishShot writes that card as before */
      const sw = G.lastSwing; P.card = ''; P.grid = resGridHtml(S, lie, water, toPin, total, false); P.svg = sw && sw.pts.length >= 2 ? swingSvgHtml(sw) : null;
      P.btns = resBtnsHtml(water ? [['Replay +1', 'penalty', false], ['Take a drop +1', 'drop', true]] : [['Play on ›', 'next', 'hide']]); P.k = 1; } /* (and on: the strings are quick, so the stat boxes go in this same frame) */
    const c = $('#resCard'), g = $('#resGrid'), v = $('#resSwingSvg'), b = $('#resBtns');
    if (P.k === 1) { r.classList.add('pre'); r.classList.remove('final'); r.classList.remove('round'); if (c.firstChild) c.innerHTML = ''; P.at.card = [null, null]; g.innerHTML = P.grid; P.at.grid = [g.firstElementChild, g.lastElementChild]; P.k = 2; return; } /* the stat boxes */
    if (P.k === 2) { if (P.svg != null) { v.innerHTML = P.svg; P.at.svg = [v.firstElementChild, v.lastElementChild]; } P.k = 3; return; } /* the swing sketch */
    if (P.k === 3) { b.innerHTML = P.btns; P.at.btns = [b.firstElementChild, b.lastElementChild]; P.k = 4; if (CARD_SPLIT) cspPre(S, r); } /* the button(s) */ /* (CARD_SPLIT: and the sub line, fitted) */
  } catch (e) { P.k = 9; console.error(e); } }
function cardPut(el, html, k) { const P = CARDPRE, a = P.at[k]; if ((CARD_PREBUILD || CARD_SHOT) && P.S === G.shot && P[k] === html && a && el.firstElementChild === a[0] && el.lastElementChild === a[1]) return; el.innerHTML = html; } /* CARD_PREBUILD: already there (the same string, the same nodes): leave it */
function cardPreEnd() { $('#result').classList.remove('pre'); CARDPRE.S = null; CARDPRE.at = {}; }
const CARD_SPLIT = true; /* CARD_SPLIT (perf agent v1.47, Neil 19 Dec "Do 4": finishShot ~13 ms at a time in his slow-tablet ?prof log, 12 times as a frame and 8 as a timer, a dropped frame each time; at 4x CPU here its largest parts were resFit's forced style + layout of the card just shown (13-29 ms at 4x), the next shot's set-up (cartDrop + setupShotSliced's first slice, 5-12 ms) and the camera / preview start): (1) the shot card's sub line (Shot n, the club, TITLE_CHIP's row), its lie line and their fit (resFit) are put in with CARD_SHOT's other pieces while the card is still hidden and laid out off-screen, so finishShot finds them done and reads no layout; anything different (a holed ball, a gimme, a changed size or class) and it writes and fits them as before; (2) where it still fits (holed, water), 'resulting' / 'flying' are set before the fit, so the card's styles are worked out once, not twice; (3) a plain shot card's tail (the next shot's set-up, the camera glide, the preview, the coach flag) runs as its own task just after the frame the card first shows in (requestAnimationFrame, then a 0 ms timer), in the same order; until it runs the camera holds (TUT_CAM_HOLD's hold) and the HUD stays as the flight left it (HUD_HOLD), as they do while the set-up's slices run; a tap on the card (its buttons' handler) runs it first if it hasn't run yet. Not split: holed, water / OB, putts and chips that finish on the green (no card), the tutorial, multiplayer, the pin-cam handoff. The card is the same, shown at the same moment. false = as v1.46 */
const CSP = { f: null, S: null, tok: 0, sub: null, pS: null, key: '', at: null, held: false };
const shotSub = S => `Shot ${G.stroke} · ${S.putt ? 'Putt' : (['chip', 'pitch', 'flop', 'sand'].includes(G.mode) ? '' : (S.shapeAct || S.shape) + ' · ') + club().name + (G.mode !== 'full' ? ' ' + MODES[G.mode].name : '')}` + (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : ''); /* CARD_SPLIT: finishShot's sub line for a shot that isn't in (the same string; if it ever differs, finishShot writes its own) */
function cspSubDom(e, txt, holed) { e.textContent = txt; e.classList.remove('rsRow'); if (TITLE_CHIP && !holed) { const m = e.textContent.match(/^Shot (\d+) · (.*)$/); if (m) { e.textContent = ''; const n = document.createElement('span'); n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; const t = document.createElement('span'); t.className = 'rsT'; t.textContent = m[2]; const z = document.createElement('i'); z.className = 'rsZ'; e.classList.add('rsRow'); e.append(n, t, z); } } } /* CARD_SPLIT: finishShot's sub line DOM (v1.19 TITLE_CHIP's row), the same nodes */
function cspKey() { const r = $('#result'), A = RECT.app; return [r.classList.contains('noWord'), r.classList.contains('final'), r.classList.contains('round'), app.classList.contains('resBig'), A ? A.width + 'x' + A.height : '', UIS.s || 1, document.documentElement.className].join('|'); } /* CARD_SPLIT: what the sub line's fit depends on (no layout read) */
function cspPre(S, r) { CSP.sub = null; CSP.pS = null; try { const e = $('#resSub'), sub = shotSub(S); r.classList.toggle('noWord', !!CARD_NO_LIE); cspSubDom(e, sub, false); const lc = $('#resLie'); if (lc) { const on = LIE_LINE && S.lieLoss >= 1; lc.hidden = !on; lc.textContent = on ? `Lie cost ${S.lieLoss} yds` : ''; } resFit(); CSP.sub = sub; CSP.pS = S; CSP.key = cspKey(); CSP.at = [e.firstChild, e.lastChild, e.style.fontSize]; } catch (er) { CSP.sub = null; console.error(er); } } /* CARD_SPLIT: the sub line, the lie line and their fit, in the hidden card laid out off-screen (CARD_SHOT's last step) */
function cspSub(S, sub, holed) { const e = $('#resSub'), a = CSP.at, ok = !holed && CSP.sub === sub && CSP.pS === S && !!a && e.firstChild === a[0] && e.lastChild === a[1] && e.style.fontSize === a[2] && CSP.key === cspKey(); CSP.sub = null; CSP.pS = null; return ok; } /* CARD_SPLIT: the sub line already there, fitted, for this card */
const HOLED_SPLIT = true; /* HOLED_SPLIT (perf agent v1.50, Neil 19 Dec: "the card after holing out still has a slower path (30-70 ms on the slowed machine). Can we fix?"): the end-of-hole card read layout three times inside finishShot (hudPar's fit of the pink score / "YARDS · CLUB" line, resFit's fit of the sub line, HOLE_MID's REC.mid placing it), and the first of those came after cardPreEnd had taken the prebuilt card out of its off-screen layout (hidden), so the card was laid out again from scratch, all in the one task before its first frame. Now: (1) CARD_PREBUILD's hidden card gets one more step (hspPre): the score word, the sub line and its fit (resFit), and HOLE_MID's place for it (REC.midCalc), laid out off-screen as the rest; finishShot finds them the same (strings, nodes, size, classes) and only writes the place (REC.midSet), with no read; anything different and it does them as before; (2) PAR_AT_CARD's hudPar (the pink score, its fit) runs first thing in finishShot, on the clean layout the last frame left, before the card is touched; (3) a gimme's hole card is prebuilt like a holed ball's (CARD_SHOT used to stop at it); (4) the hole_end analytics ping goes from a 0 ms timer; (5) the hidden shot boxes and swing sketch are prebuilt too, and the pink score's fit for the coming score is worked out in the hold (hudParPre: put in, read, put back before the frame is drawn) and written in finishShot with no read (hudParUse); (6) a gimme's / pick-up's caddie line (picked at the same point) is said as its own task just after the card's first frame. The same card, word, sub line, place, drop, stamps and sounds at the same moment. false = as v1.49 */
const HSP = { S: null, sub: null, word: null, at: null, key: '', mid: null, mk: '', nodes: null, par: null };
const hspWord = st => { const SC = { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!', '0': 'PAR', '1': 'BOGEY', '2': 'DOUBLE BOGEY', ...(MAX_TRIPLE ? { '3': 'TRIPLE BOGEY' } : {}) }; return ACE_WORD && st === 1 ? 'HOLE IN ONE!' : (SC[st - HOLE.par] || `+${st - HOLE.par}`); }; /* HOLED_SPLIT: finishShot's word for a hole finished in st (the same; if it ever differs, finishShot writes its own) */
function resCrest() { /* v3.30: the after-hole card's crest (its course's, set when it changes) */ try { const c = COURSES.find(c => c.id === MENU.course), r = $('#result'); if (resCrest.id === (c && c.id)) return; resCrest.id = c && c.id; r.style.setProperty('--rcrest', c && c.logo ? 'url("' + c.logo + '")' : 'none'); } catch (e) {} }
function hcName() { return PAL_PUBLIC && MENU.course === 'riviera' ? 'Palisade CC' : COURSES.find(c => c.id === MENU.course)?.name; } /* v3.30 (Neil 27 Dec): the after-hole card's course name */
const hspSubT = st => { const SC = { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!' }, ACE = ACE_WORD && st === 1; return `${ACE ? (SC[1 - HOLE.par] || '').replace('!', '').toLowerCase().replace(/^./, c => c.toUpperCase()) + ' · ' : ''}${(CID === 'lab' || CID === 'pinevalley') && AUGD && AUGD.realName ? AUGD.realName : CD_ON && CID === 'countydown' ? COURSE_NAME : hcName() || ((OSLER_DEV && CID === 'osler') || CID === 'tut' || CID === 'riviera' || CID === 'pinevalley' ? COURSE_NAME : 'The Fox Nine')} · Hole ${labNo()} · Par ${HOLE.par}`; }; /* HOLED_SPLIT: finishShot's sub line for a hole finished in st */
function readLate(f) { /* READ_LATE: a putt's read is worked out (a rolled putt: 17 ms on Neil's tablet) once the camera is still over it, not while it moves */ if (!GREEN_READ || G.mode !== 'putt') { f(); return; } const b = G.ball, h = HOLE_N, t0 = performance.now(), go = () => { if (G.ball !== b || HOLE_N !== h || G.mode !== 'putt' || G.view === 'flight') return; if ((G.camTween || Math.abs((G.aimGoal || 0) - (G.aimT || 0)) > .02) && performance.now() - t0 < GREEN_READ.wait) { setTimeout(go, 60); return; } f(); }; go(); }
function hspSay(t, o) { if (!HOLED_SPLIT) { AV.say(t, o); return; } const h = HOLE_N, sh = G.shot; requestAnimationFrame(() => setTimeout(() => { if (HOLE_N === h && G.shot === sh && G.view === 'result') try { AV.say(t, o); } catch (e) { console.error(e); } }, 0)); } /* HOLED_SPLIT: the caddie's gimme / pick-up line (picked now, as before) is said as its own task just after the frame the card first shows in (its bubble's layout was the one read left in finishShot); not if the hole has moved on by then */
function hspNodes() { const c = $('#resCard'), b = $('#resBtns'); return [c.firstElementChild, c.lastElementChild, b.firstElementChild, b.lastElementChild]; }
function hspMk() { const e = $('#resSub'), r = $('#result'); return [cspKey(), $('#resWord').textContent, e.textContent, e.style.fontSize, r.classList.contains('recOn'), app.classList.contains('mp'), RECT.app ? RECT.app.top + ',' + RECT.app.left : ''].join('|'); } /* HOLED_SPLIT: what the card's place depends on (no layout read; the HUD above it stays put through the hold) */
function hspPre(S, st) { HSP.S = null; HSP.mid = null; HSP.par = null; try { const r = $('#result'), w = $('#resWord'), e = $('#resSub'), word = hspWord(st), sub = hspSubT(st); if (w.textContent !== word) w.textContent = word; r.classList.remove('noWord'); cspSubDom(e, sub, true); const lc = $('#resLie'); if (lc) { lc.hidden = true; if (lc.textContent !== '') lc.textContent = ''; } resFit(); HSP.word = word; HSP.sub = sub; HSP.key = cspKey(); HSP.at = [e.firstChild, e.lastChild, e.style.fontSize]; if (HOLE_MID && REC.midCalc) { HSP.mid = REC.midCalc(); HSP.mk = hspMk(); HSP.nodes = hspNodes(); } HSP.S = S; } catch (er) { HSP.S = null; console.error(er); } } /* HOLED_SPLIT: in the hidden card laid out off-screen (CARD_PREBUILD's last step): its word, its sub line fitted, its place */
function hspSub(S, sub) { const e = $('#resSub'), a = HSP.at; return HSP.S === S && HSP.sub === sub && !!a && e.firstChild === a[0] && e.lastChild === a[1] && e.style.fontSize === a[2] && HSP.key === cspKey(); } /* HOLED_SPLIT: the sub line already there and fitted, for this card */
function hspMid(S) { const v = HSP.mid, n = HSP.nodes; HSP.mid = null; if (!v || HSP.S !== S || !n || HSP.mk !== hspMk()) return false; const m = hspNodes(); for (let i = 0; i < 4; i++) if (m[i] !== n[i]) return false; REC.midSet(v); if (window.__hspDbg) try { (window.__hspLog || (window.__hspLog = [])).push([v, REC.midCalc()]); } catch (e) {} return true; } /* HOLED_SPLIT: the place worked out in the hold, written with no read (anything different: REC.mid() as before) */
function cspSplit(S, holed, water, tdip, tcard, tHole, lie) { return !holed && !water && !tdip && !tcard && !tHole && !TUT_ON && !window.__mpIn && !RES_QUIET && !$('#result').hidden && !(S.putt || (lie === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode))) && !(PC_HANDOFF && S.pc && S.pc.on && !S.pc.skip); } /* CARD_SPLIT: a plain shot card on show */
const WATER_SPLIT = true; /* WATER_SPLIT (perf agent v1.50, with HOLED_SPLIT: "the same idea for water / OB cards"): a water / OB / penalty-area card read no layout of its own (CARD_SHOT and CARD_SPLIT's prebuilt sub line), but its tail did: restorePrev (the ball back to where it was struck, the HUD's yardage, lie row and shape fitted again: 15-20 ms of forced style + layout at 4x CPU in the card's task). As CARD_SPLIT's plain card, the tail (restorePrev, WATER_HOLD's camera hold) now runs as its own task just after the frame the card first shows in; till then the camera holds where it is (it stays there anyway: WATER_HOLD) and the HUD stays as the flight left it; a tap on the card (Replay +1 / Take a drop +1) runs it first if it hasn't run yet. Not in the tutorial, multiplayer, under the tutorial's dip or after a pin-cam hand-off. The card is the same, at the same moment. false = as v1.49 */
function wspSplit(S, holed, water, tdip, tcard, tHole) { return !!water && !holed && !tdip && !tcard && !tHole && !TUT_ON && !window.__mpIn && !RES_QUIET && !$('#result').hidden && !(PC_HANDOFF && S.pc && S.pc.on && !S.pc.skip); } /* WATER_SPLIT: a water / OB card on show */
function cspDefer(S, f) { const k = ++CSP.tok; CSP.f = f; CSP.S = S; requestAnimationFrame(() => setTimeout(() => { if (CSP.tok === k) cardSplitFlush(); }, 0)); } /* CARD_SPLIT: after the frame the card first shows in */
function cspRel() { if (!CSP.held) return; CSP.held = false; G.camHold = false; HUD_HOLD = Math.max(0, HUD_HOLD - 1); } /* CARD_SPLIT: the gap's holds off */
function cardSplitFlush() { const f = CSP.f; if (!f) return; CSP.f = null; if (G.shot !== CSP.S || G.view !== 'result' || MENU.on) { cspRel(); return; } try { f(); } catch (e) { cspRel(); console.error(e); } } /* CARD_SPLIT: the tail now (its own task, or first thing in a tap on the card) */
function shotCut() { if (!G.finTO) return; clearTimeout(G.finTO); G.finTO = 0; try { cardPreEnd(); if (PIN_CAM) PC.off(); } catch (e) { console.error(e); } } /* SHOT_CUT (v3.89): the round is left between the ball stopping and its card: no card */
function finishShot() {
  const S = G.shot; const ob = S.endLie === 'ob' && S.lieLand !== 'water', water = S.endLie === 'water' || S.lieLand === 'water' || ob; // out of bounds plays as a hazard, just like water: replay, or drop where it crossed (+1)
  const endU = S.end.u, endV = S.end.v; const toPin = Math.hypot(PIN.u - endU, PIN.v - endV);
  const total = Math.hypot(endU - S.B.u, endV - S.B.v);
  const lie = water ? 'water' : S.endLie, rav = water && !ob && ravAt(endU, endV); /* Hunt 9's ravine / bluff (H9_HAZARD): its own word */
  let holed = !!S.holed || (lie === 'green' && toPin < .06); const gimme = !holed && !water && lie === 'green' && toPin * 3 < 4.5 && !(TUT_PLAY && CID === 'tut' && G.stroke < 4); /* TUT_PLAY: no gimme before the tutorial's putt (it'd skip the chip and the putt) */ /* anything that reads "4 ft" or less is good */ G.gimmeAdd = gimme ? 1 : 0; if (gimme) { G.stroke++; holed = true; hspSay(line('gimme'), { mood: onPace(0) ? 'happy' : 'neutral', force: true }); } /* (HOLED_SPLIT: said just after the card's first frame) */
  if (TUT_HOLE_ON && TUT_ON && CID === 'tut' && holed && !S.putt && !G.gimmeAdd && window.__TUTOR && __TUTOR.needPutt && __TUTOR.needPutt()) { holed = false; S.holed = false; } /* TUT_HOLE_ON (Neil 11-29: 'I holed my pitch in the tutorial and then didn't get to putt'): holing out before the putt lesson doesn't end it: the blue card takes you on to the putt */
  const n0 = G.stroke, pickup = MAX_TRIPLE && !(TUT_PLAY && CID === 'tut') && !holed && G.stroke + (water ? 1 : 0) >= HOLE.par + 2; /* MAX_TRIPLE: par+2 played (a ball in the water/OB costs one more) and not in: pick it up, a triple */
  if (pickup) { G.stroke = HOLE.par + 3; holed = true; hspSay(line('pickup'), { mood: 'sad', force: true }); } /* (HOLED_SPLIT: said just after the card's first frame) */
  const ACE = ACE_WORD && holed && G.stroke === 1; /* ACE_WORD */
  const hpEarly = !!(HOLED_SPLIT && PAR_AT_CARD && holed); if (hpEarly) { G.parPend = holed && !water ? { n: HOLE_N, len: (ROUND.holes || []).length, d: G.stroke - HOLE.par } : null; const hv = HSP.S === S ? HSP.par : null; HSP.par = null; let ok = false; try { ok = !!hv && hudParUse(hv); } catch (e) {} if (!ok) try { hudPar(PAR_FIT_PRE); } catch (e) {} } /* HOLED_SPLIT: PAR_AT_CARD's score and its fit as worked out in the hold (else hudPar), on the clean layout (as below; between the card's pieces its read threw the prebuilt card's layout away) */
  const SCORE = { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!', '0': 'PAR', '1': 'BOGEY', '2': 'DOUBLE BOGEY', ...(MAX_TRIPLE ? { '3': 'TRIPLE BOGEY' } : {}) };
  let word = ACE ? 'HOLE IN ONE!' : holed ? (SCORE[G.stroke - HOLE.par] || `+${G.stroke - HOLE.par}`) : water ? (ob ? (red2() ? 'IN THE HAZARD' : 'OUT OF BOUNDS') : rav ? ravWord(endU, endV) : hzSplash(endU, endV)) : S.putt ? (toPin * 3 < 4.5 ? 'TAP-IN LEFT' : 'MISSED') : lie === 'green' ? 'ON THE GREEN!' : (S.lieLand === 'trees' ? 'IN THE TREES' : FESCUE && lie === 'fescue' ? 'IN THE FESCUE!' : LIES[lie].name.toUpperCase() + '!');
  { const L = G.log || (G.log = []); // the hole so far, for the end-of-hole card
    L.push({ n: pickup ? n0 : G.stroke - (gimme ? 1 : 0), club: S.putt ? 'Putter' : club().name, mode: G.mode, putt: !!S.putt, carry: Math.round(S.carry), total: Math.round(total), lie: ob ? 'ob' : water ? (rav ? ravLie(endU, endV) : 'water') : S.lieLand === 'trees' ? 'trees' : lie, pin: toPin, holed: !!S.holed, gimme });
    if (gimme) L.push({ n: G.stroke, club: 'Putter', putt: true, gimme: true, conceded: true, lie: 'green', pin: 0, holed: true });
    if (pickup) { if (water) L[L.length - 1].pen = 1; L.push({ n: G.stroke, club: '', pickup: true, conceded: true, lie: lie, pin: toPin, holed: true }); } }
  if (holed) resCrest(); $('#result').classList.toggle('wideW', !!holed && String(word).length > 7); /* v3.30 (wideW: HOLE IN ONE!, ALBATROSS!, DOUBLE / TRIPLE BOGEY would reach the crest: set smaller, to its right) */ $('#result').classList.toggle('final', holed); $('#result').classList.remove('round'); cardPut($('#resCard'), holed ? holeCard(G.log) : '', 'card'); /* (CARD_PREBUILD: same as innerHTML =) */ if (holed) setTimeout(scFit, 500); /* v2.97 */
  if (!(HOLED_SPLIT && holed && $('#resWord').textContent === word)) $('#resWord').textContent = word; /* (HOLED_SPLIT: already there) */ $('#result').classList.toggle('noWord', !!(CARD_NO_LIE && !holed && !ACE)); /* v0.86 CARD_NO_LIE */
  const subT = holed ? `${ACE ? (SCORE[1 - HOLE.par] || '').replace('!', '').toLowerCase().replace(/^./, c => c.toUpperCase()) + ' · ' : ''}${(CID === 'lab' || CID === 'pinevalley') && AUGD && AUGD.realName ? AUGD.realName : CD_ON && CID === 'countydown' ? COURSE_NAME : hcName() || ((OSLER_DEV && CID === 'osler') || CID === 'tut' || CID === 'riviera' || CID === 'pinevalley' ? COURSE_NAME : 'The Fox Nine')} · Hole ${labNo()} · Par ${HOLE.par}` : `Shot ${G.stroke} · ${S.putt ? 'Putt' : (['chip', 'pitch', 'flop', 'sand'].includes(G.mode) ? '' : (S.shapeAct || S.shape) + ' · ') + club().name + (G.mode !== 'full' ? ' ' + MODES[G.mode].name : '')}` + (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : ''); const subPre = !!(CARD_SPLIT && cspSub(S, subT, holed)) || !!(HOLED_SPLIT && holed && hspSub(S, subT)); /* (HOLED_SPLIT: the hole's sub line, fitted in the hold) */ /* CARD_SPLIT: already there and fitted */ if (!subPre) { $('#resSub').textContent = subT; $('#resSub').classList.remove('rsRow'); } if (TITLE_CHIP && !holed && !subPre) { const e = $('#resSub'), m = e.textContent.match(/^Shot (\d+) · (.*)$/); if (m) { e.textContent = ''; const n = document.createElement('span'); n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; const t = document.createElement('span'); t.className = 'rsT'; t.textContent = m[2]; const z = document.createElement('i'); z.className = 'rsZ'; e.classList.add('rsRow'); e.append(n, t, z); } } /* v1.19 TITLE_CHIP (v1.20: pill left, shot centred, baselines lined up) */ { const lc = $('#resLie'); if (lc) { const on = LIE_LINE && !holed && S.lieLoss >= 1; lc.hidden = !on; const lt = on ? `Lie cost ${S.lieLoss} yds` : ''; if (!CARD_SPLIT || lc.textContent !== lt) lc.textContent = lt; } } /* v0.92 LIE_LINE: its own line */ /* (CARD_SPLIT: the same text is left as it is) */
  cardPut($('#resGrid'), resGridHtml(S, lie, water, toPin, total, holed), 'grid'); /* (CARD_SHOT: the same markup as before, from resGridHtml; cardPut: same as innerHTML =) */
  drawSwingSketch(S);
  const btns = [];
  if (water && !pickup && !(TUT_SCENE && TUT_ON && CID === 'tut' && !ob)) { btns.push(['Replay +1', 'penalty', false]); /* (TUT_SCENE: in the tutorial a ball in the pond plays on: no Replay +1 / drop) */ btns.push(['Take a drop +1', 'drop', true]); if (DROP_PREP) try { DROP.prep(); } catch (e) {} } /* DROP_PREP */
  else if (holed) { btns.push(['Quit', 'quit', 'quit']); btns.push(HOLE_N < NINE.last(CID) ? ['Next hole ›', 'nexthole', true] : ROUND.holes.length ? ['Finish round', 'finish', true] : ['Play again', 'restart', true]); } /* last hole of a one-hole round: straight to another go */
  else btns.push(['Play on ›', 'next', 'hide']); /* no mulligans; and no button: a tap anywhere carries on (the hidden button keeps the auto-advance working) */
  cardPut($('#resBtns'), resBtnsHtml(btns), 'btns'); /* (CARD_PREBUILD: same as innerHTML =) */
  if (CARD_PREBUILD || CARD_SHOT) cardPreEnd(); /* (CARD_SHOT too) */ /* CARD_PREBUILD: out of its invisible pre-layout as it shows (same moment: the drop animation starts here, as before) */
  let tdip = false; const tcard = TUT_SHOT_CARD && tutShotCard(S, endU, endV, lie, water, ob, holed); /* TUT_SHOT_CARD: the card first, the dip after it */ if (!tcard && TUT_DIP_EARLY && TUT_ON && CID === 'tut' && !holed && (!water || (TUT_SCENE && !ob)) && window.__TUTOR && __TUTOR.early) try { tdip = __TUTOR.early(endU, endV, S.lieLand === 'trees' ? lieAt(endU, endV) : lie); } catch (e) { console.error(e); } /* TUT_DIP_EARLY: the dip starts now; no camera move first */
  if (holed && TP_AN && CID !== 'tut') try { (HOLED_SPLIT ? (n, p) => setTimeout(() => tpa(n, p), 0) : tpa)('hole_end', { /* (HOLED_SPLIT: sent just after) */ course: CID, hole: HOLE.n, par: HOLE.par, strokes: G.stroke, to_par: G.stroke - HOLE.par, water: !!water, secs: TPH.t ? Math.round((Date.now() - TPH.t) / 1000) : null, mp: !!window.__mpIn }); } catch (e) {} /* ANALYTICS */
  const tHole = TUT_HOLE_POP && TUT_ON && CID === 'tut' && holed && window.__TUTOR && __TUTOR.holeOut; /* TUT_HOLE_POP */
  if (PAR_AT_CARD && !hpEarly) { G.parPend = holed && !water ? { n: HOLE_N, len: (ROUND.holes || []).length, d: G.stroke - HOLE.par } : null; try { hudPar(PAR_FIT_PRE); } catch (e) {} } /* PAR_AT_CARD (Neil 30 Nov 15:35, "can we update the user's pink score when the score modal comes up (now it's after they dismiss it)"): the hole just finished counts in the top-left score as soon as its card shows; it was only added to the round when the card was dismissed. Multiplayer keeps its own score text (MPX.parText), untouched. false = as v722 */
  if (PC_HANDOFF) PC.off(); /* PC_HANDOFF: the bars slide out as the card shows */
  if (RES_QUIET && !tdip && !tHole) RES_QUIET = 2; else if (!tdip && !tHole) { $('#result').hidden = false; if (CARD_SPLIT) { app.classList.add('resulting'); if (!(tcard && TUT_DIP_HUD)) app.classList.remove('flying'); } /* CARD_SPLIT: the classes first, so a fit below works the styles out once (as below, where they were set) */ if (!((CARD_SPLIT || HOLED_SPLIT) && subPre)) resFit(); /* v0.92 LIE_LINE */ /* (CARD_SPLIT: fitted already) */ app.classList.add('resulting'); sfx('pop'); if (HOLE_MID) try { if (!(HOLED_SPLIT && holed && hspMid(S))) REC.mid(); } catch (e) {} } /* (HOLED_SPLIT: the place worked out in the hold, written with no read) */ /* HOLE_MID (v904): placed as it shows (a shot card: back to its own place) */ /* TUT_DIP_EARLY (Neil 11-29: 'don't show the shot card at all if there's an interstitial') */
  clearTimeout(G.resTO); if (!holed && (!water || tcard) && !tdip) G.resTO = setTimeout(() => { const r = $('#result'), go = r.querySelector('#resBtns .btn.go'); if (!r.hidden && go) go.click(); }, 2750); // carry on by itself
  if (tcard) tdip = true; /* TUT_SHOT_CARD: from here on as under the dip: the next shot isn't set up where the ball stopped, the camera holds, the HUD stays down */ G.view = 'result'; const spl = !!(CARD_SPLIT && (cspSplit(S, holed, water, tdip, tcard, tHole, lie) || (WATER_SPLIT && wspSplit(S, holed, water, tdip, tcard, tHole)))); /* (WATER_SPLIT: a water / OB card's tail too) */ if (spl) { G.camHold = true; HUD_HOLD++; CSP.held = true; } /* CARD_SPLIT: a plain shot card: its tail after the card's first frame; till then the camera holds (TUT_CAM_HOLD's hold: no glide yet, no shot line) and the HUD stays as the flight left it (the set-up's own HUD hold) */ if (!(tdip && TUT_DIP_HUD)) app.classList.remove('flying'); /* TUT_DIP_HUD: under a coming dip the HUD stays hidden as in flight; it comes back under the cover */
  const tail = () => { if (spl) cspRel(); /* CARD_SPLIT: the next shot's set-up, the camera, the preview (a plain shot card: after the card's first frame; until then the camera holds where the flight left it and the HUD stays as it is, as they do while the set-up runs) */
  if (holed) { G.ball = { u: PIN.u, v: PIN.v }; G.lie = 'green'; }
  else if (!water && !tdip) { const fd = cartDrop(endU, endV), f1 = CARD_FAST ? 0 : 6; if (fd) setupShotSliced(fd.u, fd.v, lieAt(fd.u, fd.v), f1); else setupShotSliced(endU, endV, S.lieLand === 'trees' ? lieAt(endU, endV) : lie, f1); } /* (CARD_FAST: the first slice to the caddie's first pause only) */
  else if (!tdip) { restorePrev(); } /* TUT_DIP_EARLY: the next shot isn't set up where the ball stopped (no flash of it before the dip): the tutorial sets it up at its spot under the dip */
  if (TUT_PUTT_PRE && TUT_ON && CID === 'tut' && !tdip && !holed && !water && lie === 'green' && window.__TUTOR && __TUTOR.prePutt) try { __TUTOR.prePutt(); } catch (e) {} /* TUT_PUTT_PRE: the putt view this glides into is framed for the read's bubble */
  if (WATER_HOLD && water && !tdip && !holed) { G.camTween = null; G.wHold = true; } /* WATER_HOLD */ else if (!tdip) { if (PC_HANDOFF && !holed && S.pc && S.pc.on && !S.pc.skip) PC.hand(); else startCamTween(1.5); } /* PC_HANDOFF: after the pin cam the camera stays on its picture behind the card */ else if (TUT_CAM_HOLD) G.camHold = true; G.preview = null; if (!holed && G.mode === 'putt') { aimFrame = null; G.aimGoal = 1; G.aimT = 1; } /* straight to the overhead putt view, no detour via the swing view */ // next putt: stay overhead
  if (!water && !holed && !tdip) startPreview(); if (tHole) setTimeout(() => { try { __TUTOR.holeOut(); } catch (e) { console.error(e); } }, 0); /* TUT_HOLE_POP: the closing card, nothing before it */
  if (!water && !holed && lie !== 'green' && !G.aimed) { G.coachAim = true; } };
  if (spl) cspDefer(S, tail); else tail(); /* CARD_SPLIT */
  // putts, and short-game shots (chip / pitch / flop / bunker) that FINISH on the green, don't stop for a result card: straight on to the next shot (holing out still shows the score)
  if (!water && !holed && !tdip && (S.putt || (lie === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode)))) { clearTimeout(G.resTO); const go = $('#resBtns .btn.go'); if (go) go.click(); }
}
function tutShotCard(S, u, v, lie, water, ob, holed) { G.tutCard = null; /* TUT_SHOT_CARD: does this shot show its card before the tutorial's dip? (the dip would come: TUTOR.wouldDip, the same test as TUTOR.early) */
  if (!(TUT_DIP_EARLY && TUT_ON && CID === 'tut' && !holed && (!water || (TUT_SCENE && !ob)) && window.__TUTOR && __TUTOR.wouldDip)) return false;
  if (S.putt || (lie === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode))) return false; /* a round shows no card for these either: straight to the dip */
  const l = S.lieLand === 'trees' ? lieAt(u, v) : lie; let ok = false; try { ok = !!__TUTOR.wouldDip(u, v, l); } catch (e) { console.error(e); }
  if (ok) G.tutCard = { u, v, lie: l, water: !!water, n: G.stroke }; return ok; }
function tutCardGo() { const P = G.tutCard; if (!P) return false; G.tutCard = null; if (!(TUT_ON && CID === 'tut')) return false; /* TUT_SHOT_CARD: the card goes; the dip moves the ball to its spot */
  clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting');
  let ok = false; try { ok = G.stroke === P.n && !!(window.__TUTOR && __TUTOR.early(P.u, P.v, P.lie)); } catch (e) { console.error(e); } if (ok) return true;
  G.camHold = false; app.classList.remove('flying'); try { if (P.water) restorePrev(); else setupShot(P.u, P.v, P.lie); startCamTween(1.1); } catch (e) { console.error(e); } return false; } /* (no dip after all: on from where it stopped, as in a round) */
const resBtnsHtml = btns => btns.map(([l, a, go]) => `<button class="btn${go === 'quit' ? ' quit' : go ? ' go' : ''}" data-a="${a}"${go === 'hide' ? ' hidden' : ''}>${l}</button>`).join(''); /* finishShot's buttons (moved out unchanged: CARD_SHOT) */
function resGridHtml(S, lie, water, toPin, total, holed) { /* finishShot's stat boxes, moved out unchanged so CARD_SHOT can build the very same markup early */
  const pinTxt = lie === 'green' ? `${Math.round(toPin * 3)} ft` : `${Math.round(toPin)} yds`;
  const stats = [['Carry', Math.round(S.carry), S.pinHigh], ['Roll', S.roll < -.5 ? `${Math.round(S.roll)} ↩` : Math.round(S.roll), S.roll < -.5], ['Total', Math.round(total), false], ['To pin', water ? '—' : pinTxt, lie === 'green'], ['Spin rpm', (Math.round(S.spin / 10) * 10).toLocaleString(), false], ['Apex', `${Math.round(S.apex * 3)} ft`, false]];
  // tempo meter: where the downswing landed against the perfect window (log scale, quick on the left)
  const lq = Math.log(TEMPO / S.ratio), span = 1.1, pos = v => clamp((v + span) / (2 * span), 0, 1) * 100;
  const tempoCell = `<div class="st wide${S.tq === 'perfect' ? ' good' : ''}" title="Tempo ${S.ratio.toFixed(1)}:1, aim ${TEMPO}:1"><small>Quick</small><div class="tbar"><i style="left:${pos(-PERFECT)}%;right:${100 - pos(PERFECT)}%"></i><u style="left:${pos(lq)}%"></u></div><small>Slow</small></div>`;
  if (S.putt) { stats.length = 0; stats.push(['Rolled', `${Math.round(S.roll * 3)} ft`, false], ['To cup', holed ? 'In!' : `${(toPin * 3).toFixed(toPin * 3 < 10 ? 1 : 0)} ft`, holed]); }
  return stats.map(([k, v, good]) => `<div class="st${good ? ' good' : ''}"><small>${k}</small><b>${v}</b></div>`).join('') + tempoCell; }
function drawSwingSketch(S) {
  const sw = G.lastSwing, svg = $('#resSwingSvg'), deg = sw ? sw.curveDeg : 0, kind = pathKind(deg);
  $('#resPath').textContent = (Math.abs(deg) < 1.6 ? (sw && sw.wob.word === 'smooth' ? 'Pure' : 'Straight') : `${Math.round(Math.abs(deg))}° ${kind.split(' · ')[0]}`);
  $('#resSwing').classList.toggle('good', !!S.pure && (!sw || sw.wob.word === 'smooth'));
  if (sw) $('#resPath').textContent += ' · ' + sw.wob.word;
  if (kind) $('#resPath').textContent += ' → ' + kind.split(' · ')[1];
  if (!sw || sw.pts.length < 2) { svg.innerHTML = ''; return; }
  cardPut(svg, swingSvgHtml(sw), 'svg'); /* (CARD_SHOT: the same markup as before, from swingSvgHtml; cardPut: same as innerHTML =) */
}
function swingSvgHtml(sw) { /* drawSwingSketch's path sketch, moved out unchanged so CARD_SHOT can build the very same markup early */
  const p0 = sw.pts[0], ys = sw.pts.map(p => p.y), lo = Math.max(...ys), hi = Math.min(...ys, p0.y);
  const k = 88 / Math.max(1, lo - hi), X = p => clamp(40 + (p.x - p0.x) * k * 2, 4, 76), Y = p => 14 + (p.y - hi) * k; // sideways drawn ×2 so wobble reads
  const line = ph => sw.pts.filter(p => p.ph === ph).map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(p).toFixed(1)}`).join(' ');
  const down = sw.pts.filter(p => p.ph === 'down'), e = down[down.length - 1] || sw.pts[sw.pts.length - 1], a = down[Math.max(0, down.length - 4)] || e;
  const ang = Math.atan2(Y(e) - Y(a), X(e) - X(a)) * 180 / Math.PI;
  return `<line x1="40" y1="4" x2="40" y2="108" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 4" opacity=".28"/>
    <path d="${line('back')}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="5 6" stroke-linecap="round" opacity=".5"/>
    <path d="${line('down')}" fill="none" stroke="${INK}" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${down.slice(1).map((p, i) => `<line x1="${X(down[i]).toFixed(1)}" y1="${Y(down[i]).toFixed(1)}" x2="${X(p).toFixed(1)}" y2="${Y(p).toFixed(1)}" stroke="${wobCol(Math.max(p.w || 0, down[i].w || 0))}" stroke-width="7.4" stroke-linecap="round"/>`).join('')}
    <text x="77" y="109" text-anchor="end" font-family="Patrick Hand, sans-serif" font-size="9" fill="${INK}" opacity=".5">↔ ×2</text>
    <path transform="translate(${X(e).toFixed(1)} ${Y(e).toFixed(1)}) rotate(${ang.toFixed(1)})" d="M11 0 L-5 -9 L-5 9Z" fill="${SUN}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="40" cy="${Y(p0).toFixed(1)}" r="5.5" fill="${PINK}" stroke="${INK}" stroke-width="2.6"/>`;
}
const CARD_TAP_FIX = true; /* v0.80 (Neil 15 Dec, iPhone: the tutorial stuck on 'Shot 1' in the rough, dial locked, after tapping through the shot card; no tracer on the chip): the shot card's tap-eater only eats the tap's own real click, never the game's own Play on (the tutorial's dip presses it ~560 ms after the tap, and an iPhone tap on the vanishing card often sends no click, so the stamp was still fresh); the dip presses again if a press didn't move the round on; Do it again clears the card's state. false = as v0.72 */
const WATER_HOLD = true; /* WATER_HOLD (Neil 3 Dec 19:04, "when you hit a ball in the water or hazard, the camera goes back to where you hit from but it should just stick on the drop area unless you choose to rehit"): on the water / penalty-area card the camera stays where the ball went in. Take a drop +1 glides from there to the drop area; Replay +1 glides back to where you hit from. false = as v800 (straight back to the old lie) */
function restorePrev() { const p = G.prev; G.ball = { u: p.u, v: p.v }; G.lie = p.lie; G.club = p.club; G.mode = p.mode || 'full'; if (G.mode === 'putt') G.puttMax = puttScale(p.D); applyModeTempo(); G.Feff = meterTop(G.club, G.mode); G.dir = p.dir; G.D = p.D; G.curve = p.curve; G.spinX = p.spinX; G.height = p.height; placeBall(); updateHUD(); tracerDirty = true; }
__SP.$f1a62d11 = () => { { let eat = 0; /* the shot card: a tap anywhere on screen carries on (only when it has no buttons to choose from) */
  window.addEventListener('pointerdown', e => { const r = $('#result'); if (r.hidden || QUIT && !$('#quitUI').hidden) return; const go = r.querySelector('#resBtns .btn[data-a="next"][hidden]'); if (!go) return; e.stopPropagation(); e.preventDefault(); go.click(); eat = performance.now(); }, true); /* eat the tap's own click afterwards (set after, so the synthetic click gets through) */
  window.addEventListener('click', e => { if (CARD_TAP_FIX && !e.isTrusted) return; /* CARD_TAP_FIX: the game's own clicks (go.click()) pass and leave the stamp */ const fresh = eat && performance.now() - eat < 700; eat = 0; if (fresh) { e.stopPropagation(); e.preventDefault(); } }, true); }
}; /* only that same tap's click: a stale flag (some phones send no click after a handled touch) must never swallow a later button press */
__SP.$3dce150c = () => { $('#resBtns').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (performance.now() - (G.rcAt || -1e9) < 450 && $('#result').classList.contains('round')) return; /* CARD_HOLD: the second half of a double tap on Finish Round */ if (CARD_SPLIT) cardSplitFlush(); /* CARD_SPLIT: the shot's tail first, if it hasn't run */ if (TUT_SHOT_CARD && a === 'next' && tutCardGo()) return; /* TUT_SHOT_CARD: Play on starts the dip (its own Play on, under the cover, moves the round on) */ sfx('pop'); if (WATER_HOLD && G.wHold) { G.wHold = false; if (a !== 'drop') startCamTween(a === 'penalty' ? 1.3 : 1.1); } /* WATER_HOLD: Replay glides back to where you hit from; a drop glides from here to the drop area (DROP.open) */ if (PAR_AT_CARD && (a === 'retry' || a === 'newround' || a === 'restart') && G.parPend) { G.parPend = null; try { hudPar(); } catch (er) {} } /* (PAR_AT_CARD: a mulligan or a new round takes it back off) */ try { if (REC_ON && (a === 'quit' || a === 'newround')) REC.flush(); } catch (e) {} /* COURSE_RECORDS: unsigned, it signs with the box's name */ if (a === 'quit') { if (ROUND_HOME_DIRECT && $('#result').classList.contains('round')) QUIT.home(); else QUIT.ask(); return; } clearTimeout(G.resTO);
  if (a === 'nexthole') { try { if (REC_ON) REC.hole(HOLE.n, G.stroke); } catch (e) {} /* COURSE_RECORDS */ HOLELOAD.go(HOLE_N + 1, ROUND.holes.concat([holeStats(G.log)])); return; }
  if (a === 'finish') { try { if (REC_ON) REC.hole(HOLE.n, G.stroke); } catch (e) {} /* COURSE_RECORDS */ ROUND.holes.push(holeStats(G.log)); try { const H = ROUND.holes; tpa('round_end', { course: CID, holes: H.length, strokes: H.reduce((t, h) => t + h.strokes, 0), to_par: H.reduce((t, h) => t + h.strokes - h.par, 0), mins: TPH.r ? Math.round((Date.now() - TPH.r) / 6e3) / 10 : null }); TPH.r = 0; } catch (e) {} G.rcAt = performance.now(); /* CARD_HOLD */ showRoundCard(); return; }
  if (a === 'newround') { if (HOLE_N !== NINE.first(CID)) { HOLELOAD.go(NINE.first(CID), [], true); return; } ROUND.holes = []; } if (a !== 'next') G.preview = null;
  $('#result').hidden = true; app.classList.remove('resulting');
  if (a === 'next') { G.stroke++; newWind(); const g1 = GREEN_ONE_LINE && !LINES2 /* (the first putt gets its read) */ && G.greenSaid === G.stroke - 1 && G.lie === 'green'; G.greenSaid = null; if (!g1) setTimeout(() => sayPre(() => readLate(() => { if (preMine()) AV.say(preShotLine(), { pre: true }); })), 900); } /* GREEN_ONE_LINE: the card's green line is enough */ /* (PRE_WAIT) */ /* (pre: PRE_LINE_LIVE) */
  else if (a === 'retry') { G.stroke -= G.gimmeAdd || 0; if (G.log) { G.log.pop(); if (G.gimmeAdd && G.log.length) G.log.pop(); } G.gimmeAdd = 0; restorePrev(); startCamTween(1.1); AV.say(line('mulligan')); }
  else if (a === 'penalty') { G.stroke += 2; if (G.log && G.log.length) G.log[G.log.length - 1].pen = 1; }
  else if (a === 'drop') { G.stroke += 2; if (G.log && G.log.length) G.log[G.log.length - 1].pen = 1; DROP.open(); return; }
  else if (a === 'restart' || a === 'newround') { G.stroke = 1; ROUND.holes = ROUND.holes || []; tpaHole(); AV.say(line('restart'), { mood: 'happy' }); if (G.lefty !== handFor(G.who)) { G.lefty = handFor(G.who); setHand(false); G.curve = curveDefault(); } G.stroke = 1; G.log = []; newWind(); setupShot(0, 0, 'tee'); startCamTween(1.4); }
  G.view = 'swing'; rings.visible = true; tracer.visible = tracerInk.visible = true; updateHUD(); tracerDirty = true; puttView();
  if (TIPS_OFF) G.coachAim = false; /* (v996: no 'Tap the course to aim') */
  if (G.coachAim && a === 'next') { const c = $('#coach'); c.textContent = 'Tap the course to aim'; c.classList.remove('off'); setTimeout(() => c.classList.add('off'), 2600); G.coachAim = false; }
});
};
/* ================= PENALTY DROP (water) =================
   Rule 17 relief, as three choices: replay from the last spot (stroke and distance), a drop within two club lengths of where the ball
   last crossed into the hazard (no nearer the hole), or anywhere back on the line from the hole through that point. You drag the ball; it
   snaps onto the nearest legal spot. */
const DROP_PREP = true; /* sd626 (Neil's v637 iPhone ?prof log: '66 aim 1.0 card 299ms in | geo+5', then '65 aim 2.0 -'): tapping 'Take a drop' worked out the drop's pink patch and dashed line there and then (a fine grid of lie checks round where the ball went in, its outline traced, smoothed and filled, the line back from the hole: 200 ms at 4x CPU here, all inside the tap) and the 5 new meshes went to the GPU in the next frame. Now that work starts as soon as the water card is up, a few ms at a time between frames, and the result is drawn once into a 1x1 render target of its own (never the screen: the game view is live under the card), so its buffers are up; the tap takes it as it is (or finishes it, if it is tapped sooner). The same steps on the same numbers: the same patch, line and ball spot. false = as v637 */
const DROP_DRAG = { idle: 200 }; /* sd626 (Neil's low tablet, v663 ?prof: dragging the ball during a penalty drop was the slowest thing in the game, 'aim' 40 of 696 frames over 50 ms, 72-90 ms of script in a frame): every move of the ball to a new spot ran the whole set-up there and then: the caddie's club pick (simulated flights and rolls), the aim, the tempo window, the HUD twice (and its layout) and the aim line's rebuild. Now a drag moves the ball, its marker and its lie, once a frame (the latest finger position, at the frame's start), and that set-up runs once the finger rests for idle ms or lifts: the very same steps on the spot it ends on, so the same spots, the same final placement, lie, club, mode and aim, the same HUD. null = as v663 */
const DROP_SLICE = true; /* sd626 (Neil's tablets' ?prof logs: 'timeout run', 25 ms worst, 94 ms over 11 times: DROP_PREP's build of the drop's patch and line, run a few ms a task while the water card is up, had a few steps far over its 4 ms: tracing the patch's outline into loops, each loop's smoothing, fill and border, and the border's and the line's strips, each in one piece: 45-98 ms at 6x CPU here). Those parts now pause inside too (the strips built by a generator twin of quads(), the same numbers in the same order): the same patch, line, spots and meshes. false = as v667 */
const DROP_LINE_CAP = true; /* back on the line stops level with where the shot was played from (Neil 3 Dec) */
__SP.DROP = () => ((() => {
  const CL = 3.7; // "two club lengths", made generous (a strict two driver lengths is ~2.3 yds)
  const grp = new THREE.Group(); grp.visible = false; scene.add(grp);
  const ovl = (o, ord) => { o.renderOrder = ord; o.userData.ink = false; o.frustumCulled = false; return o; };
  const zoneMat = new THREE.MeshBasicMaterial({ color: 0xff7eb6, transparent: true, opacity: .62, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x1d2a1a, transparent: false, opacity: 1, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .95, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const wetMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: .55, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const lineInk = new THREE.MeshBasicMaterial({ color: 0x1d2a1a, transparent: true, opacity: .8, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const xMk = ovl(new THREE.Sprite(treeMk.material.clone()), 9); grp.add(xMk);
  const pick = ovl(new THREE.Mesh(new THREE.RingGeometry(.55, .68, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, depthTest: false, depthWrite: false })), 10); grp.add(pick);
  const pickInk = ovl(new THREE.Mesh(new THREE.RingGeometry(.47, .75, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d2a1a, transparent: true, depthTest: false, depthWrite: false })), 9); grp.add(pickInk);
  const dot = ovl(new THREE.Mesh(new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false })), 11); grp.add(dot); // the ball, readable from up here
  let st = null, drag = null, meshes = [], miniHome = null; const dp = new Map(); let dpinch = null;
  const wet = (u, v) => { const l = lieAt(u, v); return l === 'water' || l === 'ob'; }, gy = (u, v) => groundHW(u, -v);
  function crossing(S) { // where the ball last crossed into the water, along its flight then its roll
    const P = (S.air || []).map(a => ({ u: a.x, v: -a.z })); P.push({ u: S.end.u, v: S.end.v }); if (!P.length) return { ...S.end };
    for (let i = P.length - 1; i > 0; i--) { const a = P[i - 1], b = P[i]; if (!wet(a.u, a.v) && wet(b.u, b.v)) { let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (wet(a.u + (b.u - a.u) * m, a.v + (b.v - a.v) * m)) hi = m; else lo = m; }
        return { u: a.u + (b.u - a.u) * lo, v: a.v + (b.v - a.v) * lo }; } }
    return { u: S.land.u, v: S.land.v };
  }
  // a flat quad strip on the ground (drawn as an overlay so slopes never swallow it)
  function quads(list, mat, lift, ord) { const pos = []; for (const q of list) { const y = q.map(p => gy(p[0], p[1]) + lift); [[0, 1, 2], [0, 2, 3]].forEach(t => t.forEach(i => pos.push(q[i][0], y[i], -q[i][1]))); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = ovl(new THREE.Mesh(g, mat), ord); grp.add(m); meshes.push(m); return m; }
  function* quadsG(list, mat, lift, ord) { if (!DROP_SLICE) return quads(list, mat, lift, ord); const pos = []; let k = 0; for (const q of list) { const y = q.map(p => gy(p[0], p[1]) + lift); [[0, 1, 2], [0, 2, 3]].forEach(t => t.forEach(i => pos.push(q[i][0], y[i], -q[i][1]))); if (++k % 120 === 0) yield; } /* DROP_SLICE: quads(), pausing every 120 quads */
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = ovl(new THREE.Mesh(g, mat), ord); grp.add(m); meshes.push(m); return m; }
  function build() { const it = buildG(st); while (!it.next().done); } /* (all at once) */
  function* buildG(st) { /* DROP_PREP: the same build with pauses (st: the drop's own state, filled in here) */
    meshes.forEach(m => { grp.remove(m); m.geometry.dispose(); }); meshes = [];
    const { X, f } = st, dX = Math.hypot(PIN.u - X.u, PIN.v - X.v), legal = (u, v) => !wet(u, v) && Math.hypot(PIN.u - u, PIN.v - v) >= dX - .01;
    let R = CL; for (const r of [CL, 5.5, 7.5, 10, 13]) { let n = 0; for (let a = -r; a <= r; a += .4) for (let b = -r; b <= r; b += .4) if (a * a + b * b <= r * r && legal(X.u + a, X.v + b)) n++; if (n) R = r; if (n >= 32) break; yield; } st.R = R; /* DROP_ROOM: hemmed in by the hazard: a wider patch, till it has 5 square yards */
    // the two-club-length patch: fine grid cells that are dry and no nearer the hole
    const c = [], z = [], s = .08 * R / CL, N = Math.ceil(CL / .08), ok = new Map(), key = (i, j) => i * 1000 + j;
    const inZ = (i, j) => { const k = key(i, j); if (!ok.has(k)) { const a = i * s, b = j * s; ok.set(k, Math.hypot(a, b) <= R && legal(X.u + a, X.v + b)); } return ok.get(k); };
    const sq = (u, v, h) => [[u - h, v - h], [u + h, v - h], [u + h, v + h], [u - h, v + h]];
    for (let i = -N; i <= N; i++) { for (let j = -N; j <= N; j++) { if (!inZ(i, j)) continue; c.push({ u: X.u + i * s, v: X.v + j * s, k: 'z' }); } yield; } /* legal spots to snap to */
    // the patch's outline, traced round the legal cells (marching squares), chained into loops and smoothed: a soft-edged fill with a smooth pink border
    { const segs = [], M = N + 2, vz = (i, j) => inZ(i, j) ? 1 : 0, T = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[0, 2]], [[0, 1], [2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[0, 3]], []];
      for (let i = -M; i < M; i++) { for (let j = -M; j < M; j++) { const kk = vz(i, j) | vz(i + 1, j) << 1 | vz(i + 1, j + 1) << 2 | vz(i, j + 1) << 3; if (!kk || kk === 15) continue;
        const E = [[i + .5, j], [i + 1, j + .5], [i + .5, j + 1], [i, j + .5]]; for (const [a, b] of T[kk]) segs.push([E[a], E[b]]); } if (DROP_SLICE ? i % 4 === 3 : i % 8 === 7) yield; } yield;
      const kf = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), adj = new Map(); segs.forEach((q, n) => q.forEach(p => { const kp = kf(p); if (!adj.has(kp)) adj.set(kp, []); adj.get(kp).push(n); })); if (DROP_SLICE) yield;
      const used = new Uint8Array(segs.length), loops = [];
      for (let n0 = 0; n0 < segs.length; n0++) { if (used[n0]) continue; used[n0] = 1; const L = [segs[n0][0], segs[n0][1]]; let cur = segs[n0][1];
        for (let g = 0; g < segs.length; g++) { const nx = (adj.get(kf(cur)) || []).find(m => !used[m]); if (nx == null) break; used[nx] = 1; const q = segs[nx], o = kf(q[0]) === kf(cur) ? q[1] : q[0]; L.push(o); cur = o; if (DROP_SLICE && g % 150 === 149) yield; }
        if (L.length > 6) loops.push(L.map(([a, b]) => [X.u + a * s, X.v + b * s])); }
      const chaikin = P => { let Q = P; for (let r = 0; r < 3; r++) { const R = []; for (let n = 0; n < Q.length; n++) { const a = Q[n], b = Q[(n + 1) % Q.length]; R.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q = R; } return Q; };
      const bw = .11, rim = [];
      const relax = P => { let Q = P; for (let r = 0; r < 2; r++) { const n = Q.length, W = 5; Q = Q.map((_, i) => { let su = 0, sv = 0; for (let j = -W; j <= W; j++) { const q = Q[(i + j + n) % n]; su += q[0]; sv += q[1]; } return [su / (2 * W + 1), sv / (2 * W + 1)]; }); } return Q; }; /* iron out the grid's stair-steps first */
      if (DROP_SLICE) yield; for (const L0 of loops) { const L = chaikin(relax(L0.slice(0, -1))); if (DROP_SLICE) yield;
        const sh = new THREE.Shape(L.map(([u, v]) => new THREE.Vector2(u, v))), g0 = new THREE.ShapeGeometry(sh), pa = g0.attributes.position; /* fill: the smooth outline, draped over the ground */ if (DROP_SLICE) yield;
        for (let n = 0; n < pa.count; n++) { const u = pa.getX(n), v = pa.getY(n); pa.setXYZ(n, u, gy(u, v) + .04, -v); if (DROP_SLICE && n % 300 === 299) yield; } pa.needsUpdate = true;
        const fm = ovl(new THREE.Mesh(g0, zoneMat), 6); grp.add(fm); meshes.push(fm);
        const NL = L.length, nv = L.map((p, n) => { const a = L[(n - 1 + NL) % NL], c = L[(n + 1) % NL], dx = c[0] - a[0], dy = c[1] - a[1], ln = Math.hypot(dx, dy) || 1; return [-dy / ln * bw, dx / ln * bw]; }); /* border: one continuous ribbon, offset along each point's own normal, so both edges stay smooth */
        for (let n = 0; n < NL; n++) { const m2 = (n + 1) % NL, a = L[n], b = L[m2], na = nv[n], nb = nv[m2];
          rim.push([[a[0] + na[0], a[1] + na[1]], [b[0] + nb[0], b[1] + nb[1]], [b[0] - nb[0], b[1] - nb[1]], [a[0] - na[0], a[1] - na[1]]]); } yield; }
      yield* quadsG(rim, edgeMat, .05, 7); } yield; /* (DROP_SLICE) */
    // back on the line: from the hole, through X, and on away from it (dashed, dry stretches only)
    const bu = -f.u, bv = -f.v, w = .32, dash = [], ink = [];
    const onCourse = (u, v) => u > MAP.U0 + 4 && u < MAP.U1 - 4 && v > MAP.V0 + 4 && v < MAP.V1 - 4, lineOK = (u, v) => onCourse(u, v) && !wet(u, v) && lieAt(u, v) !== 'ob'; /* a real place to drop: dry, in bounds, on the course */
    let L = 0, nd = 0; const dMax = DROP_LINE_CAP && st.prev && st.prev.u != null && c.length /* (v3.89: no spot in the patch: the whole line, so there's always somewhere to drop) */ ? Math.max(0, Math.min(140, Math.hypot(PIN.u - st.prev.u, PIN.v - st.prev.v) - dX)) : 140; /* DROP_LINE_CAP: never further from the hole than where the shot was played from */ for (let d = 0; d <= dMax; d += .3) { const u = X.u + bu * d, v = X.v + bv * d; if (!onCourse(u, v)) break; if (lineOK(u, v)) { c.push({ u, v, k: 'l', d }); L = d; } if (++nd % 60 === 0) yield; }
    if (!c.some(q => q.k === 'l' && q.d > R)) { for (let i = c.length - 1; i >= 0; i--) if (c[i].k === 'l') c.splice(i, 1); L = 0; } /* nothing dry beyond the patch: no line to offer */
    const nu = -bv, nv = bu, seg = (d0, d1, ww) => { const a = [X.u + bu * d0, X.v + bv * d0], b = [X.u + bu * d1, X.v + bv * d1]; return [[a[0] + nu * ww, a[1] + nv * ww], [b[0] + nu * ww, b[1] + nv * ww], [b[0] - nu * ww, b[1] - nv * ww], [a[0] - nu * ww, a[1] - nv * ww]]; };
    const wetD = [];
    for (let d = 0; d < L; d += 2.2) { const d1 = Math.min(L, d + 1.4), m = d + .7; if (!lineOK(X.u + bu * m, X.v + bv * m)) { if (wet(X.u + bu * m, X.v + bv * m)) wetD.push(seg(d, d1, w * .55)); continue; } dash.push(seg(d, d1, w)); ink.push(seg(d - .15, d1 + .15, w + .18)); } // over water: faint, so you can see where the line goes
    if (DROP_SLICE) yield; yield* quadsG(ink, lineInk, .06, 7); yield* quadsG(dash, lineMat, .07, 8); /* (DROP_SLICE) */
    yield* quadsG(wetD, wetMat, .06, 7);
    st.cands = c; st.L = L; { let d1 = 1e9; for (const q of c) if (q.k === 'l' && q.d < d1) d1 = q.d; st.d1 = d1 < 1e9 ? d1 : null; } // nearest legal spot on the line (can be across the water)
    { let n = 0, su = 0, sv = 0; for (const q of c) if (q.k === 'z') { n++; su += q.u; sv += q.v; } st.zc = n ? { u: su / n, v: sv / n } : { ...X }; }
    xMk.position.set(X.u, gy(X.u, X.v) + .3, -X.v);
  }
  function snap(u, v) { let best = null, bd = 1e9; for (const q of st.cands) { const d = (q.u - u) ** 2 + (q.v - v) ** 2; if (d < bd) { bd = d; best = q; } } return best; }
  function place(q) { if (!q) return; const same = st.P && st.P.u === q.u && st.P.v === q.v; st.P = q; G.ball = { u: q.u, v: q.v }; G.lie = lieAt(q.u, q.v); if (G.lie === 'water') G.lie = 'rough';
    if (!same) { G.curve = curveDefault(); G.spinX = 0; G.height = 0; const [m, ci] = autoMode(); G.mode = m; applyModeTempo(); setClub(ci); } placeBall(); updateHUD(); tracerDirty = true; const y = gy(q.u, q.v) + .05; pick.position.set(q.u, y, -q.v); pickInk.position.set(q.u, y, -q.v); dot.position.set(q.u, y, -q.v); }
  let mv = null, heavy = false, idleT = 0; /* DROP_DRAG: the latest finger position not yet applied; a spot moved to whose set-up hasn't run; the rest timer */
  function placeLight(q) { if (!q || !st) return; if (st.P && st.P.u === q.u && st.P.v === q.v) return; st.P = q; G.ball = { u: q.u, v: q.v }; G.lie = lieAt(q.u, q.v); if (G.lie === 'water') G.lie = 'rough'; placeBall(); const y = gy(q.u, q.v) + .05; pick.position.set(q.u, y, -q.v); pickInk.position.set(q.u, y, -q.v); dot.position.set(q.u, y, -q.v); heavy = true; clearTimeout(idleT); idleT = setTimeout(settle, DROP_DRAG.idle); } /* DROP_DRAG: the ball, its marker and its lie only */
  function settle() { clearTimeout(idleT); idleT = 0; if (!heavy || !st || !st.P) { heavy = false; return; } heavy = false; const q = st.P; /* DROP_DRAG: place()'s set-up for a new spot, on the spot the drag rests on */
    G.curve = curveDefault(); G.spinX = 0; G.height = 0; const [m, ci] = autoMode(); G.mode = m; applyModeTempo(); setClub(ci); placeBall(); updateHUD(); tracerDirty = true; const y = gy(q.u, q.v) + .05; pick.position.set(q.u, y, -q.v); pickInk.position.set(q.u, y, -q.v); dot.position.set(q.u, y, -q.v); }
  function flush() { if (!mv || !st) { mv = null; return; } const { x, y } = mv; mv = null; const g = groundAt(x, y); if (g) placeLight(snap(g.u, g.v)); } /* DROP_DRAG: at the frame's start */
  let pre = null; /* DROP_PREP: { S: the shot, st, it: its build, done } */
  function prep() { /* DROP_PREP: the water card is up (Take a drop on offer): the drop's patch and line built now, a few ms a task, then drawn once into a 1x1 target of its own (its buffers up, nothing on screen); the tap then only shows them */
    if (!DROP_PREP) return; pre = null; const S = G.shot; if (!S) return; let P0;
    try { const X = crossing(S), L = Math.hypot(PIN.u - X.u, PIN.v - X.v) || 1, s0 = { X, f: { u: (PIN.u - X.u) / L, v: (PIN.v - X.v) / L }, prev: G.prev ? { ...G.prev } : null /* (v3.89: as open()'s: DROP_LINE_CAP needs it) */ }; P0 = pre = { S, st: s0, it: buildG(s0), done: false }; } catch (e) { pre = null; return; }
    const warm = () => { const top = scene.children.map(o => [o, o.visible]), rt = new THREE.WebGLRenderTarget(1, 1); for (const o of scene.children) if (!o.isLight && o !== grp) o.visible = false; grp.visible = true; /* drawn into a 1x1 target of its own, never the screen (the game view is live under the card): its buffers go up */
      try { renderer.setRenderTarget(rt); renderer.render(scene, camera); } catch (e) {} finally { renderer.setRenderTarget(null); rt.dispose(); for (const [o, v] of top) o.visible = v; grp.visible = false; } };
    const run = () => { if (pre !== P0 || P0.done) return; const t0 = performance.now(); try { while (performance.now() - t0 < 4) if (P0.it.next().done) { P0.done = true; if (!G.drop) warm(); return; } } catch (e) { console.error(e); if (pre === P0) pre = null; return; } setTimeout(run, 0); }; setTimeout(run, 0); }
  function open() {
    const S = G.shot, X = DROP_PREP && pre && pre.S === S ? null : crossing(S), L = X ? Math.hypot(PIN.u - X.u, PIN.v - X.v) || 1 : 1;
    if (DROP_PREP && pre && pre.S === S) { const P0 = pre; pre = null; st = P0.st; st.prev = G.prev ? { ...G.prev } : null; G.drop = st; if (!P0.done) while (!P0.it.next().done); } /* DROP_PREP: built (or the rest of it now) while the card was up */
    else { pre = null; st = { X, f: { u: (PIN.u - X.u) / L, v: (PIN.v - X.v) / L }, prev: G.prev ? { ...G.prev } : null }; G.drop = st; build(); }
    { const cu = st.X.u - st.f.u * (st.R || CL) * .55, cv = st.X.v - st.f.v * (st.R || CL) * .55; /* (st.X: X, or DROP_PREP's) */ place(st.cands.filter(q => q.k === 'z').sort((a, b) => Math.hypot(a.u - cu, a.v - cv) - Math.hypot(b.u - cu, b.v - cv))[0] || st.cands[0]); } // start in the middle of the patch, clear of the X
    grp.visible = true; app.classList.add('dropping'); tracer.visible = tracerInk.visible = trShadow.visible = false; rings.visible = false; treeMk.visible = false; straightRef.visible = false;
    aimFrame = null; G.view = 'aim'; G.aimGoal = 1; startCamTween(1.1, DROP_CAM);
    $('#dropUI').hidden = false; ['#dLblZ', '#dLblL', '#dLblX'].forEach(q => $(q).hidden = false);
    $('#dLblZ').textContent = (st.R || CL) > CL ? 'Drop area' : '2 club lengths'; $('#dropUI .dg').innerHTML = st.d1 != null ? 'Drag the ball into the <em class="z">pink patch</em> or <em class="l">back on the line</em>.' : 'Drag the ball anywhere in the <em class="z">pink patch</em>.'; /* no dry spot back on the line: don\'t offer it */
    { const m = $('#mini'); miniHome = [m.parentNode, m.nextSibling]; $('#dropUI .dmini').appendChild(m); } tracerDirty = true;
    AV.say('Penalty drop. Pick your spot.');
  }
  function close() { pre = null; mv = null; heavy = false; clearTimeout(idleT); idleT = 0; if (miniHome) { miniHome[0].insertBefore($('#mini'), miniHome[1]); miniHome = null; } G.drop = null; st = null; drag = null; dp.clear(); dpinch = null; grp.visible = false; app.classList.remove('dropping'); $('#dropUI').hidden = true; ['#dLblZ', '#dLblL', '#dLblX'].forEach(q => $(q).hidden = true); }
  function finish(a) {
    if (DROP_DRAG) { flush(); settle(); } /* DROP_DRAG: anything the drag left pending first */
    const P = st && st.P; close(); aimFrame = null; G.view = 'swing'; G.aimGoal = 0; rings.visible = true; tracer.visible = tracerInk.visible = true;
    if (a === 'drop' && P) { setupShotSliced(P.u, P.v, lieAt(P.u, P.v)); newWind(); setTimeout(() => sayPre(() => { if (preMine()) AV.say(preShotLine(), { pre: true }); }), 700); } /* (PRE_WAIT) */
    else { restorePrev(); AV.say(line('mulligan')); }
    if (DROP_CAM) G.aimT = G.aimGoal; /* DROP_CAM: glide straight from the overhead to the ball view (no second blend under the tween) */
    startCamTween(1.1, DROP_CAM); updateHUD(); tracerDirty = true; puttView();
  }
  function frame() { // straight down over the drop zone, hole up-screen; the line runs back down toward the card
    const { X, f } = st, fw = new THREE.Vector3(f.u, 0, -f.v), far = st.d1 != null && st.d1 > 9 ? st.d1 + 4 : 0, H = (far ? clamp(far * 1.15 + 14, 36, 110) : 36) * (DROP_VIEW ? DROP_VIEW.zoom : 1), M = new THREE.Vector3(X.u, gy(X.u, X.v), -X.v).addScaledVector(fw, far ? -far * .55 : -6.5);
    return { bpos: M.clone().addScaledVector(fw, -H * .18).setY(M.y + H), blook: M, pos: new THREE.Vector3(), look: new THREE.Vector3(), zoom: 1, pan: new THREE.Vector3(), F: 110 };
  }
  const _q = new THREE.Vector3();
  function label(el, u, v, dx, dy) { _q.set(u, gy(u, v), -v); const p = project(_q), r = RECT.canvas, a = RECT.app; el.style.transform = `translate(${(p.x + r.left - a.left + dx).toFixed(1)}px,${(p.y + r.top - a.top + dy).toFixed(1)}px) translate(-50%,-50%)`; }
  function update() {
    if (!st) return; tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = straightRef.visible = false; // the mini-map carries the shot from here
    const { X, f } = st, s = camera.position.distanceTo(xMk.position) * .028; xMk.scale.setScalar(s);
    const k = camera.position.distanceTo(pick.position) / 34; pick.scale.setScalar(k); pickInk.scale.setScalar(k); dot.scale.setScalar(k);
    // labels: the zone label off to the side of the patch, the line label part-way down the line, the X just above where it went in
    const side = { u: -f.v, v: f.u }, sg = Math.sign((st.zc.u - X.u) * side.u + (st.zc.v - X.v) * side.v) || 1; // the patch's side of the line
    label($('#dLblZ'), X.u + side.u * sg * (CL + 2.4) - f.u * CL * .4, X.v + side.v * sg * (CL + 2.4) - f.v * CL * .4, 0, 0);
    $('#dLblL').hidden = st.d1 == null; if (st.d1 != null) { const dl = st.d1 + Math.min(5, (st.L - st.d1) / 2); label($('#dLblL'), X.u - f.u * dl - side.u * sg * 3.6, X.v - f.v * dl - side.v * sg * 3.6, 0, 0); } label($('#dLblX'), X.u, X.v, 0, -24);
  }
  // touch: grab the ball and drag it (it snaps to legal spots) · drag anywhere else to pan · tap to drop it there · two fingers to zoom and pan
  const panBy = (a, b) => { const g0 = groundAt(a.x, a.y), g1 = groundAt(b.x, b.y); if (g0 && g1) { const A = aimPose(); A.pan.x -= g1.u - g0.u; A.pan.z += g1.v - g0.v; clampPan(A); } };
  canvas.addEventListener('pointerdown', e => { if (!G.drop || G.aimT < .9) return; e.stopImmediatePropagation(); try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    dp.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dp.size >= 2) { const [a, b] = [...dp.values()]; dpinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; return; }
    const bp = project(ball.position), r = RECT.canvas, near = Math.hypot(e.clientX - r.left - bp.x, e.clientY - r.top - bp.y) < 46;
    drag = { id: e.pointerId, mode: near ? 'ball' : 'tap', x0: e.clientX, y0: e.clientY, last: { x: e.clientX, y: e.clientY } };
    if (near) { const g = groundAt(e.clientX, e.clientY); if (g) place(snap(g.u, g.v)); } }, true);
  window.addEventListener('pointermove', e => { if (!G.drop || !dp.has(e.pointerId)) return; dp.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dpinch && dp.size >= 2) { const [a, b] = [...dp.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      panBy({ x: dpinch.mx, y: dpinch.my }, { x: mx, y: my }); zoomAim(dpinch.d / d, mx, my); dpinch = { d, mx, my }; return; }
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.mode === 'ball') { EDGE.kind = 'drop'; EDGE.x = e.clientX; EDGE.y = e.clientY; if (DROP_DRAG) { mv = { x: e.clientX, y: e.clientY }; return; } const g = groundAt(e.clientX, e.clientY); if (g) place(snap(g.u, g.v)); return; } /* (DROP_DRAG: at the next frame's start) */
    if (drag.mode === 'tap' && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) drag.mode = 'pan';
    if (drag.mode === 'pan') { panBy(drag.last, { x: e.clientX, y: e.clientY }); drag.last = { x: e.clientX, y: e.clientY }; } });
  const up = e => { if (!dp.has(e.pointerId)) return; dp.delete(e.pointerId); if (dp.size < 2) dpinch = null; if (EDGE.kind === 'drop') EDGE.kind = null;
    if (drag && drag.id === e.pointerId) { if (drag.mode === 'tap' && G.drop) { const g = groundAt(e.clientX, e.clientY); if (g) place(snap(g.u, g.v)); } if (DROP_DRAG && drag.mode === 'ball' && G.drop) { flush(); settle(); } drag = null; } }; /* DROP_DRAG: lifted: the last move, then the spot's set-up */
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  $('#dropUI').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !G.drop) return; sfx('pop'); finish(b.dataset.a); });
  const dragTo = (x, y) => { const g = st && groundAt(x, y); if (g) { if (DROP_DRAG && drag && drag.mode === 'ball') placeLight(snap(g.u, g.v)); else place(snap(g.u, g.v)); } }; /* (DROP_DRAG: the edge pan's, mid-drag: light too) */
  return { open, prep, close, frame, update, finish, crossing, dragTo, flush, get st() { return st; } };
})());
/* ================= CAMERA ================= */
__SP.camLook = () => (new THREE.Vector3());
__SP.SP = () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), f: new THREE.Vector3() });
const OSL_TEE_TILT = true;
const OSL_TEE_TILT_DEG = { 10: 4 }; /* osler10 (Neil 28 Nov, hole 10's very downhill drive: 'Yes, slight tilt'): on the tee of these OslerBrook holes the swing camera looks down this many degrees more (raised, same distance back; the ball stays just above the dial), so the drop to the landing zone reads. false = as v618 */
const CAM_Z_SNAP = 1e-5; /* CAM_Z_SNAP (perf2 agent, Neil's v876 tablet log): the shot camera's distance ease lands on its target once within this of it (camera step under 0.2 mm), instead of creeping on by ever smaller steps for ~7 s, which kept the camera 'moving' at address: a full tree-culling pass every frame and no horizon test. null = as before */
function swingPose() {
  const f = SP.f.set(G.dir.u, 0, -G.dir.v).normalize();
  // long shots pull the camera back and up so more of the tracer shows; short shots stay close (eased so club changes glide)
  const zt = G.mode === "putt" ? -1 : smooth(60, 240, G.D); SP.z = SP.z == null ? zt : lerp(SP.z, zt, 1 - Math.pow(.92, (SP.dt ?? 1 / 60) * 60)); /* 8% per 1/60 s, frame-rate independent */ if (CAM_Z_SNAP && Math.abs(zt - SP.z) < CAM_Z_SNAP) SP.z = zt; /* CAM_Z_SNAP */
  let back = SP.z >= 0 ? 4.1 + 18.6 * SP.z : 3.7 - .9 * SP.z, up = SP.z >= 0 ? 1.4 + 8.2 * SP.z : 1.3 + .05 * SP.z; if (tutZoomOn()) { back *= TUT_PITCH_ZOOM.back; up *= TUT_PITCH_ZOOM.up; } /* TUT_PITCH_ZOOM */
  const pos = SP.pos.set(G.ball.u, 0, -G.ball.v).addScaledVector(f, -back); const bg = groundHeight(G.ball.u, G.ball.v); pos.y = Math.max(bg, groundHW(pos.x, pos.z) + .5) + up;
  if (OSL_TEE_TILT && CID === 'osler' && G.lie === 'tee' && HOLE && OSL_TEE_TILT_DEG[HOLE.n]) { const b0 = Math.atan2(pos.y - ball.position.y, back); pos.y = ball.position.y + back * Math.tan(b0 + OSL_TEE_TILT_DEG[HOLE.n] * Math.PI / 180); } /* OSL_TEE_TILT */
  // pitch so the ball sits just above the swing dial, whatever the screen shape
  const ar = RECT.app;
  const want = clamp((RECT.dialTop - ar.top - (G.mode === 'putt' ? 64 : 48)) / ar.height, .3, .8), ndc = 1 - 2 * want;
  const beta = Math.atan2(pos.y - ball.position.y, back), th = clamp(beta - Math.atan(-ndc * Math.tan(camera.fov * Math.PI / 360)), .03, .62);
  const look = SP.look.copy(pos).addScaledVector(f, 10); look.y = pos.y - 10 * Math.tan(th);
  return SP;
}
let aimFrame = null;
// inside 30 yds of the green (and putting) you play from one raised view that frames ball and pin — no separate aim view
const CHIP_BANK_VIEW = { eye: 2.5, pin: .5, near: 1.5, min: 6 }; /* Neil 7 Dec ('from one chip to the next ... if you chip over the green' we 'just see the hill in front instead of the hole'): when the ball stops below a bank that hides the hole (a raised green's side, the hollow beyond it), the look-out after the shot rises to show the hole however close the ball is (it only ran from over 30 yds), instead of the low view behind the ball onto the bank; it then eases into the shot view as usual. The test: a line from eye yds above the ball to pin yds above the hole's ground, clear of the ground beyond near yds of either end. null = as v865 */
function bankHidesPin() { if (typeof PIN === 'undefined' || !PIN) return false; const C = CHIP_BANK_VIEW, du = PIN.u - G.ball.u, dv = PIN.v - G.ball.v, L = Math.hypot(du, dv); if (L < 2 * C.near + 1) return false; const y0 = groundHeight(G.ball.u, G.ball.v) + C.eye, y1 = groundHeight(PIN.u, PIN.v) + C.pin; for (let d = C.near; d <= L - C.near; d += .5) { const k = d / L; if (groundHeight(G.ball.u + du * k, G.ball.v + dv * k) > y0 + (y1 - y0) * k) return true; } return false; }
const shortGame = () => G.mode !== 'putt' && G.lie !== 'green' && greenGap() <= 30;
function puttView() { if ((G.mode === 'putt' || shortGame()) && G.view === 'swing') { measure(); aimFrame = null; G.view = 'aim'; G.aimGoal = 1; } }
__SP._fc2 = () => (new THREE.PerspectiveCamera(52, 1, .3, 4000));
__SP._fv2 = () => (new THREE.Vector3());
__SP._fv3 = () => (new THREE.Vector3());
const AIM_TILT = { near: 56, far: 42, yaw: 24 }; /* Neil (11-20, design option 3B): the pitch / bunker / flop aim view looked nearly straight down (80 degrees beside the green, 52 from 30 yd out), so the ball's arc was flat on screen. The camera now sits further back and lower behind the line, 56 degrees beside the green easing to 40 from 30 yd out, and 24 degrees off to the side of the line (from straight behind, a rising arc lies along its own ground line on screen), so how high it goes reads in 3D (its shadow on the grass under it). null = as v475 */
function frameShort() { // tilted down the line: steeper the closer you are to the green; ball just above the controls, far end just under the HUD
  const f = new THREE.Vector3(G.dir.u, 0, -G.dir.v).normalize(), far = Math.max(G.D, pinDist()) + 1.2, k = clamp(greenGap() / 30, 0, 1), phi = (AIM_TILT ? lerp(AIM_TILT.near, AIM_TILT.far, k) : lerp(80, 52, k)) * Math.PI / 180; /* AIM_TILT */
  const B = new THREE.Vector3(G.ball.u, groundHeight(G.ball.u, G.ball.v), -G.ball.v), Tf = new THREE.Vector3(G.ball.u + G.dir.u * far, 0, -(G.ball.v + G.dir.v * far)); Tf.y = groundHeight(Tf.x, -Tf.z);
  measure(); const ar = RECT.app, Hs = ar.height, yb = 1 - 2 * clamp((RECT.ctrlT || Hs * .65) - ar.top - 54, Hs * .3, Hs * .92) / Hs - deskLift(), yt = 1 - 2 * clamp((RECT.hudB || 140) - ar.top + 40, Hs * .1, Hs * .45) / Hs - deskLift(); /* DESK_FULL */
  const yw = AIM_TILT ? AIM_TILT.yaw * Math.PI / 180 : 0, fx = f.x * Math.cos(yw) - f.z * Math.sin(yw), fz = f.x * Math.sin(yw) + f.z * Math.cos(yw); /* AIM_TILT: from a little off to the side, so the arc's height shows */
  const d = new THREE.Vector3(fx * Math.cos(phi), -Math.sin(phi), fz * Math.cos(phi));
  _fc2.fov = 52; _fc2.aspect = camera.aspect; _fc2.updateProjectionMatrix();
  const P0 = B.clone().lerp(Tf, .5); let dist = far * 1.4;
  for (let i = 0; i < 14; i++) {
    _fc2.position.copy(P0).addScaledVector(d, -dist); _fc2.lookAt(P0); _fc2.updateMatrixWorld();
    const pb = _fv2.copy(B).project(_fc2).y, pt = _fv2.copy(Tf).project(_fc2).y, sep = pt - pb;
    if (sep > 1e-3) dist *= clamp(sep / (yt - yb), .6, 1.6);
    const e = (pt + pb) / 2 - (yt + yb) / 2; P0.addScaledVector(f, e * dist * Math.tan(26 * Math.PI / 180) / Math.sin(phi)); dist = clamp(dist, 6, 300);
    if (yw) { const ex = (_fv2.copy(B).project(_fc2).x + _fv2.copy(Tf).project(_fc2).x) / 2; _fv3.setFromMatrixColumn(_fc2.matrixWorld, 0).setY(0).normalize(); P0.addScaledVector(_fv3, ex * dist * Math.tan(26 * Math.PI / 180) * _fc2.aspect * .9); } /* AIM_TILT: keep the ball-to-target line centred left-right */
  }
  _fc2.position.copy(P0).addScaledVector(d, -dist);
  return { bpos: _fc2.position.clone(), blook: P0.clone(), pos: new THREE.Vector3(), look: new THREE.Vector3(), zoom: 1, pan: new THREE.Vector3(), F: far };
}
function aimPose() {
  if (!aimFrame && G.drop) aimFrame = DROP.frame();
  if (!aimFrame && shortGame()) aimFrame = frameShort();
  if (!aimFrame && G.mode === 'putt') { // straight down over the putt (a hair of tilt so up-screen = toward the hole)
    const pd = pinDist(), kL = clamp((pd - 5) / 10, 0, 1); /* 0 short putts (keep the contour arrows whole) … 1 from ~15 yds (tighter) */
    const f = new THREE.Vector3(G.dir.u, 0, -G.dir.v).normalize(), T = targetUV(), far = Math.max(G.D, pd) + lerp(clamp(pd * .2, .45, 2), .7, kL); // room past the hole to see the run-out (less on long ones)
    const M = new THREE.Vector3(G.ball.u + G.dir.u * far * .5, 0, -(G.ball.v + G.dir.v * far * .5)); M.y = groundHeight(M.x, -M.z);
    // frame it: ball just above the controls, the far end (target or cup) just under the top HUD
    measure(); const ar = RECT.app, Hs = ar.height, yb = 1 - 2 * clamp((RECT.ctrlT || Hs * .65) - ar.top - 42, Hs * .3, Hs * .95) / Hs - deskLift(), yt = 1 - 2 * clamp(lerp(RECT.hudB || 140, (RECT.distB || RECT.hudB || 140) + 4, kL) - ar.top - 6, Hs * .1, Hs * .45) / Hs - deskLift(); // long putts: the hole can sit up between the HUD cards
    const tn = Math.tan(52 * Math.PI / 360); let H = Math.max(2.3, far / Math.max(.2, (yt - yb) * tn)); const B0 = new THREE.Vector3(G.ball.u, groundHeight(G.ball.u, G.ball.v), -G.ball.v);
    const look = B0.clone().addScaledVector(f, -yb * H * tn); look.y = groundHeight(look.x, -look.z);
    { // refine against a real projection (the flat-ground estimate drifts on long, sloped putts): ball on yb, far end on yt
      const Ff = B0.clone().addScaledVector(f, far); Ff.y = groundHeight(Ff.x, -Ff.z); let h = H;
      _fc2.fov = 52; _fc2.aspect = camera.aspect; _fc2.updateProjectionMatrix();
      for (let i = 0; i < 10; i++) { _fc2.position.copy(look).addScaledVector(f, -h * .04).setY(look.y + h); _fc2.lookAt(look); _fc2.updateMatrixWorld();
        const pb = _fv2.copy(B0).project(_fc2).y, pt = _fv2.copy(Ff).project(_fc2).y, sep = pt - pb; if (sep > 1e-3) h = Math.max(2.3, h * clamp(sep / (yt - yb), .7, 1.4));
        look.addScaledVector(f, (pb - yb) * h * tn); look.y = groundHeight(look.x, -look.z); }
      H = h; }
    aimFrame = { bpos: look.clone().addScaledVector(f, -H * .04).setY(look.y + H), blook: look, pos: new THREE.Vector3(), look: new THREE.Vector3(), zoom: 1, pan: new THREE.Vector3(), F: far };
  }
  if (!aimFrame) {
    const F = G.Feff, B = W(G.ball.u, G.ball.v), f = new THREE.Vector3(G.dir.u, 0, -G.dir.v).normalize();
    const H = Math.min(clamp(F * 1.35 + 45, 110, 400), Math.max(14, F * 2)); const M = B.clone().addScaledVector(f, F * .5);
    M.y = groundHeight(G.ball.u + G.dir.u * F * .5, G.ball.v + G.dir.v * F * .5);
    const sd = new THREE.Vector3(-f.z, 0, f.x).multiplyScalar(G.lefty ? -1 : 1);
    aimFrame = { bpos: M.clone().addScaledVector(f, -H * .78).addScaledVector(sd, H * .28).setY(H * .8 + M.y), blook: M.clone().addScaledVector(f, -F * .07), pos: new THREE.Vector3(), look: new THREE.Vector3(), zoom: 1, pan: new THREE.Vector3(), F };
  }
  const A = aimFrame; A.look.copy(A.blook).add(A.pan); A.pos.copy(A.bpos).sub(A.blook).multiplyScalar(A.zoom).add(A.look);
  return A;
}
// pinch / wheel zoom in aim view: toward the point under your fingers, never closer than ~45% of the opening height
const ZOOM_MIN = .45, ZOOM_MAX = 1.3;
function clampPan(A) { const lim = A.F * .9 + 40, L = Math.hypot(A.pan.x, A.pan.z); if (L > lim) { A.pan.x *= lim / L; A.pan.z *= lim / L; } }
function zoomAim(k, cx, cy) {
  const A = aimPose(), nz = clamp(A.zoom * k, ZOOM_MIN, G.drop ? 3.6 : G.mode === 'putt' ? 2.4 : ZOOM_MAX), ratio = nz / A.zoom; if (ratio === 1) return; /* the drop view can pull right back to find a spot along the line; the green view can pull back to see the whole green */
  const g = groundAt(cx, cy);
  if (g) { const gx = g.u, gz = -g.v, lx = A.blook.x + A.pan.x, lz = A.blook.z + A.pan.z; A.pan.x = gx + (lx - gx) * ratio - A.blook.x; A.pan.z = gz + (lz - gz) * ratio - A.blook.z; }
  A.zoom = nz; clampPan(A);
}
// after a shot lands: rise up behind the ball to show what's next (the green, or 200 yds out if it's further), hold, then settle into the shot view
const PREVIEW_AIM = true; /* ROLLBACK: false -> as v421. Neil (11-17 19:36): after a long shot lands, the look out at the target sometimes faced right of the green. Since CARD_FAST (v419) the caddie picks the next aim a few frames AFTER the ball stops, and the look-out took its heading from the aim still left from the last shot (the old line, carried over to the new spot). Now it heads at the pin until the caddie's aim is in, then eases round onto that aim */
function previewPose(d) { /* the look-out along heading d from the ball */
  const L0 = pinDist(), L = Math.min(L0, 200), f = new THREE.Vector3(d.u, 0, -d.v).normalize();
  const T = L0 <= 200 ? new THREE.Vector3(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v) : new THREE.Vector3(G.ball.u + d.u * L, 0, -(G.ball.v + d.v * L)).setY(groundHeight(G.ball.u + d.u * L, G.ball.v + d.v * L));
  const b = L * .15 + 8, H = L * .35 + 12, pos = new THREE.Vector3(G.ball.u, groundHeight(G.ball.u, G.ball.v) + H, -G.ball.v).addScaledVector(f, -b);
  // pitch so the green sits in the top half of the screen (the result card is low)
  const horiz = Math.hypot(T.x - pos.x, T.z - pos.z), dep = Math.atan2(pos.y - T.y, horiz) + Math.atan(.38 * Math.tan(26 * Math.PI / 180));
  const look = pos.clone().addScaledVector(f, 50 * Math.cos(dep)); look.y = pos.y - 50 * Math.sin(dep);
  return { pos, look };
}
function startPreview() {
  const L0 = pinDist(); if (L0 <= 30 && !(CHIP_BANK_VIEW && L0 > CHIP_BANK_VIEW.min && bankHidesPin())) return; /* CHIP_BANK_VIEW: a bank hides the hole: the look-out rises to show it, however close */
  let d = G.dir; if (PREVIEW_AIM && CJ.g) { const du = PIN.u - G.ball.u, dv = PIN.v - G.ball.v, n = Math.hypot(du, dv) || 1; d = { u: du / n, v: dv / n }; } /* PREVIEW_AIM: the caddie's still picking: the pin until its aim is in */
  const { pos, look } = previewPose(d);
  G.preview = { t: 0, r: 1.4, h: 1.05, f: 1.3, w: 0, pos, look };
}
function previewRetarget() { const P = G.preview; if (!PREVIEW_AIM || !P || P.cancel || pinDist() <= 30) return; P.to = previewPose(G.dir); } /* PREVIEW_AIM: the caddie's aim is in: ease the look-out round onto it */
const TAP_SOFT = { on: !/[?&]nosoftskip\b/.test(location.search), min: .25, max: .85, deg: 150, yd: 70 }; /* on for everyone since v3.81 (Neil 29 Dec 14:07; ?nosoftskip = off) (v3.80, Neil 29 Dec 13:29; tools/patches/v3_80_putt_steady_on.py): a skipped glide takes min..max s: what is left to turn at deg a second, or to travel at yd a second, whichever is longer */
function camSoft(T) { /* TAP_SOFT: the rest of the glide from the speed it has, eased to a stop */
  const left = (1 - T.t) * T.dur, k0 = T.k || 0, D = T.dst; if (T.ff || !D || left <= TAP_SOFT.min) return; const hd = (p, l) => Math.atan2(l.z - p.z, l.x - p.x); let tn = T.orb ? Math.abs(T.orb.d) * (1 - k0) : Math.abs(hd(D.p, D.l) - hd(camera.position, camLook)) % (2 * Math.PI); if (tn > Math.PI) tn = 2 * Math.PI - tn;
  const s = Math.min(left, clamp(Math.max(tn * 180 / Math.PI / TAP_SOFT.deg, camera.position.distanceTo(D.p) / TAP_SOFT.yd), TAP_SOFT.min, TAP_SOFT.max)); T.ff = { s, t: 0, k0, v: Math.min((T.kv || 0) * s, 2.5 * (1 - k0)), t0: T.t }; }
function camK(T, dt, ease) { /* the glide's place 0..1 this frame */
  const X = T.ff; let k; if (X) { X.t += dt; const q = Math.min(1, X.t / X.s), r = 1 - q; T.t = q >= 1 ? 1 : X.t0 + (1 - X.t0) * q; k = 1 - r * r * (1 - X.k0) * (1 + 2 * q) + X.v * q * r * r; k = Math.min(1, k); } else { T.t += dt / T.dur; k = ease(clamp(T.t, 0, 1)); }
  T.kv = dt > 0 ? (k - (T.k || 0)) / dt : 0; T.k = k; return k; }
function camFF() { if (!TAP_FF || !G.camTween || G.camTween.t >= 1) return false; if (TAP_SOFT.on) { camSoft(G.camTween); return true; } const T = G.camTween, left = (1 - T.t) * T.dur; if (left > TAP_FF.s) T.dur = TAP_FF.s / (1 - T.t); return true; } /* TAP_FF: the camera's glide plays out in TAP_FF.s */
function startCamTween(dur, noHop) { G.camTween = { from: camera.position.clone(), fromLook: camLook.clone(), t: 0, dur, noHop: !!noHop, piv: CAM_ORBIT ? camPivot() : null }; }
function camPivot() { const b = ball.position.clone(); if (typeof PIN === 'undefined' || !PIN || G.drop) return b; const gd = Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v); if (gd > 40) return b; const p = new THREE.Vector3(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v); return p.lerp(b, .35); } /* CAM_ORBIT: near the green both views frame the hole, so the turn pivots near the cup (a little toward the ball): the hole stays on screen and the green turns under it, like turning a map */
const CAM_ORBIT_LATE = .6;
/* the share of the glide during which a late turn still starts the arc; 0 = as v802 */ const CAM_ORBIT = { min: 50, durK: .15, maxDur: 1.2, lateMin: .8, pinFace: true }; /* Neil 4 Dec 09:12 ('the swing around camera ... feels a bit slow sometimes'): was the glide's 1.5 s + .45 s for a half turn (up to 2.2 s), and a late turn restarted that in full; now the arc takes the glide's time capped at maxDur, + durK s for a half turn (1.2-1.35 s), and a late one only the glide's time left (at least lateMin s). pinFace (Neil 4 Dec 09:17, 'if you land almost pin high the swing around camera sometimes gets a bit confused'): near the green the next view will face the pin, so the turn is measured to the ball-to-pin bearing and decided on the glide's first frame; it no longer waited to see the new view turn, which pin high (a turn near the 50 degree line) could start as a straight glide and switch to an arc half way. false = as before */ /* CAM_ORBIT (Neil 3 Dec 19:03, "after you putt long or chip long the camera has to swing back around at the hole. It could be more elegant"): when the next shot faces a very different way from the camera (more than min degrees, e.g. a putt or chip that ran past the hole), the glide arcs AROUND the ball - its bearing, distance and height each eased - instead of a straight line through it with the view whipping round in the middle; the look point arcs the same way, so the ball stays framed throughout. A bigger turn takes a little longer (+durK s for a half turn, capped at maxDur). Small turns glide exactly as before. null = as v800 */
function camOrbitInit(T, pos, look) { const P = T.piv; if (!P) return; const W = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const pf = CAM_ORBIT.pinFace && typeof PIN !== 'undefined' && PIN && !G.drop ? (() => { const du = PIN.u - G.ball.u, dv = PIN.v - G.ball.v, g = Math.hypot(du, dv); return g > 1.5 && g <= 40 ? Math.atan2(-dv, du) : null; })() : null; /* CAM_ORBIT.pinFace: the facing the next view will have (ball to pin, world x = u, z = -v) */
  const late = pf === null && CAM_ORBIT_LATE && T.t > 0, A = late ? camera.position : T.from, B = late ? camLook : T.fromLook; /* CAM_ORBIT_LATE: still watching mid-glide, so measure from where the camera is now */
  let h0 = Math.atan2(B.z - A.z, B.x - A.x); const h1 = pf !== null ? pf : Math.atan2(look.z - pos.z, look.x - pos.x), d = W(h1 - h0); /* how far the view has to turn: its facing, not its position (an overhead putt view barely moves but turns right round) */
  if (Math.abs(d) * 180 / Math.PI < CAM_ORBIT.min) { if (pf !== null || !CAM_ORBIT_LATE || T.t > CAM_ORBIT_LATE) T.piv = null; return; } /* CAM_ORBIT_LATE (Neil 3 Dec 20:12, a chip past the hole still whipped round): after a chip the next shot's view only turns round a few frames into the glide (the result card, then the new aim), so keep checking through the first part of it instead of deciding on frame one */
  const base = late && CAM_ORBIT.lateMin ? Math.max(CAM_ORBIT.lateMin, T.dur * (1 - T.t)) : T.dur; if (late) { T.from = camera.position.clone(); T.fromLook = camLook.clone(); T.t = 0; } /* start the arc from exactly what is on screen */
  const loc = (A, h) => { const x = A.x - P.x, z = A.z - P.z, c = Math.cos(-h), s = Math.sin(-h); return [x * c - z * s, A.y - P.y, x * s + z * c]; }; /* a point in the view's own frame (x along its facing) */
  T.orb = { h0, d, p0: loc(T.from, h0), l0: loc(T.fromLook, h0), h1 };
  T.dur = Math.min(CAM_ORBIT.maxDur, base) + CAM_ORBIT.durK * Math.abs(d) / Math.PI; }
function camOrbitAt(T, pos, look, k) { const P = T.piv, o = T.orb, h = o.h0 + o.d * k; /* the whole view turns round the pivot at an even, eased rate, while what it frames eases from the old framing to the new */
  const loc = (A, hh) => { const x = A.x - P.x, z = A.z - P.z, c = Math.cos(-hh), s = Math.sin(-hh); return [x * c - z * s, A.y - P.y, x * s + z * c]; };
  const p1 = loc(pos, o.h0 + o.d), l1 = loc(look, o.h0 + o.d), c = Math.cos(h), s = Math.sin(h);
  const put = (a, b, out) => { const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k); out.set(P.x + x * c - z * s, P.y + y, P.z + x * s + z * c); };
  put(o.p0, p1, pos); put(o.l0, l1, look); }
function enterAim() { if (TUT_PLAY && TUT_ON && CID === 'tut' && window.__TUTOR && !__TUTOR.aimOK) return; /* TUT_PLAY: aim view only when the tutorial says so */ if (AIM_NOSYNC && CJ.g) AIMQ.rush = true; else caddieSync(); /* AIM_NOSYNC */ if (G.view !== 'swing') return; measure(); aimFrame = null; G.view = 'aim'; G.aimGoal = 1; sfx('pop'); $('#coach').classList.add('off'); if (!G.aimed) { G.aimed = true; store.set('aimed', true); } }
function exitAim() { G.aimGoal = 0; G.view = 'swing'; sfx('pop'); }
__SP._cp = () => (new THREE.Vector3());
__SP._cl = () => (new THREE.Vector3());
__SP._cc = () => (new THREE.Vector3());
const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
function updateCamera(dt) {
  if (PIN_CAM) PC.off(); /* PIN_CAM: out of the flight view: bars and glint away */
  if (PC_HANDOFF && G.pcHold && PC.held(dt)) return; /* PC_HANDOFF: the pin cam's picture stays behind the shot card */
  if (TUT_CAM_HOLD && G.camHold) return; /* TUT_CAM_HOLD: the tutorial's dip is coming: the camera stays put */
  if (WATER_HOLD && G.wHold) { if (G.view === 'result' && !$('#result').hidden) return; G.wHold = false; if (!G.camTween && !G.drop) startCamTween(1.1); } /* WATER_HOLD: still on the water card: stay where the ball went in. Off the card some other way (quit, next hole, multiplayer): glide to wherever play is */
  G.aimT = PC_HANDOFF && G.pcHold && G.pcHold.am != null ? G.pcHold.am : clamp(G.aimT + (G.aimGoal ? 1 : -1) * dt / 1.05, 0, 1); /* (PC_HANDOFF: with the glide) */
  const e = smoother(PC_FLOW && PC_HANDOFF && G.pcHold && G.pcHold.sp ? G.aimGoal : G.aimT); /* (PC_FLOW: the glide heads for the view's own end, not a moving one) */ SP.dt = dt; const s = swingPose(), a = aimPose();
  // quadratic Bézier: the control point sits above the ball camera, so it lifts straight up before gliding out over the hole
  const ctl = _cc.copy(s.pos).lerp(a.pos, .18); ctl.y = lerp(s.pos.y, a.pos.y, .78);
  const u = 1 - e, pos = _cp.set(u * u * s.pos.x + 2 * u * e * ctl.x + e * e * a.pos.x, u * u * s.pos.y + 2 * u * e * ctl.y + e * e * a.pos.y, u * u * s.pos.z + 2 * u * e * ctl.z + e * e * a.pos.z);
  const look = _cl.copy(s.look).lerp(a.look, Math.pow(e, .8));
  if (G.camTween && CAM_ORBIT && G.camTween.piv && !G.camTween.orb && !G.camTween.ff) camOrbitInit(G.camTween, pos, look); /* CAM_ORBIT */ if (TAP_SOFT.on && G.camTween) { const D = G.camTween.dst || (G.camTween.dst = { p: new THREE.Vector3(), l: new THREE.Vector3() }); D.p.copy(pos); D.l.copy(look); } /* TAP_SOFT: where the glide is going */
  if (G.camTween && G.camTween.orb) { const T = G.camTween, k = camK(T, dt, smoother); camOrbitAt(T, pos, look, k); if (T.t >= 1) { G.camTween = null; if (!G.aimGoal) G.camEndT = performance.now(); } } /* CAM_ORBIT: round the ball, not through it */
  else if (G.camTween) { const T = G.camTween, k = camK(T, dt, easeIO); const hop = T.noHop ? 0 : Math.min(8, T.from.distanceTo(pos) * .3); pos.lerpVectors(T.from, pos, k).y += Math.sin(k * Math.PI) * hop; /* a little hop over long moves only: a short putt-to-putt move stays smooth instead of zooming out and back */ look.lerpVectors(T.fromLook, look, k); if (T.t >= 1) { G.camTween = null; if (!G.aimGoal) G.camEndT = performance.now(); } } /* (SKIP_NOT_AIM: when the glide landed) */
  if (G.preview) { const P = G.preview; P.t += dt;
    if (P.to) { const k = 1 - Math.exp(-dt * 4.5); P.pos.lerp(P.to.pos, k); P.look.lerp(P.to.look, k); } /* PREVIEW_AIM */
    if (G.aimGoal || SW.phase === 'back' || SW.phase === 'down') P.cancel = true; // you're playing: get out of the way
    let w; if (P.cancel) { const X = P.cx || (P.cx = { w: P.w, v: (P.wv || 0) * .7, t: 0 }); X.t += dt; const s = Math.min(1, X.t / .7); /* Hermite exit: current weight + rate -> 0 in 0.7 s */
      w = s >= 1 ? 0 : clamp(X.w * (2 * s * s * s - 3 * s * s + 1) + X.v * (s * s * s - 2 * s * s + s), 0, 1); }
    else { w = P.t < P.r ? smoother(P.t / P.r) : P.t < P.r + P.h ? 1 : 1 - smoother(clamp((P.t - P.r - P.h) / P.f, 0, 1)); P.wv = dt > 0 ? (w - P.w) / dt : 0; } P.w = w;
    pos.lerp(P.pos, w); look.lerp(P.look, w); if (P.t >= P.r + P.h + P.f || w < .002 && (P.cancel || P.t > P.r)) { G.preview = null; G.camEndT = performance.now(); } /* (SKIP_NOT_AIM) */
    const pv = !!G.preview && !P.cancel && P.t < P.r + P.h + P.f * .35; if (pv !== G._pv) { app.classList.toggle('previewing', pv); G._pv = pv; } }
  else if (G._pv) { app.classList.remove('previewing'); G._pv = false; }
  if (FLY_FOV_MATCH && FLY.on) FLY_FOVR = 52 + 13 * Math.max(0, SP.z || 0) * (1 - e); /* (the shot view's resting zoom, as fovT below) */
  if (FLY.on) FLY.step(dt * (FLY_FF && (G.ff || G.ffFlyR) ? 3 : 1), pos, look); /* the hole's opening fly-over drives the camera */
  if (PC_HANDOFF && G.pcHold) PC.blend(pos, look, dt); /* PC_HANDOFF: from the pin cam's pose */
  camera.position.copy(pos); camLook.copy(look);
  const fovT = 52 - (tutZoomOn() ? lerp(TUT_PITCH_ZOOM.fov, TUT_PITCH_ZOOM.aimFov, e) : 0) + 13 * Math.max(0, SP.z || 0) * (1 - e) - (SW.phase === 'back' || SW.phase === 'down' ? clamp(SW.vis, 0, 1.1) * 8.2 : 0) * (1 - e); /* backswing push-in */
  { // backswing light: edges dim and a warm glow settles on the ball as you load up (a cheap alpha overlay, no blend modes)
    const sw = app.classList.contains('swinging'), o = sw ? (.35 + .65 * clamp(SW.phase === 'back' || SW.phase === 'down' ? SW.vis : 0, 0, 1)).toFixed(2) : '';
    if (o !== G._vigO) { VIG.style.opacity = o; G._vigO = o; } }
  const nf = FLY.on ? FLY.fov : PC_HANDOFF && G.pcHold && G.pcHold.k != null ? lerp(G.pcHold.f0, fovT, G.pcHold.k) : lerp(camera.fov, fovT, 1 - Math.exp(-dt * 10)); /* (PC_HANDOFF: the lens with the glide) */ if (Math.abs(nf - camera.fov) > 1e-4) { camera.fov = nf; camera.updateProjectionMatrix(); }
  camAim(camLook); /* CAM_UP: the swing, aim, putt and drop views, glides, orbits, the look-out, the fly-over, the PC_HANDOFF glide */
  // with the camera pulled back for long clubs, keep the resting ball readable (>= ~5.5 px radius), still sitting on its tee/lie
  if ((G.view === 'swing' || G.view === 'aim') && ball.userData.restY != null) { const d = camera.position.distanceTo(ball.position), rMin = 5.5 / (RECT.canvas.height / 2) * d * Math.tan(camera.fov * Math.PI / 360);
    const k = 1 + (clamp(rMin / BALL_R, 1, 2.6) - 1) * (1 - e); if (Math.abs(k - ball.userData.k) > .005) { ball.userData.k = k; ball.scale.setScalar(k); ball.position.y = ball.userData.restY + BALL_R * (k - 1); } }
}
/* ================= SHOT PLAN (physics) ================= */
// curve 1.0 = 30° of spin-axis tilt: a big hook/slice with the driver, a gentle bend with a wedge
const TILT_PER_CURVE = 30;
let planCache = { key: '' }, tableCache = { key: '' };
// launch angle + spin for a shot type. q = strike quality 0..1
const ROUGH_LIFT = { l: .78, s: .74 }; /* Neil 11-22 (the ball came out of the rough a bit low): launch out of the rough is now 78% of the fairway's for a driver up to 100% for the short irons (was 75%), and it keeps 74% of its spin (was 70%), so it climbs a bit higher. Deep rough, pine and fescue as before (null = as v548) */
const FWB_ROUGH = { k: 1.3, kw: .19 }; /* FWB_ROUGH (Neil 3 Dec 13:15, "fairway bunker is way too low, make it equal to rough"): a full swing (or pitch, punch ...) from a fairway bunker launches and spins like one from the rough, and a touch higher still (k, easing off by kw from the 9 iron to the lob wedge, whose steep launch already climbs) because it goes shorter (Bunker 70% vs Rough 86%: a slower ball peaks lower), so it peaks about as high as from the rough (driver up to the wedges; it was ~1/8 of the fairway's launch for a driver, ~85% for a 9 iron). Its distance stays the bunker's, and the greenside splash is untouched. false = as v785 */
function lieLaunch(loft, lie = G.lie) {
  const s = _ss(10.5, 42, loft); // driver 0 … 9-iron and up 1
  if (lie === 'sand' && !FWB_ROUGH) { const k = clamp((loft - 10.5) / 31.5, 0, 1); return .12 + .73 * Math.pow(k, .75); } // fairway bunker: driver barely gets airborne, 3w–5i come out low, 9i nearly normal
  const m = 1 - Math.pow(1 - clamp((loft - 10.5) / 31.5, 0, 1), 1.8); // rises fast through the mid irons, woods stay low
  return lie === 'rough' || (PINE_ROUGH && lie === 'pine') || (FWB_ROUGH && lie === 'sand') ? (lie === 'sand' ? FWB_ROUGH.k - FWB_ROUGH.kw * clamp((loft - 42) / 18, 0, 1) : 1) * (ROUGH_LIFT ? ROUGH_LIFT.l + (1 - ROUGH_LIFT.l) * m : .75 + .25 * m) : lie === 'pine' ? .8 + .2 * m : lie === 'deep' ? .52 + .44 * m : lie === 'fescue' ? .44 + .44 * m : 1; /* (fescue: FESCUE) */ // softer: driver out of rough ~70% launch, deep ~52%
}
/* APEX_UP (Neil 30 Nov 09:01, "move peak heights up 5% but not punch"): full and power swings launch a touch higher, so they peak ~5% higher off every lie (driver 84 -> 89 ft,
   7 iron 92 -> 96, PW 88 -> 92 on a calm fairway). The carry tables are flown with the same launch, so carries stay as they were; they land ~1 degree steeper, so roll a little less.
   The launch factor falls with loft (1.06 for the driver, 1.024 for the lob wedge) because a higher launch already climbs more for each degree. Punch, pitch, chip, flop, splash: as before.
   null = as v699. */
const LIE_UP = { on: true, a: 1.045, b: 0 }; /* LIE_UP (Neil 3 Dec 12:10, "when you hit from the rough now the ball flies a touch low ... 5% higher out of the rough and fairway bunkers"): full and power swings from the rough or a fairway bunker launch a touch higher, the same lift APEX_UP gave every lie, so they peak about 5% higher. The plan is flown with it, so the carry the caddie gives you holds; they land a little steeper. Punch, pitch, chip, flop, splash: as before. on: false = as v784 */
const APEX_LIE = { tee: { Dr: 1.035, '3w': 1.035, '5w': 1.033, '4h': 1.034, '5i': 1.037, '6i': 1.038, '7i': 1.032, '8i': 1.037, '9i': 1.030, PW: 1.027, GW: 1.024, SW: 1.024, LW: 1.014 }, fairway: { Dr: 1.187, '3w': 1.176, '5w': 1.184, '4h': 1.153, '5i': 1.153, '6i': 1.154, '7i': 1.154, '8i': 1.166, '9i': 1.171, PW: 1.156, GW: 1.136, SW: 1.115, LW: 1.091 }, rough: { Dr: 1.200, '3w': 1.233, '5w': 1.249, '4h': 1.273, '5i': 1.285, '6i': 1.276, '7i': 1.252, '8i': 1.243, '9i': 1.230, PW: 1.209, GW: 1.194, SW: 1.158, LW: 1.130 }, sand: { Dr: 1.169, '3w': 1.228, '5w': 1.241, '4h': 1.277, '5i': 1.313, '6i': 1.302, '7i': 1.266, '8i': 1.232, '9i': 1.192, PW: 1.181, GW: 1.190, SW: 1.164, LW: 1.130 }, deep: { Dr: 1.052, '3w': 1.032, '5w': 1.039, '4h': 1.071, '5i': 1.072, '6i': 1.082, '7i': 1.069, '8i': 1.047, '9i': 1.059, PW: 1.050, GW: 1.043, SW: 1.038, LW: 1.030 }, fescue: { Dr: 1.072, '3w': 1.023, '5w': 1.029, '4h': 1.031, '5i': 1.040, '6i': 1.049, '7i': 1.035, '8i': 1.083, '9i': 1.070, PW: 1.063, GW: 1.051, SW: 1.049, LW: 1.042 } }; /* APEX_LIE (Neil 3 Dec 13:29, "make 9i 95ft tee, 90ft fairway, 72ft rough and move all the rest linearly with that ... make sure our caddy etc takes these new heights into account"): full and power swings launch higher by club and lie, tuned so every club peaks higher by the same share as the 9 iron: off the tee x95/92 (+3%), the fairway (and fringe) x1.2, the rough x4/3; a fairway bunker matches the rough (FWB_ROUGH). Peaks (the physics; the screen draws them 1.35x taller), 9 iron: tee 92 -> 95 ft, fairway 75 -> 90, rough 54 -> 72. The caddie, aim line, tree checks and carry tables all fly the same launch, so the carries it plans for hold; the steeper landings roll less. Deep rough and fescue (deep, fescue rows; Neil 3 Dec 15:57 "raise them 6%"): each club's peak 6% higher than v789. Pine straw uses the rough row (PINE_ROUGH). null = as v785 */
const LIE_THIN = true; /* v1.10 (Neil 15 Dec: rough shots coming out low; picked "only thin strikes go low"): LIE_APEX's lower launch on a poor strike only when the tempo was quick (thin); a slow (fat) one keeps the full launch: short but high. false = any poor strike, as v1.09 */
const LIE_APEX = { lies: ['rough', 'pine', 'deep', 'fescue', 'sand'], k: { rough: { '3w': 1.354, '5w': 1.339, '4h': 1.356, '5i': 1.365, '6i': 1.359, '7i': 1.333, '8i': 1.288, '9i': 1.246, PW: 1.206, GW: 1.163, SW: 1.124, LW: 1.105 }, sand: { '3w': 1.688, '5w': 1.669, '4h': 1.693, '5i': 1.739, '6i': 1.725, '7i': 1.662, '8i': 1.590, '9i': 1.522, PW: 1.430, GW: 1.366, SW: 1.272, LW: 1.216 }, deep: { '3w': 1.503, '5w': 1.486, '4h': 1.519, '5i': 1.528, '6i': 1.524, '7i': 1.471, '8i': 1.424, '9i': 1.353, PW: 1.282, GW: 1.211, SW: 1.154, LW: 1.120 }, fescue: { '4h': 1.943, '5i': 1.982, '6i': 1.959, '7i': 1.878, '8i': 1.772, '9i': 1.683, PW: 1.560, GW: 1.448, SW: 1.322, LW: 1.258 } }, drop: .17, span: .4, pow: 1.5 }; /* v0.78 LIE_APEX (Neil 15 Dec: "the ball comes out very low from rough and fairway bunkers sometimes", "a higher apex from the rough and fairway bunker", "i wouldnt mess with spin", "a bad swing from the rough can launch lower"; option C): full and power swings from these lies launch at the fairway shot's angle for the club x k (per lie and club; pine reads rough), not the lie's own (lieLaunch, LIE_UP, APEX_LIE's lie rows). k is tuned so a good strike (typical lie draw) peaks at ~80% of the same strike's fairway apex from the rough and pine, 77% from a fairway bunker, 63% deep rough, 60% fescue. Carry tables, plan, tracer and caddie fly the same launch; carries are solved through ball speed, so the lie's distances hold. A worse strike launches lower, by drop x ((1 - q) / span) ^ pow (at most 17%), in place of the lie's random launch wobble; the strike's speed secant flies the dropped launch, so the carry holds. Spin cuts as before. null = as v0.74 */
function lieApexOn(m = G.mode, lie = G.lie) { return !!LIE_APEX && (m === 'full' || m === 'power') && LIE_APEX.lies.includes(lie); } /* LIE_APEX: this shot's launch is the fairway's */
function lieApexK(lie = G.lie, id = club().id) { const k = LIE_APEX.k, r = typeof k === 'number' || !k ? k : k[PINE_ROUGH && lie === 'pine' ? 'rough' : lie]; const v = typeof r === 'number' ? r : r ? r[id] : null; return typeof v === 'number' ? v : 1; } /* LIE_APEX: k as one number, per lie, or per lie and club (pine straw reads the rough's, PINE_ROUGH) */
function lieApexDrop(q) { if (!lieApexOn()) return 1; const L = LIE_APEX; return 1 - L.drop * Math.pow(clamp((1 - q) / L.span, 0, 1), L.pow); } /* LIE_APEX: the strike's launch factor (1 on a flush strike) */
const APEX_UP = { a: 1.073, b: .0011 };
function shotSpec(cl, m, h, q, D, F) { const o = shotSpec0(cl, m, h, q, D, F); if (m !== 'putt' && m !== 'sand') { if (!lieApexOn(m)) o.launch *= lieLaunch(cl.loft); /* LIE_APEX */ o.spin *= G.lie === 'rough' || (PINE_ROUGH && G.lie === 'pine') || (FWB_ROUGH && G.lie === 'sand') ? (ROUGH_LIFT ? ROUGH_LIFT.s : .7) : G.lie === 'pine' ? .62 : G.lie === 'deep' ? .55 : G.lie === 'fescue' ? .45 : G.lie === 'sand' && cl.wood ? .45 : 1; /* clean contact off sand: irons and wedges spin like off the fairway; woods stay thin so they barely climb */ }
  if (m !== 'putt') { const fade = clamp(-totalCurve() * drawSign(), -1, 1); o.spin *= 1 + .08 * fade; o.launch += .5 * fade; }
  if (APEX_UP && (m === 'full' || m === 'power')) o.launch *= APEX_UP.a - APEX_UP.b * o.launch; if (LIE_UP && LIE_UP.on && !lieApexOn(m) && (m === 'full' || m === 'power') && (G.lie === 'rough' || G.lie === 'sand' || (PINE_ROUGH && G.lie === 'pine'))) o.launch *= LIE_UP.a - LIE_UP.b * o.launch; /* LIE_UP */ if (APEX_LIE && (m === 'full' || m === 'power')) { const t = APEX_LIE[lieApexOn(m) || G.lie === 'fringe' ? 'fairway' : PINE_ROUGH && G.lie === 'pine' ? 'rough' : G.lie]; if (t && t[cl.id]) o.launch *= t[cl.id]; } /* APEX_LIE */ if (lieApexOn(m)) { const k = lieApexK(G.lie, cl.id); if (k !== 1) o.launch *= k; } /* LIE_APEX */ /* APEX_UP */ /* a fade spins 8% more and launches a touch higher (lands softer, stops quicker); a draw spins less and flies flatter (runs out). Scales with the curve dialled in, follows handedness */
  return o; }
function shotSpec0(cl, m, h, q, D, F) {
  const L = cl.loft, part = clamp(D / Math.max(1, F * (isChip(m) ? CHIP_AT : 1)), .3, 1);
  switch (m) {
    case 'power': return { launch: PHYS.launchFor(L, h), spin: PHYS.spinFor(L, q, h) * .95 };
    case 'punch': return { launch: PHYS.launchFor(L, h) * .55, spin: PHYS.spinFor(L, q, h) * .5 };
    case 'pitch': return { launch: L * .58 + 3 * h, spin: (3700 + (L - 46) * 110 + 1700 * part) * (.75 + .25 * q) };
    case 'chip':  return { launch: L * .3 + 1.5 * h, spin: (1800 + (L - 46) * 60) * (.8 + .2 * q) };
    case 'flop':  return { launch: L * .95 + 2 * h, spin: 6500 * (.7 + .3 * q) };
    case 'sand':  return { launch: L * .72 + 2 * h, spin: 6000 * (.8 + .2 * q) }; // greenside splash: sand between face and ball, so a little less bite than a clean wedge: one hop and a short release
    default: return { launch: PHYS.launchFor(L, h), spin: PHYS.spinFor(L, q, h) * (L > 40 ? .8 + .2 * part : 1) };
  }
}
// first spot where a flight clips a tree: every stored segment is sub-sampled at ~.3 yd so a trunk can't slip between samples.
// Grace for the first 1.5 yd off the clubface. Used by the real shot and the aim tracer, so they always agree.
function treesNear(pts) { /* CADDIE_FAST: firstTreeHit's own first filter (any tree within 7 of the flight's box); with none it returns null whatever the heights */
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pts) { u0 = Math.min(u0, a.x); u1 = Math.max(u1, a.x); v0 = Math.min(v0, -a.z); v1 = Math.max(v1, -a.z); }
  return TREES.some(t => t.u > u0 - 7 && t.u < u1 + 7 && t.v > v0 - 7 && t.v < v1 + 7); }
__SP._tGrid = () => (new WeakMap()); /* CADDIE_FAST3: TREES -> its grid */
function treeGrid() { /* CADDIE_FAST3: each tree in every 8-yd cell its segment-test box reaches (a little more), cells listing trees in TREES order */
  const T = TREES; let g = _tGrid.get(T); if (g && g.n === T.length) return g; if (!T.length) return null;
  const cs = 8, R = new Float64Array(T.length); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (let i = 0; i < T.length; i++) { const t = T[i], r = (t.rh || t.r * 1.6) + .3 + .02; R[i] = r; u0 = Math.min(u0, t.u - r); u1 = Math.max(u1, t.u + r); v0 = Math.min(v0, t.v - r); v1 = Math.max(v1, t.v + r); }
  const nu = Math.floor((u1 - u0) / cs) + 1, nv = Math.floor((v1 - v0) / cs) + 1, L = Array.from({ length: nu * nv }, () => []);
  for (let i = 0; i < T.length; i++) { const t = T[i], r = R[i], a0 = Math.max(0, Math.floor((t.u - r - u0) / cs)), a1 = Math.min(nu - 1, Math.floor((t.u + r - u0) / cs)), b0 = Math.max(0, Math.floor((t.v - r - v0) / cs)), b1 = Math.min(nv - 1, Math.floor((t.v + r - v0) / cs));
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) L[b * nu + a].push(i); }
  g = { n: T.length, cs, u0, v0, nu, nv, c: L.map(l => l.length ? Int32Array.from(l) : null), st: new Int32Array(T.length), sn: 0, q: [] }; _tGrid.set(T, g); return g; }
const CADDIE_TREE_TOPS = true; /* ROLLBACK: false -> as v850. caddie_perf (Neil 5 Dec: "Optimize the caddy if you can"): the tree test (firstTreeHit3, and fthStep for the sliced caddie) tried every 0.3 yd of a flight segment against each tree near it, even with the ball high over that tree's crown: about a fifth of a set-up's time (CADDIE_OWN_FWY's look-aheads included). Now each tree has a ceiling: the highest point treeHit can say yes at (trunk, cones, rock, the plain crown and every blob, + 1 mm). A segment whose lower end (- 1 mm) is above the ceiling of every tree in its grid cells is passed over at once, and a tree whose ceiling is below it is left out of that segment's list: treeHit would say no at every point of it. The same trees tested in the same order, so the same first hit and the same picks, bit for bit. Each tree's ceiling is redone when its height, radius, ground height or blobs changed: checked once per caddie set-up (TT_EP), and on every test outside one (the strike, the tracer). */
const CADDIE_TT_MEMO = true; /* ROLLBACK: false -> as v850. caddie_perf: inside a caddie set-up the same flight is often tree-tested again (the wind fit's land() re-reads its kept wind flight; 13-15% of a set-up's tree tests); a test of the very same points (the same array, length, first point and last point) with the same trees and tree grace in the same set-up hands back the first answer. */
__SP._tTop = () => (new WeakMap());
let TT_EP = 0; /* CADDIE_TREE_TOPS: TREES -> its ceilings (by index) and its grid cells' highest ceiling; TT_EP: bumped as each caddie set-up starts */
function treeTops(g) { /* CADDIE_TREE_TOPS: { a: per tree (its TREES index) the highest world height (yds) where treeHit(t, ..) can be true, + 1 mm (Infinity when its ground height isn't known yet), cm: per cell of grid g the highest of its trees' (-Infinity: none) } */
  const T = TREES, n = T.length; let c = _tTop.get(T); if (!c || c.n !== n) { c = { n, a: new Float64Array(n), t: new Array(n).fill(null), b: new Array(n).fill(null), bl: new Int32Array(n), h: new Array(n).fill(null), r: new Array(n).fill(null), gy: new Array(n).fill(null), ep: -1, cm: null, cg: null }; _tTop.set(T, c); }
  if (c.ep !== TT_EP || !PL_LAZY) { c.ep = TT_EP; const A = c.a; let ch = false; /* (inside a set-up once; outside one, every call) */
    for (let i = 0; i < n; i++) { const t = T[i], B = t.blobs; if (c.t[i] === t && c.b[i] === B && c.h[i] === t.h && c.r[i] === t.r && c.gy[i] === t.gy && (!B || c.bl[i] === B.length)) continue;
      ch = true; c.t[i] = t; c.b[i] = B; c.h[i] = t.h; c.r[i] = t.r; c.gy[i] = t.gy; c.bl[i] = B ? B.length : 0; const h = Math.abs(t.h);
      let m = Math.max(h + BALL_R, .6 * h + 1.05 * .95 * Math.abs(t.r)); /* trunks (< .9 h), a pine's cones (<= h), a rock (< h + the ball), the plain crown (< .6 h + 1.05 x .95 r) */
      if (B) for (let k = 0; k < B.length; k++) { const b = B[k], b4 = b[4], bvs = b4 === undefined ? 1 : b4; m = Math.max(m, b[1] + Math.abs(b[3] * bvs * .97 + BALL_R)); } /* a blob: its centre height + its upper half-height (with the ball) */
      const top = t.gy + m + 1e-3; A[i] = typeof t.gy === 'number' && top === top && top < Infinity ? top : Infinity; }
    if (ch) c.cg = null; }
  if (g && c.cg !== g) { const cm = new Float64Array(g.nu * g.nv).fill(-Infinity), A = c.a; for (let i = 0; i < g.c.length; i++) { const l = g.c[i]; if (!l) continue; let m = -Infinity; for (let k = 0; k < l.length; k++) if (A[l[k]] > m) m = A[l[k]]; cm[i] = m; } c.cm = cm; c.cg = g; }
  return c; }
__SP._fthM = () => (new WeakMap()); /* CADDIE_TT_MEMO: a points array -> its test's answer, and what it was tested with */
function fthMemo(pts) { const m = _fthM.get(pts), L = pts[pts.length - 1]; return m && m.ep === TT_EP && m.T === TREES && m.tg === G.treeGrace && m.n === pts.length && m.p0 === pts[0] && m.L === L && m.x === L.x && m.y === L.y && m.z === L.z ? m : null; }
function fthKeep(pts, r) { const L = pts[pts.length - 1]; _fthM.set(pts, { r, ep: TT_EP, T: TREES, tg: G.treeGrace, n: pts.length, p0: pts[0], L, x: L.x, y: L.y, z: L.z }); return r; }
function firstTreeHit(pts) {
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pts) { u0 = Math.min(u0, a.x); u1 = Math.max(u1, a.x); v0 = Math.min(v0, -a.z); v1 = Math.max(v1, -a.z); }
  if (F3.grid) return firstTreeHit3(pts, u0, u1, v0, v1);
  const near = TREES.filter(t => t.u > u0 - 7 - (t.rh || 0) && t.u < u1 + 7 + (t.rh || 0) && t.v > v0 - 7 - (t.rh || 0) && t.v < v1 + 7 + (t.rh || 0)); if (!near.length) return null;
  const p0 = pts[0], seg = firstTreeHit.seg || (firstTreeHit.seg = []);
  const gr = TREE_UNSTICK && G.treeGrace && Math.abs(G.treeGrace.u - p0.x) < .05 && Math.abs(G.treeGrace.v + p0.z) < .05 ? G.treeGrace.trees : null; /* TREE_UNSTICK: boxed in under a tree, it lets you out (until the ball is past its crown) */
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / .3));
    /* only the trees whose test box this segment can reach (a superset, kept in order: the same first hit as testing them all) */
    const su0 = Math.min(a.x, b.x), su1 = Math.max(a.x, b.x), sv0 = Math.min(-a.z, -b.z), sv1 = Math.max(-a.z, -b.z); let m = 0;
    for (const t of near) { const R = (t.rh || t.r * 1.6) + .3 + 1e-6; if (t.u > su0 - R && t.u < su1 + R && t.v > sv0 - R && t.v < sv1 + R) seg[m++] = t; }
    if (!m) continue;
    for (let j = 1; j <= n; j++) { const k = j / n, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (Math.hypot(x - p0.x, z - p0.z) < 1.5) continue;
      const y = a.y + (b.y - a.y) * k, u = x, v = -z;
      for (let q = 0; q < m; q++) { const t = seg[q]; if (gr && gr.includes(t) && Math.hypot(x - p0.x, z - p0.z) < treeExt(t) + 1) continue; if (Math.abs(t.u - u) < (t.rh || t.r * 1.6) + .3 && Math.abs(t.v - v) < (t.rh || t.r * 1.6) + .3 && treeHit(t, u, v, y)) return { i, t: a.t + (b.t - a.t) * k, x, y, z, tree: t }; } } }
  return null;
}
function firstTreeHit3(pts, u0, u1, v0, v1) { /* CADDIE_FAST3: firstTreeHit with each segment's candidates from the tree grid: the same trees (the near box and the segment box, tested as before), in TREES order, so the same first hit */
  const g = treeGrid(); if (!g) return null; const T = TREES, cs = g.cs, gu = g.u0, gv = g.v0, nu = g.nu, nv = g.nv, C = g.c, st = g.st, q = g.q, TC = CADDIE_TREE_TOPS ? treeTops(g) : null, TA = TC && TC.a, CM = TC && TC.cm; /* (CADDIE_TREE_TOPS) */
  const p0 = pts[0], seg = firstTreeHit.seg || (firstTreeHit.seg = []);
  const gr = TREE_UNSTICK && G.treeGrace && Math.abs(G.treeGrace.u - p0.x) < .05 && Math.abs(G.treeGrace.v + p0.z) < .05 ? G.treeGrace.trees : null;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i];
    const su0 = Math.min(a.x, b.x), su1 = Math.max(a.x, b.x), sv0 = Math.min(-a.z, -b.z), sv1 = Math.max(-a.z, -b.z); let m = 0;
    const ca0 = Math.max(0, Math.floor((su0 - gu) / cs)), ca1 = Math.min(nu - 1, Math.floor((su1 - gu) / cs)), cb0 = Math.max(0, Math.floor((sv0 - gv) / cs)), cb1 = Math.min(nv - 1, Math.floor((sv1 - gv) / cs)); if (ca0 > ca1 || cb0 > cb1) continue;
    const yl = TA ? Math.min(a.y, b.y) - 1e-3 : 0; if (TA) { let cx = -Infinity; for (let ca = ca0; ca <= ca1; ca++) for (let cb = cb0; cb <= cb1; cb++) { const x = CM[cb * nu + ca]; if (x > cx) cx = x; } if (cx < yl) continue; } /* CADDIE_TREE_TOPS: over every crown in these cells */
    let L = null; if (ca0 === ca1 && cb0 === cb1) L = C[cb0 * nu + ca0]; else { const sn = ++g.sn; q.length = 0; for (let ca = ca0; ca <= ca1; ca++) for (let cb = cb0; cb <= cb1; cb++) { const l = C[cb * nu + ca]; if (l) for (let k = 0; k < l.length; k++) if (st[l[k]] !== sn) { st[l[k]] = sn; q.push(l[k]); } } if (q.length > 1) q.sort((x, y) => x - y); L = q; } /* (several cells: merged back into TREES order) */
    if (!L) continue;
    for (let k = 0; k < L.length; k++) { const t = T[L[k]], rh = t.rh || 0; if (!(t.u > u0 - 7 - rh && t.u < u1 + 7 + rh && t.v > v0 - 7 - rh && t.v < v1 + 7 + rh)) continue; /* firstTreeHit's near box */
      const R = (t.rh || t.r * 1.6) + .3 + 1e-6; if (t.u > su0 - R && t.u < su1 + R && t.v > sv0 - R && t.v < sv1 + R && !(TA && TA[L[k]] < yl)) seg[m++] = t; } /* (CADDIE_TREE_TOPS: not a tree the whole segment passes over) */
    if (!m) continue;
    const n = Math.max(1, Math.ceil(hyp3(b.x - a.x, b.y - a.y, b.z - a.z) / .3));
    for (let j = 1; j <= n; j++) { const k = j / n, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (hyp2(x - p0.x, z - p0.z) < 1.5) continue;
      const y = a.y + (b.y - a.y) * k, u = x, v = -z;
      for (let qq = 0; qq < m; qq++) { const t = seg[qq]; if (gr && gr.includes(t) && hyp2(x - p0.x, z - p0.z) < treeExt(t) + 1) continue; if (Math.abs(t.u - u) < (t.rh || t.r * 1.6) + .3 && Math.abs(t.v - v) < (t.rh || t.r * 1.6) + .3 && treeHit(t, u, v, y)) return { i, t: a.t + (b.t - a.t) * k, x, y, z, tree: t }; } } }
  return null;
}
// shots LOOK higher than they physically fly: every height above the ground under the ball is stretched by SHOT_LIFT for the
// on-screen flight, the aim tracer and the tree test (so what you see is what hits a tree). Carry, roll, apex stats are unchanged.
const SHOT_LIFT = 1.35;
const PUNCH_NOLIFT = true; /* Neil 5 Dec: "Let's not do 35% thing on punches": a punch is shown (and tree-tested) at its real physics height, so a low punch under branches goes where it looks. The caddie's punch finder, the aim tracer and MP replays all read the shot type in hand (G.mode), so they agree. false = every shot lifted as v830 */
function liftK() { return PUNCH_NOLIFT && G.mode === 'punch' ? 1 : SHOT_LIFT; }
/* TRACER_NOFOLD (tracerfold, Neil 16 Nov: "What is this tracer bug?", Hunt 1 tee): the lift was measured from the ground right under each point, so where the flight crosses low ground
   (Hunt 1's gully, 35 m deep under the drive) the shown line jumped up by .35 x the drop (+12 to +17 m) and back down at the far side: a step in a smooth arc. Seen from behind the ball the
   path there runs almost along the line of sight, so that step drew as a fold/hook at the top of the tracer. true: heights are stretched above the straight line from the ground at the first
   point to the ground at the last (launch to landing), so the shown arc is the real one, scaled, with no terrain bumps; never lower than the physics, never into the ground.
   A single point (CADDIE_FAST's landing-only lift) is lifted exactly as before. false = as v392 (lift above the ground under each point). */
const TRACER_NOFOLD = true;
function liftPts(pts) {
  if (TRACER_NOFOLD && pts.length > 1) { const a = pts[0], b = pts[pts.length - 1], ga = groundHW(a.x, a.z), gb = groundHW(b.x, b.z), dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
    const LK = liftK(); if (LK === 1) return pts; const top = F3.memo ? PHYS.groundTop() : Infinity; /* CADDIE_FAST3: no ground on the hole is that high (fly() leans on the same bound): a point above it is above the ground, without looking */
    for (const p of pts) { if (!(p.y > top)) { const g = groundHW(p.x, p.z); if (!(p.y > g)) continue; } const k = L2 > 1e-6 ? clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / L2, 0, 1) : 0, r = Math.min(ga + (gb - ga) * k, p.y); p.y = r + (p.y - r) * LK; }
    return pts; }
  const LK = liftK(); if (LK === 1) return pts; for (const p of pts) { const g = groundHW(p.x, p.z); if (p.y > g) p.y = g + (p.y - g) * LK; } return pts; }
let PLAN_TREE = null, REPLAY_FL = null, RES_QUIET = false; /* RES_QUIET (v1.45 MP_CARD_SELF): set by multiplayer around finishShot: the card is made as always but not shown (finishShot sets it to 2 when it held one back) */ /* the tree the aimed shot will hit: it must stay drawn, even if it stands between the camera and the ball */
function perfectFlight(pl, wind = null) { /* TRACER_TREE: the flight launch() fires for a perfect, calm strike of this plan (pin-high power, perfect tempo, no curve, no wind, a clean lie), lifted like the shown one */
  const cl = club(); let carry = G.D; if (G.mode === 'chip') carry *= pl.cf || .45; if (G.mode === 'sand' && SAND_TOTAL) carry *= pl.cf || 1;
  let sp = pl.pfSp && pl.pfC === carry ? pl.pfSp : PHYS.speedFromTable(tableCache.tbl, carry); if (sp !== pl.pfSp) { const f0 = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launch, spin: pl.spin, tilt: pl.tilt, speed: sp }, pl.gP || groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - pl.p.x, L0.z - pl.p.z); if (c0 > 1) sp *= Math.pow(carry / c0, .85); pl.pfSp = sp; pl.pfC = carry; pl.pfWs = windScale(f0, pl.p); pl.pfTb = tableCache.tbl; } /* pfWs (WIND_SHAPE): the same calm flight launch() scales its wind by */ /* (the secant once per plan) */
  const spin = shotSpec(cl, G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), wk = F3.memo && wind ? [wind.x, wind.z, spin, sp, pl.pfWs].join('|') : null; if (wk && pl.wm && pl.wm.k === wk) return pl.wm.fl; /* CADDIE_FAST3: this plan's wind flight again (every input in the key) */
  const fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL, spin, tilt: pl.tiltL, speed: sp * (pl.speedMul || 1), ...(wind ? { wind: { x: wind.x * (pl.pfWs ?? 1), z: wind.z * (pl.pfWs ?? 1) } } : {}) }, groundHW); liftPts(fl.pts); if (wk) pl.wm = { k: wk, fl }; return fl; } /* wind: CADDIE_CARRY's fit only (the line stays calm air) */
function planTree(pts) { const h = planTree.h = firstTreeHit(pts); PLAN_TREE = h ? h.tree : null; return h ? { t: h.t / (pts[pts.length - 1].t || 1) } : null; }
function elevMorph(pts, p, h0) { /* the level plan ends at the ball's height: over the last three quarters of the way, ease it onto the ground at its end (the aim point), so the tracer still drops into the bullseye */
  const E = pts[pts.length - 1], dx = E.x - p.x, dz = E.z - p.z, L2 = dx * dx + dz * dz, dh = groundHW(E.x, E.z) - h0; if (L2 < 1 || Math.abs(dh) < 1e-3) return pts;
  for (const q of pts) q.y += dh * smooth(.25, 1, ((q.x - p.x) * dx + (q.z - p.z) * dz) / L2);
  return pts; }
/* SIDEHILL (Neil 16 Nov: "Yes but not crazy extreme"): the ground's cross-slope at the ball, across the aim line, curves the shot. Ball above the feet: a draw (a righty's curves left);
   below: a fade. Lefties mirror on their own: they stand on the other side of the ball, so "above" is the other slope, and either way the ball curves toward the low side.
   It is a spin-axis tilt in the plan (tiltL), the same mechanism as the strike's curve: launch(), the tracer (perfectFlight), the caddie's aim steering (planShot's 3 passes) and
   SAND_FIT all read it, and MP watchers rebuild it from the same ground. Size: SIDEHILL_TPD degrees of tilt per degree of slope at the driver, easing to SIDEHILL_TPD_LO at the lob wedge;
   with the flight's own physics a 9 deg slope bends a driver ~13 yd, a 150 yd 7 iron ~6.5, a PW ~4, a SW ~2.5. Slopes under ~2 deg fade out (nothing noticeable), bunker splashes half, putts none.
   ROLLBACK: false -> v383's stance curve (2.2 deg of tilt per degree, every club and shot alike: a 9 deg slope bent a driver ~45 yd) */
const SIDEHILL = true;
const SIDEHILL_K = 1; /* the one knob: 1 = the sizes above, 0 = no sidehill curve, 2 = twice */
const SIDEHILL_TPD = .62, SIDEHILL_TPD_LO = .45, SIDEHILL_FADE = [1, 3]; /* tilt per slope degree (driver .. lob wedge); the slope (deg) where it starts and where it is fully on */
function sideTilt(side, mode = G.mode, ci = G.club) { /* degrees of spin-axis tilt the stance adds (planShot subtracts it: + side = ground rises to the right = curves left) */
  if (!SIDEHILL) return mode === 'putt' ? 0 : side * 2.2;
  if (mode === 'putt' || !side) return 0;
  const cl = CLUBS[ci] || CLUBS[6], a = Math.abs(side), tpd = SIDEHILL_TPD + (SIDEHILL_TPD_LO - SIDEHILL_TPD) * clamp((cl.loft - 10.5) / 49.5, 0, 1);
  return side * smooth(SIDEHILL_FADE[0], SIDEHILL_FADE[1], a) * tpd * SIDEHILL_K * (mode === 'sand' ? .5 : 1); }
__SP.$37fc87aa = () => { window.__SIDE = { tilt: sideTilt, spec: q => shotSpec(club(), G.mode, G.height, q, G.D, G.Feff), on: SIDEHILL };
}; /* test hook (sidehill/table.js) */
function planShot(warm) { /* warm (CADDIE_SLICE): only make sure this plan's carry table is built, so a sliced setup can pause between the table and the flights */
  const cl = club(), h = G.height, tilt = totalCurve() * TILT_PER_CURVE;
  const key = [G.mode, G.club, G.lie, G.ball.u.toFixed(2), G.ball.v.toFixed(2), G.D.toFixed(2), G.dir.u.toFixed(4), G.dir.v.toFixed(4), tilt.toFixed(2), h.toFixed(3)].join('|');
  if (key === planCache.key) { if (planCache.lz && !PL_LAZY) plForce(planCache, true); return planCache; } /* (CADDIE_FAST3: outside a caddie run every plan handed out is complete) */
  const { spin, launch } = shotSpec(cl, G.mode, h, .8, G.D, G.Feff);
  if (CADDIE_FAST2) { const c = F2.ctx; if (!tableCache.key || !c || c[0] !== TREES || c[1] !== AUGD || c[2] !== HOLE || c[3] !== PIN.u || c[4] !== PIN.v || c[5] !== G.treeGrace || c[6] !== G.who || c[7] !== GREEN) { F2.tab.clear(); F2.plan.clear(); F2.ctx = [TREES, AUGD, HOLE, PIN.u, PIN.v, G.treeGrace, G.who, GREEN]; } } /* CADDIE_FAST2: a new hole, pin, tree grace or golfer (or a reset table, as MP does) starts the caches afresh */
  const p = { x: G.ball.u, y: (ball.userData.restY ?? ball.position.y) - BALL_R, z: -G.ball.v }, yaw = Math.atan2(G.dir.u, G.dir.v);
  // speed comes from a cached speed→carry table (rebuilt only when club/lie/strike/curve band/area change)
  const flatH = elevPlan() ? groundHW(p.x, p.z) : null, gP = flatH == null ? groundHW : () => flatH; /* ELEV_PLAYER: full swings are planned (table, steering, launch's secant) on a level plane at the ball's height */
  const tkey = [G.mode, G.club, G.lie, h.toFixed(2), Math.round(tilt / 5), Math.round(G.ball.u / 15), Math.round(G.ball.v / 15)].join('|');
  if (tableCache.key !== tkey) { const k2 = CADDIE_FAST2 ? [tkey, launch, spin, flatH == null ? [p.x, p.y, p.z, yaw].join(',') : ''].join('|') : null, hit = k2 && F2.tab.get(k2); /* CADDIE_FAST2: a table built from these same inputs (on a level plane the spot and the line don't matter) */
    if (hit) { tableCache = hit; F2.put(F2.tab, k2, hit, 24); } else { tableCache = { key: tkey, tbl: (F3.table ? PHYS.carryTableL : PHYS.carryTable)({ p, yaw, launch, spin, tilt: Math.round(tilt / 5) * 5 }, gP), /* (CADDIE_FAST3: rows on demand) */ mp: { dir: { ...G.dir }, D: G.D, Feff: G.Feff, h, c: G.curve, s: G.spinX }, /* c, s: the curve and strike the table was built with (its launch and spin depend on them, its key only on their 5 deg tilt bucket) */ id: ++F2.n, at: [HOLE, G.ball.u, G.ball.v, G.lie, G.who, G.lefty] }; /* (MP_REPLAY_FAST: at = where and for whom it was built; never sent) */ if (k2) F2.put(F2.tab, k2, tableCache, 24); } } /* mp: MP hook (the state it was built from) */
  if (warm && !(F4.warm && F3.lazy)) return null; /* (CADDIE_FAST4 warm: with lazy plans, go on and make the plan the next line will ask for, here at the pause) */
  if (warm && F3.table && tableCache.tbl && tableCache.tbl.lz && G.mode !== 'chip' && !(G.mode === 'sand' && SAND_TOTAL)) { const t0 = performance.now(); PHYS.speedFromTable(tableCache.tbl, G.D); if (performance.now() - t0 > 2) return null; } /* (CADDIE_FAST4 warm: a cold table's rows first, the very rows this plan reads (a full swing's carry is G.D); if that took a while, the plan itself waits for the next slice) */
  const pk = CADDIE_FAST2 ? key + '|' + G.Feff + '|' + tableCache.id : null, ph = pk && F2.plan.get(pk); if (ph) { planCache = ph; if (ph.lz && PL_LAZY) PT_PL = ph; else { PLAN_TREE = ph.ptree; if (F3.lazy) PT_PL = null; } F2.put(F2.plan, pk, ph, 48); return ph; } /* (CADDIE_FAST3: in a caddie run its tree is set when the run ends) */ /* CADDIE_FAST2: this plan again */
  // chip: the meter sets TOTAL distance. Find the carry whose roll-out finishes on the target (3 quick passes)
  let cf = 1;
  if (G.mode === 'sand' && SAND_TOTAL) { let ct = G.D * .8; /* bunker shots too (Neil, 13 Nov: 12's front and back bunkers played ping-pong): the meter sets where it finishes, the splash carries short and releases to it */
    const sl = SAND_FIT ? lieSlope(G.ball.u, G.ball.v, G.dir) : null, fLa = SAND_FIT ? Math.max(3, launch + sl.up * .85) : launch, fSp = SAND_FIT ? shotSpec(cl, G.mode, h, .9, G.D, G.Feff).spin * (1 + sl.up * .02) : spin, fTi = SAND_FIT ? tilt - sideTilt(sl.side) : tilt; /* fit the shot launch() will fire: the stance's launch, spin and tilt, a good strike */
    const fSpd = c => { let s = PHYS.speedFromTable(tableCache.tbl, c); if (SAND_FIT) for (let j = 0; j < 2; j++) { const f0 = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: s }, groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - p.x, L0.z - p.z); if (c0 > .5) s *= Math.pow(c / c0, .6); } return s; }; /* the speed that lands it at c from this stance (what the aim steering below makes the shot do) */
    if (SAND_FIX2) { /* SAND_FIX2: the 3-pass fit could settle on a knife edge (Augusta 1: the lob wedge pitched 6 yds onto the bank and stopped 11 short; the sand wedge flew all the way and ran 20 off the back). Try carries from 0.3x to 1.5x, score each by where it finishes (yds from the target, +8 off the green, +30 wet) averaged with its neighbours (about +-7% carry, a real strike's spread), and take the best */
      const tx = p.x + Math.sin(yaw) * G.D, tz = p.z - Math.cos(yaw) * G.D, g = [];
      for (let f = .3; f < 1.501; f += .06) { const fl = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: PHYS.speedFromTable(tableCache.tbl, G.D * f) }, groundHW, 1 / 120), L0 = fl.pts[fl.pts.length - 1]; fl.sand = true; const gd = PHYS.ground(fl, lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || L0;
        g.push({ c: Math.hypot(L0.x - p.x, L0.z - p.z), pen: gd.holed ? 0 : Math.hypot(E.x - tx, E.z - tz) + (gd.lie === 'green' ? 0 : gd.lie === 'water' || gd.lie === 'ob' || gd.events.some(e => e.type === 'water') ? 30 : 8) }); }
      let bi = 0, bs = 1e9; for (let i = 0; i < g.length; i++) { const s = (g[Math.max(0, i - 1)].pen + 2 * g[i].pen + g[Math.min(g.length - 1, i + 1)].pen) / 4; if (s < bs - 1e-6) { bs = s; bi = i; } }
      ct = g[bi].c; }
    else for (let k = 0; k < 3; k++) { const fl = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: fSpd(ct) }, groundHW, 1 / 120), gd = PHYS.ground(Object.assign(fl, { sand: true }), lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || fl.pts[fl.pts.length - 1], tot = (E.x - p.x) * Math.sin(yaw) - (E.z - p.z) * Math.cos(yaw); ct = tot < G.D * .3 ? Math.min(ct * 1.4, G.D * 1.4) : clamp(ct * G.D / tot, G.D * .4, G.D * 1.4); } /* how far forward it finishes; if it comes back into the bunker (a bank in front of the green), carry more, up to 1.4x */
    cf = ct / G.D; }
  if (G.mode === 'chip') { let ct = G.D * .42;
    for (let k = 0; k < 3; k++) { const fl = PHYS.fly({ p, yaw, launch, spin, tilt, speed: PHYS.speedFromTable(tableCache.tbl, ct) }, groundHW, 1 / 120), gd = PHYS.ground(fl, lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || fl.pts[fl.pts.length - 1], tot = Math.hypot(E.x - p.x, E.z - p.z); if (tot > .5) ct = clamp(ct * G.D / tot, G.D * .15, G.D * .9); }
    cf = ct / G.D; }
  const skey = tkey, speed = PHYS.speedFromTable(tableCache.tbl, G.D * cf);
  let fo = { p, yaw, launch, spin, tilt, speed }, f = PHYS.fly(fo, gP, 1 / 120), L = f.pts[f.pts.length - 1];
  const fx = Math.sin(yaw), fz = -Math.cos(yaw), dx = L.x - p.x, dz = L.z - p.z, fwd = dx * fx + dz * fz, lat = dx * -fz + dz * fx;
  const yawc = -Math.atan2(lat, fwd); // aim off so the planned curve finishes on the target
  if (Math.abs(lat) > .05) f = PHYS.fly(fo = { p, yaw: yaw + yawc, launch, spin, tilt, speed }, gP, 1 / 120);
  // stance: uphill = higher, spinnier, shorter; downhill = lower, runs; ball above feet = draw, below = fade (both hands)
  const lie = G.lie === 'tee' ? { up: 0, side: 0 } : lieSlope(G.ball.u, G.ball.v, G.dir);
  let launchL = Math.max(3, launch + lie.up * .85); const tiltL = tilt - sideTilt(lie.side), spinMul = 1 + lie.up * .02, speedMul = 1 - lie.up * .006;
  let yawc2 = yawc, sm = speedMul;
  if (Math.abs(lie.up) > .3 || Math.abs(lie.side) > .3) f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120);
  { const tgt = G.D * cf; // up to 3 quick passes: steer the launch so the landing sits on the target (curve, slope, stance)
    for (let k = 0; k < 3; k++) { const E = f.pts[f.pts.length - 1], ex = E.x - p.x, ez = E.z - p.z, fw = ex * fx + ez * fz, la = ex * -fz + ez * fx, dd = Math.hypot(ex, ez);
      if (Math.abs(la) < .06 && Math.abs(dd - tgt) < .12) break;
      yawc2 += -Math.atan2(la, fw); if (dd > 1) sm *= clamp(tgt / dd, .9, 1.1); /* (dd: Math.hypot) */
      f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); } }
  let faceAt = null; { const pf = CD_POTS && G.lie === 'sand' ? potFace(G.dir, launchL) : null; if (pf) { launchL = pf.launch; sm *= pf.k; f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); const q = f.pts[f.pts.length - 1]; faceAt = { u: q.x, v: -q.z }; } } /* v2.02 CD_POTS: under the face it only just gets over; faceAt: where it then lands (the line and the bullseye show that) */
  if (F3.lazy) { /* CADDIE_FAST3: the rest (the tracer's lift, the calm perfect strike past its launch-speed fit, the tree test) waits until something reads it: a wind fit's in-between plans never do. The plan keeps what those sums read (the club, shot, power, lie, curve, ball, tree grace, table) and they're done with exactly that */
    const pc = Object.create(PL_PROTO); Object.assign(pc, { key, skey, speed, yawc: yawc2, cf, spin, launch, tilt, p, yaw, lie, launchL, tiltL, spinMul, speedMul: sm, gP, face: faceAt }); pc.lz = { f, fo, flatH, s: PL_SN.map(k => G[k]), tc: tableCache };
    if (TRACER_TREE && G.mode !== 'putt') pfSecant(pc); /* (perfectFlight's launch-speed fit, as it would be done now: later calls, wind fits included, start from it) */
    planCache = pc; if (CADDIE_FAST2) { pc.tab = tableCache; F2.put(F2.plan, pk, pc, 48); }
    if (PL_LAZY) PT_PL = pc; else { plForce(pc, false); PT_PL = null; } return pc; }
  let fR = null; if (gP !== groundHW) { if (!TRACER_TREE || TRACER_ELEV === 'real') { fR = PHYS.fly(fo, groundHW, 1 / 120); liftPts(fR.pts); } elevMorph(f.pts, p, flatH); } /* TRACER_TREE: the real-ground flight is only drawn in 'real' mode; the tree test flies the perfect strike below */ /* ELEV_PLAYER: the same swing over the real ground (it lands short uphill, long downhill) is what the tree test sees; the tracer is the level plan bent down/up onto the target, so it gives nothing away */
  liftPts(f.pts); let track = f.pts; // the aim tracer shows the same lifted arc the ball will fly
  const bendRef = fR && TRACER_ELEV === 'real' ? { x: f.pts[f.pts.length - 1].x, z: f.pts[f.pts.length - 1].z } : null; if (bendRef) track = fR.pts; /* 'real': draw the real flight, nudged by the level plan's own miss so it isn't pulled onto the bullseye */
  if (G.mode === 'chip') { const gd = PHYS.ground(f, lieAt, groundHW, gradUV), T0 = f.pts[f.pts.length - 1].t; track = f.pts.concat(gd.pts.map(q => ({ t: T0 + q.t, x: q.x, y: q.y, z: q.z }))); }
  planCache = { key, skey, speed, yawc: yawc2, f, track, cf, spin, launch, tilt, p, yaw, lie, launchL, tiltL, spinMul, speedMul: sm, gP, bendRef, tree: null, face: faceAt };
  if (TRACER_TREE && G.mode !== 'putt') planCache.pf = perfectFlight(planCache); /* the calm perfect strike (CADDIE_CARRY reuses it) */
  planCache.tree = planTree(planCache.pf ? planCache.pf.pts : fR ? fR.pts : f.pts);
  if (CADDIE_FAST2) { planCache.ptree = PLAN_TREE; if (planCache.pf) planCache.pfHit = planTree.h; planCache.tab = tableCache; F2.put(F2.plan, pk, planCache, 48); } /* (its tree, its perfect strike's tree hit, its table) */
  return planCache;
}
/* CADDIE_FAST3 (lazy plans): a plan's deferred part, done the first time anything reads f, track, bendRef, tree, pf, pfHit or ptree */
function pfSecant(pl) { /* perfectFlight's first part, unchanged: the speed that carries the meter yardage (one calm flight), kept on the plan */
  let carry = G.D; if (G.mode === 'chip') carry *= pl.cf || .45; if (G.mode === 'sand' && SAND_TOTAL) carry *= pl.cf || 1;
  let sp = pl.pfSp && pl.pfC === carry ? pl.pfSp : PHYS.speedFromTable(tableCache.tbl, carry); if (sp !== pl.pfSp) { const f0 = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launch, spin: pl.spin, tilt: pl.tilt, speed: sp }, pl.gP || groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - pl.p.x, L0.z - pl.p.z); if (c0 > 1) sp *= Math.pow(carry / c0, .85); pl.pfSp = sp; pl.pfC = carry; pl.pfWs = windScale(f0, pl.p); pl.pfTb = tableCache.tbl; } }
function plForce(pc, quiet, all = true) { /* quiet: PLAN_TREE (and planTree.h) stay as they were (only a plan planShot hands out sets them); all: false = only the tracer's part (f, track, bendRef: what the tree escape's look reads) */
  const z = pc.lz; if (!z || (z.st1 && !all)) return; if (all) pc.lz = null;
  const def = K => { for (const k of K) Object.defineProperty(pc, k, { value: k === 'tree' ? null : undefined, writable: true, enumerable: true, configurable: true }); };
  const s = z.s, cur = PL_SN.map(k => G[k]), tc = tableCache; let sw = tc !== z.tc; for (let i = 0; i < s.length && !sw; i++) if (!Object.is(cur[i], s[i])) sw = true;
  if (sw) { PL_SN.forEach((k, i) => { G[k] = s[i]; }); tableCache = z.tc; } /* (read later: the inputs it was planned with, put back after) */
  const keepT = PLAN_TREE, keepH = planTree.h;
  try { const f = z.f, p = pc.p;
    if (!z.st1) { def(PL_K1); let fR = null; if (pc.gP !== groundHW) { if (!TRACER_TREE || TRACER_ELEV === 'real') { fR = PHYS.fly(z.fo, groundHW, 1 / 120); liftPts(fR.pts); } elevMorph(f.pts, p, z.flatH); }
      liftPts(f.pts); let track = f.pts;
      const bendRef = fR && TRACER_ELEV === 'real' ? { x: f.pts[f.pts.length - 1].x, z: f.pts[f.pts.length - 1].z } : null; if (bendRef) track = fR.pts;
      if (G.mode === 'chip') { const gd = PHYS.ground(f, lieAt, groundHW, gradUV), T0 = f.pts[f.pts.length - 1].t; track = f.pts.concat(gd.pts.map(q => ({ t: T0 + q.t, x: q.x, y: q.y, z: q.z }))); }
      pc.f = f; pc.track = track; pc.bendRef = bendRef; z.fR = fR; z.st1 = true; }
    if (!all) return; def(PL_K2); const fR = z.fR;
    if (TRACER_TREE && G.mode !== 'putt') pc.pf = perfectFlight(pc);
    pc.tree = planTree(pc.pf ? pc.pf.pts : fR ? fR.pts : f.pts);
    if (CADDIE_FAST2) { pc.ptree = PLAN_TREE; if (pc.pf) pc.pfHit = planTree.h; } }
  finally { if (sw) { PL_SN.forEach((k, i) => { G[k] = cur[i]; }); tableCache = tc; } if (quiet) { PLAN_TREE = keepT; planTree.h = keepH; } } }
function* planShotG(warm = true) { /* CADDIE_FAST5: planShot(true) for the sliced caddie, with pause points: made from planShot's own lines (the same sums in the same order, the same caches), a pause only between flights and rolls. planShot() itself is unchanged for every other caller */
  const cl = club(), h = G.height, tilt = totalCurve() * TILT_PER_CURVE;
  const key = [G.mode, G.club, G.lie, G.ball.u.toFixed(2), G.ball.v.toFixed(2), G.D.toFixed(2), G.dir.u.toFixed(4), G.dir.v.toFixed(4), tilt.toFixed(2), h.toFixed(3)].join('|');
  if (key === planCache.key) { if (planCache.lz && !PL_LAZY) plForce(planCache, true); return planCache; } /* (CADDIE_FAST3: outside a caddie run every plan handed out is complete) */
  const { spin, launch } = shotSpec(cl, G.mode, h, .8, G.D, G.Feff);
  if (CADDIE_FAST2) { const c = F2.ctx; if (!tableCache.key || !c || c[0] !== TREES || c[1] !== AUGD || c[2] !== HOLE || c[3] !== PIN.u || c[4] !== PIN.v || c[5] !== G.treeGrace || c[6] !== G.who || c[7] !== GREEN) { F2.tab.clear(); F2.plan.clear(); F2.ctx = [TREES, AUGD, HOLE, PIN.u, PIN.v, G.treeGrace, G.who, GREEN]; } } /* CADDIE_FAST2: a new hole, pin, tree grace or golfer (or a reset table, as MP does) starts the caches afresh */
  const p = { x: G.ball.u, y: (ball.userData.restY ?? ball.position.y) - BALL_R, z: -G.ball.v }, yaw = Math.atan2(G.dir.u, G.dir.v);
  // speed comes from a cached speed→carry table (rebuilt only when club/lie/strike/curve band/area change)
  const flatH = elevPlan() ? groundHW(p.x, p.z) : null, gP = flatH == null ? groundHW : () => flatH; /* ELEV_PLAYER: full swings are planned (table, steering, launch's secant) on a level plane at the ball's height */
  const tkey = [G.mode, G.club, G.lie, h.toFixed(2), Math.round(tilt / 5), Math.round(G.ball.u / 15), Math.round(G.ball.v / 15)].join('|');
  if (tableCache.key !== tkey) { const k2 = CADDIE_FAST2 ? [tkey, launch, spin, flatH == null ? [p.x, p.y, p.z, yaw].join(',') : ''].join('|') : null, hit = k2 && F2.tab.get(k2); /* CADDIE_FAST2: a table built from these same inputs (on a level plane the spot and the line don't matter) */
    if (hit) { tableCache = hit; F2.put(F2.tab, k2, hit, 24); } else { tableCache = { key: tkey, tbl: (F3.table ? PHYS.carryTableL : PHYS.carryTable)({ p, yaw, launch, spin, tilt: Math.round(tilt / 5) * 5 }, gP), /* (CADDIE_FAST3: rows on demand) */ mp: { dir: { ...G.dir }, D: G.D, Feff: G.Feff, h, c: G.curve, s: G.spinX }, /* c, s: the curve and strike the table was built with (its launch and spin depend on them, its key only on their 5 deg tilt bucket) */ id: ++F2.n, at: [HOLE, G.ball.u, G.ball.v, G.lie, G.who, G.lefty] }; /* (MP_REPLAY_FAST: at = where and for whom it was built; never sent) */ if (k2) F2.put(F2.tab, k2, tableCache, 24); } } /* mp: MP hook (the state it was built from) */
  if (warm && !(F4.warm && F3.lazy)) return null; /* (CADDIE_FAST4 warm: with lazy plans, go on and make the plan the next line will ask for, here at the pause) */
  if (warm && F3.table && tableCache.tbl && tableCache.tbl.lz && G.mode !== 'chip' && !(G.mode === 'sand' && SAND_TOTAL)) { yield* sftG(tableCache.tbl, G.D); } /* (CADDIE_FAST5: the rows one flight per pause, and the plan goes on: as v422's quick case) */ /* (CADDIE_FAST4 warm: a cold table's rows first, the very rows this plan reads (a full swing's carry is G.D); if that took a while, the plan itself waits for the next slice) */
  const pk = CADDIE_FAST2 ? key + '|' + G.Feff + '|' + tableCache.id : null, ph = pk && F2.plan.get(pk); if (ph) { planCache = ph; if (ph.lz && PL_LAZY) PT_PL = ph; else { PLAN_TREE = ph.ptree; if (F3.lazy) PT_PL = null; } F2.put(F2.plan, pk, ph, 48); return ph; } /* (CADDIE_FAST3: in a caddie run its tree is set when the run ends) */ /* CADDIE_FAST2: this plan again */
  // chip: the meter sets TOTAL distance. Find the carry whose roll-out finishes on the target (3 quick passes)
  let cf = 1;
  if (G.mode === 'sand' && SAND_TOTAL) { let ct = G.D * .8; /* bunker shots too (Neil, 13 Nov: 12's front and back bunkers played ping-pong): the meter sets where it finishes, the splash carries short and releases to it */
    const sl = SAND_FIT ? lieSlope(G.ball.u, G.ball.v, G.dir) : null, fLa = SAND_FIT ? Math.max(3, launch + sl.up * .85) : launch, fSp = SAND_FIT ? shotSpec(cl, G.mode, h, .9, G.D, G.Feff).spin * (1 + sl.up * .02) : spin, fTi = SAND_FIT ? tilt - sideTilt(sl.side) : tilt; /* fit the shot launch() will fire: the stance's launch, spin and tilt, a good strike */
    const fSpd = c => { let s = PHYS.speedFromTable(tableCache.tbl, c); if (SAND_FIT) for (let j = 0; j < 2; j++) { const f0 = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: s }, groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - p.x, L0.z - p.z); if (c0 > .5) s *= Math.pow(c / c0, .6); } return s; }; /* the speed that lands it at c from this stance (what the aim steering below makes the shot do) */
    if (SAND_FIX2) { /* SAND_FIX2: the 3-pass fit could settle on a knife edge (Augusta 1: the lob wedge pitched 6 yds onto the bank and stopped 11 short; the sand wedge flew all the way and ran 20 off the back). Try carries from 0.3x to 1.5x, score each by where it finishes (yds from the target, +8 off the green, +30 wet) averaged with its neighbours (about +-7% carry, a real strike's spread), and take the best */
      const tx = p.x + Math.sin(yaw) * G.D, tz = p.z - Math.cos(yaw) * G.D, g = [];
      for (let f = .3; f < 1.501; f += .06) { const fl = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: PHYS.speedFromTable(tableCache.tbl, G.D * f) }, groundHW, 1 / 120), L0 = fl.pts[fl.pts.length - 1]; fl.sand = true; const gd = PHYS.ground(fl, lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || L0;
        g.push({ c: Math.hypot(L0.x - p.x, L0.z - p.z), pen: gd.holed ? 0 : Math.hypot(E.x - tx, E.z - tz) + (gd.lie === 'green' ? 0 : gd.lie === 'water' || gd.lie === 'ob' || gd.events.some(e => e.type === 'water') ? 30 : 8) }); }
      let bi = 0, bs = 1e9; for (let i = 0; i < g.length; i++) { const s = (g[Math.max(0, i - 1)].pen + 2 * g[i].pen + g[Math.min(g.length - 1, i + 1)].pen) / 4; if (s < bs - 1e-6) { bs = s; bi = i; } }
      ct = g[bi].c; }
    else for (let k = 0; k < 3; k++) { const fl = PHYS.fly({ p, yaw, launch: fLa, spin: fSp, tilt: fTi, speed: fSpd(ct) }, groundHW, 1 / 120), gd = PHYS.ground(Object.assign(fl, { sand: true }), lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || fl.pts[fl.pts.length - 1], tot = (E.x - p.x) * Math.sin(yaw) - (E.z - p.z) * Math.cos(yaw); ct = tot < G.D * .3 ? Math.min(ct * 1.4, G.D * 1.4) : clamp(ct * G.D / tot, G.D * .4, G.D * 1.4); } /* how far forward it finishes; if it comes back into the bunker (a bank in front of the green), carry more, up to 1.4x */
    cf = ct / G.D; }
  if (G.mode === 'chip') { let ct = G.D * .42;
    for (let k = 0; k < 3; k++) { yield* sftG(tableCache.tbl, ct); const fl = PHYS.fly({ p, yaw, launch, spin, tilt, speed: PHYS.speedFromTable(tableCache.tbl, ct) }, groundHW, 1 / 120); if (p5(fl.pts.length * 4)) yield; const gd = yield* PHYS.groundG(fl, lieAt, groundHW, gradUV), E = gd.pts[gd.pts.length - 1] || fl.pts[fl.pts.length - 1], tot = Math.hypot(E.x - p.x, E.z - p.z); if (tot > .5) ct = clamp(ct * G.D / tot, G.D * .15, G.D * .9); }
    cf = ct / G.D; }
  yield* sftG(tableCache.tbl, G.D * cf); const skey = tkey, speed = PHYS.speedFromTable(tableCache.tbl, G.D * cf);
  let fo = { p, yaw, launch, spin, tilt, speed }, f = PHYS.fly(fo, gP, 1 / 120), L = f.pts[f.pts.length - 1]; if (p5(f.pts.length * 4)) yield;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw), dx = L.x - p.x, dz = L.z - p.z, fwd = dx * fx + dz * fz, lat = dx * -fz + dz * fx;
  const yawc = -Math.atan2(lat, fwd); // aim off so the planned curve finishes on the target
  if (Math.abs(lat) > .05) { f = PHYS.fly(fo = { p, yaw: yaw + yawc, launch, spin, tilt, speed }, gP, 1 / 120); if (p5(f.pts.length * 4)) yield; }
  // stance: uphill = higher, spinnier, shorter; downhill = lower, runs; ball above feet = draw, below = fade (both hands)
  const lie = G.lie === 'tee' ? { up: 0, side: 0 } : lieSlope(G.ball.u, G.ball.v, G.dir);
  let launchL = Math.max(3, launch + lie.up * .85); const tiltL = tilt - sideTilt(lie.side), spinMul = 1 + lie.up * .02, speedMul = 1 - lie.up * .006;
  let yawc2 = yawc, sm = speedMul;
  if (Math.abs(lie.up) > .3 || Math.abs(lie.side) > .3) { f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); if (p5(f.pts.length * 4)) yield; }
  { const tgt = G.D * cf; // up to 3 quick passes: steer the launch so the landing sits on the target (curve, slope, stance)
    for (let k = 0; k < 3; k++) { const E = f.pts[f.pts.length - 1], ex = E.x - p.x, ez = E.z - p.z, fw = ex * fx + ez * fz, la = ex * -fz + ez * fx, dd = Math.hypot(ex, ez);
      if (Math.abs(la) < .06 && Math.abs(dd - tgt) < .12) break;
      yawc2 += -Math.atan2(la, fw); if (dd > 1) sm *= clamp(tgt / dd, .9, 1.1); /* (dd: Math.hypot) */
      f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); if (p5(f.pts.length * 4)) yield; } }
  let faceAt = null; { const pf = CD_POTS && G.lie === 'sand' ? potFace(G.dir, launchL) : null; if (pf) { launchL = pf.launch; sm *= pf.k; f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); const q = f.pts[f.pts.length - 1]; faceAt = { u: q.x, v: -q.z }; } } /* v2.02 CD_POTS: under the face it only just gets over; faceAt: where it then lands (the line and the bullseye show that) */
  if (F3.lazy) { /* CADDIE_FAST3: the rest (the tracer's lift, the calm perfect strike past its launch-speed fit, the tree test) waits until something reads it: a wind fit's in-between plans never do. The plan keeps what those sums read (the club, shot, power, lie, curve, ball, tree grace, table) and they're done with exactly that */
    const pc = Object.create(PL_PROTO); Object.assign(pc, { key, skey, speed, yawc: yawc2, cf, spin, launch, tilt, p, yaw, lie, launchL, tiltL, spinMul, speedMul: sm, gP, face: faceAt }); pc.lz = { f, fo, flatH, s: PL_SN.map(k => G[k]), tc: tableCache };
    if (TRACER_TREE && G.mode !== 'putt') { yield* sftG(tableCache.tbl, pfCarry(pc)); pfSecant(pc); P5W += 600; } /* (perfectFlight's launch-speed fit, as it would be done now: later calls, wind fits included, start from it) */
    planCache = pc; if (CADDIE_FAST2) { pc.tab = tableCache; F2.put(F2.plan, pk, pc, 48); }
    if (PL_LAZY) PT_PL = pc; else { plForce(pc, false); PT_PL = null; } return pc; }
  let fR = null; if (gP !== groundHW) { if (!TRACER_TREE || TRACER_ELEV === 'real') { fR = PHYS.fly(fo, groundHW, 1 / 120); liftPts(fR.pts); } elevMorph(f.pts, p, flatH); } /* TRACER_TREE: the real-ground flight is only drawn in 'real' mode; the tree test flies the perfect strike below */ /* ELEV_PLAYER: the same swing over the real ground (it lands short uphill, long downhill) is what the tree test sees; the tracer is the level plan bent down/up onto the target, so it gives nothing away */
  liftPts(f.pts); let track = f.pts; // the aim tracer shows the same lifted arc the ball will fly
  const bendRef = fR && TRACER_ELEV === 'real' ? { x: f.pts[f.pts.length - 1].x, z: f.pts[f.pts.length - 1].z } : null; if (bendRef) track = fR.pts; /* 'real': draw the real flight, nudged by the level plan's own miss so it isn't pulled onto the bullseye */
  if (G.mode === 'chip') { const gd = PHYS.ground(f, lieAt, groundHW, gradUV), T0 = f.pts[f.pts.length - 1].t; track = f.pts.concat(gd.pts.map(q => ({ t: T0 + q.t, x: q.x, y: q.y, z: q.z }))); }
  planCache = { key, skey, speed, yawc: yawc2, f, track, cf, spin, launch, tilt, p, yaw, lie, launchL, tiltL, spinMul, speedMul: sm, gP, bendRef, tree: null, face: faceAt };
  if (TRACER_TREE && G.mode !== 'putt') planCache.pf = perfectFlight(planCache); /* the calm perfect strike (CADDIE_CARRY reuses it) */
  planCache.tree = planTree(planCache.pf ? planCache.pf.pts : fR ? fR.pts : f.pts);
  if (CADDIE_FAST2) { planCache.ptree = PLAN_TREE; if (planCache.pf) planCache.pfHit = planTree.h; planCache.tab = tableCache; F2.put(F2.plan, pk, planCache, 48); } /* (its tree, its perfect strike's tree hit, its table) */
  return planCache;
}
/* CADDIE_FAST5 (perf6, Neil 17 Nov 19:10 "You can put the perf agent on that issue"): the sliced caddie's long steps were planShot working out a whole plan at once (carry-table rows, up to 6 flights,
   the launch-speed fit), the lazy plan's tail (perfect strike + tree test) and the tree test of a long flight. These do the very same sums with pauses between flights, rolls and tree-test
   segments. No clock decides anything (a pause falls once a fixed amount of work is done since the last one: P5B flight steps, FTH_W tree tests), every value is computed as before, and a plan's fields are written at its end in plForce's own order */
let P5W = 0;
const P5B = 2400; /* flight steps since CADDIE_FAST5's last pause, and how many make one (a long drive is ~700 at 1/120 s; ~6 ms at 4x CPU) */
const p5 = c => (P5W += c) > P5B ? (P5W = 0, true) : false; /* -> pause now */
function pfCarry(pl) { let c = G.D; if (G.mode === 'chip') c *= pl.cf || .45; if (G.mode === 'sand' && SAND_TOTAL) c *= pl.cf || 1; return c; } /* (pfSecant's carry: its rows are warmed first) */
function* sftG(tbl, carry) { /* the carry-table rows speedFromTable(tbl, carry) reads, flown one per pause (the same rows, the same flights) */
  if (!tbl || !tbl.lz || !tbl.has) return; for (let i = 0; i < tbl.n; i++) { if (!tbl.has(i)) { tbl.at(i); if (p5(400)) yield; } if (carry <= tbl.at(i)[1]) return; } }
const FTH_W = 1200; /* tree-test work (candidate trees + point x tree tests) between pauses (v431 rebase: 2500 -> 1200: a 2500 piece measured 5-14 ms at 4x on Hunt 8's crowns) */
function fthStep(S) { /* firstTreeHit3's loop as is, from segment S.i on, until FTH_W tests are done: -> the first hit, null (none), or undefined (paused at S.i). A segment is always tested whole, so the shared scratch (seg, the grid's stamps) is never held across a pause */
  const pts = S.pts, u0 = S.u0, u1 = S.u1, v0 = S.v0, v1 = S.v1, g = S.g, T = TREES, cs = g.cs, gu = g.u0, gv = g.v0, nu = g.nu, nv = g.nv, C = g.c, st = g.st, q = g.q;
  const p0 = pts[0], seg = firstTreeHit.seg || (firstTreeHit.seg = []), gr = S.gr, TC = S.tt, TA = TC && TC.a, CM = TC && TC.cm; let w = 0; /* (CADDIE_TREE_TOPS) */
  for (let i = S.i; i < pts.length; i++) { if (w > FTH_W) { S.i = i; return undefined; } const a = pts[i - 1], b = pts[i]; w++;
    const su0 = Math.min(a.x, b.x), su1 = Math.max(a.x, b.x), sv0 = Math.min(-a.z, -b.z), sv1 = Math.max(-a.z, -b.z); let m = 0;
    const ca0 = Math.max(0, Math.floor((su0 - gu) / cs)), ca1 = Math.min(nu - 1, Math.floor((su1 - gu) / cs)), cb0 = Math.max(0, Math.floor((sv0 - gv) / cs)), cb1 = Math.min(nv - 1, Math.floor((sv1 - gv) / cs)); if (ca0 > ca1 || cb0 > cb1) continue;
    const yl = TA ? Math.min(a.y, b.y) - 1e-3 : 0; if (TA) { let cx = -Infinity; for (let ca = ca0; ca <= ca1; ca++) for (let cb = cb0; cb <= cb1; cb++) { const x = CM[cb * nu + ca]; if (x > cx) cx = x; } if (cx < yl) continue; } /* CADDIE_TREE_TOPS: over every crown in these cells */
    let L = null; if (ca0 === ca1 && cb0 === cb1) L = C[cb0 * nu + ca0]; else { const sn = ++g.sn; q.length = 0; for (let ca = ca0; ca <= ca1; ca++) for (let cb = cb0; cb <= cb1; cb++) { const l = C[cb * nu + ca]; if (l) for (let k = 0; k < l.length; k++) if (st[l[k]] !== sn) { st[l[k]] = sn; q.push(l[k]); } } if (q.length > 1) q.sort((x, y) => x - y); L = q; }
    if (!L) continue; w += L.length;
    for (let k = 0; k < L.length; k++) { const t = T[L[k]], rh = t.rh || 0; if (!(t.u > u0 - 7 - rh && t.u < u1 + 7 + rh && t.v > v0 - 7 - rh && t.v < v1 + 7 + rh)) continue;
      const R = (t.rh || t.r * 1.6) + .3 + 1e-6; if (t.u > su0 - R && t.u < su1 + R && t.v > sv0 - R && t.v < sv1 + R && !(TA && TA[L[k]] < yl)) seg[m++] = t; } /* (CADDIE_TREE_TOPS) */
    if (!m) continue;
    const n = Math.max(1, Math.ceil(hyp3(b.x - a.x, b.y - a.y, b.z - a.z) / .3)); w += n * m;
    for (let j = 1; j <= n; j++) { const k = j / n, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (hyp2(x - p0.x, z - p0.z) < 1.5) continue;
      const y = a.y + (b.y - a.y) * k, u = x, v = -z;
      for (let qq = 0; qq < m; qq++) { const t = seg[qq]; if (gr && gr.includes(t) && hyp2(x - p0.x, z - p0.z) < treeExt(t) + 1) continue; if (Math.abs(t.u - u) < (t.rh || t.r * 1.6) + .3 && Math.abs(t.v - v) < (t.rh || t.r * 1.6) + .3 && treeHit(t, u, v, y)) return { i, t: a.t + (b.t - a.t) * k, x, y, z, tree: t }; } } }
  S.i = pts.length; return null; }
function* fthG(pts) { /* firstTreeHit with pauses between segments (fthStep): the same trees, in the same order, so the same first hit */
  if (!(CADDIE_FAST5 && F3.grid)) return firstTreeHit(pts);
  const mo = CADDIE_TT_MEMO && PL_LAZY > 0; if (mo) { const m = fthMemo(pts); if (m) return m.r; } /* CADDIE_TT_MEMO: these very points, already tested in this set-up */
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pts) { u0 = Math.min(u0, a.x); u1 = Math.max(u1, a.x); v0 = Math.min(v0, -a.z); v1 = Math.max(v1, -a.z); }
  const g = treeGrid(); if (!g) return null; const p0 = pts[0];
  const S = { pts, u0, u1, v0, v1, g, i: 1, tt: CADDIE_TREE_TOPS ? treeTops(g) : null, gr: TREE_UNSTICK && G.treeGrace && Math.abs(G.treeGrace.u - p0.x) < .05 && Math.abs(G.treeGrace.v + p0.z) < .05 ? G.treeGrace.trees : null };
  if (P5W > P5B / 2) { P5W = 0; yield; } /* (a flight was just flown in this slice: the tree test starts in a slice of its own) */
  for (;;) { const r = fthStep(S); if (r !== undefined) return mo ? fthKeep(pts, r) : r; P5W = 0; yield; } }
function* plForceG(pc, quiet, all = true) { /* plForce with pauses: the tracer's part (plForce's own), a pause, the perfect strike, a pause, the tree test in pieces, then the plan's fields written at once in plForce's order. Plans whose inputs aren't G's own right now (a swap would have to be held across a pause) are forced in one go, as before */
  const z = pc.lz; if (!z || (z.st1 && !all)) return;
  let sw = tableCache !== z.tc; for (let i = 0; i < z.s.length && !sw; i++) if (!Object.is(G[PL_SN[i]], z.s[i])) sw = true;
  if (sw || !CADDIE_FAST5 || !F3.grid) { plForce(pc, quiet, all); return; }
  if (!z.st1) { plForce(pc, quiet, false); if (p5(z.f.pts.length * 2)) yield; } if (!all || pc.lz !== z) return;
  let pf; if (TRACER_TREE && G.mode !== 'putt') { pf = perfectFlight(pc); if (p5(pf.pts.length * 4)) yield; } if (pc.lz !== z) return;
  const pts = pf ? pf.pts : z.fR ? z.fR.pts : z.f.pts, h = yield* fthG(pts); if (pc.lz !== z) return;
  const keepT = PLAN_TREE, keepH = planTree.h; pc.lz = null;
  for (const k of PL_K2) Object.defineProperty(pc, k, { value: k === 'tree' ? null : undefined, writable: true, enumerable: true, configurable: true });
  if (TRACER_TREE && G.mode !== 'putt') pc.pf = pf;
  planTree.h = h; PLAN_TREE = h ? h.tree : null; pc.tree = h ? { t: h.t / (pts[pts.length - 1].t || 1) } : null;
  if (CADDIE_FAST2) { pc.ptree = PLAN_TREE; if (pc.pf) pc.pfHit = planTree.h; }
  if (quiet) { PLAN_TREE = keepT; planTree.h = keepH; } }
function* psG() { if (CADDIE_FAST5 && F3.lazy && F4.warm) yield* planShotG(true); else planShot(true); yield; } /* `planShot(true); yield;` (CADDIE_FAST5: the plan with its own pauses) */
function* ptG() { if (CADDIE_FAST5 && PL_LAZY && planCache && planCache.lz && planShotKey() === planCache.key) yield* plForceG(planCache, true); } /* before a read of planShot().tree: its lazy tail in pieces (the read then finds it done) */
function planShotKey() { const h = G.height, tilt = totalCurve() * TILT_PER_CURVE; return [G.mode, G.club, G.lie, G.ball.u.toFixed(2), G.ball.v.toFixed(2), G.D.toFixed(2), G.dir.u.toFixed(4), G.dir.v.toFixed(4), tilt.toFixed(2), h.toFixed(3)].join('|'); } /* (planShot's own key) */
function plSettle() { if (PT_PL) { const pl = PT_PL; PT_PL = null; PLAN_TREE = pl.ptree; } } /* a caddie run ends: PLAN_TREE as the eager planShot left it */
function plRun(fn) { PL_LAZY++; try { return fn(); } finally { if (--PL_LAZY === 0) plSettle(); } } /* run caddie work with lazy plans */
/* ================= GREEN READING: contour grid + slope streaks that flow downhill ================= */
const SLOPE_PIT = true; /* Neil (11-17 20:39): "At the front of the 7th at Hunt green there is a contour arrow that spins around": an arrow drifting downhill into a hollow kept crossing its low point and flipping round (and the same at a saddle). An arrow whose heading swings over 60 deg in a frame starts again elsewhere (it fades in from nothing). false = as v424 */
let READ_ZS = 1;
const READ_FAST = true; /* READ_FAST (perf-boot, 12 Dec): the green-reading grid's outline-distance tests through a cell index of the segments within 10.01 yds (exact for the 10-yd test), and mkGrid's shared segment ends asked once. null/false = as before */
function rfIdx(P, m) { /* READ_FAST: the outline's segments (j = i - 1 -> i, as outlineGap walks them) bucketed on a 2-yd grid, each into every cell within m of its box */
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const q of P) { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); }
  const c = 2; u0 -= m; v0 -= m; const nx = Math.ceil((u1 + m - u0) / c) + 1, ny = Math.ceil((v1 + m - v0) / c) + 1, cells = new Array(nx * ny).fill(null);
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a0 = Math.floor((Math.min(P[i][0], P[j][0]) - m - u0) / c), a1 = Math.floor((Math.max(P[i][0], P[j][0]) + m - u0) / c), b0 = Math.floor((Math.min(P[i][1], P[j][1]) - m - v0) / c), b1 = Math.floor((Math.max(P[i][1], P[j][1]) + m - v0) / c);
    for (let y = Math.max(0, b0); y <= Math.min(ny - 1, b1); y++) for (let x = Math.max(0, a0); x <= Math.min(nx - 1, a1); x++) (cells[y * nx + x] = cells[y * nx + x] || []).push(i); }
  return { u0, v0, c, nx, ny, cells }; }
function rfD2(I, P, u, v) { /* READ_FAST: the squared distance to the outline, from only the segments that can be within m (the same sums as outlineGap's / near10's walks): exact whenever the true distance is <= m, else some value > m*m (Infinity: none near) */
  const x = Math.floor((u - I.u0) / I.c), y = Math.floor((v - I.v0) / I.c); if (x < 0 || y < 0 || x >= I.nx || y >= I.ny) return Infinity; const L = I.cells[y * I.nx + x]; if (!L) return Infinity;
  let d2 = 1e18; for (let k = 0; k < L.length; k++) { const i = L[k], j = i === 0 ? P.length - 1 : i - 1, ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); } return d2; }
__SP._gc = () => (new THREE.Vector3());
__SP.RC0 = () => (new THREE.Color(0xffffff));
__SP.RC1 = () => (new THREE.Color(0xffe066));
__SP.RC2 = () => (new THREE.Color(0xff8a3d));
__SP._rc = () => (new THREE.Color());
__SP.READ = () => ((() => {
  let U0, U1, V0, V1, GW, GH, gH, gU, gV, gIn, grid = null, gridG = null; const step = 1.5, lift = .045, GS = .5; /* the hole's reading grid: make() builds one for the hole being built, use() switches to it */
  const gridMat = new THREE.LineBasicMaterial({ color: 0x1d4a1a, transparent: true, opacity: .22, depthWrite: false }); SHARED.add(gridMat);
  function* make() { /* the green's heights and slopes on a half-yard grid, and the two contour meshes (into the hole's own group). Yields between bands of rows: a prebuild runs it a slice at a time */
  const U0 = FRINGE.c[0] - 34, U1 = FRINGE.c[0] + 34, V0 = FRINGE.c[1] - 34, V1 = FRINGE.c[1] + 34;
  const GP = elPts(GREEN, 120), GB = GREEN.sm && GREEN.box, RF = READ_FAST && GREEN.sm ? [rfIdx(GREEN.sm, 10.01), rfIdx(GP, 10.01)] : null, near10 = (u, v) => { if (GB && (u < GB[0] - 10 || u > GB[1] + 10 || v < GB[2] - 10 || v > GB[3] + 10)) return false; /* over 10 yd outside the green's box: also over 10 yd from its outline (the same answer, without the outline walk) */ if (RF) { if (!inPoly(u, v, GREEN.sm) && Math.sqrt(rfD2(RF[0], GREEN.sm, u, v)) > 10) return false; } else /* READ_FAST: greenGap's outlineGap (0 inside, else the outline distance), from the near segments */ if (greenGap(u, v) > 10) return false; if (inEl(u, v, GREEN)) return true; if (RF) return rfD2(RF[1], GP, u, v) <= 100; /* READ_FAST: the walk below, from the near segments */ let d2 = 1e9; for (let i = 0, j = GP.length - 1; i < GP.length; j = i++) { const ax = GP[j][0], ay = GP[j][1], bx = GP[i][0] - ax, by = GP[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); } return d2 <= 100; }; /* within a true 10 yds of the green's edge, all the way round */
  const inside = (u, v) => near10(u, v) && !['sand', 'deep', 'fescue'].includes(lieAt(u, v)); /* never in the bunkers or the deep rough */
  const GW = Math.round((U1 - U0) / GS) + 1, GH = Math.round((V1 - V0) / GS) + 1, gH = new Float32Array(GW * GH), gU = new Float32Array(GW * GH), gV = new Float32Array(GW * GH), gIn = new Uint8Array(GW * GH);
  const rowRun = (j, i0, i1) => { for (let i = i0; i < i1; i++) { const u = U0 + i * GS, v = V0 + j * GS, k = j * GW + i, g = gradUV(u, v); gH[k] = groundHeight(u, v); gU[k] = g.u; gV[k] = g.v; gIn[k] = inEl(u, v, GREEN) ? 2 : inside(u, v) ? 1 : 0; } }; /* (SLICE_MORE: part of a row, the loop below's body) */
  const hkR = hkGet(CID, HOLE_N, 'rd') || (READ_KEEP ? rdkTake(CID, HOLE_N) : null) /* READ_KEEP */, hkA = [gH, gU, gV, gIn]; let hkOk = !!hkR && hkR.a.length === 4 && hkR.a.every((a, i) => a.length === hkA[i].length); if (hkOk) { for (const j of [Math.floor(GH * .4), Math.floor(GH * .62)]) { rowRun(j, 0, GW); const k = j * GW; for (let i = 0; i < GW && hkOk; i++) for (let q = 0; q < 4; q++) if (hkA[q][k + i] !== hkR.a[q][k + i]) { hkOk = false; break; } } if (hkOk) hkA.forEach((a, i) => a.set(hkR.a[i])); else HK.st.off++; } /* HOLE_KEEP: kept, and two rows of it match */
  if (!hkOk) for (let j = 0; j < GH; j++) { if (SLICE_MORE && BUILD_CHUNK2) { for (let i0 = 0; i0 < GW; i0 += 36) { rowRun(j, i0, Math.min(GW, i0 + 36)); if (i0 + 36 < GW) yield; } } else for (let i = 0; i < GW; i++) { const u = U0 + i * GS, v = V0 + j * GS, k = j * GW + i, g = gradUV(u, v); gH[k] = groundHeight(u, v); gU[k] = g.u; gV[k] = g.v; gIn[k] = inEl(u, v, GREEN) ? 2 : inside(u, v) ? 1 : 0; } if (BUILD_CHUNK2 || j % 4 === 3) yield; } /* (SLICE_MORE: a row in parts of 36 points) */ /* 2 on the putting surface, 1 within 10 yds of it (no bunkers, no deep rough) */
  const mkGrid = function* (ok, ks) { const segs = ks || []; let n = 0; /* (HOLE_KEEP: ks, its lines as kept) */
    if (!ks) for (let u = U0; u <= U1; u += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let v = V0; v < V1; v += .75) { if (READ_FAST) { const v2 = v + .75, o1 = v === qk ? qo : ok(u, v); qk = NaN; if (o1) { const o2 = ok(u, v2); qk = v2; qo = o2; if (o2) { const h1 = v === hk ? hv : groundHeight(u, v), h2 = groundHeight(u, v2); hk = v2; hv = h2; segs.push(u, h1 + lift, -v, u, h2 + lift, -v2); } } } /* READ_FAST: this segment's far end is the next one's near end (the same v: v += .75 is v + .75): its ok() and height asked once */ else if (ok(u, v) && ok(u, v + .75)) segs.push(u, groundHeight(u, v) + lift, -v, u, groundHeight(u, v + .75) + lift, -(v + .75)); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; } /* (SLICE_MORE: a pause every 30 points of a column too) */
    if (!ks) for (let v = V0; v <= V1; v += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let u = U0; u < U1; u += .75) { if (READ_FAST) { const u2 = u + .75, o1 = u === qk ? qo : ok(u, v); qk = NaN; if (o1) { const o2 = ok(u2, v); qk = u2; qo = o2; if (o2) { const h1 = u === hk ? hv : groundHeight(u, v), h2 = groundHeight(u2, v); hk = u2; hv = h2; segs.push(u, h1 + lift, -v, u2, h2 + lift, -v); } } } /* READ_FAST: as above, along the rows */ else if (ok(u, v) && ok(u + .75, v)) segs.push(u, groundHeight(u, v) + lift, -v, u + .75, groundHeight(u + .75, v) + lift, -v); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', ks ? new THREE.BufferAttribute(ks.slice(), 3) : new THREE.Float32BufferAttribute(segs, 3)); const m = new THREE.LineSegments(gg, gridMat); m.visible = false; HS.add(m); return m; };
  const grid = yield* mkGrid(inside, hkOk ? hkR.s[0] : null); yield; const gridG = yield* mkGrid((u, v) => inEl(u, v, GREEN), hkOk ? hkR.s[1] : null); hkPut(CID, HOLE_N, 'rd', hkOk ? hkR : { a: hkA.map(a => a.slice()), s: [grid, gridG].map(m => m.geometry.attributes.position.array.slice()) }, !hkOk); /* HOLE_KEEP */ /* the reading band, and the green alone for the fly-over */
    return { U0, U1, V0, V1, GW, GH, gH, gU, gV, gIn, grid, gridG }; }
  function use(o) { ({ U0, U1, V0, V1, GW, GH, gH, gU, gV, gIn, grid, gridG } = o); P.forEach(q => { spawn(q); q.life = Math.random() * q.max; }); } /* (re)seeds the arrows on the new green */
  let only = false; /* the drone fly-over reads the green itself, nothing around it */
  const LK = { h: 0, u: 0, v: 0, inside: false }; /* one reused result: look() runs ~150x a frame, insideAt() several times more */
  const look = (u, v) => { const fx = clamp((u - U0) / GS, 0, GW - 1.001), fy = clamp((v - V0) / GS, 0, GH - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, k = j * GW + i;
    LK.h = (gH[k] * (1 - a) + gH[k + 1] * a) * (1 - b) + (gH[k + GW] * (1 - a) + gH[k + GW + 1] * a) * b; LK.u = (gU[k] * (1 - a) + gU[k + 1] * a) * (1 - b) + (gU[k + GW] * (1 - a) + gU[k + GW + 1] * a) * b; LK.v = (gV[k] * (1 - a) + gV[k + 1] * a) * (1 - b) + (gV[k + GW] * (1 - a) + gV[k + GW + 1] * a) * b;
    LK.inside = gIn[Math.round(fy) * GW + Math.round(fx)] >= (only ? 2 : 1); return LK; };
  const insideAt = (u, v) => gIn[Math.round(clamp((v - V0) / GS, 0, GH - 1.001)) * GW + Math.round(clamp((u - U0) / GS, 0, GW - 1.001))] >= (only ? 2 : 1);
  // streaks: small soft dashes that slide downhill, faster where it's steeper ("rain on the green")
  const N = 150, c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  // the slope arrow: a slim tapered shaft into a swept, pointed head, outlined in ink like the rest of the art, with a lit edge; fades in from the tail
  const arrow = () => { g.beginPath(); g.moveTo(26, 30.6); g.lineTo(198, 26.2); g.lineTo(188, 14.5); g.quadraticCurveTo(191, 11, 196, 13); g.lineTo(242, 29); g.quadraticCurveTo(248, 32, 242, 35); g.lineTo(196, 51); g.quadraticCurveTo(191, 53, 188, 49.5); g.lineTo(198, 37.8); g.lineTo(26, 33.4); g.quadraticCurveTo(21, 32, 26, 30.6); g.closePath(); };
  g.lineJoin = g.lineCap = 'round'; arrow(); g.lineWidth = 7; g.strokeStyle = '#1d2a1a'; g.stroke(); arrow(); g.fillStyle = '#fffaf0'; g.fill();
  g.save(); arrow(); g.clip(); g.fillStyle = 'rgba(29,42,26,.12)'; g.fillRect(0, 33, 256, 31); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(44, 31); g.lineTo(194, 28.4); g.stroke(); g.restore(); // shaded lower half + a lit top edge
  g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.3, 'rgba(0,0,0,.75)'); gr.addColorStop(.62, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64); g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: .62, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), N); // lies on the turf; the offset keeps it from flickering into it
  mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = 3; scene.add(mesh);
  mesh.instanceMatrix.setUsage(THREE.StreamDrawUsage); mesh.setColorAt(0, RC0); mesh.instanceColor.setUsage(THREE.StreamDrawUsage); /* rewritten every frame */
  const P = Array.from({ length: N }, () => ({ u: 0, v: 0, life: 0, max: 1 }));
  const F = { on: false, u: 0, v: 0, r: 0 }; // zoomed in on a short putt: most new arrows appear in the patch you're looking at, so it never reads blank
  const NF = 34; /* arrows kept for the close-up */
  const spawn = (q, i = N) => { const near = F.on && i < NF; for (let k = 0; k < 20; k++) { const u = near ? F.u + (Math.random() * 2 - 1) * F.r : U0 + Math.random() * (U1 - U0), v = near ? F.v + (Math.random() * 2 - 1) * F.r : V0 + Math.random() * (V1 - V0); if (insideAt(u, v)) { q.u = u; q.v = v; break; } } q.life = 0; q.max = 1.2 + Math.random() * 1.4; q.pd = 0; };
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), qn = new THREE.Quaternion(), nrm = new THREE.Vector3(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let on = false;
  const qr = gd => { qt.setFromAxisAngle(up, Math.atan2(gd.u, -gd.v) + Math.PI / 2); qn.setFromUnitVectors(up, nrm.set(-gd.u, 1, gd.v).normalize()); qt.premultiply(qn); }; /* READ_HID: the arrow's turn (as v868's two lines) */
  function update(dt, show, bare) { /* (bare: READ_APP: the arrows without the grid) */
    if (show !== on) { on = show; mesh.visible = show; }
    if (only !== FLY.on) { only = FLY.on; P.forEach(q => { q.life = q.max + 1; }); } /* switching between the green alone and the full band: re-seed the arrows */
    grid.visible = show && !only && !bare; gridG.visible = show && only;
    if (!on) return;
    const ZC = FLY.on ? 12 : 5; /* from the drone, way up the hole, the arrows grow so the green still reads */
    READ_ZS = Math.min(ZC, Math.max(1, camera.position.distanceTo(_gc.set(GREEN.c[0], groundHeight(GREEN.c[0], GREEN.c[1]), -GREEN.c[1])) / 26));
    mesh.material.opacity = FLY.on ? .62 + .33 * smooth(30, 160, READ_ZS * 26) : .62; /* fly-over: the further the drone is from the green, the stronger the arrows read (subtle up close) */
    { const hgt = camera.position.y - groundHeight(camLook.x, -camLook.z); F.on = G.mode === 'putt' && hgt < 22; if (F.on) { F.u = camLook.x; F.v = -camLook.z; F.r = Math.max(2.5, hgt * Math.tan(camera.fov * Math.PI / 360) * 1.15); } }
    for (let i = 0; i < N; i++) {
      const q = P[i], gd = look(q.u, q.v), sl = mkHyp2(gd.u, gd.v); q.life += dt;
      if (SLOPE_PIT && sl > 1e-4) { const du = gd.u / sl, dv = gd.v / sl; if (q.pd && du * q.pu + dv * q.pv < .5) { spawn(q, i); continue; } q.pu = du; q.pv = dv; q.pd = 1; } /* SLOPE_PIT: it swung more than 60 deg in one frame (it slid into a hollow and is flipping back and forth, or onto a saddle): a fresh arrow somewhere else */
      if (sl > 1e-4) { const sp = (.45 + sl * 24) * READ_ZS; /* a slow drift downhill */ q.u -= gd.u / sl * sp * dt; q.v -= gd.v / sl * sp * dt; }
      if (q.life > q.max || !gd.inside || (F.on && i < NF && mkHyp2(q.u - F.u, q.v - F.v) > F.r * 1.6)) spawn(q, i);
      const k = q.life / q.max, len = .9 + Math.min(1.4, sl * 36), cd = mkHyp3(camera.position.x - q.u, camera.position.y - gd.h, camera.position.z + q.v), fade = Math.min(1, Math.sin(Math.PI * Math.min(1, k)) * 1.6) * smooth(2.2, 5.5, cd);
      if (!READ_HID) qr(gd); /* points downhill… and lies flat on the slope it's describing (READ_HID: below, only for an arrow drawn) */
      const zs = F.on ? clamp(F.r / 6.5, .42, 1) : Math.min(ZC, Math.max(1, cd / 26)), shown = F.on ? i < NF : i < N / Math.max(1, Math.min(5, zs) * .8); /* close-up: fewer, smaller arrows scaled to the view */ const st = clamp(sl / .04, 0, 1);
      let fits = true; if (shown && sl > 1e-4) { const du = -gd.u / sl, dv = -gd.v / sl, hl = len * zs * .5, hw = (.22 + .26 * st) * zs * .5; /* the whole arrow (all four corners, at full size) must sit in the reading area: none half in a bunker */
        for (let c = 0; c < 4 && fits; c++) { const a = c < 2 ? 1 : -1, b = c % 2 ? 1 : -1; if (!insideAt(q.u + du * hl * a - dv * hw * b, q.v + dv * hl * a + du * hw * b)) fits = false; } if (!fits) spawn(q, i); }
      sc.set(shown && fits ? len * (.6 + .4 * fade) * zs : 0, 1, shown && fits ? (.22 + .26 * st) * fade * zs : 0); // steeper = longer, fatter, warmer
      mesh.setColorAt(i, st < .5 ? _rc.copy(RC0).lerp(RC1, st * 2) : _rc.copy(RC1).lerp(RC2, st * 2 - 1)); ps.set(q.u, gd.h + .02, -q.v);
      if (READ_HID && !(shown && fits)) { const a = mesh.instanceMatrix.array, o = i * 16; a.fill(0, o, o + 12); a[o + 12] = ps.x; a[o + 13] = ps.y; a[o + 14] = ps.z; a[o + 15] = 1; } /* READ_HID: zero size, at its spot (no rotation needed) */
      else { if (READ_HID) qr(gd); mesh.setMatrixAt(i, m4.compose(ps, qt, sc)); }
    }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { update, make: READ_KEEP ? function* () { return yield* rdkRun(make()); } : make /* READ_KEEP */, use };
})());
/* ================= HOLE MAP (2D, redrawn only when the aim changes) ================= */
__SP.MINI = () => ((() => {
  const el = $('#mini'), dpr = Math.min(2, window.devicePixelRatio || 1) * UIS.s, W = 74, H = 100; el.width = W * dpr; el.height = H * dpr;
  const g = el.getContext('2d'); let bs = 1, base = null; /* the hole's base map: make() paints one for the hole being built, use() switches to it */
  const px = u => (u - MAP.U0) * MAP.ppy * bs, py = v => (MAP.V1 - v) * MAP.ppy * bs;
  function make() { const keep = bs; bs = 384 / MAP.W; const base = document.createElement('canvas'); base.width = 384; base.height = Math.round(MAP.H * bs);
  const bg = base.getContext('2d'); bg.drawImage(mapSrc(), 0, 0, base.width, base.height); /* (MAP_DIRECT: mapSrc) */
  TREES.forEach(t => { bg.beginPath(); bg.arc(px(t.u), py(t.v), Math.max(1.6, t.r * MAP.ppy * bs * .95), 0, 7); bg.fillStyle = t.pine ? '#2f6b30' : '#3f8a35'; bg.fill(); bg.lineWidth = 1; bg.strokeStyle = INK; bg.stroke(); });
  const o = { base, bs }; bs = keep; return o; }
  function* makeG(nb) { /* BUILD_CHUNK3: the same mini map in slices: the course map shrunk in nb horizontal bands (each pixel drawn once, by the same draw clipped to its band), then the trees a few hundred at a time; bs isn't touched meanwhile (the hole on screen keeps drawing its own) */
    const B = 384 / MAP.W, base = document.createElement('canvas'); base.width = 384; base.height = Math.round(MAP.H * B); const bg = base.getContext('2d', { willReadFrequently: true }), qx = u => (u - MAP.U0) * MAP.ppy * B, qy = v => (MAP.V1 - v) * MAP.ppy * B;
    const MD = MAP_DIRECT && courseTex.image && courseTex.image.__direct; if (MD && MD.mini && MD.mini.w === base.width && MD.mini.h === base.height) { bg.putImageData(new ImageData(MD.mini.buf, MD.mini.w, MD.mini.h), 0, 0); MD.mini = null; flushCv(base); yield; } /* MAP_DIRECT: the worker's own shrink (opaque: exact) */
    else for (let k = 0; k < nb; k++) { const y0 = Math.floor(base.height * k / nb), y1 = Math.floor(base.height * (k + 1) / nb); bg.save(); bg.beginPath(); bg.rect(0, y0, base.width, y1 - y0); bg.clip(); bg.drawImage(mapSrc(), 0, 0, base.width, base.height); bg.restore(); flushCv(base); yield; }
    for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; bg.beginPath(); bg.arc(qx(t.u), qy(t.v), Math.max(1.6, t.r * MAP.ppy * B * .95), 0, 7); bg.fillStyle = t.pine ? '#2f6b30' : '#3f8a35'; bg.fill(); bg.lineWidth = 1; bg.strokeStyle = INK; bg.stroke(); if (i % 300 === 299) { flushCv(base); yield; } }
    return { base, bs: B }; }
  function use(o) { ({ base, bs } = o); key = ''; }
  let key = '';
  function draw(plan) { if (!base) return;
    const k = [G.ball.u.toFixed(1), G.ball.v.toFixed(1), G.dir.u.toFixed(3), G.D.toFixed(1), totalCurve().toFixed(2), G.club, G.mode, !!plan.tree].join('|'); if (k === key) return; key = k;
    const span = G.mode === 'putt' ? Math.max(8, G.D * 1.3) : clamp(G.D * .38, 32, 75); // zoomed on your lie: the first stretch of the shot, where trees actually block you
    const sc = (H * .72) / (span * MAP.ppy * bs), th = Math.atan2(G.dir.u, G.dir.v);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#4f8a35'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * .8); g.rotate(-th); g.scale(sc, sc); g.translate(-px(G.ball.u), -py(G.ball.v));
    g.drawImage(base, 0, 0);
    const pts = plan.track || plan.f.pts; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(px(q.x), py(-q.z)) : g.moveTo(px(q.x), py(-q.z)));
    g.lineWidth = 4.2 / sc; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); g.lineWidth = 2.2 / sc; g.strokeStyle = plan.tree && !(HUNT2_WIND_RIGHT && h2wHeld()) ? '#ff6a55' : SUN; g.stroke(); /* red: a tree's in the way */
    const tg = targetUV(); g.beginPath(); g.arc(px(tg.u), py(tg.v), 4.5 / sc, 0, 7); g.lineWidth = 2 / sc; g.strokeStyle = INK; g.fillStyle = SUN; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(px(PIN.u), py(PIN.v)); g.lineTo(px(PIN.u), py(PIN.v) - 9 / sc); g.lineWidth = 1.6 / sc; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(px(PIN.u), py(PIN.v) - 9 / sc); g.lineTo(px(PIN.u) + 6 / sc, py(PIN.v) - 6.5 / sc); g.lineTo(px(PIN.u), py(PIN.v) - 4 / sc); g.fillStyle = SUN; g.fill(); g.stroke();
    g.beginPath(); g.arc(px(G.ball.u), py(G.ball.v), 3.4 / sc, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.6 / sc; g.strokeStyle = INK; g.stroke();
    g.restore();
  }
  return { draw, make, makeG, use };
})());
/* ================= TRACER ================= */
const TR_ATTACH = { t0: 0, ramp: .2, aim: true, putt: .45 }; /* aim: the taper in the aim view too (pitches included); putt: the putt line starts at the ball's edge, a gentler taper (its start width) */ /* Neil 11-22 (between options D and E): the swing-view tracer starts at the ball, thin there and widening to full over its first few samples, so it comes out of the ball without covering it (null = it starts a little way into the flight, v525) */
let tracerDirty = true, lastAimT = -1;
__SP.lastTrCam = () => (new THREE.Vector3(1e9, 0, 0));
__SP.trPts = () => (Array.from({ length: TR.segs + 1 }, () => new THREE.Vector3()));
__SP.trT = () => (new Float32Array(TR.segs + 1));
/* the part of the tracer that passes behind the distance readout is redrawn on a small canvas above it (tracer over the number) */
__SP.TT = () => ({ x: 0, y: 0, w: 0, h: 0, e: 0, dashes: 8, drawn: false, occ: new Uint8Array(TR.segs + 1), X: new Float32Array(TR.segs + 1), Y: new Float32Array(TR.segs + 1), Z: new Float32Array(TR.segs + 1) });
__SP.trTop = () => (document.getElementById('trTop'));
__SP.ttx = () => (trTop.getContext('2d'));
function sizeTrTop() { if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope(); /* STRIKE_FAST / HUD_FAST3 */ const d = $('#dist').getBoundingClientRect(), a = RECT.app || app.getBoundingClientRect(); TT.x = d.left - a.left; TT.y = Math.max(0, d.top - a.top - 6); TT.w = Math.max(1, d.width); TT.h = d.height + 12;
  trTop.style.transform = `translate(${TT.x}px,${TT.y}px)`; trTop.style.width = TT.w + 'px'; trTop.style.height = TT.h + 'px'; trTop.width = Math.round(TT.w * PR); trTop.height = Math.round(TT.h * PR); TT.drawn = false; }
const TT_CLIP = true; /* perf_hud_v1: drawTrTop strokes only the aim-line pieces that can reach its small canvas over the distance readout (the same off-canvas test as TT_SKIP); every pixel the same. false = as before */
const TT_NOALLOC = true; /* perf827: drawTrTop projected its 65 samples through project(), a new object each (~11 KB of garbage a frame at the tee and in the aim view); the same arithmetic now runs inline into the same arrays: the same numbers. false = as v827 */
const TT_SKIP = true; /* perf827: the readout's overlay canvas was cleared and redrawn (130 strokes) every frame even when nothing on it changed. Every stroke that can reach the canvas (sample, ends, width, colour: the draw's own expressions; one wholly more than half its width + 2 px off the canvas can't touch a pixel) and the canvas size / scale / ink weight are listed first; the same list as last frame, with last frame's drawing still on the canvas: the redraw is skipped. false = as v827 */
__SP.TTK = () => ({ a: new Float64Array(TR.segs * 7 + 8), b: new Float64Array(TR.segs * 7 + 8), n: -1 });
function ttSame(r) { /* TT_SKIP: true when this frame would draw exactly what the canvas already shows (it also stores this frame's list) */
  const pxPerUnit = (r.height / 2) / Math.tan(camera.fov * Math.PI / 360), e = TT.e, A = TTK.a, W = trTop.width / PR, H = trTop.height / PR; let n = 0;
  A[n++] = PR; A[n++] = trTop.width; A[n++] = trTop.height; A[n++] = trInk; A[n++] = TT.red || TT.wet ? 1 : 0;
  for (let s = 0; s < TR.segs; s++) { if (TT.Z[s] >= 1 || TT.Z[s + 1] >= 1 || TT.occ[s] || TT.occ[s + 1]) continue;
    const t = trT[s], rad = lerp(lerp(.0075, .0012, Math.sqrt(t)), .0046, e) * pxPerUnit, x0 = TT.X[s], y0 = TT.Y[s], x1 = TT.X[s + 1], y1 = TT.Y[s + 1], m = Math.abs(rad) * Math.max(1, Math.abs(1 + trInk)) + 2;
    if (Math.max(x0, x1) < -m || Math.min(x0, x1) > W + m || Math.max(y0, y1) < -m || Math.min(y0, y1) > H + m) continue; /* wholly off the canvas: no pixel */
    const f = ((t * TT.dashes + dashTex.offset.x) % 1 + 1) % 1; A[n++] = s; A[n++] = x0; A[n++] = y0; A[n++] = x1; A[n++] = y1; A[n++] = rad; A[n++] = TT.red || TT.wet ? 0 : e > .5 || f < .5625 ? 1 : 2; }
  let same = TT.drawn && TTK.n === n; if (same) { const B = TTK.b; for (let i = 0; i < n; i++) if (!(A[i] === B[i])) { same = false; break; } }
  TTK.a = TTK.b; TTK.b = A; TTK.n = n; return same; }
function drawTrTop() {
  const clear = () => { if (TT.drawn) { ttx.setTransform(1, 0, 0, 1, 0, 0); ttx.clearRect(0, 0, trTop.width, trTop.height); TT.drawn = false; trTop.style.visibility = 'hidden'; } };
  if (!tracer.visible || G.view === 'flight' || G.mode === 'putt' || !TT.w || !RECT.canvas) return clear();
  const r = RECT.canvas, a = RECT.app, ox = r.left - a.left - TT.x, oy = r.top - a.top - TT.y; let any = false;
  if (TT_NOALLOC) { for (let s = 0; s <= TR.segs; s++) { _v.copy(trPts[s]).project(camera); const px = (_v.x * .5 + .5) * r.width, py = (-_v.y * .5 + .5) * r.height, pz = _v.z; TT.X[s] = px + ox; TT.Y[s] = py + oy; TT.Z[s] = pz; if (pz < 1 && TT.X[s] > -12 && TT.X[s] < TT.w + 12 && TT.Y[s] > -12 && TT.Y[s] < TT.h + 12) any = true; } } /* TT_NOALLOC: project()'s own arithmetic, no object a sample */
  else for (let s = 0; s <= TR.segs; s++) { const p = project(trPts[s]); TT.X[s] = p.x + ox; TT.Y[s] = p.y + oy; TT.Z[s] = p.z; if (p.z < 1 && TT.X[s] > -12 && TT.X[s] < TT.w + 12 && TT.Y[s] > -12 && TT.Y[s] < TT.h + 12) any = true; }
  if (!any) return clear();
  if (TT_SKIP && ttSame(r)) return; /* TT_SKIP: the canvas already shows exactly this frame's strokes */
  ttx.setTransform(1, 0, 0, 1, 0, 0); ttx.clearRect(0, 0, trTop.width, trTop.height); ttx.setTransform(PR, 0, 0, PR, 0, 0); if (!TT.drawn) trTop.style.visibility = 'visible'; TT.drawn = true; ttx.lineCap = 'round';
  const pxPerUnit = (r.height / 2) / Math.tan(camera.fov * Math.PI / 360), e = TT.e;
  for (let pass = 0; pass < 2; pass++) for (let s = 0; s < TR.segs; s++) {
    if (TT.Z[s] >= 1 || TT.Z[s + 1] >= 1 || TT.occ[s] || TT.occ[s + 1]) continue;
    const t = trT[s], rad = lerp(lerp(.0075, .0012, Math.sqrt(t)), .0046, e) * pxPerUnit;
    if (TT_CLIP) { const m = Math.abs(rad) * Math.max(1, Math.abs(1 + trInk)) + 2, x0 = TT.X[s], y0 = TT.Y[s], x1 = TT.X[s + 1], y1 = TT.Y[s + 1], W = trTop.width / PR, H = trTop.height / PR; if (Math.max(x0, x1) < -m || Math.min(x0, x1) > W + m || Math.max(y0, y1) < -m || Math.min(y0, y1) > H + m) continue; } /* TT_CLIP: wholly off the canvas: no pixel (each stroke sets its own width and colour, so skipping one changes nothing else) */
    ttx.beginPath(); ttx.moveTo(TT.X[s], TT.Y[s]); ttx.lineTo(TT.X[s + 1], TT.Y[s + 1]);
    if (pass === 0) { ttx.lineWidth = 2 * rad * (1 + trInk); ttx.strokeStyle = 'rgba(29,42,26,.9)'; }
    else { const f = ((t * TT.dashes + dashTex.offset.x) % 1 + 1) % 1; ttx.lineWidth = 2 * rad; ttx.strokeStyle = TT.red || TT.wet ? '#ff6a55' : e > .5 || f < .5625 ? SUN : '#ffb000'; }
    ttx.stroke();
  }
}
/* TRACER_CAM (gp611, real-play fps): the aim line was worked out afresh every frame the camera moved (the glide back after a shot, the result card's and the green's
   camera moves, the aim view's pans): the shot's path re-sampled, every sample's ground height looked up again, the bend into the bullseye, the tree and water checks,
   the dashed straight line rebuilt. None of that depends on the camera. When nothing but the camera has moved since the last full pass (the same plan object, unchanged and
   complete, the same aim, ball, target, club mode and curve), those results are kept and only the camera-dependent parts are redone as before: the tube's on-screen width,
   the ground shadow's width, which samples a canopy hides, the X marker's size. Same numbers, same buffers. false = as v611 */
const TRACER_CAM = true;
const TC = { k: null };
/* TT_FLAT (gp611): which aim-line samples a canopy hides (redone every frame the camera moves) built a small array per tree blob and walked them with destructuring, ~100 KB of
   garbage a frame in the aim view. The same spheres now go into one reused flat list, read by index in the same order with the same arithmetic. false = as v611 */
const TT_FLAT = true;
const TTF = [];
const TT_OCC_FN = true; /* play_tt_occ (perf agent, 13 Dec): updateTracer's canopy check (TT_FLAT's branch: which samples a crown hides from the camera) in its own small function, which V8 optimises on its own (inside updateTracer it ran unoptimised: up to ~380 KB of boxed-number garbage per moving-camera frame on Peach, Coniferous and Osler), and its spheres in a reused Float64Array (TTB) rather than TTF regrown from empty each call. The same spheres, arithmetic and order: the same TT.occ marks. false = as v992 */
const TTB = { a: new Float64Array(1024) }; /* TT_OCC_FN: the canopy spheres (x, y, z, r), reused */
function ttOcc() { /* TT_OCC_FN: TT_FLAT's canopy check, unchanged in what it computes (camera position read once into locals: the same numbers) */
  const c = camera.position, cx = c.x, cy = c.y, cz = c.z; let x0 = cx, x1 = cx, z0 = cz, z1 = cz; for (let s = 0; s < trPts.length; s++) { const q = trPts[s]; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
  let S = TTB.a, n = 0;
  for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; if (t.u < x0 - 9 || t.u > x1 + 9 || -t.v < z0 - 9 || -t.v > z1 + 9) continue; const gy = t.gy ?? (t.gy = groundHeight(t.u, t.v));
    const nb = t.blobs ? t.blobs.length : t.pine ? 1 : 0; if (n + nb * 4 > S.length) { const N = new Float64Array(Math.max(S.length * 2, n + nb * 4)); N.set(S.subarray(0, n)); S = TTB.a = N; } /* (room for this tree's spheres) */
    if (t.blobs) { const B = t.blobs; for (let j = 0; j < B.length; j++) { const b = B[j]; S[n] = t.u + b[0]; S[n + 1] = gy + b[1]; S[n + 2] = -(t.v + b[2]); S[n + 3] = b[3]; n += 4; } } else if (t.pine) { S[n] = t.u; S[n + 1] = gy + t.h * .45; S[n + 2] = -t.v; S[n + 3] = t.r * .6; n += 4; } }
  if (!n) return; const O = TT.occ; for (let s = 0; s <= TR.segs; s++) { const q = trPts[s], dx = q.x - cx, dy = q.y - cy, dz = q.z - cz, L2 = dx * dx + dy * dy + dz * dz;
    for (let m = 0; m < n; m += 4) { const sx = S[m], sy = S[m + 1], sz = S[m + 2], r = S[m + 3], k = ((sx - cx) * dx + (sy - cy) * dy + (sz - cz) * dz) / L2; if (k <= 0 || k >= 1) continue;
      const ex = cx + dx * k - sx, ey = cy + dy * k - sy, ez = cz + dz * k - sz; if (ex * ex + ey * ey + ez * ez < r * r) { O[s] = 1; break; } } } }
function trCamKey(p) { if (!p || p.lz) return null; const tg = targetUV(); return [p, p.track, p.f, p.f && p.f.pts, (p.track || p.f.pts).length, p.tree, p.bendRef, G.aimT, G.mode, G.ball.u, G.ball.v, G.dir.u, G.dir.v, G.D, totalCurve(), tg.u, tg.v, h2wHeld(), HS, CID, G.club]; } /* TRACER_CAM: what the camera-free part reads */
function trKeyEq(a, b) { if (!b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
function updateTracer() {
  if (CJ.g) { tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = false; return; } /* CADDIE_SLICE: no line until the caddie's pick is final */
  if (G.view === 'flight') return;
  if (PC_HANDOFF && G.pcHold && G.pcHold.st !== 'glide' && !G.pcHold.fin && !(G.pcHold.sp)) { tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = false; return; } /* PC_HANDOFF: no next-shot line in the pin cam's picture (behind the card, under the dip) */
  if (TUT_CAM_HOLD && G.camHold) { tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = false; return; } /* TUT_CAM_HOLD (Neil 11-29: 'the tracer shadow shows just before a blue interstitial'): no shot line of any kind until the dip has covered and the next shot is set */
  if (FLY.on && !FLY.landing) { trShadow.visible = false; return; } /* the drone fly-over shows the hole, not the shot */
  const camMoved = camera.position.distanceToSquared(lastTrCam) > 1e-4; if (!tracerDirty && lastAimT === G.aimT && !camMoved) return; const trCamOnly = TRACER_CAM && !tracerDirty && lastAimT === G.aimT; /* TRACER_CAM: only the camera moved */ tracerDirty = false; lastAimT = G.aimT; lastTrCam.copy(camera.position);
  if (G.mode === 'putt') { TC.k = null; /* TRACER_CAM: this path writes the samples */ // how far it would roll if the green were flat and straight: it does NOT follow the break
    const D = G.D, e = smoother(G.aimT);
    const t0 = TR_ATTACH && TR_ATTACH.putt ? Math.min(.3, BALL_R / Math.max(D, .01)) : BALL_SKIN === 'triple' ? Math.min(.3, BALL_R * 3 / Math.max(D, .01)) : 0; /* TR_ATTACH.putt: from the ball's edge */ /* BALL_SKIN: the putt line starts just past the ball, so the ball's own tracks show and lead into it */ for (let s = 0; s <= TR.segs; s++) { const t = t0 + (1 - t0) * s / TR.segs, u = G.ball.u + G.dir.u * D * t, v = G.ball.v + G.dir.v * D * t; trT[s] = t; trPts[s].set(u, groundHeight(u, v) + .035, -v); }
    TT.red = false; TT.wet = false; treeMk.userData.at = null; tracer.material.color.set(0xffffff); tracer.material.depthTest = tracerInk.material.depthTest = true; trInk = .5; if (tracer.material.map !== solidTex) { tracer.material.map = solidTex; tracer.material.needsUpdate = true; }
    buildTube(trPts, (t, i) => camera.position.distanceTo(trPts[i]) * lerp(.0042, .0034, e) * (TR_ATTACH && TR_ATTACH.putt ? lerp(TR_ATTACH.putt, 1, Math.min(1, i / 6)) : 1), Math.max(2, D)); trShadow.visible = false;
    const tg = targetUV(); rings.position.set(tg.u, groundHeight(tg.u, tg.v), -tg.v); straightRef.visible = false;
    MINI.draw({ f: { pts: trPts.map(q => ({ x: q.x, z: q.z })) } }); return;
  }
  const e = smoother(G.aimT), eFlat = smoother(clamp((G.aimT - .1) / .8, 0, 1)), D = G.D, plan = planShot(), pts = plan.track || plan.f.pts, T = pts[pts.length - 1].t;
  const trK = TRACER_CAM ? trCamKey(plan) : null, trSkip = !!(trCamOnly && trK && trKeyEq(trK, TC.k)); TC.k = trK; /* TRACER_CAM: the same plan, aim and ball as the last full pass: the samples, the bend, the tree and water checks stand */
  if (!trSkip) {
  for (let s = 0; s <= TR.segs; s++) {
    // start right at the ball; bunch samples near it so the close end stays smooth from behind
    const u0 = s / TR.segs, t0 = TR_ATTACH ? TR_ATTACH.t0 : .004, t = lerp(t0 + (1 - t0) * Math.pow(u0, 1.7), u0, e); trT[s] = t;
    const q = sampleAt(pts, t * T), gy = groundHW(q.x, q.z), y = Math.max(q.y + (s === 0 ? BALL_R : 0), gy + .15);
    trPts[s].set(q.x, y, q.z); shPts[s].set(q.x, gy + .06, q.z);
  }
  if (G.mode !== 'chip') { // the simulated landing can sit a touch off the aim point (slope, rounding): bend the line so it always lands dead centre in the bullseye
    const tg0 = plan.face || targetUV(), E = plan.bendRef || trPts[TR.segs], dx = tg0.u - E.x, dz = -tg0.v - E.z;
    if (Math.abs(dx) + Math.abs(dz) > 1e-3) for (let s = 1; s <= TR.segs; s++) { const k = trT[s] * trT[s] * (3 - 2 * trT[s]), x = trPts[s].x + dx * k, z = trPts[s].z + dz * k, gy = groundHW(x, z);
      trPts[s].set(x, s === TR.segs ? gy + .15 : Math.max(trPts[s].y, gy + .15), z); shPts[s].set(x, gy + .06, z); } }
  { // trees in the way: the whole line turns red and an inked X marks where it would clip one (the line still runs on to the target)
    const hit = plan.tree && !(HUNT2_WIND_RIGHT && h2wHeld()) ? plan.tree : null; TT.red = !!hit; /* (HUNT2_WIND_RIGHT: the held aim's calm line stays white) */
    if (hit) { let sH = 1; while (sH < TR.segs && trT[sH] < hit.t) sH++; const k = clamp((hit.t - trT[sH - 1]) / Math.max(1e-6, trT[sH] - trT[sH - 1]), 0, 1);
      _hp.lerpVectors(trPts[sH - 1], trPts[sH], k); }
    let wet = false; if (TRACER_WET && !hit) { const tw = targetUV(), lw = lieAt(tw.u, tw.v); wet = lw === 'water' || lw === 'ob'; } TT.wet = wet; /* TRACER_WET: aimed into water or out of bounds -> the line turns red too */
    tracer.material.color.set(hit || wet ? 0xff6a55 : 0xffffff); treeMk.userData.at = hit ? _hp : null;
    tracer.material.depthTest = tracerInk.material.depthTest = !hit; /* blocked: draw the red line over the canopy so you can see it run on through the tree */
  }
  } /* (TRACER_CAM: !trSkip) */
  { // the overlay copy over the distance readout has no depth: mark the samples a canopy hides from the camera so it skips them too
    TT.occ.fill(0); if (TT_OCC_FN && TT_FLAT && !TT.red) ttOcc(); /* TT_OCC_FN */ else if (!TT.red) { const c = camera.position; let x0 = c.x, x1 = c.x, z0 = c.z, z1 = c.z; for (const q of trPts) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
      if (TT_FLAT) { const S = TTF; S.length = 0; /* TT_FLAT: the canopy spheres in one reused flat list, read by index (the same numbers in the same order) */ for (const t of TREES) { if (t.u < x0 - 9 || t.u > x1 + 9 || -t.v < z0 - 9 || -t.v > z1 + 9) continue; const gy = t.gy ?? (t.gy = groundHeight(t.u, t.v));
          if (t.blobs) { const B = t.blobs; for (let j = 0; j < B.length; j++) { const b = B[j]; S.push(t.u + b[0], gy + b[1], -(t.v + b[2]), b[3]); } } else if (t.pine) S.push(t.u, gy + t.h * .45, -t.v, t.r * .6); }
        const n = S.length; if (n) for (let s = 0; s <= TR.segs; s++) { const q = trPts[s], dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z, L2 = dx * dx + dy * dy + dz * dz;
          for (let m = 0; m < n; m += 4) { const sx = S[m], sy = S[m + 1], sz = S[m + 2], r = S[m + 3], k = ((sx - c.x) * dx + (sy - c.y) * dy + (sz - c.z) * dz) / L2; if (k <= 0 || k >= 1) continue;
            const ex = c.x + dx * k - sx, ey = c.y + dy * k - sy, ez = c.z + dz * k - sz; if (ex * ex + ey * ey + ez * ez < r * r) { TT.occ[s] = 1; break; } } } }
      else {
      const S = []; for (const t of TREES) { if (t.u < x0 - 9 || t.u > x1 + 9 || -t.v < z0 - 9 || -t.v > z1 + 9) continue; const gy = t.gy ?? (t.gy = groundHeight(t.u, t.v));
        if (t.blobs) for (const [bx, by, bv, br] of t.blobs) S.push([t.u + bx, gy + by, -(t.v + bv), br]); else if (t.pine) S.push([t.u, gy + t.h * .45, -t.v, t.r * .6]); }
      if (S.length) for (let s = 0; s <= TR.segs; s++) { const q = trPts[s], dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z, L2 = dx * dx + dy * dy + dz * dz;
        for (const [sx, sy, sz, r] of S) { const k = ((sx - c.x) * dx + (sy - c.y) * dy + (sz - c.z) * dz) / L2; if (k <= 0 || k >= 1) continue;
          const ex = c.x + dx * k - sx, ey = c.y + dy * k - sy, ez = c.z + dz * k - sz; if (ex * ex + ey * ey + ez * ez < r * r) { TT.occ[s] = 1; break; } } } } } /* (TT_FLAT off: as v611) */
  }
  if (!trSkip) { /* (TRACER_CAM) */ // how far the middle of the path sits off the straight line, per unit of curve (keeps the CURVE handle under your finger)
    const tg = plan.face || targetUV(), m = trPts[TR.segs >> 1], r = right(G.dir), off = (m.x - (G.ball.u + tg.u) / 2) * r.u + (-m.z - (G.ball.v + tg.v) / 2) * r.v, c = totalCurve();
    if (Math.abs(c) > .12) G.bowPerC = clamp(-off / c, D * .02, D * .3);
  }
  // radius = distance-to-camera × an on-screen width, so the line never pops thin/fat while the camera flies
  trInk = lerp(.38, .62, e); const wantMap = e > .5 ? solidTex : dashTex; if (tracer.material.map !== wantMap) { tracer.material.map = wantMap; tracer.material.needsUpdate = true; }
  buildTube(trPts, (t, i) => camera.position.distanceTo(trPts[i]) * lerp(lerp(.0075, .0012, Math.sqrt(t)), .0046, e) * (TR_ATTACH ? lerp(lerp(TR_ATTACH.ramp, 1, Math.min(1, i / 6)), 1, TR_ATTACH.aim ? 0 : e) : 1), Math.max(4, D / 7)); TT.e = e; TT.dashes = Math.max(4, D / 7);
  buildShadow(s => camera.position.distanceTo(shPts[s]) * lerp(.004, .0042, e)); trShadow.visible = !G.preview && !(DROP_VIEW && G.drop); trShadow.material.opacity = trShadow.userData.op = lerp(.2, .3, e); /* no ground shadow in the post-shot zoom on the green */
  MINI.draw(plan);
  const tg = plan.face || targetUV(); /* v2.02 CD_POTS */ rings.position.set(tg.u, groundHeight(tg.u, tg.v), -tg.v);
  if (treeMk.userData.at) { treeMk.position.copy(treeMk.userData.at); treeMk.scale.setScalar(camera.position.distanceTo(treeMk.userData.at) * lerp(.075, .06, e)); }
  if (!trSkip) { const sp = straightRef.geometry.attributes.position; sp.setXYZ(0, G.ball.u, groundHeight(G.ball.u, G.ball.v) + .2, -G.ball.v); sp.setXYZ(1, tg.u, groundHeight(tg.u, tg.v) + .2, -tg.v); sp.needsUpdate = true; straightRef.computeLineDistances(); straightRef.geometry.computeBoundingSphere(); } /* (TRACER_CAM: the dashed straight line between the same two spots) */
  straightRef.visible = e > .6 && Math.abs(totalCurve()) > .05; straightRef.material.opacity = (e - .6) / .4 * .9;
}
__SP._v = () => (new THREE.Vector3());
__SP._w = () => (new THREE.Vector3());
__SP._hp = () => (new THREE.Vector3());
__SP._hs = () => (new THREE.Vector3());
__SP.straightRef = () => (new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0xfffaf0, dashSize: 2.2, gapSize: 2.2, transparent: true, opacity: .9, depthTest: false })));
__SP.$187ee27f = () => { straightRef.renderOrder = 8;
};
__SP.$ef04b4ac = () => { straightRef.visible = false;
};
__SP.$1712f764 = () => { straightRef.userData.ink = false;
};
__SP.$10111f2b = () => { scene.add(straightRef);
};
__SP.$bf3f77f7 = () => { if (TIPS_PILL) document.getElementById('aimTip').innerHTML = 'Aim and apply curve.<br>Two fingers to pan and zoom';
}; /* TIPS_PILL */
__SP.OV = () => ({ on: true, lt: '', mt: '', pt: '', lbl: $('#aimLbl'), mid: $('#mid'), tip: $('#aimTip'), bv: $('#ballView'), pin: $('#pinMk'), pinTxt: $('#pinTxt'), lie: $('#aimLie'), pill: $('#aimLbl .pill'), elev: $('#aimElev'), ep: '', ek: '', pq: null });
__SP.$e829e1d6 = () => { $('#ballView').addEventListener('click', () => exitAim());
};
function project(p) { _v.copy(p).project(camera); const r = RECT.canvas; return { x: (_v.x * .5 + .5) * r.width, y: (-_v.y * .5 + .5) * r.height, z: _v.z }; }
const LBL_HOLE = { pad: 12, keep: 8 }; /* LBL_HOLE (v3.75, Neil 29 Dec 11:20; tools/patches/v3_75_label_off_hole.py): the distance pill never covers the hole. pad: px kept clear round the hole's middle; keep: px more before a moved pill goes back. null = as v3.74 */
const LBL_PUTT_R = true; /* v3.77 (Neil 29 Dec 12:29; tools/patches/v3_77_label_putt_right.py): on a putt the distance pill stays right of the target while it fits, clear of the golfer's speech bubble on the left. false = as v3.75 */
function lblHole(lp, k, tagW, edge) { /* LBL_HOLE: [left side?, px moved down]. edge: the side it takes anyway (true = left, near the right edge) */
  const h = project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v)), r = RECT.canvas; OV.hp = h.z < 1 ? h : null; if (!OV.hp) { OV.lh = false; return [edge, 0]; }
  const W = Math.max(OV.pw || 92, tagW ? 17 + tagW / k : 0) * k, H = (OV.ph || 40) * k, T = tagW ? 26 * k : 0, g = 30 * k, m = (LBL_HOLE.pad + (OV.lh ? LBL_HOLE.keep : 0)) * k;
  const x0 = l => l ? lp.x - g - W : lp.x + g, hit = l => h.x > x0(l) - m && h.x < x0(l) + W + m && h.y > lp.y - H / 2 - T - m && h.y < lp.y + H / 2 + m;
  if (!hit(edge)) { OV.lh = false; return [edge, 0]; } OV.lh = true; if (edge ? x0(false) + W < r.width - 4 : x0(true) > 4) return [!edge, 0]; /* the other side of the line, if it fits there */
  const top = (RECT.hudB || 140) - r.top + 4 * k, bot = (RECT.ctrlT || r.height * .65) - r.top - 4 * k, c = LBL_HOLE.pad * k, up = h.y - c - H / 2 - lp.y, dn = h.y + c + H / 2 + T - lp.y, upOk = lp.y + up - H / 2 - T > top, dnOk = lp.y + dn + H / 2 < bot; return [edge, dnOk && (!upOk || Math.abs(dn) <= Math.abs(up)) ? dn : upOk ? up : 0]; } /* else above or below the hole */
const LBL_LINE = { at: .72, gap: 9, pad: 8, low: .25, min: 60, tau: .07 }; /* LBL_LINE (v3.78, Neil 29 Dec 12:53; tools/patches/v3_78_label_on_line.py): on a putt the distance pill sits beside the line, at of the way from the ball to the target, gap px off it; it slides down the line (to low at most, eased over tau s) to keep pad px off the hole's edge; left of the line only when it doesn't fit on the right. null = as v3.77 */

function lblLine(lp, k, tagW) { /* LBL_LINE: { l: left?, x, y } for the label's anchor (the pill's near end is 30 px from it), or null: beside the target as before */
  const t = targetUV(), B = project(_w.set(t.u, groundHeight(t.u, t.v), -t.v)), A = project(_w.set(G.ball.u, groundHeight(G.ball.u, G.ball.v), -G.ball.v)), h = project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v)); if (A.z >= 1 || B.z >= 1 || A.y - B.y < LBL_LINE.min * k) return null; OV.hp = h.z < 1 ? h : null; const hr = Math.abs(project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v).addScaledVector((OV.vr || (OV.vr = new THREE.Vector3())).setFromMatrixColumn(camera.matrixWorld, 0), CUP.R)).x - h.x); /* hr: the cup's radius on screen (a short putt's is big) */
  const Wd = RECT.canvas.width, W = Math.max(OV.pw || 92, tagW ? 17 + tagW / k : 0) * k, H = (OV.ph || 40) * k, up = tagW ? 26 * k : 0, ch = OV.elev.firstChild ? 17 * k : 0, cw = (OV.cw || 44) * k, g = LBL_LINE.gap * k, m = LBL_LINE.pad * k + hr, sl = (B.x - A.x) / (B.y - A.y), X = y => A.x + sl * (clamp(y, B.y, A.y) - A.y), top = lp.y; /* X: the line's x at a height; top: lp.y is already kept under the HUD cards */
  const spot = f => { const y = Math.max(A.y + (B.y - A.y) * f, top), a = X(y - H * .3), b = X(y + H * .3), c = X(y + H / 2 + ch); let x0 = Math.max(a, b, ch ? c - (W - 15 * k - cw) - 5 * k : -1e9) + g, l = x0 + W > Wd - (OV.ll ? 14 : 5) * k; if (l) x0 = Math.min(a, b, c) - g - W; return { l, x0, y }; }; /* clear of the line over the pill's height (its ends are round) and of the chip under it */
  const hit = q => OV.hp && h.x > q.x0 - m && h.x < q.x0 + W + m && h.y > q.y - H / 2 - up - m && h.y < q.y + H / 2 + ch + m; let f = LBL_LINE.at; while (f > LBL_LINE.low && hit(spot(f))) f -= .01; if (f <= LBL_LINE.low) f = LBL_LINE.at;
  const n = performance.now(), d = (n - (OV.lfT || 0)) / 1000; OV.lf = d > .25 || OV.lf == null ? f : OV.lf + (f - OV.lf) * (1 - Math.exp(-d / LBL_LINE.tau)); OV.lfT = n; const q = spot(OV.lf); OV.ll = q.l; return { l: q.l, x: q.l ? q.x0 + W + 30 * k : q.x0 - 30 * k, y: q.y }; }
const LBL_SWING = true; /* v3.80 (Neil 29 Dec 13:38; tools/patches/v3_80b_label_after_swing.py): no distance pill while the camera swings round to the next putt. false = as v3.79 */
function lblSwing() { /* LBL_SWING: true while a glide arcs round the ball, and till the picture has stopped turning after it */
  if (!LBL_SWING) return false; if (G.camTween && G.camTween.orb) { OV.sw = 1; OV.sq = null; return true; } if (!OV.sw) return false; const q = camera.quaternion, p = OV.sq; OV.sq = q.clone(); if (p && !G.camTween && Math.abs(p.dot(q)) > .9999995) { OV.sw = 0; OV.sq = null; return false; } return true; }
function updateOverlays() {
  const on = G.view === 'aim' && G.aimT > .92 && !G.drop;
  if (!on && !OV.on) return;
  OV.on = on;
  const tg = targetUV(); const lp = project(_w.set(tg.u, groundHeight(tg.u, tg.v), -tg.v)); /* on the ground, where the bullseye is drawn (it had been at height 0, so on raised ground the pill sat low) */
  const k = UIS.s, tagW = (OV.lie._w || 0) * k; /* TABLET_FILL: the labels are drawn k times bigger, so their room is too */ lp.y = Math.max(lp.y, (RECT.hudB || 140) - RECT.canvas.top + 24 * k + (tagW ? 34 * k : 0)); /* with the lie tag on top, the pill sits lower so the tag clears the HUD cards (Neil) */ /* the far end can sit up between the HUD cards; its label stays below them */
  { const pp = project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v)), r = RECT.canvas;
    // off screen (or behind the HUD): park it on the edge as an arrow chip pointing at the pin
    const top = (RECT.hudB || 140) - r.top + 14 * k, bot = (RECT.ctrlT || r.height * .65) - r.top - 34 * k, off = pp.z >= 1 || pp.y < top || pp.y > bot || pp.x < 24 * k || pp.x > r.width - 24 * k;
    const big0 = !off && flag.g.visible && pinDist() < 150.5, pair = big0 && lp.z < 1 && Math.abs(lp.y - pp.y) < 70 * k; /* the pin label and the yardage pill read as a pair: one centre line (Neil) */
    const x = off ? r.width - 62 * k : clamp(pp.x, 60 * k, r.width - 60 * k), y = clamp(pair ? lp.y : pp.y, top, bot);
    const pt = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (pt !== OV.pt) { OV.pin.style.transform = pt; OV.pt = pt; }
    if (off) OV.pin.style.setProperty('--pa', `${(Math.atan2(pp.y - y, pp.x - x) * 57.3 + 90).toFixed(0)}deg`);
    const big = !off && flag.g.visible && pinDist() < 150.5; /* inside 150 the real flag reads clearly, so the marker is just its label */ /* the real flag reads clearly (chipping): drop the icon, keep the label */
    OV.pin.classList.toggle('big', big); OV.pin.classList.toggle('rt', big && !!OV.lft); /* the aim pill flipped left: the pin label goes right */ OV.pin.classList.toggle('off', off); OV.pin.classList.toggle('pair', pair); OV.pin.classList.toggle('on', on); if (ANIM_PARK_PLAY && on) pparkRings(true); /* ANIM_PARK_PLAY */ const tx = `PIN · ${Math.round(pinDist())} YDS`; if (OV.pinTxt.textContent !== tx) OV.pinTxt.textContent = tx; OV.pq = on ? { x, y, big, off, pair, rt: big && !!OV.lft } : null; }
  let lftH = lp.x > RECT.canvas.width - (LBL_PUTT_R && G.mode === 'putt' ? Math.max(38 * k + (OV.pw || 92) * k, tagW + 64 * k) : Math.max(190 * k, tagW + 64 * k)); /* flip left early enough that a wide lie tag stays on screen (LBL_PUTT_R: on a putt only when the pill itself doesn't fit) */ const lon = on && !lblSwing(); /* LBL_SWING: the pill's own on */ const lq = LBL_LINE && lon && G.mode === 'putt' ? lblLine(lp, k, tagW) : null; if (lq) { lftH = lq.l; lp.x = lq.x; lp.y = lq.y; } /* LBL_LINE */ else if (LBL_HOLE && on) { const q = lblHole(lp, k, tagW, lftH); lftH = q[0]; lp.y += q[1]; } /* LBL_HOLE */
  const lt = `translate(${lp.x.toFixed(1)}px,${lp.y.toFixed(1)}px)`; if (lon && lt !== OV.lt) { OV.lbl.style.transform = lt; OV.lt = lt; } /* (v3.77: off = it fades where it is) */
  OV.lbl.classList.toggle('on', lon && lp.z < 1); { const lft = lftH; if (lon && lft !== OV.lft) { OV.lbl.classList.toggle('lft', lft); OV.lft = lft; } }
  const mp = project(G.mode === 'putt' ? trPts[TR.segs >> 1] : shPts[TR.segs >> 1]); const mt = `translate(${mp.x.toFixed(1)}px,${mp.y.toFixed(1)}px)`; if (mt !== OV.mt) { OV.mid.style.transform = mt; OV.mt = mt; }
  OV.mid.classList.toggle('on', on && mp.z < 1);
  if (lon && ELEV_HUD.includes('b')) placeElevChip(lp, mp);
  OV.tip.classList.toggle('on', on && !G.aimUsed && !TIPS_OFF); /* (v996: no aim-view tip) */ OV.bv.classList.toggle('on', on); if (!on) BVL.n = 0; if (on && BV_ALIGN && (!BV_LAZY || bvDue())) bvAlign(OV.bv); /* (BV_LAZY) */ if (HAS_CLASS) app.classList.toggle('bvOn', on); /* HAS_CLASS: #app.bvOn = #ballView.on */ app.classList.toggle('aiming', on);
}
function placeElevChip(lp, mp) { /* ELEV_HUD 'b': the chip sits under the pill's right end; when the CURVE handle (its label or ring) or the pin marker would be under it, it moves to the pill's other bottom end, else above the right end (if that clears the HUD and the lie tag). Sizes are read only when the text changes; the rest is arithmetic on the spots updateOverlays just set */
  const ch = OV.elev; let c = '';
  if (ch.firstChild && OV.lbl.classList.contains('on')) {
    const q = OV.pq, key = OV.pill.textContent + '|' + (q ? OV.pinTxt.textContent : ''); if (key !== OV.ek) { if (ELEV_RO && elevLater(key, lp, mp)) return; /* ELEV_RO: sized and placed once this frame's layout is done */ OV.ek = key; OV.pw = OV.pill.offsetWidth; OV.ph = OV.pill.offsetHeight; OV.cw = ch.offsetWidth; OV.ch = ch.offsetHeight; OV.nw = OV.pinTxt.offsetWidth; OV.nh = OV.pinTxt.offsetHeight; }
    c = elevPick(lp.x, lp.y, mp.x, mp.y, elevNow(q)); }
  if (c !== OV.ep) { for (const k of ['eL', 'eT', 'eS']) OV.lbl.classList.toggle(k, c === k); OV.ep = c; } }
function elevNow(q) { return { lft: OV.lft, mid: OV.mid.classList.contains('on') && !app.classList.contains('nocurve'), q, tagW: OV.lie._w || 0, Wc: RECT.canvas.width, hudY: (RECT.hudB || 140) - RECT.canvas.top + 4, h: LBL_HOLE ? OV.hp : null /* LBL_HOLE */ }; } /* what the chip's spot depends on besides the sizes and the two screen spots */
function elevPick(lx, ly, mx, my, E) { /* the chip's spot (class '' / eL / eT / eS) from the sizes in OV (placeElevChip's arithmetic, unchanged) */
  const q = E.q, PW = OV.pw, PH = OV.ph, CW = OV.cw, CH = OV.ch, x0 = E.lft ? lx - 30 - PW : lx + 30, y0 = ly - PH / 2, ob = []; let c = '';
  if (E.mid) ob.push([mx - 35, my - 48, mx + 35, my - 26], [mx - 19, my - 19, mx + 19, my + 19], [mx - 46, my + 8, mx + 46, my + 34]); /* the CURVE label (above the handle), the ring and the arc under it */
  if (q && OV.nw) { const W = OV.nw, H = OV.nh + 2, py = q.pair ? 4 : 0; ob.push(q.off ? [q.x - W / 2, q.y, q.x + W / 2, q.y + H] : q.big ? (q.rt ? [q.x + 12, q.y - H / 2 + py, q.x + 12 + W, q.y + H / 2 + py] : [q.x - 12 - W, q.y - H / 2 + py, q.x - 12, q.y + H / 2 + py]) : [q.x - Math.max(W, 34) / 2, q.y - .9 * (H + 44), q.x + Math.max(W, 34) / 2, q.y + .1 * (H + 44)]); } /* the pin marker: label only (big; 4px lower when paired with the pill), label + flag, or the edge arrow chip */
  if (E.h) ob.push([E.h.x - 9, E.h.y - 9, E.h.x + 9, E.h.y + 9]); /* LBL_HOLE: the chip keeps off the hole too */
  const tagW = E.tagW, Wc = E.Wc, hudY = E.hudY; if (tagW) ob.push([x0 + 17, y0 - 26, x0 + 17 + tagW, y0 - 1]); /* the lie tag on the pill's top left */
  const bad = (x, y) => { let a = (x < 2 ? 2 - x : 0) + (x + CW > Wc - 2 ? x + CW - Wc + 2 : 0) + (y < hudY ? hudY - y : 0); for (const o of ob) { const w = Math.min(x + CW + 3, o[2]) - Math.max(x - 3, o[0]), h = Math.min(y + CH + 3, o[3]) - Math.max(y - 3, o[1]); if (w > 0 && h > 0) a += w * h; } return a; }; /* overlap area with the obstacles, plus how far it pokes off screen or up under the HUD */
  const xr = x0 + PW - 15 - CW, yb = y0 + PH + 16 - CH, cand = [['', xr, yb], ['eL', x0 + 15, yb], ['eT', xr, y0 - 16], ['eS', E.lft ? x0 - 3 - CW : x0 + PW + 3, y0 + (PH - CH) / 2]]; /* under the right end (home), under the left end, above the right end, beside the pill's outer end */
  let best = Infinity; for (const [k, x, y] of cand) { const a = bad(x, y); if (a < best) { best = a; c = k; } if (!a) break; } return c; } /* the first clear spot, else the least covered one */
const ELEV_RO = true; /* dc616 (Neil: aim drag): when the yardage (or the pin label) changed, placeElevChip read the pill's, the chip's and the pin label's sizes straight after the new text was set, so the browser had to lay the page out there and then, mid-frame (a forced layout, ~5 ms at 4x CPU, on every new number while dragging the target). It now waits for the layout the browser does anyway before painting this frame: a ResizeObserver callback (it runs after that layout and before the paint, every time the pill is newly observed) reads the very same sizes (offsetWidth/Height, now free) and works out the spot from the inputs saved at the moment the old code would have read them, so the same frame is painted with the same spot. If that callback never came (the pill not drawn), the next frame reads them the old way. false = as v616 */
const ELEVQ = { p: null, ro: null }; /* ELEV_RO: the frame's saved inputs while a measure is pending */
function elevLater(key, lp, mp) { if (!ELEVQ.ro) { if (typeof ResizeObserver !== 'function') return false; ELEVQ.ro = new ResizeObserver(elevLate); }
  if (ELEVQ.p) { ELEVQ.p = null; ELEVQ.ro.disconnect(); return false; } /* the last one never came: measure now, as before */
  ELEVQ.p = { t: last, key, lx: lp.x, ly: lp.y, mx: mp.x, my: mp.y, E: elevNow(OV.pq) }; ELEVQ.ro.observe(OV.pill); return true; }
function elevLate() { const P = ELEVQ.p; ELEVQ.ro.disconnect(); if (!P || P.t !== last) return; /* (only within the frame that asked) */ ELEVQ.p = null; const ch = OV.elev; /* (after layout: these reads cost nothing) */
  OV.ek = P.key; OV.pw = OV.pill.offsetWidth; OV.ph = OV.pill.offsetHeight; OV.cw = ch.offsetWidth; OV.ch = ch.offsetHeight; OV.nw = OV.pinTxt.offsetWidth; OV.nh = OV.pinTxt.offsetHeight;
  const c = elevPick(P.lx, P.ly, P.mx, P.my, P.E); if (c !== OV.ep) { for (const k of ['eL', 'eT', 'eS']) OV.lbl.classList.toggle(k, c === k); OV.ep = c; } }
/* ---- aim interaction ---- */
__SP.raycaster = () => (new THREE.Raycaster());
__SP.groundPlane = () => (new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
__SP._hit = () => (new THREE.Vector3());
function groundAt(cx, cy) { const r = RECT.canvas; raycaster.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: -((cy - r.top) / r.height) * 2 + 1 }, camera);
  if (AUGD) { /* Augusta's hills: march down the ray to where it first meets the ground, then home in on it */
    const o = raycaster.ray.origin, d = raycaster.ray.direction, above = t => o.y + d.y * t > groundHW(o.x + d.x * t, o.z + d.z * t); let t0 = 0, t1 = 0;
    for (let k = 0; ; k++) { t1 = t0 + Math.max(.6, t0 * .025); if (!above(t1)) break; t0 = t1; if (t1 > 2400 || k > 600) return null; }
    for (let k = 0; k < 22; k++) { const m = (t0 + t1) / 2; if (above(m)) t0 = m; else t1 = m; } return { u: o.x + d.x * t1, v: -(o.z + d.z * t1) }; }
  let h = TERRAIN_BASE; for (let i = 0; i < 3; i++) { groundPlane.constant = -h; if (!raycaster.ray.intersectPlane(groundPlane, _hit)) return null; h = groundHW(_hit.x, _hit.z); } return { u: _hit.x, v: -_hit.z }; }
let aimDrag = null, tap = null;
const AIM_STILL = { after: 600, tap: 300, putt: .5, other: -.17 }; /* AIM_STILL (v3.09, Neil 26 Dec): see tools/patches/v3_09_aim_still.py. after: ms after a skip tap in which a touch does not aim; tap: a touch lifted within this many ms without moving is a tap; putt / other: the cosine of the angle off the current line past which a shot's first tap is ignored (60 / 100 degrees). null = as v3.08 */
const AIM_BACK = { near: 30, pad: 22, putt: 0, other: -.5, band: 110 }; /* AIM_BACK (v3.61, Neil 28 Dec 19:02; tools/patches/v3_61_aim_back.py): in the overhead view a touch on / just above the control strip never aims (near px above its top, pad px round a control), nor one pointing behind the ball: on a putt past 90 degrees off the line (cosine putt), on other shots past 120 (cosine other) when it starts within band px above the strip. null = as v3.60 */
function aimBack(x, y) { /* AIM_BACK: 1 = a missed grab at the controls, 2 = points backwards, 0 = aim as usual */ if (!AIM_BACK) return 0; const T = RECT.ctrlT || 1e9; if (y > T - AIM_BACK.near || (RECT.ctrls || []).some(r => r.height > 0 && x > r.left - AIM_BACK.pad && x < r.right + AIM_BACK.pad && y > r.top - AIM_BACK.pad && y < r.bottom + AIM_BACK.pad)) return 1; const g = groundAt(x, y); if (!g) return 0; const du = g.u - G.ball.u, dv = g.v - G.ball.v, L = Math.hypot(du, dv); if (L < .5) return 0; const c = (du * G.dir.u + dv * G.dir.v) / L; return G.mode === 'putt' ? (c < AIM_BACK.putt ? 2 : 0) : (c < AIM_BACK.other && y > T - AIM_BACK.band ? 2 : 0); }
const AIM1 = { k: '', ff: 0, ig: [], bk: [0, 0, 0] }; /* (k: the shot whose first touch has been had; for ?prof: skips, and the taps ignored) */
function aimStillOn() { return !!AIM_STILL && CID !== 'tut' && !G.drop; }
function aimOff(x, y) { /* AIM_STILL 2: does a tap here point way off the current line? */ const g = groundAt(x, y); if (!g) return null; const du = g.u - G.ball.u, dv = g.v - G.ball.v, L = Math.hypot(du, dv); if (L < 1) return null; const c = (du * G.dir.u + dv * G.dir.v) / L; return c < (G.mode === 'putt' ? AIM_STILL.putt : AIM_STILL.other) ? Math.round(Math.acos(clamp(c, -1, 1)) * 180 / Math.PI) : null; }
// drag the target (or a penalty drop) toward a screen edge and the view slides along with you
const EDGE = { kind: null, x: 0, y: 0 };
function edgePanStep(dt) {
  if (!EDGE.kind) return; if (G.view !== 'aim' || G.aimT < .9 || (EDGE.kind === 'target' && aimDrag !== 'target') || (EDGE.kind === 'drop' && !G.drop)) { EDGE.kind = null; return; }
  const r = RECT.canvas, m = 64, top = (RECT.hudB || r.top + 140) + 6, bot = EDGE.kind === 'drop' ? $('#dropUI').getBoundingClientRect().top - 6 : (RECT.ctrlT || r.bottom) - 6, x = EDGE.x, y = EDGE.y;
  const vx = x < r.left + m ? -(r.left + m - x) / m : x > r.right - m ? (x - (r.right - m)) / m : 0, vy = y < top + m ? -(top + m - y) / m : y > bot - m ? (y - (bot - m)) / m : 0;
  if (!vx && !vy) return;
  const sp = 140 * Math.min(dt, 1 / 30), g0 = groundAt(x, y), g1 = groundAt(x + clamp(vx, -1, 1) * sp, y + clamp(vy, -1, 1) * sp); /* scaled to the ground under the finger, so it slides at a steady on-screen speed */ if (!g0 || !g1) return;
  const A = aimPose(); A.pan.x += g1.u - g0.u; A.pan.z -= g1.v - g0.v; clampPan(A);
  if (EDGE.kind === 'target') dragTarget({ clientX: x, clientY: y }); else DROP.dragTo(x, y); // keep it under the finger as the ground slides
}
const AIM_PIN_SNAP = 0; /* v903 (Neil 12 Dec: "when you drag near the pin it snaps on it. I don't like that"): the aim ring stays under the finger near the pin. 4.5 (yd, full shots) = as v902 */
function dragTarget(e) {
  if (AIM_NOSYNC && CJ.g && !e.g) { const q = groundAt(e.clientX, e.clientY); if (q) AIMQ.g = q; AIMQ.rush = true; return; } /* AIM_NOSYNC: the set-up is still running: hold the drag (the latest wins), applied in caddieDone */
  caddieSync();
  if (!G.aimUsed) { G.aimUsed = true; store.set('aimUsed', true); }
  const g = e.g || groundAt(e.clientX, e.clientY); if (!g) return; /* (AIM_NOSYNC: e.g, a held drag's point) */
  let du = g.u - G.ball.u, dv = g.v - G.ball.v;
  const snap = ['putt', 'pitch', 'flop', 'sand'].includes(G.mode) ? 0 : AIM_PIN_SNAP; // short game: aim exactly where you drag // putts read the break: aim anywhere, only a tiny snap onto the cup
  if (Math.hypot(g.u - PIN.u, g.v - PIN.v) < snap) { du = PIN.u - G.ball.u; dv = PIN.v - G.ball.v; }
  const L = Math.hypot(du, dv); if (L < 1) return;
  G.dir = { u: du / L, v: dv / L }; if (G.mode === 'putt') { G.D = clamp(L, .5, 60); G.puttMax = G.Feff = G.D / PUTT_AT; updateShape(); tracerDirty = true; return; }
  const nd = clamp(L, dmin(), dmax());
  if ((nd === dmax() || nd === dmin()) && Math.round(nd) !== Math.round(G.D)) buzz(5);
  G.D = nd; updateShape(); tracerDirty = true;
}
function dragMid(e) {
  const g = groundAt(e.clientX, e.clientY); if (!g) return; const r = right(G.dir);
  const mU = G.ball.u + G.dir.u * G.D * .5, mV = G.ball.v + G.dir.v * G.D * .5;
  const off = (g.u - mU) * r.u + (g.v - mV) * r.v; // ring sits on the combined curve; the aim part is what's left after strike spin
  const [lo, hi, c0] = curveLimits(); let c = clamp(-off / (G.bowPerC || G.D * .09) + G.spinX * .8, lo, hi); if (Math.abs(c - c0) < .07) c = c0; else if (Math.abs(c) < .07) c = 0; // snaps to their natural shape (or dead straight)
  G.curve = c; updateShape(); tracerDirty = true;
}
__SP.ptrs = () => (new Map());
let pinch = null, pend = null, midStart = null;
// a second finger anywhere (course or curve handle) = pinch: undo what the first finger just did to the aim/curve
function startPinch() {
  const now = performance.now();
  if (pend && now - pend.t < 320) { G.dir = pend.dir; G.D = pend.D; updateShape(); tracerDirty = true; }
  clearTimeout(pend && pend.to); pend = null;
  if (aimDrag === 'mid' && midStart && now - midStart.t < 650) { G.curve = midStart.curve; updateShape(); tracerDirty = true; }
  $('#mid').classList.remove('grab'); midStart = null;
  const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; aimDrag = 'pinch';
}
// aim view: a second finger landing anywhere that isn't a button (an overlay card, the curve handle…) still starts a pinch
__SP.$df62715e = () => { app.addEventListener('pointerdown', e => {
  if (G.view !== 'aim' || G.aimT <= .9 || ptrs.has(e.pointerId) || ptrs.size < 1 || e.target.closest('button')) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
  e.stopPropagation(); startPinch();
}, true);
};
// tapping anywhere off the result card = its main button (Play on / Drop / Play again)
__SP.$669657d1 = () => { app.addEventListener('pointerdown', e => {
  if (G.preview && !G.preview.cancel && !e.target.closest('#result')) G.preview.cancel = true; // tap during the post-shot green look: straight back to the shot view
  const r = $('#result'); if (r.hidden || e.target.closest('#result') || e.target.closest('.sheet') || e.target.closest('#scrim')) return;
  const go = r.querySelector('#resBtns .btn.go'); if (!go || r.classList.contains('final')) return; e.stopPropagation(); e.preventDefault(); go.click(); /* the end-of-hole card waits for a real button */
}, true);
};
// hold anywhere while the ball is moving = 3× fast-forward
const FLY_FF = true; /* Neil 17 Nov 17:20 (v418): hold anywhere during the hole's fly-over = 3x fast-forward too, like a ball in flight (same 3x badge). Just a time scale on the fly-over: no extra work. false = holding does nothing in the fly-over (v417) */
__SP.$bef1e2b3 = () => { app.addEventListener('pointerdown', e => { if (G.view === 'flight' || (FLY_FF && FLY.on && !(e.target && e.target.closest && e.target.closest('button, .fskip, #flyUI a')))) { G.ff = true; if (!store.get('ffUsed', false)) store.set('ffUsed', true); $('#ffTip').classList.remove('on'); } });
};
// "hold to fast-forward" tip: 2 s into a flight, at most twice ever, never once you've used it
function ffTipMaybe() { if (store.get('ffUsed', false)) return; const n = store.get('ffTips', 0); if (n >= 2) return;
  clearTimeout(G.ffTipTO); G.ffTipTO = setTimeout(() => { if (G.view !== 'flight' || G.ff || store.get('ffUsed', false)) return; store.set('ffTips', n + 1); const t = $('#ffTip'); t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600); }, 2000); }
__SP.$bd96ba72 = () => { window.addEventListener('pointercancel', () => { G.ff = false; });
};
const FF_LOW = true;
/* Neil (11-18 07:34): "3x button is too high. Let's lower it": the 3x badge sits 40% down the screen instead of 150 px from the top. false = as v431 */ __SP.$cccbfbd8 = () => { try { if (FF_LOW) document.documentElement.style.setProperty('--ffTop', '38vh'); } catch (e) {}
};
const FF_UNSTICK = true; /* Neil (11-17 21:37): "Now sometimes 3x stays on the screen": a release some control kept to itself (the golfer's face stops its pointerup) or one lost to an app switch left G.ff on, so the 3x badge stayed and the next flight or fly-over ran fast with no finger down. Fingers are now counted at the window before anything else sees them; with none down, fast-forward is off. false = as v427 */
__SP.FFP = () => (new Set());
__SP.$09b2a9ee = () => { window.addEventListener('pointerdown', e => FFP.add(e.pointerId), true);
};
__SP.$9e80dd1e = () => { window.addEventListener('pointerup', e => FFP.delete(e.pointerId), true);
};
__SP.$a9e0f272 = () => { window.addEventListener('pointercancel', e => FFP.delete(e.pointerId), true);
};
__SP.$2297283b = () => { window.addEventListener('blur', () => FFP.clear());
};
__SP.$010b6777 = () => { ['touchstart', 'touchend', 'touchcancel'].forEach(k => window.addEventListener(k, e => { if (!e.touches.length) FFP.clear(); }, { capture: true, passive: true }));
};
/* (iOS: a touch taken over by a system gesture can end with no pointerup or pointercancel at all; the touch list is the truth: no touches, no fingers down) */ __SP.$442114dc = () => { document.addEventListener('visibilitychange', () => { if (document.hidden) FFP.clear(); });
};
__SP.$80fa4d13 = () => { canvas.addEventListener('pointerdown', e => {
  if (!$('#result').hidden) return;
  if (MP_GLIDE_HOLD && app.classList.contains('mp') && G.view === 'swing' && G.aimGoal === 0 && G.camTween && G.camTween.t < 1) return; /* MP_GLIDE_HOLD (Neil 11-27 22:43: 'no skipping the glide at all in multiplayer for now'): in a multiplayer round a tap during the camera's glide does nothing (no skip, and no aim view opened mid-glide); tap again once it has landed */
  if (SKIP_NOT_AIM && G.view === 'swing' && G.aimGoal === 0) { const now = performance.now(); if (G.preview) { if (!G.preview.cancel) G.preview.cancel = true; G.skipT = now; return; } if (now - (G.skipT || 0) < SKIP_NOT_AIM.after || now - (G.camEndT || 0) < SKIP_NOT_AIM.grace) return; } /* SKIP_NOT_AIM */
  if (G.view === 'swing' && G.aimGoal === 0 && camFF()) { G.skipT = performance.now(); if (window.__mpCamFF) window.__mpCamFF(); return; } /* TAP_FF (MP_TAP_FF: the hitter's skip goes to everyone) */
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (G.view === 'swing' && G.aimGoal === 0) { // any touch on the course = aim mode, but never from the control strip at the bottom
    if (e.clientY > (RECT.ctrlT || 1e9) - 16 || (RECT.ctrls || []).some(r => e.clientX > r.left - 22 && e.clientX < r.right + 22 && e.clientY > r.top - 22 && e.clientY < r.bottom + 22)) { ptrs.delete(e.pointerId); return; } // the whole control strip (and near-misses) never opens aim view
    tap = null; audioInit(); { const g = groundAt(e.clientX, e.clientY); if (g) { const du = g.u - G.ball.u, dv = g.v - G.ball.v, L = Math.hypot(du, dv); const tu = G.ball.u + G.dir.u * G.D, tv = G.ball.v + G.dir.v * G.D, off = Math.hypot(g.u - tu, g.v - tv); if (TAP_REAIM !== false && L > 3 && (du * G.dir.u + dv * G.dir.v) / L > .35 && off > Math.max(6, G.D * (TAP_REAIM || .18)) && !(TUT_AIM_KEEP && TUT_ON && CID === 'tut')) dragTarget(e); } } /* the tap that opens aim view only re-aims when it lands somewhere clearly away from the current target (ahead of the ball): a tap on or near the usual spot just opens aim view (Neil) */ enterAim(); ptrs.clear(); return; }
  if (aimStillOn() && G.view === 'aim') { const now = performance.now(); /* AIM_STILL 1: the camera still moving: the touch plays the move out and does nothing else; nor does one just after such a skip */
    if (G.camTween && G.camTween.t < 1) { if (!(MP_GLIDE_HOLD && app.classList.contains('mp'))) camFF(); G.skipT = now; AIM1.ff++; ptrs.delete(e.pointerId); return; }
    if (now - (G.skipT || 0) < AIM_STILL.after) { ptrs.delete(e.pointerId); return; } }
  if (G.view === 'aim' && G.aimT > .9) {
    if (AIM_BACK && ptrs.size === 1) { const bk = aimBack(e.clientX, e.clientY); if (bk) { AIM1.bk[bk]++; ptrs.delete(e.pointerId); return; } } /* AIM_BACK (v3.61): a missed grab at the controls, or a touch pointing backwards, does not aim */
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (ptrs.size >= 2) { startPinch(); return; }
    // first finger: hold off ~70ms (or until it really moves) in case a second finger is on its way
    audioInit(); aimDrag = 'pending';
    pend = { t: performance.now(), x: e.clientX, y: e.clientY, last: { clientX: e.clientX, clientY: e.clientY }, dir: { ...G.dir }, D: G.D };
    if (aimStillOn()) { const k = CID + '|' + HOLE_N + '|' + G.stroke + '|' + G.mode + '|' + G.ball.u.toFixed(2) + ',' + G.ball.v.toFixed(2); if (AIM1.k !== k) { AIM1.k = k; pend.off = aimOff(e.clientX, e.clientY); } } /* AIM_STILL 2: this shot's first touch: is it way off the line? (pend.off: its angle) */
    pend.to = setTimeout(() => { if (aimDrag === 'pending' && ptrs.size === 1) { if (pend.off != null) { pend.to = setTimeout(() => { if (aimDrag === 'pending' && ptrs.size === 1) { aimDrag = 'target'; dragTarget(pend.last); } }, AIM_STILL.tap - 70); return; } /* AIM_STILL 2: way off the line: only a held press or a drag places it */ aimDrag = 'target'; dragTarget(pend.last); } }, 70);
  }
});
};
__SP.$ddcdafe5 = () => { canvas.addEventListener('wheel', e => { if (G.view !== 'aim' || G.aimT < .9) return; e.preventDefault(); zoomAim(Math.exp(e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
};
function pinchMove(e) {
  if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (aimDrag !== 'pinch' || ptrs.size < 2) return;
  const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  // two-finger drag: keep the patch of course under your fingers stuck to them
  if (pinch.mx != null) { const g0 = groundAt(pinch.mx, pinch.my), g1 = groundAt(mx, my); if (g0 && g1) { const A = aimPose(); A.pan.x -= g1.u - g0.u; A.pan.z += g1.v - g0.v; clampPan(A); } }
  zoomAim(pinch.d / d, mx, my); pinch.d = d; pinch.mx = mx; pinch.my = my;
}
const dropPtr = e => { ptrs.delete(e.pointerId); if (aimDrag === 'pinch' && ptrs.size < 2) aimDrag = 'pinchEnd'; };
__SP.$b1009bb0 = () => { window.addEventListener('pointercancel', dropPtr);
};
__SP.$0d782faa = () => { $('#mid').addEventListener('pointerdown', e => { if (G.view !== 'aim') return; e.stopPropagation(); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { $('#mid').setPointerCapture(e.pointerId); } catch (err) {}
  if (ptrs.size >= 2) { startPinch(); return; }
  aimDrag = 'mid'; midStart = { t: performance.now(), curve: G.curve }; midStart.id = e.pointerId; $('#mid').classList.add('grab'); buzz(6); });
};
__SP.$c7213e9d = () => { window.addEventListener('pointermove', e => { pinchMove(e);
  if (aimDrag === 'pending' && pend) { pend.last = { clientX: e.clientX, clientY: e.clientY }; if (Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 8 && performance.now() - pend.t > 40) { clearTimeout(pend.to); aimDrag = 'target'; } }
  if (aimDrag === 'target') { EDGE.kind = 'target'; EDGE.x = e.clientX; EDGE.y = e.clientY; } else if (EDGE.kind === 'target') EDGE.kind = null;
  if (aimDrag === 'target') dragTarget(e); else if (aimDrag === 'mid' && (!midStart || midStart.id === e.pointerId)) dragMid(e); });
};
__SP.$3b377edd = () => { window.addEventListener('pointerup', e => {
  G.ff = false;
  dropPtr(e); $('#mid').classList.remove('grab');
  if (AUTO_PUNCH && (aimDrag === 'target' || (aimDrag === 'pending' && pend)) && ptrs.size === 0) setTimeout(autoPunchDrag, 0); /* AUTO_PUNCH: once the target is let go */
  if (aimDrag === 'pending' && pend) { clearTimeout(pend.to); if (ptrs.size === 0) { if (pend.off != null) { if (AIM1.ig.length < 20) AIM1.ig.push(CID + ' ' + HOLE_N + ' ' + G.mode + ' ' + pend.off + ' deg'); } /* AIM_STILL 2: the shot's first tap, way off the line: ignored */ else dragTarget(pend.last); aimDrag = null; } return; } // quick tap still places the target
  if (aimDrag) { if (aimDrag !== 'pinchEnd' || ptrs.size === 0) aimDrag = null; return; }
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && performance.now() - tap.t < 500) { audioInit(); enterAim(); }
  tap = null;
});
};
/* ================= STAMP / SOUND ================= */
let stampTO;
const FWY_MOOD = true; /* ROLLBACK: false -> as v353. Neil (18:17): "Your user shouldn't be happy to be in the fairway if they missed the green in regulation". With it on, a shot aimed at the green (the aim point on the green or within 12 yds of the pin) on the green-in-regulation stroke or later (stroke >= par - 2: the par 3 tee shot, a par 4's second, a par 5's third, any later one) that finishes on the fairway gets a flat 'short' / 'long' / 'missed it' line and a neutral face. The tee shot on a par 4 or 5, going for a par 5 in two, and a lay-up still get the happy fairway line */
__SP.$9f95f7a6 = () => { VOICE.neil.shortWarn = ['Careful, if it comes out short it\'ll catch the branches.', 'Watch the branches if it comes out short.', 'If it comes out short, it finds the branches. Careful.'];
}; /* CADDIE_SHORT_WARN: everyone falls back to these */
__SP.$36aa4503 = () => { VOICE.neil.autoPunch = ['Trees in the way. Punch it under.', 'Keep it low. Punch.', 'Branches. Punch it under them.'];
}; /* AUTO_PUNCH: everyone falls back to these */
__SP.$26f5ceda = () => { VOICE.neil.fwyShort = ['Short. Fairway, not the green.', 'Came up short of the green.', 'Needed a bit more.'];
};
__SP.$8d4ae40d = () => { VOICE.neil.fwyLong = ['Through the green. Hmm.', 'Flew the green.', 'Too much club.'];
};
__SP.$e335f032 = () => { VOICE.neil.fwyMissed = ['Missed the green.', 'Fairway. Not where I was aiming.'];
}; /* FWY_MOOD: everyone falls back to these */
function fwyMiss(at) { /* FWY_MOOD: the line key when this fairway finish missed the green it was going for, else null */
  const P = G.prev; if (!P || !P.dir || G.stroke < HOLE.par - 2) return null;
  const tu = P.u + P.dir.u * P.D, tv = P.v + P.dir.v * P.D; if (Math.hypot(tu - PIN.u, tv - PIN.v) > 12 && lieAt(tu, tv) !== 'green') return null; /* a lay-up: the fairway is the plan */
  const along = (at.u - PIN.u) * P.dir.u + (at.v - PIN.v) * P.dir.v; return along < -6 ? 'fwyShort' : along > 6 ? 'fwyLong' : 'fwyMissed'; }
const BV_LAZY = { first: 30, every: 30 }, BVL = { k: '', n: 0 }; /* BV_LAZY (tablet perf, 24 Dec: in the aim and putt views bvAlign measured two boxes every frame, after the frame's own style writes: a forced layout a frame, 1.8-2.5 ms of ~11 at 4x CPU): the Ball view button's shift is measured on each of the first frames after the view opens, the screen's size, the hand or the shot mode changes, then once every `every` frames. The same shift. null = every frame, as v2.54 */
function bvDue() { const a = RECT.app, k = (a ? a.width + 'x' + a.height : '') + (G.lefty ? 'L' : 'R') + G.mode; if (k !== BVL.k) { BVL.k = k; BVL.n = 0; } return BVL.n++ < BV_LAZY.first || BVL.n % BV_LAZY.every === 0; }
const BV_ALIGN = true; /* v0.48 (Neil 15 Dec: "strike control is a little right of ball view, lets have them all line up"): the Ball view button is shifted to share the strike ball's centre line; false = as v0.47 */
function bvAlign(b) { const s = document.getElementById('strike'); if (!s || !b) return; const sr = s.getBoundingClientRect(); if (!sr.width) return; const br = b.getBoundingClientRect(); if (!br.width) return;
  const dx = Math.round((sr.left + sr.width / 2) - (br.left + br.width / 2) + (b._bvdx || 0)); if (dx !== (b._bvdx || 0)) { b._bvdx = dx; b.style.translate = dx ? dx + 'px 0' : ''; } } /* (its transform only moves it up and down, so the centres compare as drawn; 'translate' sits outside its scale) */
const PC_NO_GREEN = true; /* v0.43 (Neil 15 Dec: "When pin cam shows up and we say Dart we don't need to also say GREEN! in yellow"): no ON THE GREEN stamp after the pin cam's sticker; false = as v0.42 */
const PC_GIMME_WAIT = 150; /* v0.65 (Neil 15 Dec: "When pin cam plays. Let's wait 150ms longer before we show post hole modal (when next one is a gimmie)"): ms more before the hole card after a pin cam shot that leaves a gimme; 0 = as v0.63 */
const pcGimmeEnd = S => !!(S && S.end && !S.holed && S.endLie === 'green' && Math.hypot(PIN.u - S.end.u, PIN.v - S.end.v) * 3 < 4.5); /* (finishShot's own gimme test: reads 4 ft or less on the green) */
const CARD_NO_LIE = true; /* v0.86 (Neil 15 Dec: "we don't need to show where the ball is ... Remove that title"): the post-shot card has no lie title (a holed shot keeps its score word); its Shot · shape · club line is bold and a touch bigger; false = as v0.85 */
function kickLine(S) { if (!KICK_LINE || !S || S.putt || !S.rd || !S.land || !S.end) return undefined; const x = (S.end.u - S.land.u) * S.rd.v - (S.end.v - S.land.v) * S.rd.u; return Math.abs(x) > KICK_LINE.yd ? t => !KICK_LINE.no.test(t) : undefined; } /* v1.86 KICK_LINE: the lines that still fit a ball that kicked sideways after landing (undefined: all of them) */
function callLie(S, L, at) { /* the caddie's call and the big stamp for where the ball is */
  const pinD = Math.hypot(PIN.u - at.u, PIN.v - at.v);
  const rv = L === 'water' && ravAt(at.u, at.v), rl = rv && ravLines(at.u, at.v); /* Hunt 9's ravine / bluff (H9_HAZARD) */
  if (rv) AV.say(rl[Math.floor(Math.random() * rl.length)], { mood: 'sad', force: true });
  else if (L === 'water') AV.say(HAZ_WORDS && hazKind(at.u, at.v) === 'marsh' ? HAZ_K.lines.marsh[Math.floor(Math.random() * HAZ_K.lines.marsh.length)] : line('water'), { mood: 'sad', force: true }); /* (HAZ_WORDS: a marsh) */
  else if (L === 'trees') AV.say(line('trees'), { mood: 'oops', force: true });
  else if (L === 'sand') AV.say(line('sand'), { mood: 'sad', force: true });
  else if (GREEN_READ && L === 'green' && !(pinD * 3 < 4.5 && onPace(1))) AV.say('', { mood: onPace(1) ? 'happy' : 'neutral' }); /* GREEN_READ: the putt's read is next */
  else if (L === 'green') { AV.say(line(pinD < 4 ? 'stiff' : 'green', LINES2 ? s => pinD < 1.2 || !/tap-in|kick-in|basically in|almost in|even i can/i.test(s) : undefined), { mood: 'happy', force: true }); G.greenSaid = G.stroke; } /* (GREEN_ONE_LINE: remembered) */
  else if (CADDIE_LINES && L === 'fringe') AV.say(line('fringe'), { mood: onPace(1) ? 'happy' : 'neutral', force: true });
  else if ((CADDIE_LINES && (L === 'ob' || L === 'pine' || L === 'deep')) || (FESCUE && L === 'fescue')) AV.say(line(L), { mood: 'sad', force: true }); /* CADDIE_LINES: each gets its own call (they all used to say a rough line) */
  else if (FWY_MOOD && L === 'fairway' && fwyMiss(at)) AV.say(line(fwyMiss(at)), { mood: 'neutral', force: true }); /* FWY_MOOD: went for the green in regulation and finished on the fairway: no celebrating */
  else if (L === 'fairway' && !onPace(3)) AV.say('', { mood: 'neutral' }); /* ON_PACE */
  else if (L === 'fairway' || L === 'fringe') { let k = S.tq === 'perfect' ? 'pured' : 'fairway'; const kl = kickLine(S), ft = fits2(L === 'fairway' ? at : null), ok = kl && ft ? s => kl(s) && ft(s) : kl || ft; if (ok && k === 'pured' && !(VOICE[G.who] && VOICE[G.who].pured || VOICE.neil.pured).some(ok)) k = 'fairway'; AV.say(line(k, ok), { mood: 'happy', force: true }); } /* v1.86 KICK_LINE */
  else AV.say(line('rough'), { mood: 'sad', force: true });
  if (L === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.mode)) return; /* a short-game shot that finds the green needs no stamp */
  if (PC_NO_GREEN && L === 'green' && S.pc && S.pc.word && S.pc.landed) return; /* (v0.45: also when fast-forwarded: the sticker still shows) */ /* PC_NO_GREEN: the pin cam already said Dart! (or Stuffed! / Kick in!) */
  showStamp(rv ? ravWord(at.u, at.v) : L === 'water' ? hzSplash(at.u, at.v) : L === 'trees' ? 'TIMBER!' : (LIES[L] ? LIES[L].name : L).toUpperCase() + '!', '');
}
function showStamp(big, small) { const s = $('#stamp'); s.innerHTML = big + (small ? `<small>${small}</small>` : ''); const on = s.classList.contains('go') || performance.now() - (s._off || 0) < 50; s.classList.remove('go'); if (on || !LAY_LEAN) restyle(s); /* (LAY_LEAN: not up: nothing to restart) */ s.classList.add('go'); clearTimeout(stampTO); stampTO = setTimeout(() => { s.classList.remove('go'); s._off = performance.now(); }, 1600); }
/* ================= SOUND (Neil 16 Nov: "bring sounds back, but just when you hit the ball or when it lands, and some subtle nature bird sounds ... more like real golf") =================
   Everything is synthesized in Web Audio (no files): each sound is a handful of short-lived oscillators and filtered noise bursts scheduled on the audio clock,
   built when it plays and left for the GC once it stops. No per-frame work: birds are a setTimeout every few seconds. The old cartoon pops/ticks/whooshes stay silent. */
const SOUND = true;
const SND_WARM = { delay: 400 }; /* SND_WARM (perf agent, Neil 11 Dec 'the first sound might cause a stutter': the first strike's script was 24 ms in the launch frame on a cold page, later ones 5-10): delay ms after the audio context is made, in an idle moment, a driver, an iron, a putt and two landings are built once into a gain that goes nowhere (silent, nothing reaches the speakers), so the first real strike doesn't pay for its graph's first build. null = as before */
const AUDIO_PREWARM = { delay: 1500 }; /* Neil 8 Dec ('Fixable?'): the audio context, bus and noise are made in an idle moment delay ms after the start-up cover lifts, not inside the session's first tap (82 ms at 4x CPU for the browser's first context); the first tap only unlocks (iOS silent sample, resume) and starts the bird timers. Nothing plays before it. null = as v871 */ /* undo switch: false = silent, exactly as v356 */
const SND_STRIKE = true; /* undo switch: the club hitting the ball (by club, contact, power and lie) */
const SND_LAND = true; /* undo switch: landing, bounces, trees, water, cart path, the cup */
const SND_BIRDS = true; /* undo switch: sparse, quiet bird calls while playing a hole (never on the home screen) */
const SND_BIRDS_MORE = true; /* undo switch (Neil 16 Nov: "a few more bird sounds"): song sparrow, wood thrush, eastern towhee join the chickadee, trill, cardinal and robin. false = the first four only */
const SND_NATURE = true; /* undo switch (Neil 16 Nov: "naturey sounds that come in at random"): rare, quiet layers under the birds, each with its own switch below. false = birds only */
const SND_WIND = true, SND_LEAVES = true, SND_WOODPECKER = true, SND_CROW = true, SND_INSECTS = true; /* wind through the pines (on most of the game's wind gusts, plus now and then on its own), a rustle of leaves, a distant woodpecker, a far-off crow, faint cicadas or crickets */
const SND_PERFECT = true; /* undo switch (Neil 16 Nov): a PERFECT strike (the flame trail) gets a soft "fwoomp" and sparkle, and a fiery sizzle/crackle that follows the ball in the air, fading with the comet and cut at landing */
const BIRD_POOL = { n: 4, warm: true }; /* sd626 (Neil's 6x tablet profile: birdTick/natTick 1-17 ms): warm: a context's first sine oscillator (the first bird, or the first strike's tone) and its first sawtooth (the first crow) each build that wave's tables there and then, 7-9 ms at 6x CPU apiece; one of each is now made (never started) in idle time after the sound starts, so the tables are ready (the very same tables: the context keeps one per wave). n: the birds' and the quiet nature layers' stateless nodes (each sound's level gain and panner, and the gain its envelope is drawn on) are made once, n chains, in idle time after the sound starts, and reused once a chain has gone silent; only the oscillators and noise sources (one-shot by the spec) and the filters and delay (they hold state) are still made per call. Same nodes in the same order, the same values and the same automation: the same samples (an OfflineAudioContext render, pool vs none). No chain free (or no StereoPanner, or a sound with no pan): made fresh as before. null = as v636 */
const SND_TOGGLE = true; /* undo switch: the speaker buttons (home screen top-right, beside full screen; and in the in-game Home dialog). Remembered; default on */
const WIND_SOFT = { lvl: .032, air: .05, idle: true }; /* sound_v1 (Neil 11 Dec, "I don't love the wind one... a bit loud relatively"): the gust through the pines redone. It was white-ish hiss (flat from 500 Hz to 8 kHz) in 0.4 s steps; now the noise goes through two low-passes (energy under ~1 kHz, the cutoff opening with the gust, a soft resonance for a voice), the 2-3 kHz needle hiss is only a faint air at the gust's peak, and the swell and ease are smooth (raised cosine plus two slow sways). Tied to the wind: level (lvl at 16 mph, about half at 2 mph), brightness and how often a gust is heard (30% to 75% of the game's gusts) follow the hole's mph; the occasional gust on its own uses the current mph and none under 3 mph. Not heard while the ball is in the air. idle: built in an idle moment, not in the frame. null = as v875 */
const LEAVES_SOFT = { g: .65, f0: 2800, f1: 4200, q: .7 }; /* sound_v1: the leaf rustle (the commonest nature layer) at g x its level (about -4 dB), centred lower (f0-f1 Hz, was 3500-5000) and a little narrower (q, was .5): leaves, less static. null = as v875 */
const AMB_VOL = .75; /* v3.67 (Neil 28 Dec 22:08, "all non club sounds (birds wind etc) goes down 25%"; tools/patches/v3_67_ambience_quieter.py): the ambience channel's level when open (birds, nature layers, wind and gusts, gulls, squirrel, geese). The club's and the ball's sounds, the tick, stings and music are not on it. 1 / null = as v3.66 */
const BIRD_BAL = { chick: .85, trill: 1.6, sparrow: 1.25, towhee: 1.15 }; /* sound_v1: the seven birds evened out (one level each, measured: the trill was ~9 dB under the chickadee): each bird's level x this (the rest x1). null = as v875 */
const LAND_PHONE = { g: 1.1, f: 640 }; /* sound_v1: the soft landings (fairway, rough, green, fringe) are almost all under 300 Hz, which a phone speaker doesn't play (about -10 dB on a phone): each gets a short knock at about f Hz (g: its level) so the thud reads on a phone; headphones barely change. null = as v875 */
const SND_BAL = { putt: 1.4, sand: .72, water: .72, lip: 1.4 }; /* sound_v1: level fixes, each x this: the putter's tock (was under a distant bird), the bunker blast (was louder than a 7 iron), the water splash (the loudest landing by 7 dB) and the lip-out (12 dB under the cup). null = as v875 */
const HONK_NASAL = { f: 2300, g: .5 }; /* sound_v1: the goose honk gets a second, nasal formant (band at f Hz, level g) beside the 950 Hz one: more goose, less buzz. null = as v875 */
const SND_ROLL = false; /* sound_v1 PROPOSAL (off): a putt's soft roll on the green, a low rumble following the ball's speed until it stops or drops (scheduled once at the stroke, no per-frame work). true = on */
const SND_ZIP = true; /* (Neil 11 Dec 23:20: on) */ /* sound_v1 PROPOSAL (off): a full swing's ball leaving, a short airy "zip" falling away after the strike (good contact only; built a task after the strike, like the flame). true = on */
const DRIVER_V = 'c'; /* (Neil 11 Dec: 'c', and the woods follow it: WOOD_C) */ /* sound_v1_driver (Neil 11 Dec 22:30, "Let's refine the driver sound"): the driver's strike (club 0 only), three candidates: 'a' titanium ping (a crisp crack, then a bright ringing ~1.8 kHz hollow body with three overtones, a light thump, an air tail), 'b' hollow tonk (a lower ~1.3 kHz body on odd overtones, the "closed tube" hollow sound, noisy modes, a little more body), 'c' tour crack (a dry, broadband 2-3 kHz crack with a short ring and a 240 Hz punch, the longest air tail; the TV-broadcast sound). Each: perfect = the overtones tuned near-harmonic and ringing longer, a softer crack and a warmer body (sweeter, fuller, same level); toe/heel (low contact quality) = the body lower and damped, a sharp thin click on top, a hollow clunk, the top rolled off. null = as v875 */
const IRON_V = 'a'; /* (Neil 11 Dec: 'a', forged click) */ /* sound_v1_irons (Neil 11 Dec: the irons in the driver's C character, "crisp, dry, broadcast-real, phone-punchy"): three candidates for every iron and wedge strike (full, rough, bunker, chip, pitch, flop, blade, chunk): 'a' forged click (a tight 3.3 kHz click, a dense 2 kHz body, a light 250 Hz punch), 'b' compressed thwack (a broader 2.9 kHz crack and a 1.5 kHz pop driven hard into the soft clipper: the densest), 'c' broadcast crack (the driver C family: a broad 2.7 kHz crack, a short high tick, the 240 Hz punch and an 800 Hz body). Long irons brighter and thinner, wedges heavier with more turf; ball first, then the turf's thump and "chk"; perfect = a softer edge and a warm low-mid (fuller, same level). Bunker, chip and blade share one design (C-like) at each candidate's level. null = as v875 (with SND_BAL) */
const PUTT_V = 'c'; /* (Neil 11 Dec: 'c', broadcast tock) */ /* sound_v1_irons: three candidates for the putter's tock: 'a' insert (mellow ~1 kHz knock, soft noise, no top), 'b' milled (a touch crisper: 1.2 kHz knock, a 2 kHz face click, a faint tick), 'c' broadcast tock (the C family: a short 1.7 kHz click with a 1.05 kHz body and a 650 Hz body a phone plays). Pace sets level and brightness gently: a tap softer and duller, a lag firmer. null = as v875 (with SND_BAL) */
const MUSIC = { xfade: { out: 2.2, gap: 1.5, in: 2.4 } /* v998: menu track to menu track: out, the new one's silent wait, its fade in (s) */, v: .3, fade: 1.4, fadeGolf: 3.5, fadeIn: 3.5, /* (v940: 3.5 s, Neil 13 Dec) */ fadeBack: 1.5, duck: .3, rate: 32000, /* (v937, Neil 13 Dec: fadeGolf s out into a round, fadeIn s back from one; fadeBack s for a song back from sound-off or the app hidden) */ /* (v934: fade 1.4 s out into a round, a song fades back in over fadeIn s where it left off) */ /* v933 MUSIC (Neil 13 Dec): v the music's level under the game's sounds; fade s between tracks; duck the music's share under a sting; rate Hz the loops decode at; null = no music */
  T: { home: { k: 'song', gap: 1, v: 1 }, peach: { k: 'song', gap: 1.5, v: 1 }, bed: { k: 'loop', pre: .5, L: 34.180396, v: .6 }, coastal: { k: 'loop', pre: .5, L: 49.606083, v: .6 } /* SIX: Coastal Links (Neil's Suno track, 21 Dec) */ }, /* (bed: under the voices) */
  S: { payday: 1, board: 1, moneyleader: 1, seasonover: 1 } };
const MUS_SKIP_OFF = true; /* v1.52 (Neil 19 Dec, 'Do 1'): a sting the tour has switched off (window.__musOff, from season.js: payday while PAYDAY_STING is false) is neither fetched nor decoded; switched on again, it loads as before. false = as v1.51 */
const MUS_BED_WARM = true; /* v1.52 (Neil 19 Dec, 'Do 2'): the booth / interview bed (a loop) is decoded ahead on a tour screen whose button leads to a booth or the interview, so it starts as the booth opens (same fade, same loop); freed when the booth closes, as before, and the ahead copy when the screen goes elsewhere. false = as v1.51 (decoded when the booth opens) */
const MUS_FIX = true; /* audio_fix1: a song picked again while it fades out carries on where it is (it jumped back to its start); hidden / sound off: the music stops at once (a hidden page's timers wait on iOS); decoded music kept only while it can play. false = as v941 */
const SND_POOL = { n: { g: 32, s: 20, b: 22, o: 10, w: 3, p: 3 }, step: 8, gap: 40 }; /* audio_fix2: the strike / putt / landing sounds' nodes made ahead while you aim (n: how many of each: gains, noise sources, filters, oscillators, wave shapers, panners; step at a time, gap ms apart; never in the swing or the flight), so the release and the landing frame only connect and start them. The same nodes set the same way: the same sound. null = as v941 */
const MUS_NEED = true; /* MUS_NEED (Neil 23 Dec): MUSIC_PRE fetches only what this player can hear: nothing with the sound off, the tour's tracks once the tour has been opened here. false = everything, as v2.31 */
const MUS_EARLY = !/[?&]nomusearly\b/.test(location.search); /* v3.84 (Neil 29 Dec 15:18; tools/patches/v3_84_mus_early.py): the menu song downloaded from the intro's start, so a skip plays it at once. ?nomusearly = as v3.83 */
const MUSIC_PRE = { wait: 10000 }; /* v934 (Neil 13 Dec): the music downloaded in the background once the game has loaded and is idle (wait: ms after start-up before it's tried), so it works offline; false = only when its screen first opens */
const SND_TICK = { v: .45, gap: 28 };
const SND_TPTV = { v: .5 }; /* v1.12 (Neil 16 Dec: "can we play a small sting when it appears"): the TPTV ticker's sting (sound_v1_tptv B: a soft two-note chime); false = silent */ /* sound_v1_tick (v935, Neil 13 Dec: the wheel clicker on the golfer picker, a bit quieter than the audition page; v its level, gap the fewest ms between ticks; false = silent) */
const SND_SEA_QUIET = true; /* v0.53 (Neil 15 Dec, the interview test link: "It was birds and wind. But doesn't happen every time"): the course's ambience (birds, nature / wind, gusts, squirrel, geese) never plays while a tour screen (html.seaOpen, #season shown) or the menu is up, and what's already scheduled fades out (its own gain, amb). Strike, landing and music untouched. false = as v0.52 */
const SND_SQUIRREL = 'b'; /* (v878, Neil 11 Dec 23:59: B, the scamper) */ /* sound_v1_squirrel (Neil 11 Dec 23:17, "a squirrel sound that plays sometimes when a squirrel is close"; an exception to the strike / landing / birds rule, like the goose honk): 'a' a chattering scold ("chk-chk-chk-chrrr"), 'b' the scamper (a leaf-litter rustle and claw patter on bark, running off), 'c' a soft "kuk / quaa" call, 'd' a short scamper ending in one short chatter. At or under the birds' level. When (SQ_RULES): a squirrel near you (within near yd of the camera or the ball) and on screen, while aiming (never in the swing, the flight or the result); each squirrel gets one roll of chance per hole the first time it's near (the calls on the bird timer, the scamper when that squirrel starts a run, so it matches the hop on screen); at most once a hole. null = no squirrel sound (as before) */
const SQ_RULES = { near: 22, chance: .35 }; /* SND_SQUIRREL: how near (yd) and the chance per squirrel per hole */
const SND_TEE = false; /* sound_v1 PROPOSAL (off): a tee shot with a wood: the tee peg's tiny wooden tick and its little tumble in the grass (built a task after the strike). true = on */
