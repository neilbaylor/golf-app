'use strict'; 
const PREWARM_CALM = true; 


const BUILD_ADAPT = { k: .5 }; 
const BUILD_BUSY = true; 
const BUSY_FLOOR = (() => { const m = /[?&]busyfloor=([0-9.]+)/.exec(location.search); return m && +m[1] > 0 ? { ms: Math.min(4, +m[1]) } : null; })(); 
const BUILD_BUSY_GPU = true; 
const WAIT_SLICE = true; 
const QUIT_SETTLE = true; 
const HOME_CLOUDS_PRE = true; 
const HOME_SWAP_SETTLE = { ms: 500 }; 
const AHEAD_ALL = false;  
const ORDER_NEXT = !/[?&]noorder\b/.test(location.search); 
const NEXT_CATCH = (() => { const m = /[?&]catchup(?:=([0-9.]+))?(?:&|$)/.exec(location.search); return m ? { ms: Math.min(4, +m[1] > 0 ? +m[1] : 2), at: .3, hole: 20000, late: .02, n: 60, settle: true } : null; })(); 
const AHEAD_GPU = true; 
const TERR_ROW1 = true; 
const SWAP_SETTLE = { ms: 4000 }; 
const HOME_SPREAD = { free: 400 }; 
const HOMSP = { free: 0 }; 
const UP_CAP = { mb: 2 }; 
const UPC = { b: 0, last: 0 }; 
const upSent = n => { UPC.b += n; UPC.last = n; if (GPU_PACE) { GPQ.b += n; GPQ.tot += n; }  }, upFull = () => !!UP_CAP && UPC.b > 0 && UPC.b + UPC.last > UP_CAP.mb * 1048576;
const BOOT_AHEAD_HOLD = true;
let BOOT_AHEAD_ON = false; 
const WAIT_DONE_NEXT = { ms: 2 }; 
const DIAL_LAZY = true; 
const WAIT_HOME_PILL = true; 
const PROF_REH = true; 
const SPLASH_HOLD_REH = { ms: 2500 }; 
const BOOT_ASYNC = { ms: 400, idle: 4, par: 2, green: true };
const BOOT_WIDE = true; 
let BOOT_HOLD = false, BOOT_JOB = false; 
__SP.HOLESYS = () => ((() => {
  const AHEAD = 1; 
  const BUDGET = { calm: BG_BUDGET || 2.5, wait: 14, home: 6 };  
  const jobs = new Map(); let cur = null, want = null, est = 60, lastPtr = -1e9, down = 0, last = null, swapMs = null;
  const FB = { fs: 0, bt: 0, ct: 0, ownc: [3, 3, 3, 3], own: [3, 3, 3, 3], oi: 0, iv: 1000 / 60, dts: [], k: 0, prev: 0, scale: 1, hold: 0, cfAt: 0, flyAt: 0, st: { calm: 0, busy: 0, wait: 0, calmMs: 0, busyMs: 0, waitMs: 0, late: 0 } }; 
  const fbOn = !!(BUILD_ADAPT || WAIT_SLICE);
  function fbStart(now) {  const t = performance.now(); if (FB.prev) { const dt = now - FB.prev; if (dt > 0 && dt < 250) { FB.dts.push(dt); if (FB.dts.length > 31) FB.dts.shift(); if (++FB.k % 16 === 0) { const d = FB.dts.slice().sort((a, b) => a - b); FB.iv = clamp(d[Math.floor(d.length * .1)], 6, 1000 / 60); } 
      if (FB.hold > 0) FB.hold--; if (dt > FB.iv * 1.6) { FB.st.late++; FB.scale = Math.max(.125, FB.scale * .5); if (dt > FB.iv * 2.6) FB.hold = 4; } else FB.scale = Math.min(1, FB.scale + .05); } } FB.prev = now; FB.fs = t; FB.bt = 0; FB.ct = 0; }
  function fend() {  if (!fbOn || !FB.fs) return; FB.own[FB.oi = (FB.oi + 1) & 3] = Math.max(0, performance.now() - FB.fs - FB.bt); if (CADDIE_FREE) FB.ownc[FB.oi] = Math.max(0, FB.own[FB.oi] - FB.ct); FB.fs = 0; }
  const ownMs = () => Math.max(FB.own[0], FB.own[1], FB.own[2], FB.own[3]);
  function adaptB(cm) {  let b = FB.hold > 0 ? 0 : (BUILD_ADAPT.k * FB.iv - ownMs()) * FB.scale; b = Math.min(b, BUILD_ADAPT.k * FB.iv); return cm ? Math.max(b, BUILD_FIT ? Math.min(BUDGET.calm, .45 * FB.iv) : BUDGET.calm) : b; } 
  function cadB() {  if (!fbOn || !FB.fs || FB.hold > 0) return 0; const oc = Math.max(FB.ownc[0], FB.ownc[1], FB.ownc[2], FB.ownc[3]); return Math.max(0, (CADDIE_FREE.k * FB.iv - oc - FB.bt) * FB.scale); }
  const cadMs = d => { FB.ct += d; };
  const waitB = () => Math.max(4, .8 * FB.iv - ownMs()); 
  function busyOK(now) { 
    let cf = false, fl = false; try { cf = CONFETTI.on; fl = FLY.on; } catch (e) {} if (cf) { if (!FB.cfAt) FB.cfAt = now; } else FB.cfAt = 0; if (fl) { if (!FB.flyAt) FB.flyAt = now; } else FB.flyAt = 0;
    return !MENU.on && !INTRO.on && SW.phase === 'idle' && !down && now - lastPtr > 250 && now >= FLY_CALM_AT && !(cf && now - FB.cfAt < 1500) && !(fl && now - FB.flyAt < 800); }
  addEventListener('pointerdown', () => { down++; lastPtr = performance.now(); }, true); addEventListener('pointerup', () => { down = Math.max(0, down - 1); lastPtr = performance.now(); }, true); addEventListener('pointercancel', () => { down = 0; }, true);
  const keyOf = (cid, i) => cid + ':' + i;
  function ordNext() {  if (!cur || MENU.on || INTRO.on) return null; for (let k = 1; k <= AHEAD; k++) { const j = jobs.get(keyOf(cur.cid, cur.i + k)); if (j && !j.ready) return j; } return null; }
  const OR = { t0: 0, st: -1, h: [0, 0, 0, 0, 0], ia: 0, ig: false, idP: 0, idG: 0, j: {}, on: 0, om: 0, cf: 0, cm: 0, dn: -1, pc: -1, ab: [[0, 0], [0, 0], [0, 0]], cx: 0 }; 
  function ordHeld(HD, W, r) { if (!SWAPP || W) return; const N = ordNext(); if (N && (N === HD || r === 4)) OR.h[r]++; }
  function ordRan(HD, W, d, now) { if (!SWAPP) return; const N = W ? null : ordNext(), e = OR.j[HD.key] || (OR.j[HD.key] = [0, 0, 0]); e[0]++; e[1] += d; if (HD.idle) e[2]++; if (HD.ready && N === null && !W && cur && HD.key === keyOf(cur.cid, cur.i + 1) && OR.dn < 0) OR.dn = performance.now() - OR.t0;
    if (N && N !== HD) { OR.on++; OR.om += d; OR.h[4]++; } if (N === HD || (!W && HD.ready && OR.ia && OR.ik === HD.key)) { if (OR.st < 0) OR.st = performance.now() - OR.t0; if (HD.idle && !HD.ready) { if (!OR.ia) { OR.ia = performance.now(); OR.ig = !!HD.gpu; OR.ik = HD.key; } } else if (OR.ia) { OR[OR.ig ? 'idG' : 'idP'] += performance.now() - OR.ia; OR.ia = 0; } } }
  function ordTake() { const t = performance.now(); if (OR.ia) { OR[OR.ig ? 'idG' : 'idP'] += t - OR.ia; OR.ia = 0; } const o = { s: (t - OR.t0) / 1000, st: OR.st, dn: OR.dn, h: OR.h.slice(), idP: OR.idP, idG: OR.idG, j: OR.j, on: OR.on, om: OR.om, cf: OR.cf, cm: OR.cm, ab: OR.ab.map(a => a.slice()), first: !OR.t0, pj: OR.idP >= 300 ? PJL.L.filter(e => e[4] >= OR.t0 && e[4] - e[2] >= 100).sort((a, b) => (b[4] - b[2]) - (a[4] - a[2])).slice(0, 8) : null  }; OR.t0 = t; OR.st = -1; OR.dn = -1; OR.h = [0, 0, 0, 0, 0]; OR.idP = OR.idG = 0; OR.j = {}; OR.on = OR.om = OR.cf = OR.cm = 0; return o; }
  function catchB(now) {  const C = NEXT_CATCH, A = OR.ab; if (FB.hold > 0 || FB.scale < .7) return 0; if (A[2][0] >= C.n && A[2][1] / A[2][0] > (A[0][0] > 50 ? A[0][1] / A[0][0] : 0) + C.late) { if (++OR.cx % 300 === 0) { A[2][0] /= 2; A[2][1] /= 2; } return 0; }  let green = false; try { green = !!G.ball && (G.mode === 'putt' || G.lie === 'green'); } catch (e) {} const u = green ? 1 : clamp(((now - AHEAD_DELAY.at) / C.hole - C.at) / (1 - C.at), 0, 1); return u > 0 || green ? Math.max(1, C.ms * u) : 0; }
  function warmAll() { 
    if (!FULL_WARM) return true; if (HOME_FLAG_PRE && !warmAll.cf) { warmAll.cf = true; homeFlagPre(); }  const HD = [...jobs.values()].find(j => j.ready && !j.err && !j.full && j !== cur && j.v && j.v.HS && j.v.HS.group && !(COURSE_DEF[j.cid] || {}).dev && j.i === NINE.first(j.cid)); if (!HD) return true; HD.full = true;
    const cg = HS.group, cv = cg.visible, p0 = camera.position.clone(), q0 = camera.quaternion.clone(), f0 = camera.fov, t0 = performance.now();
    try { within(HD, () => { if (HOME_FLAG_PRE) homeFlagPre();  const g = HS.group; cg.visible = false; scene.add(g); try { const P = new THREE.Vector3(), L = new THREE.Vector3(); homePath.pos.getPointAt(homeE(.08), P); homePath.look.getPointAt(homeE(.08), L);  camera.position.copy(P); if (camera.fov !== HOME_FOV) { camera.fov = HOME_FOV; camera.updateProjectionMatrix(); } camera.lookAt(L); HOME_UP(); camera.updateMatrixWorld(); updateCull(); renderer.clear(); renderer.render(scene, camera); } finally { scene.remove(g); cg.visible = cv; } }); }
    catch (e) { console.error(e); } finally { camera.position.copy(p0); camera.quaternion.copy(q0); if (camera.fov !== f0) { camera.fov = f0; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); FULLW.push(HD.key + ' ' + Math.round(performance.now() - t0) + 'ms'); }
    return false; }
  function within(HD, fn) { const keep = holeVars(); if (HD.v) setHoleVars(HD.v); try { return fn(); } finally { HD.v = holeVars(); setHoleVars(keep); } }
  function newHS() { const group = new THREE.Group(); group.name = 'hole'; return { group, cull: [], ud: {}, add(...o) { group.add(...o); }, remove(o) { group.remove(o); } }; }
  const PREBUILD_OWN_HS = true; 
  function* steps(HD, fresh) {
    if (fresh && PREBUILD_OWN_HS) HS = null; if (fresh) { setCourse(HD.cid); HOLE_N = HD.i; HOLE = HOLES[HD.i - 1]; if (READ_KEEP) rdkAsk(CID, HOLE_N);  AUGD = BDH_CHUNK ? yield* holeAUGDg(CID, HOLE.n) : holeAUGD(CID, HOLE.n); if (CARD_KEEP) cardKeepFor();  yield; if (LIP_GRID_PRE && LIP_GRID_FAST && AUGD && AUGD.LIP && !AUGD.LIP.G) { AUGD.LIP.G = yield* lipDipGridG(AUGD); yield; }  PINS.keep.on = !!HD.keepPins; try { courseGeom(); } finally { PINS.keep.on = false; } yield; }
    if (TUFT_KEEP) tuftKeepAsk();  HS = newHS(); holeMap(); if (SLICE_MORE) yield; if (ROUGH_WORKER && !mapwOn()) { if (SLICE_MORE) yield* ROUGH.kickG(true); else ROUGH.kick(); }   if (SLICE_MORE) yield;  GREENTEX = BUILD_CHUNK3 ? yield* greenTexG(true) : greenTex(); if (TEX_FREE && GREENTEX) GREENTEX.tex.onUpdate = texFree; yield;
    if (BUILD_TSLICE && S4_BG && COLLAR.on && GREEN) { yield* collarTabG(); yield; } 
    yield* courseSteps(); yield;
    if (BUILD_SLICE4 && S4_BG) yield* buildOuterG(true); else buildOuter(); yield; if (TREES_SLICE && fresh && S4_BG) yield* buildTreesG(); else buildTrees(); yield; if (HOLE_KEEP && BUSHES.length && !BUSHTEX.f) bushKept(); if (BUSH_SLICE && fresh && BUSHES.length && !BUSHTEX.f) { yield* bushTexG(); yield; } if (BUSH_LOOP && fresh && S4_BG) yield* buildBushesG(); else buildBushes(); yield; if (SLICE_MORE) { yield* buildBridgesG(true); yield; buildLake(); yield; buildFountain(); } else { buildBridges(); buildLake(); buildFountain(); } yield;  if (LAB_PV_ISLANDS && AUGD && AUGD.LAB && AUGD.LAB.islands) { if (BUILD_TSLICE && S4_BG) yield* buildLabIslandsG(AUGD.LAB.islands); else buildLabIslands(AUGD.LAB.islands); yield; }  if ((LIP_OSL || LIP_PAL) && AUGD && (AUGD.LIP || AUGD.BARR)) { if (LIPB_SLICE && S4_BG) yield* lipBuildG(); else lipBuild(); yield; }  if (TUT_SCENE && CID === 'tut') { buildTutDecor(); yield; }  if (CID === 'hunt' && !AUGD && HOLE.n === 1) { if (HUNT_SKYLINE) buildHuntSkyline(); if (HUNT_GROYNES) buildHuntGroynes(); if (HUNT_BLUFF) buildHuntBluff(); yield; } if (H1_DATA && CID === 'hunt' && AUGD && HOLE.n === 1 && HUNT_SKYLINE) buildHuntSkyline(); if (H9_GREEN && H9_GREEN.canopy && CID === 'hunt' && AUGD && HOLE.n === 9) { buildH9Canopy(); yield; }   if (HUNT_COAST_ON && CID === 'hunt' && AUGD) { if (COAST_SLICE && S4_BG) yield* buildCoastG(); else buildCoast(); yield; }    if (GEESE_ROAM && GEESE_ROAM.courses.includes(CID)) { const sp = geeseRoamSpots(); if (sp) { const grp = new THREE.Group(); grp.name = 'geese'; GEESE.build(grp, sp); HS.add(grp); } yield; }  if (BUILD_CHUNK2) yield* buildSceneryG(); else buildScenery(); yield; CUPMESH = buildCup(); yield; if (FLAG_PRE && fresh) { HS.ud.flag = flag.pre(); yield; } 
    if (TUT_PRE && TUT_PRE.geese && HS.ud.geese) { while (GEESE.preOne()) yield; }  if (fresh && GPU_PACE && GPU_PACE.early && ASYNC_COMPILE && BOOT_HOLD && !BUILD_SYNC) { yield; const t0 = performance.now(); try { const al = acKick(HS.group); if (al) GPQ.ek += al.length; } catch (e) { console.error(e); } GPQ.ekMs += performance.now() - t0; yield; }  HS.read = yield* READ.make(); yield; while (HS.ud.mapAside) yield HATCH_WAIT;  HS.mini = HS.ud.mapLate ? { base: document.createElement('canvas'), bs: 384 / MAP.W }  : BUILD_CHUNK3 ? yield* MINI.makeG(4) : MINI.make(); AUGCAM = makeAugCam(); homePath = makeHomePath(); if (F3.warm) { yield; yield* caddieWarmG(); } 
    if (TREE_BATCH) { yield; tbPrep(HS.cull); } 
    if (fresh) { HD.gpu = true;  if (AHEAD_GPU) yield;  yield* (GPU_PACE ? gpqPaceG(upload()) : upload());  if (PREWARM_SKIP) HD.warmed = true;  } }
  function* upload() { 
    const T = new Set(), add = t => { if (t && t.isTexture && (!SHARED.has(t) || (t.__upOnce && renderer.properties.get(t).__version !== t.version) || t.__tw || t.__twUp)) T.add(t); };  
    HS.group.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) add(m[k]); if (m.uniforms) for (const k in m.uniforms) add(m.uniforms[k].value); } });
    if (TUT_PRE && TUT_PRE.flag && FLAG_PRE && !HS.ud.flag && CID === 'tut') HS.ud.flag = flag.pre();  if (FLAG_PRE && HS.ud.flag) { add(HS.ud.flag.ft); add(HS.ud.flag.ftB); } if (TUT_PRE && TUT_PRE.geese && HS.ud.geese) for (const t of GEESE.texs()) { T.add(t); GEESE.sent(t, true); }  
    for (const t of T) { if (t.__tw) yield* MAPW.twApply(t); t.__twUp = false; if (t.__twBm) { t.__twBm = false; yield* twStripG(t); continue; }  if (MAP_DIRECT && t.image && t.image.__direct) { yield* mapStripsD(t); continue; }  if (MAP_STRIPS && stripsOK(t)) { yield* mapStrips(t); continue; }  if (GPU_PACE && TSP === null && TEX_STRIP && S4_BG && !BUILD_SYNC && t.image && t.image.getContext) yield* gpqDrainG();  if (TEX_STRIP && S4_BG && !BUILD_SYNC && texStripOK(t)) { yield* texStripG(t); continue; }  yield; try { renderer.initTexture(t); const im = t.image; if (im && im.width) upSent(im.width * im.height * 4);  } catch (e) {} }
    let AL = null; if (ASYNC_COMPILE) { yield; AL = acKick(HS.group); yield* acWaitG(AL); } 
    yield; if (GPU_PACE && (!AL || AL.objs.length)) yield* gpqDrainG();  scene.add(HS.group); try { if (ASYNC_COMPILE && ASYNC_COMPILE.only) acCompile(AL ? AL.objs : HS.group); else renderer.compile(scene, camera); } catch (e) {} finally { scene.remove(HS.group); } 
    yield; if (WARM_SPLIT) yield* warmG(HS.group); else warm(HS.group); if (PROG_PIN) pinProgs(); }
  function* warmG(grp) { 
    const R = []; grp.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !(GROUND_BATCH && o.userData.gbHide)) { let b = 0; const g = o.geometry; if (g) { for (const k in g.attributes) b += g.attributes[k].array.byteLength; if (g.index) b += g.index.array.byteLength; } if (o.isInstancedMesh) b += o.instanceMatrix.array.byteLength + (o.instanceColor ? o.instanceColor.array.byteLength : 0); R.push([o, b]); } });
    const B = []; let cur = [], cb = 0; if (!WARM_FIT.on) { for (const r of R) { cur.push(r[0]); cb += r[1]; if (cb >= WARM_SPLIT) { B.push(cur); cur = []; cb = 0; } } if (cur.length) B.push(cur); }
    const fitB = function* () { let k = 0; while (k < R.length) { const cap = WARM_FIT.rate > 0 ? Math.max(1.5e5, Math.min(WARM_SPLIT, WARM_FIT.ms / WARM_FIT.rate)) : Math.min(WARM_SPLIT, WARM_KEEP && WARM_KEEP.first ? WARM_KEEP.first : 5e5);  const b = []; let n = 0; while (k < R.length && (!b.length || n + R[k][1] <= cap)) { b.push(R[k][0]); n += R[k][1]; k++; } yield [b, n]; } }; 
    for (const it of (WARM_FIT.on ? fitB() : B.map(b => [b, 0]))) { const batch = it[0]; yield; WARM_N++; const tW = performance.now(); const on = new Set(batch), top = scene.children.map(o => [o, o.visible]), saved = []; for (const o of scene.children) if (!o.isLight) o.visible = false; scene.add(grp);
      const W1 = WARM1_ALL || (CD_WARM1 && grp.userData.cdW1) ? [] : null, WB = CD_WARM_BIG && W1 && grp.userData.cdW1 ? [] : null;  grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); const r = o.isMesh || o.isLine || o.isPoints || o.isSprite; o.visible = !r || on.has(o); o.frustumCulled = false; if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } if (WB) cdWarmBig(o, WB); });  
      try { if (WB) GBQ.w1 = true; cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}
      finally { GBQ.w1 = false; if (WB) for (const [g, s0, c0] of WB) g.setDrawRange(s0, c0); if (W1) for (const [o, c] of W1) o.count = c; for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } scene.remove(grp); for (const [o, v] of top) o.visible = v; renderer.setScissorTest(false); }
      if (GPU_PACE) { GPQ.b += it[1]; GPQ.tot += it[1]; }  if (WARM_FIT.on && it[1] > 2e5) { const r = (performance.now() - tW) / it[1]; WARM_FIT.rate = WARM_FIT.rate ? Math.max(r, WARM_FIT.rate * .7 + r * .3) : r; if (WARM_KEEP && performance.now() - WARM_KEEP.at > 2000) { WARM_KEEP.at = performance.now(); try { localStorage.setItem(WARM_KEEP.key, String(WARM_FIT.rate)); } catch (e) {} }  } } } 
  function warm(grp) { WARM_N += 100; 
    const top = scene.children.map(o => [o, o.visible]), saved = []; for (const o of scene.children) if (!o.isLight) o.visible = false; scene.add(grp);
    const W1 = WARM1_ALL || (CD_WARM1 && grp.userData.cdW1) ? [] : null, WB = CD_WARM_BIG && W1 && grp.userData.cdW1 ? [] : null;  grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } if (WB) cdWarmBig(o, WB); });  
    try { if (WB) GBQ.w1 = true; cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}
    finally { GBQ.w1 = false; if (WB) for (const [g, s0, c0] of WB) g.setDrawRange(s0, c0); if (W1) for (const [o, c] of W1) o.count = c; for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } scene.remove(grp); for (const [o, v] of top) o.visible = v; renderer.setScissorTest(false); } }
  function dispose(grp) { 
    const G0 = new Set(), M0 = new Set(), T0 = new Set(), tex = t => { if (t && t.isTexture && !SHARED.has(t) && !T0.has(t)) { T0.add(t); t.dispose(); } };
    grp.traverse(o => { if (o.geometry && !G0.has(o.geometry)) { G0.add(o.geometry); o.geometry.dispose(); } if (o.isInstancedMesh && o.dispose) o.dispose();
      for (const m of [].concat(o.material || [])) { if (M0.has(m) || SHARED.has(m)) continue; M0.add(m); for (const k in m) tex(m[k]); if (m.uniforms) for (const k in m.uniforms) tex(m.uniforms[k].value); m.dispose(); } }); }
  const DISPOSE_LATER = { ms: 1 }, disQ = []; 
  function disposeG(grp) { const late = !!HOME_SPREAD && performance.now() < HOMSP.free, O = [], G0 = new Set(), M0 = new Set(), T0 = new Set(), tex = t => { if (t && t.isTexture && !SHARED.has(t) && !T0.has(t)) { T0.add(t); if (!late) t.dispose(); } }; grp.traverse(o => O.push(o)); 
    for (const o of O) for (const m of [].concat(o.material || [])) { if (SHARED.has(m)) continue; for (const kk in m) tex(m[kk]); if (m.uniforms) for (const kk in m.uniforms) tex(m.uniforms[kk].value); }
    return (function* () { if (late) for (const t of T0) { t.dispose(); yield 1; }  let k = 0; for (const o of O) { if (o.geometry && !G0.has(o.geometry)) { G0.add(o.geometry); o.geometry.dispose(); } if (o.isInstancedMesh && o.dispose) o.dispose();
      for (const m of [].concat(o.material || [])) { if (M0.has(m) || SHARED.has(m)) continue; M0.add(m); m.dispose(); } if (++k % 6 === 0) yield; } })(); }
  function disposeTick() { const t0 = performance.now(); if (HOME_SPREAD && t0 < HOMSP.free) return; while (disQ.length && performance.now() - t0 < DISPOSE_LATER.ms) { let r; try { r = disQ[0].next(); } catch (e) { r = { done: true }; } if (r.done) disQ.shift(); else if (r.value === 1) break;  } } 
  function drop(HD) { if (ROUGH_WORKER && HD.v && HD.v.MAP) ROUGH.free(HD.v.MAP);  if (HD.it && !HD.ready) try { HD.it.return(); } catch (e) {} const hs = HD.v && HD.v.HS; if (hs) { mapAsideDrop(hs.ud);  if (hs.group.parent) hs.group.parent.remove(hs.group); if (DISPOSE_LATER) { while (disQ.length >= 2) { const it = disQ.shift(); try { while (!it.next().done); } catch (e) {} } disQ.push(disposeG(hs.group)); } else dispose(hs.group); if (FLAG_PRE && hs.ud && hs.ud.flag) { try { flag.free(hs.ud.flag); } catch (e) {} hs.ud.flag = null; } }  if (jobs.get(HD.key) === HD) jobs.delete(HD.key);  HD.v = null; HD.dead = true; }
  const PKQ = []; 
  function park(HD) { const O = [], g = HD.v.HS.group; g.traverse(o => O.push(o)); if (g.parent) g.parent.remove(g); HD.parked = true; HD.ready = false; HD.it = null; HD.warmed = false; HD.full = false; HD.lean = false; LEANS.park++;
    HD.pk = (function* () { const G0 = new Set(), T0 = new Set(), tex = t => { if (t && t.isTexture && !SHARED.has(t) && !T0.has(t)) { T0.add(t); t.dispose(); } }; let k = 0;
      for (const o of O) for (const m of [].concat(o.material || [])) { if (SHARED.has(m)) continue; for (const kk in m) tex(m[kk]); if (m.uniforms) for (const kk in m.uniforms) tex(m.uniforms[kk].value); } yield; 
      for (const o of O) { if (o.geometry && !G0.has(o.geometry)) { G0.add(o.geometry); o.geometry.dispose(); } if (o.isInstancedMesh && o.dispose) o.dispose(); if (++k % 6 === 0) yield; } })(); PKQ.push(HD); }
  function parkTick() { const t0 = performance.now(); while (PKQ.length && performance.now() - t0 < 1) { const J = PKQ[0]; let r; try { r = J.pk && !J.dead ? J.pk.next() : { done: true }; } catch (e) { r = { done: true }; } if (r.done) { J.pk = null; PKQ.shift(); } else if (k1(J)) break; } } 
  const k1 = J => { if (J.pk1) return false; J.pk1 = true; return true; };
  function leanSet(home) { 
    const off = !home && CID !== 'tut' && !window.__mpRoom && !window.__mpIn && !window.__seaNext; let O = []; try { O = [...document.querySelectorAll('#courses .course')].map(b => b.dataset.id); } catch (e) {} if (!O.length) O = Object.keys(COURSE_DEF).filter(id => !COURSE_DEF[id].dev); let at = -1; try { at = O.indexOf(MENU.course || CID); } catch (e) {} if (at < 0) at = O.indexOf(CID);
    for (const J of jobs.values()) { const w = !!(want && want.HD === J);
      if (J.parked) { if (!off || w) { if (J.pk) { try { while (!J.pk.next().done); } catch (e) {} J.pk = null; } J.pk1 = false; J.parked = false; J.lean = true; J.n = 0; J.t0 = performance.now(); J.ms = 0; J.max = 0; J.slow = 0; J.slowAt = []; J.it = leanJob(J); LEANS.back++; } }
      else if (off && !w && J.ready && !J.err && J !== cur && J.cid !== CID && J.cid !== 'tut' && J.i === NINE.first(J.cid) && J.v && J.v.HS && J.v.HS.group && !(GL_RESTORE && (GLR.lost || GLR.busy))) park(J);
      if (J.lean) { const i = O.indexOf(J.cid); J.rk = i < 0 ? 99 : Math.abs(i - at); } } }
  function* leanJob(HD) {  HD.at = 'start'; yield; if (MEM_FREE && HS && HS.ud && HS.ud.memf) for (const t of HS.ud.memf) { HD.at = 'repaint'; try { if (memBack(t)) t.version++; } catch (e) { console.error(e); } yield; } HD.at = 'map'; yield* glPaint(); HD.at = 'send'; yield* upload(); if (PREWARM_SKIP) HD.warmed = true; }
  const leanNext = () => { let b = null; for (const j of jobs.values()) if (!j.ready && !j.parked && (!b || (j.lean && (!b.lean || j.rk < b.rk)))) b = j; return b; }; 
  function start(cid, i) { const HD = { cid, i, key: keyOf(cid, i), v: null, n: 0, ready: false }; HD.it = steps(HD, true); jobs.set(HD.key, HD); return HD; }
  function step(HD) { if (GL_RESTORE && GLR.lost) { HD.idle = true; return; }  const t0 = performance.now(); STEP_T0 = t0;  PJL.k = HD.key || '';  BOOT_JOB = !!HD.bootA;  S4_BG = WAIT_SLICE || !(want && want.HD === HD);  within(HD, () => { let r; TW_STEP = !!TEX_WORKER2 && S4_BG && !BUILD_SYNC && !(want && want.HD === HD);  try { r = (MAP_ASIDE && mapAsideStep()) || HD.it.next(); } catch (e) { console.error(e); HD.err = e; HD.ready = true; return; } finally { TW_STEP = false; PJL.k = ''; } HD.idle = r.value === HATCH_WAIT; if (!HD.idle) HD.n++; if (r.done) { HD.ready = true; if (HD.lean) { if (HD.t0) { LEANS.log.push(HD.cid + ' ' + Math.round(performance.now() - HD.t0) + ' (work ' + Math.round(HD.ms) + ', longest step ' + Math.round(HD.max) + (HD.ls ? ': ' + HD.ls.join(' ') : '') + ')'); HD.t0 = 0; HD.ls = null; } }  else est = Math.max(20, HD.n); } }); 
    if (NE && NE.J === HD) nineMark(HD);  BOOT_JOB = false; const dt = performance.now() - t0; HD.ms = (HD.ms || 0) + dt; HD.max = Math.max(HD.max || 0, dt); if (dt > 8) { if (HD.lean && HD.t0 && dt > 12) (HD.ls = HD.ls || []).push(HD.at + ' ' + Math.round(dt));  HD.slow = (HD.slow || 0) + 1; (HD.slowAt = HD.slowAt || []).push([HD.n, Math.round(dt)]); } if (HD.ready) last = { key: HD.key, n: HD.n, ms: Math.round(HD.ms), max: +HD.max.toFixed(1), slow: HD.slow || 0, slowAt: HD.slowAt || [] }; } 
  let NE = null; 
  function nineOff(why) { 
    const h = NE; NE = null; if (!h) return; const J = jobs.get(h.k); if (J && J === h.J && J !== cur && !(want && want.HD === J)) { drop(J); NE_ST.drop++; try { if (h.d !== undefined && cur === h.cur && PINS.nineSeed(h.c) === h.d) { PINS.nineSeed(h.c, h.s); NE_ST.back++; } } catch (e) {} }  if (h.e && !h.e.end) { h.e.end = why || 'dropped'; h.e.sw = performance.now(); } }
  function nineKeep(home, need) { 
    const h = NE; if (!h) return; if (h.c !== CID || !cur || cur.i === h.i) { NE = null; if (h.e && !h.e.end) { h.e.end = h.c !== CID ? 'another course picked (kept as its first hole)' : 'swapped in'; h.e.sw = performance.now(); } return; } 
    let ok = false; try { ok = home && MENU.on && !INTRO.on && NINE.first(CID) === h.i && !NINE.mp && !NINE.one && !window.__mpRoom && !window.__mpIn; } catch (e) {} if (ok) need.add(h.k); else nineOff('left the home screen'); }
  function nineHint(cid) { 
    if (!NINE_EARLY) return; let f = 0, ok = false; try { f = NINE.first(cid); if (NE && (NE.c !== cid || NE.i !== f)) nineOff('nine picked back'); if (NE) return;
      ok = MENU.on && !INTRO.on && !!cur && cid === CID && CID !== 'tut' && f !== cur.i && !want && !NINE.mp && !NINE.one && !window.__mpRoom && !window.__mpIn && !(GL_RESTORE && (GLR.lost || GLR.busy)); } catch (e) { ok = false; } if (!ok) return;
    const k = keyOf(cid, f), now = performance.now(), p = NE_ST.pr, s = PINS.nineSeed(cid); let J = jobs.get(k); if (!J || J.err) { if (J) drop(J); J = start(cid, f); }
    const e = { k, lead: p && p.c === cid && now - p.at < 3000 ? now - p.at : -1, ltr: !!(p && p.c === cid && p.ltr), at: now, t1: 0, tr: J.ready ? now : 0, go: 0, rdy: false, n: 0, sw: 0, end: '' }; NE_ST.n++; NE_ST.log.push(e); if (NE_ST.log.length > 24) NE_ST.log.shift(); NE = { c: cid, i: f, k, J, s, d: undefined, cur, e }; }
  function nineMark(HD) { const e = NE.e; if (NE.d === undefined) { let x; try { x = PINS.nineSeed(NE.c); } catch (er) {} if (x !== NE.s) NE.d = x; }  if (!e.t1) e.t1 = STEP_T0; if (HD.ready && !e.tr) e.tr = performance.now(); } 
  let homeSwapAt = -1e9; 
  function use(HD) { try { if (HOME_SWAP_SETTLE && (MENU.on || INTRO.on)) homeSwapAt = performance.now(); } catch (e) {}  
    if (PROG_PIN) pinProgs(); const old = cur; if (old && old !== HD) { old.v = holeVars(); scene.remove(old.v.HS.group); }
    cur = HD; jobs.delete(HD.key); setHoleVars(HD.v); scene.add(HS.group); CULL = HS.cull; _ck.fill(NaN);
    scene.userData.outer = HS.ud.outer; scene.userData.lowClouds = HS.ud.lowClouds;
    READ.use(HS.read); MINI.use(HS.mini); flag.setHole(); CRITTERS.hole(); holeUI();
    let RJ = PLAY_REDEAL && old && old !== HD ? jobs.get(old.key) : null; if (RJ && (RJ === old || !RJ.ready || RJ.err)) { if (RJ !== old) drop(RJ); RJ = null; } 
    if (old && old !== HD) { let home = false; try { home = MENU.on; } catch (e) {} if (!RJ && (home || BOOT_ALL) && old.i === NINE.first(old.cid) && (old.cid !== HD.cid || BOOT_ALL) && old.v && !(BOOT_ALL && !home && HD.cid === old.cid && HD.i === old.i) && !(HUNT_PIN_ROLL && !HUNT_PIN_AT_PLAY && BOOT_ALL && !home && HD.cid === old.cid && pinRoll(old.cid))) { jobs.set(old.key, old); old.ready = true; if (HUNT_PIN_AT_PLAY && pinRoll(old.cid) && !home) old.played = true; }  else { const td = performance.now(); drop(old); if (SWAPP) SWAPP.drop = performance.now() - td; } TURF.wipe(); } 
    try { const hh = CID === 'hunt' && HOLE_N === 1 ? '' : '#' + holeHash(HOLE_N); if (HOLE_URL) history.replaceState(null, '', location.pathname + location.search + hh); else sessionStorage.setItem('tp_at', hh); } catch (e) {} 
    ahead(); }
  
  const BUILD_DEADLINE = { k: .8 }; 
  function ahead() { 
    if (!cur) return; const need = new Set(); let home = false; try { home = MENU.on || INTRO.on; } catch (e) {} 
    if (home) { for (const id in COURSE_DEF) if (id !== CID && !COURSE_DEF[id].dev && !(COURSE_DEF[id].lazy && !OSL_HOME_PRE)) need.add(keyOf(id, NINE.first(id))); } else if (!BOOT_AHEAD_ON)  { for (let k = 1; k <= AHEAD && cur.i + k <= NINE.last(CID); k++) need.add(keyOf(CID, cur.i + k)); if (HOME_BG_WARM && cur.i >= NINE.last(CID) && cur.i !== NINE.first(CID) && !(CID === 'hunt' && HUNT_PIN_ROT) && !(CID === 'osler' && OSL_PIN_ROT) && !PIN_ROT_MORE.includes(CID)) need.add(keyOf(CID, NINE.first(CID))); } 
    const rdl = PLAY_REDEAL && home && MENU.on && HUNT_PIN_AT_PLAY && cur.played && pinRoll(CID) && cur.i === NINE.first(CID) && !window.__mpRoom && !window.__mpIn ? keyOf(CID, cur.i) : ''; if (rdl) need.add(rdl); 
    if (home && typeof window !== 'undefined' && window.__seaNext === CID && CID !== 'tut') need.add(keyOf(CID, NINE.first(CID))); 
    if (BOOT_ALL && !home) for (const id in COURSE_DEF) { if (COURSE_DEF[id].dev) continue; const k = keyOf(id, NINE.first(id)); if (id !== CID ? true : jobs.has(k) || (KEEP_HOME1 && CID !== 'tut' && !COURSE_DEF[id].lazy && !(cur && cur.key === k))) need.add(k); } 
    if (TUT_INPLACE && COURSE_DEF.tut) { if (home && !TUT_ON && tutWanted()) need.add(keyOf('tut', 1)); else if (!home && CID === 'tut') { const c = store.get('course', 'hunt'); if (COURSE_DEF[c]) need.add(keyOf(c, NINE.first(c))); } } 
   
    if (NINE_EARLY && NE) nineKeep(home, need); 
    if (want) need.add(want.HD.key); for (const HD of [...jobs.values()]) if (!need.has(HD.key)) drop(HD);
    if (LEAN_ROUND) leanSet(home); 
    for (const k of need) if (!jobs.has(k)) { const [c, i] = k.split(':'); const J = start(c, +i); if (k === rdl) J.redeal = true; if (KEEP_HOME1 && !home && c === CID && +i === NINE.first(c) && +i !== cur.i) { J.keepPins = true; if (HUNT_PIN_AT_PLAY && pinRoll(c)) J.played = true; } } }
  function bootTut() { 
    if (!COURSE_DEF.tut) return false; const k = keyOf('tut', 1); let J = jobs.get(k); if (!J || J.err) { if (J) drop(J); J = start('tut', 1); } const bs = BUILD_SYNC; if (ROUGH_WORKER) BUILD_SYNC = true; try { while (!J.ready && !J.err) step(J); } finally { BUILD_SYNC = bs; } if (J.ready && !J.err && !J.warmed) warmOne(J); return J.ready && !J.err; }
  const BA = { q: [], p: null, res: null, cid: null, errs: 0 }; 
  function bootQ(id) {  if (!BOOT_ASYNC) return false; if (!BA.p) { BA.cid = CID; BA.p = new Promise(r => { BA.res = r; }); BOOT_HOLD = true; setTimeout(bootPump, 0); }
    if (id !== CID && (window.__late && window.__late[id]  || !(id === 'augusta' && typeof AUG_HOLES === 'undefined') && !(id === 'osler' && typeof OSLER_HOLES === 'undefined') && !(id === 'riviera' && typeof RIV_HOLES === 'undefined') && !(id === 'pinevalley' && typeof PV_HOLES === 'undefined') && !(id === 'countydown' && typeof CD_HOLES === 'undefined')) && (BOOT_FINISH || !jobs.has(keyOf(id, NINE.first(id))))) { const J = (BOOT_FINISH && jobs.get(keyOf(id, NINE.first(id)))) || start(id, NINE.first(id)); J.bootA = true; if (!BA.q.includes(J)) BA.q.push(J); } return true; } 
  function bootPump() {  try { if (BOOT_LINE) blPumpIn(); bootPump0(); if (BOOT_LINE) blPumpOut(); } catch (e) { console.error(e); if (++BA.errs > 20) bootDone(); else setTimeout(bootPump, BOOT_ASYNC.idle); } } 
  function bootPump0() { mrBoot();  if (BOOTW.t) { const d = performance.now() - BOOTW.t; BOOTW.t = 0; BOOTW.n++; BOOTW.ms += d; BOOTW.max = Math.max(BOOTW.max, d); if (GPU_PACE && GPQ.wt && performance.now() - GPQ.wt < 250) BOOTW.gpu += d; }  const A = BOOT_ASYNC, t0 = performance.now(), bms = GPU_PACE && GPQ.wt && t0 - GPQ.wt < 250 ? Math.min(A.ms, GPU_PACE.slice) : A.ms;  if (MAPC_LATE) mapLateIn(false);  if (CARD_KEEP) cardLateIn(false); 
    for (;;) { const L = BA.q.filter(J => !J.ready && !J.err && jobs.get(J.key) === J); if (!L.length) { if (ownWait()) { setTimeout(bootPump, A.idle); return; } return bootDone(); }  let moved = false;
      for (const J of (BOOT_WIDE ? L : L.slice(0, A.par))) { do blStep(J, step);  while (!J.ready && !J.idle && performance.now() - t0 < bms); if (!J.idle) moved = true; if (performance.now() - t0 >= bms) break; }
      if (performance.now() - t0 >= bms) { blHop(bootPump);  return; } if (!moved) { BOOTW.t = performance.now();  setTimeout(bootPump, A.idle); return; } } }
  function bootDone() { if (CARD_KEEP) try { cardLateIn(true); } catch (e) { console.error(e); }  if (MAPC_LATE) try { mapLateIn(true); } catch (e) { console.error(e); }  BOOT_HOLD = false; try { for (const id in COURSE_DEF) if (!COURSE_DEF[id].dev && id !== BA.cid) { const J = jobs.get(keyOf(id, NINE.first(id))); BMARK(id + ':' + NINE.first(id) + (J ? (J.err ? ' FAILED' : J.ready ? ' built' : ' building') : ' not built (its data not loaded yet?)')); } BMARK('all builds done'); } catch (e) {} 
    if (BOOT_ALL && HOLE_PREWARM && !BOOT_REHEARSE) for (const J of [...jobs.values()]) if (J.ready && !J.err && !J.warmed) warmOne(J); const r = BA.res; BA.res = null; if (r) r(); }
  const bootWait = () => BA.p || Promise.resolve(); 
  function boot() { try { if (!ROUGH_WORKER) return boot0(); BUILD_SYNC = true; try { return boot0(); } finally { BUILD_SYNC = false; } } finally { if (CARD_KEEP) try { if (!BA.p) cardLateIn(true); cardBootEnd(); } catch (e) { console.error(e); }  if (MAPC_LATE && !BA.p) try { mapLateIn(true); } catch (e) { console.error(e); } if (BOOT_WIDE && MAPC_LATE && BA.p) try { mapLateIn(false); } catch (e) { console.error(e); }  try { if (!(HS && HS.ud && HS.ud.mapLate)) window.__mapcPF = null; } catch (e) {}  if (TILE_WORKER) { const ask = () => { try { const P = TILE_KEEP && window.__tile; if (P && !P.t1 && performance.now() - P.t0 < 600) { setTimeout(ask, 20); return; }  tileAsk('needle', NEEDLES); if (FESCUE) tileAsk('fescue', FESCUE_TILE); } catch (e) {} }; ask(); } } }  
  function boot0() { 
    const HD = { cid: CID, i: HOLE_N, key: keyOf(CID, HOLE_N), v: null, n: 0 }; const it = steps(HD, false); S4_BG = false;  try { while (!it.next().done) HD.n++; } finally { S4_BG = true; } HD.v = holeVars(); HD.ready = true; use(HD); if (AHEAD_DELAY) AHEAD_DELAY.at = performance.now(); 
    const mid = BOOT_ALL_MID && HOLE_N !== NINE.first(CID) && CID !== 'tut'; if (mid) { const f = NINE.first(CID); let J = jobs.get(keyOf(CID, f)); if (!J) { J = start(CID, f); J.keepPins = true; if (HUNT_PIN_AT_PLAY && pinRoll(CID)) J.played = true; } while (!J.ready && !J.err) step(J); BMARK(CID + ':' + f + (J.err ? ' FAILED' : ' built') + ' (for Home)'); } 
    if (HOLE_N === NINE.first(CID) || mid) for (const id in COURSE_DEF) if (!COURSE_DEF[id].dev && !COURSE_DEF[id].lazy) if (!(BOOT_ASYNC && !mid && CID !== 'tut' && bootQ(id)))  if (id !== CID && !(id === 'augusta' && typeof AUG_HOLES === 'undefined') && !(id === 'osler' && typeof OSLER_HOLES === 'undefined') && !(id === 'riviera' && typeof RIV_HOLES === 'undefined') && !(id === 'pinevalley' && typeof PV_HOLES === 'undefined') && !(id === 'countydown' && typeof CD_HOLES === 'undefined')  && (BOOT_FINISH || !jobs.has(keyOf(id, NINE.first(id))))) { const J = (BOOT_FINISH && jobs.get(keyOf(id, NINE.first(id)))) || start(id, NINE.first(id)); while (!J.ready && !J.err) step(J); } if (!BA.p)  try { if (HOLE_N !== NINE.first(CID) && !mid) BMARK('no course prebuilds: page on ' + CID + ':' + HOLE_N); else for (const id in COURSE_DEF) if (!COURSE_DEF[id].dev && id !== CID) { const J = jobs.get(keyOf(id, NINE.first(id))); BMARK(id + ':' + NINE.first(id) + (J ? (J.err ? ' FAILED' : J.ready ? ' built' : ' building') : ' not built (its data not loaded yet?)')); } } catch (e) {}  if (BOOT_ALL && HOLE_PREWARM && !BOOT_REHEARSE) for (const J of [...jobs.values()]) if (J.ready && !J.err && !J.warmed) warmOne(J); }   
  
  function go(cid, i, holes, then, { pill = true, hold = 0, fresh = false, card = false, newRound = false } = {}) {  
    if (HUNT_PIN_AT_PLAY && newRound && pinRoll(cid) && i === NINE.first(cid)) { const J = jobs.get(keyOf(cid, i)) || (cur && cur.key === keyOf(cid, i) ? cur : null); if (J && J.played) fresh = true; }  
    const RD = jobs.get(keyOf(cid, i)), rd = !!(RD && RD.redeal && !RD.err && (fresh || newRound) && !window.__mpRoom && !window.__mpIn); 
    if (!fresh && !rd && cur && cur.cid === cid && cur.i === i) { cancel(); if (then) then(); return; }
    let HD = jobs.get(keyOf(cid, i)); if (!HD || HD.err || (fresh && !rd)) { if (HD) drop(HD); HD = start(cid, i); }
    if (NE && NE.J === HD && !NE.e.go) { NE.e.go = performance.now(); NE.e.rdy = !!HD.ready; NE.e.n = HD.n; } 
    if (SWAPP) SWAPP.go(keyOf(cid, i), !!HD.ready, HD.n, HD.ready ? 'done' : HD.gpu ? 'its trip to the graphics chip (step ' + HD.n + ')' : HD.n ? 'its script steps (step ' + HD.n + ' of about ' + Math.round(est) + ')' : 'not started'); 
    const rdy = !!HD.ready;  const fin = () => { const t0 = performance.now(); ROUND.holes = holes; try { sessionStorage.setItem('tp_round', JSON.stringify({ holes })); } catch (e) {} use(HD); if (AHEAD_DELAY) { AHEAD_DELAY.at = t0; AHEAD_DELAY.w = !rdy; } MENU.course = CID; const t1 = performance.now(); if (then) then(); swapMs = [Math.round(t1 - t0), Math.round(performance.now() - t1)]; if (SWAPP) SWAPP.done(HD.key, t1 - t0, performance.now() - t1); }; 
    if (((KEEP_HOME1 && HD.keepPins) || HD.redeal) && HD.ready && !HD.warmed) warmOne(HD); 
    if (HD.ready && !hold) { cancel(); fin(); return; }
    want = { HD, done: fin, pill, card, meta: meta(cid, i), at: performance.now() + hold }; ahead(); if (pill) { PILL.show(pill === 'home', want.meta); PILL.set(HD.n / est); } }
  function showPill() { if (!want || want.pill) return; want.pill = 'home'; PILL.show(true, want.meta); PILL.set(want.HD.n / est); } 
  function meta(cid, i) { const c = COURSE_DEF[cid]; return (c.list || (c.list = c.holes()))[i - 1]; } 
  function then(fn) { if (!want) { fn(); return; } const d = want.done; want.done = () => { d(); fn(); }; if (!want.pill && !(typeof MENU === 'object' && MENU.on)) { want.pill = true; PILL.show(false, want.meta); PILL.set(want.HD.n / est); } } 
  function cancel() { if (want) { want = null; PILL.hide(); } }
  function replay(cid) { 
    const f = NINE.first(cid); for (const HD of [...jobs.values()]) if (HD.cid === cid) { if (HD.i === f && !HD.err) HD.played = true; else if (HD !== cur && !(want && want.HD === HD)) drop(HD); } if (cur && cur.cid === cid && cur.i === f) cur.played = true; ahead(); }
  function forget(cid) { for (const HD of [...jobs.values()]) if (HD.cid === cid && HD !== cur && !(want && want.HD === HD)) drop(HD); ahead(); } 
  function calm(now) { 
    return !MENU.on && !INTRO.on && !FLY.on && !(HOLE_CALM && CONFETTI.on) && now >= FLY_CALM_AT && G.view !== 'flight' && SW.phase === 'idle' && !G.camTween && !G.preview && Math.abs(G.aimT - G.aimGoal) < 1e-3 && !down && now - lastPtr > 400; }
  let warmUntil = 0;
  const TPT = { at: 0 }; function tutPre() { 
    if (!TUT_PRE || !COURSE_DEF.tut) return false; const J = jobs.get(keyOf('tut', 1)); if (!J || !J.ready || J.err || J === cur || !J.v || !J.v.HS || J.tpDone) return false; let did = false, wait = false;
    within(J, () => { if (TUT_PRE.flag && FLAG_PRE && !HS.ud.flag) { homeFlagPre(); if (HS.ud.flag) did = true; else wait = true; } 
      if (!did && TUT_PRE.geese && HS.ud.geese) { const u = GEESE.preOne() || GEESE.texs().find(x => !GEESE.sent(x)); if (u) { try { renderer.initTexture(u); } catch (e) {} GEESE.sent(u, true); did = true; } } });
    if (!did && !wait) J.tpDone = true; return did; }
  function prewarm(now) { 
    if (!HOLE_PREWARM || !MENU.on || INTRO.on || want || down || now < warmUntil || (PREWARM_CALM && now < (INTRO.calm || 0)) || !(now - lastPtr > 1500 || (MENU.fade && !MENU.hold))) return false;
    const HD = [...jobs.values()].find(j => j.ready && !j.err && !j.warmed && j !== cur && j.v && j.v.HS && j.v.HS.group); if (!HD) return false; const t0 = performance.now(); warmOne(HD);
    warmUntil = performance.now() + Math.min(250, (performance.now() - t0) * 6); return true; }
  function astcTick(now) { 
    if (ASTCM.off || !((MENU.on && !INTRO.on && !down && now - lastPtr > 600  && now > (INTRO.calm || 0) && !(HOME_SWAP_SETTLE && now - homeSwapAt < 1500)) || calm(now))) return false;
    if (!ASTCM.warm && !MENU.on) return false; 
    if (!ASTCM.it) { const J = [...jobs.values()].find(j => { if (!j.ready || j.err || j === cur || !j.v || !j.v.courseTex) return false; const t = j.v.courseTex, p = renderer.properties.get(t); return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version && !t.__glr && glGone(t) && j.v.MAP); }); if (!J || !astcReady()) return false; ASTCM.job = J; { const u = J.v.HS && J.v.HS.ud; ASTCM.it = astcG(J.v.courseTex, Math.floor(J.v.MAP.W), Math.floor(J.v.MAP.H), ASTC_KEEP && u && u.akey && u.akMini ? J.v : null); }  }
    const J = ASTCM.job; if (J.dead || J === cur) { try { ASTCM.it.return(); } catch (e) {} ASTCM.it = null; return false; }  let r; try { r = ASTCM.it.next(); ASTCM.warm = true; } catch (e) { console.error(e); ASTCM.off = 'error'; r = { done: true }; } if (r.done) ASTCM.it = ASTCM.job = null; return true; }
  function mrSwapTick(now) { 
    if (MRD.off || document.hidden || !MENU.on || INTRO.on || down || now - lastPtr <= 600 || now <= (INTRO.calm || 0) || now - homeSwapAt < 1500) return false;
    if (!MSW.it) { let v = null, J = null; if (cur && mrSwapFor(v = holeVars())) J = cur; else { v = null; for (const j of jobs.values()) if (j.ready && !j.err && j !== cur && j.v && mrSwapFor(j.v)) { J = j; v = j.v; break; } } if (!J) return false; MSW.v = v; MSW.p = renderer.properties; MSW.it = mrSwapG(v, () => !!J.dead); }
    if (MSW.p !== renderer.properties) {  const v = MSW.v; MSW.v = MSW.it = null; if (v && v.courseTex) v.courseTex.__mrNo = false; return false; }
    try { if (MSW.it.next().done) MSW.it = MSW.v = null; } catch (e) { console.error(e); MSW.it = MSW.v = null; } return true; }
  function warmOne(HD) { if (!HD.v || !HD.v.HS || !HD.v.HS.group || HD === cur) return; HD.warmed = true; const cg = HS.group, cv = cg.visible, off = [];
    try { within(HD, () => { const g = HS.group, W1 = CD_WARM1 && g.userData.cdW1 ? [] : null; g.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { o.frustumCulled = false; off.push(o); } if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); cg.visible = false; scene.add(g); 
        try { cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } finally { renderer.setScissorTest(false); scene.remove(g); cg.visible = cv; for (const o of off) o.frustumCulled = true; if (W1) for (const [o, c] of W1) o.count = c; } }); } catch (e) { console.error(e); } }
  
  const GLD = { it: null, HD: null, to: 0, ms: 50, bg: 5 }; 
  const glGone = t => { const im = t && t.image; return !!im && (im.__direct === null || (!im.data && (im.width === 0 || im.height === 0))); }; 
  function* glUp(t) { if (MAP_DIRECT && t.image && t.image.__direct) yield* mapStripsD(t); else if (MAP_STRIPS && stripsOK(t)) yield* mapStrips(t); else { yield; t.needsUpdate = true; try { renderer.initTexture(t); } catch (e) {} } } 
  function* glPaint() { if (MAPC_LATE) mapLateIn(true);  if (MEM_FREE && HS && HS.ud) memAll(HS.ud.memf); 
    const ct = courseTex, gt = GREENTEX && GREENTEX.tex;
    if (ct && (glGone(ct) || ct.__glr)) { const im = LAB_POST_SLICE ? yield* mapPostG(BUILD_CHUNK2)  : labPostPaint(yield* paintCourseSteps(BUILD_CHUNK2)); ct.image = im; ct.__glr = false; if (TEX_FREE) ct.onUpdate = texFree; yield; } 
    if (gt && (glGone(gt) || gt.__glr)) { const r = BUILD_CHUNK3 ? yield* greenTexG(true) : greenTex(); if (r && r.tex) { gt.image = r.tex.image; gt.__glr = false; if (TEX_FREE) gt.onUpdate = texFree; } yield; } }
  function glStand(ct, gt) { 
    const mi = HS && HS.mini, B = mi && mi.base; if (!B || !B.width || !MAP) return 0; let n = 0;
    if (ct && (glGone(ct) || ct.__glr)) { ct.image = B; ct.onUpdate = null; ct.__glr = true; ct.needsUpdate = true; n++; }
    if (gt && (glGone(gt) || gt.__glr) && GREENTEX.box) { const b = GREENTEX.box, k = mi.bs * MAP.ppy, c = document.createElement('canvas'); c.width = c.height = 64; try { c.getContext('2d').drawImage(B, (b.x - MAP.U0) * k, (MAP.V1 + b.y) * k, b.z * k, b.w * k, 0, 0, 64, 64); } catch (e) {} gt.image = c; gt.onUpdate = null; gt.__glr = true; gt.needsUpdate = true; n++; }
    return n; }
  function* glCur() { const t0 = performance.now(), ct = courseTex, gt = GREENTEX && GREENTEX.tex, st = glStand(ct, gt); let n = 0;
    if (ASYNC_COMPILE) { let AL = null; try { AL = acKick(scene); } catch (e) { AL = null; } if (AL) { n = AL.length; yield* acWaitG(AL); try { acCompile(AL.objs); } catch (e) {} } } 
    const t1 = performance.now(); glrShow(); yield; yield* glPaint(); const tp = performance.now(); for (const t of [ct, gt]) if (t && t.image && !glGone(t) && !t.__glr) yield* glUp(t);
    glrNote('hole on screen: ' + n + ' programs ' + Math.round(t1 - t0) + ' ms' + (st ? ' (' + st + ' stand-ins)' : '') + ', painted ' + Math.round(tp - t1) + ' ms, sent ' + Math.round(performance.now() - tp) + ' ms'); }
  function* glJob(HD) { yield; yield* glPaint(); yield* upload(); if (PREWARM_SKIP) HD.warmed = true; }
  function glPump() { GLD.to = 0; const it = GLD.it; if (!it || GLR.lost) return; if (cur !== GLD.HD) { glRestore(); return; } const t0 = performance.now(); let idle = false;
    try { for (;;) { STEP_T0 = performance.now(); S4_BG = true; BOOT_JOB = false; const r = it.next(); if (r.done) { GLD.it = null; glrDone(); return; } if (r.value === HATCH_WAIT) { idle = true; break; } if (performance.now() - t0 > (GLR.hold ? GLD.ms : GLD.bg)) break; } }
    catch (e) { console.error(e); GLD.it = null; glrDone(); return; } GLD.to = setTimeout(glPump, idle ? 4 : GLR.hold ? 0 : 16); } 
  function glLost() { clearTimeout(GLD.to); GLD.to = 0; if (GLD.it) { try { GLD.it.return(); } catch (e) {} GLD.it = null; } }
  function glRestore() { glLost();
    for (const HD of [...jobs.values()]) { if (HD.err || HD.dead || HD.parked) continue; 
      if (HD.ready) { if (HD.v && HD.v.HS) { HD.it = glJob(HD); HD.ready = false; HD.full = false; HD.warmed = false; } }
      else if (HD.gpu) { const w = want && want.HD === HD, kp = HD.keepPins, pl = HD.played, ba = HD.bootA, re = HD.redeal; drop(HD); const J = start(HD.cid, HD.i); J.redeal = re; J.keepPins = kp; J.played = pl; if (ba) { J.bootA = ba; BA.q.push(J); } if (w) want.HD = J; } }
    GLD.HD = cur; if (cur) { GLD.it = glCur(); GLD.to = setTimeout(glPump, 0); } else glrDone(); }
  function glScan(all) {  const out = []; const P = renderer.properties;
    const one = (k, grp, v) => { const T = new Map(), add = (t, w) => { if (t && t.isTexture && !T.has(t)) T.set(t, w); }; grp.traverse(o => { for (const m of [].concat(o.material || [])) { for (const x in m) add(m[x], m.type + '.' + x + ':' + o.name); if (m.uniforms) for (const x in m.uniforms) add(m.uniforms[x].value, m.type + '.u.' + x + ':' + o.name); } }); let bad = 0; const oth = [];
      for (const [t, w] of T) { const p = P.get(t); if (glGone(t) && !(p.__webglTexture && p.__version === t.version)) bad++; if (all && glGone(t) && t !== v.courseTex && !(v.GREENTEX && t === v.GREENTEX.tex)) oth.push(w); } out.push(k + ' ' + T.size + ' ' + bad + (oth.length ? ' other: ' + oth.join(', ') : '')); };
    if (cur && HS) one('cur:' + cur.key, HS.group, { courseTex, GREENTEX }); for (const j of jobs.values()) if (j.v && j.v.HS) one(j.key + (j.ready ? '' : '*'), j.v.HS.group, j.v); return out; }
  function tick(now) {
    if (GL_RESTORE && GLR.busy) return; 
    if (DISPOSE_LATER && disQ.length) disposeTick();  if (LEAN_ROUND && PKQ.length) parkTick(); 
    const ol0 = FB.st.late; if (fbOn) fbStart(now);  if (NEXT_CATCH) { if (OR.pc >= 0) { const a = OR.ab[OR.pc]; a[0]++; if (FB.st.late > ol0) a[1]++; if (a[0] > 600) { a[0] /= 2; a[1] /= 2; } } OR.pc = !want && cur && busyOK(now) && !calm(now) ? 0 : -1; }  const wr0 = !!(want && want.HD.ready); 
    if (INTRO_PRE && INTRO.fill) return; 
    if (HOME_SWAP_SETTLE && !want && now - homeSwapAt < HOME_SWAP_SETTLE.ms) return; 
    if (prewarm(now)) return; if (TUT_PRE && MENU.on && !INTRO.on && !want && !down && now - lastPtr > 400 && now >= (INTRO.calm || 0) && now - TPT.at > 250) { TPT.at = now; if (tutPrep() || tutPre()) return; } 
    const W = want && want.HD, HD = W && !W.ready ? W : W ? null : LEAN_ROUND ? leanNext() : (ORDER_NEXT && ordNext())  || [...jobs.values()].find(j => !j.ready); 
    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return; 
    if (MAP_ASTC) { if (W || HD) ASTCM.q[2]++; else if (astcTick(now)) { ASTCM.q[0]++; return; } else ASTCM.q[1]++; } 
    if (HD) { if (AHEAD_GPU && SWAP_SETTLE && !W && HD.gpu && !HD.ready && !MENU.on && !INTRO.on && now - AHEAD_DELAY.at < Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms)) { ordHeld(HD, W, 1); return; }  if (!W && AHEAD_DELAY && !MENU.on && !INTRO.on && now - AHEAD_DELAY.at < (SWAP_SETTLE && ((AHEAD_DELAY.w && !(NEXT_CATCH && NEXT_CATCH.settle))  || AHEAD_ALL) ? Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms) : AHEAD_DELAY.ms)) { ordHeld(HD, W, 0); return; }    const cm = !W && calm(now), hm = !W && !cm && (MENU.on || INTRO.on) && !down && now - lastPtr > 400 && now > (INTRO.calm || 0), bz = !W && !cm && !hm && BUILD_ADAPT && BUILD_BUSY && busyOK(now); 
      if (!W && !cm && !hm && !bz) { ordHeld(HD, W, 2); return; } if (bz && HD.gpu && !BUILD_BUSY_GPU) return; let budget = !W ? (HOME_BG_WARM && (MENU.on || (PRE_FAST && INTRO.on)) ? BUDGET.home : BUDGET.calm) : MENU.on && !want.card ? BUDGET.home : BUDGET.wait;  
      if (BUILD_ADAPT && (cm || bz)) budget = adaptB(cm); else if (WAIT_SLICE && W && budget === BUDGET.wait) budget = waitB(); if (BUSY_FLOOR && bz && !HD.gpu && FB.scale >= 1 && FB.hold <= 0 && G.view === 'flight') budget = Math.max(budget, BUSY_FLOOR.ms);  else if (WAIT_SLICE && budget === BUDGET.home) budget = WAIT_HOME_PILL && W && MENU.on && want.pill ? waitB() : Math.min(BUDGET.home, waitB());   if (INTRO_WAIT_ALL && INTRO.hold && !W) budget = Math.max(budget, waitB()); 
      if (BUILD_DEADLINE && !W && (cm || bz) && !MENU.on && G.ball && (G.mode === 'putt' || G.lie === 'green')) budget = Math.max(budget, BUILD_DEADLINE.k * FB.iv - ownMs()); 
      if (LEAN_ROUND && W && HD.lean && MENU.on && want.pill) budget = Math.max(budget, LEAN_ROUND.pill);  let cb0 = 0; if (NEXT_CATCH && bz && !HD.gpu && HD === ordNext()) { const f = catchB(now); if (f > budget) { cb0 = budget > .5 ? budget : .01; budget = f; } }  if (budget < .5) { ordHeld(HD, W, 3); return; } const one = bz && HD.gpu, t0 = performance.now(); 
      if (BUILD_FIT && !W) { let ls = 0; UPC.b = 0; do { const s0 = performance.now(); step(HD); ls = performance.now() - s0; } while (!HD.ready && !HD.idle && !one && (hm || !upFull())  && performance.now() - t0 + ls < budget); } 
      else do step(HD); while (!HD.ready && !HD.idle && !one && performance.now() - t0 < budget);
      if (LEAN_ROUND && HD.lean && HD.idle && !HD.ready) for (const J of [...jobs.values()].filter(j => j.lean && !j.ready && !j.parked && j !== HD).sort((a, b) => a.rk - b.rk)) { if (performance.now() - t0 >= budget) break; do step(J); while (!J.ready && !J.idle && performance.now() - t0 < budget); } 
      if (fbOn) { const d = performance.now() - t0, k = W ? 'wait' : bz ? 'busy' : 'calm'; FB.bt += d; FB.st[k]++; FB.st[k + 'Ms'] += d; ordRan(HD, W, d, now); if (cb0) { OR.cf++; OR.cm += Math.max(0, d - cb0); } if (NEXT_CATCH && OR.pc === 0 && bz) OR.pc = cb0 ? 2 : 1;  }
      if (W && want.pill) PILL.set(HD.n / est); }
    if (want && want.pill) PILL.net(!want.HD.ready && ltrOut(want.HD.cid, want.HD.i)); 
    if (want && want.HD.ready && now >= (want.at || 0) && !(WAIT_DONE_NEXT && fbOn && !wr0 && FB.bt > WAIT_DONE_NEXT.ms)) { const w = want;  want = null; PILL.hide(); if (w.HD.err) { console.error('hole build failed', w.HD.key); drop(w.HD); return; } w.done(); } }
  function homeReady() {  for (const id in COURSE_DEF) { const c = COURSE_DEF[id]; if (c.dev || c.noWait || (c.lazy && !OSL_HOME_PRE)) continue;  if (!isReady(id, NINE.first(id))) return false; } return true; }
  function isReady(cid, i) { const k = keyOf(cid, i), j = jobs.get(k); return !!(cur && cur.key === k) || !!(j && j.ready && !j.err); } 
  return { nineHint, get nine() { return NE ? { k: NE.k, ready: !!NE.J.ready, n: NE.J.n } : null; },  tutPre, showPill, warmAll, boot, bootTut, bootWait, go, then, tick, fend, cadB, cadMs, homeReady, get fb() { return { iv: FB.iv, own: ownMs(), scale: FB.scale, ...FB.st }; }, get work() { return FB.fs ? FB.bt + FB.ct : 0; },  cancel, ahead, forget, replay, isReady, ordTake,  get busy() { return !!want; }, get idle() { if (want || (DISPOSE_LATER && disQ.length)) return false; for (const j of jobs.values()) if (!j.ready && !j.err && !j.idle) return false; return true; }, skip() { FB.prev = 0; },  get prog() { return want ? Math.min(1, want.HD.n / est) : 1; },  glLost, glRestore, glScan, get glBusy() { return !!GLD.it; },  get cur() { return cur; }, flagOf(cid, i) { const j = jobs.get(keyOf(cid, i)), f = j && j.ready && j.v && j.v.HS && j.v.HS.ud && j.v.HS.ud.flag; if (MEM_FREE && f && f.ft && f.ft.__rp && !(f.ft.image && f.ft.image.width)) { try { return within(j, () => memPeek(f.ft)); } catch (e) { return null; } }  return f && f.ft && f.ft.image || null; },  get jobs() { return [...jobs.values()].map(j => ({ key: j.key, ready: j.ready, n: j.n, ms: Math.round(j.ms || 0), max: +(j.max || 0).toFixed(1), slow: j.slow || 0 })); }, get last() { return last; }, get swapMs() { return swapMs; }, get homeSwapAt() { return homeSwapAt; }, settle() { if (HOME_SWAP_SETTLE) homeSwapAt = performance.now(); },  AHEAD,
    get pmHeld() { return cur ? [cur, ...jobs.values()] : [...jobs.values()]; },  get mem() { 
      const sz = grp => { const G0 = new Set(), T0 = new Set(); let g = 0, t = 0; const tx = x => { if (x && x.isTexture && !SHARED.has(x) && !T0.has(x)) { T0.add(x); const im = x.image; if (im && im.width) t += im.width * im.height * 4 * (x.generateMipmaps !== false ? 4 / 3 : 1); } };
        grp.traverse(o => { const q = o.geometry; if (q && !G0.has(q)) { G0.add(q); for (const k in q.attributes) g += q.attributes[k].array.byteLength; if (q.index) g += q.index.array.byteLength; } if (o.isInstancedMesh) g += o.instanceMatrix.array.byteLength; for (const m of [].concat(o.material || [])) { for (const k in m) tx(m[k]); if (m.uniforms) for (const k in m.uniforms) tx(m.uniforms[k].value); } }); return { geoMB: +(g / 1048576).toFixed(2), texMB: +(t / 1048576).toFixed(2) }; };
      const out = []; if (cur && HS) out.push({ key: cur.key, on: true, ...sz(HS.group) }); for (const j of jobs.values()) if (j !== cur && j.v && j.v.HS) out.push({ key: j.key, ready: !!j.ready, ...sz(j.v.HS.group) }); return out; } };
})());

function tutRestart() { 
  const T = TUTOR; TUTOR = null; window.__TUTOR = null; try { T && T.stop(); } catch (e) { console.error(e); } TUT_ON = true;
  if (TUT_AGAIN_INPLACE && CID === 'tut') try { 
    clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting'); if (CARD_TAP_FIX) { G.tutCard = null; app.classList.remove('flying'); }  G.preview = null; G.stroke = 1; G.log = []; G.gimmeAdd = 0; G.parPend = null; G.camHold = false;
    try { TURF.wipe(); } catch (e) { console.error(e); } try { GEESE.reset(); } catch (e) { console.error(e); } try { if (FLY.on) FLY.stop(); } catch (e) { console.error(e); } FLY.reset();
    window.__tutAgainNow = true; TUTOR = TUTOR_MK(); window.__TUTOR = TUTOR;
    setupShot(0, 0, 'tee'); G.view = 'swing'; rings.visible = true; tracer.visible = tracerInk.visible = true; updateHUD(); tracerDirty = true; puttView(); startCamTween(1.2); settleTips(1300); return; } catch (e) { console.error(e); window.__tutAgainNow = false; }
  HOLESYS.go('tut', 1, [], () => { window.__tutAgainNow = true; try { TUTOR = TUTOR_MK(); window.__TUTOR = TUTOR; } catch (err) { console.error(err); history.replaceState(null, '', location.pathname + location.search + '#tutorial-hole'); location.reload(); return; } try { if (FLY.on) FLY.stop(); } catch (e) { console.error(e); } FLY.reset(); if (TUT_SCENE) try { placeBall(); } catch (e) { console.error(e); } startCamTween(1.2); settleTips(1300); }, { pill: true, fresh: true }); }  
function tutExit() { 
  const c = COURSE_DEF[store.get('course', 'hunt')] ? store.get('course', 'hunt') : 'hunt', f = NINE.first(c), T = TUTOR; TUT_ON = false; TUTOR = null; window.__TUTOR = null; try { T && T.stop(); } catch (e) { console.error(e); } try { $('#playBtn').textContent = 'Play'; } catch (e) {} 
  G.stroke = 1; G.log = []; G.gimmeAdd = 0; HOLESYS.go(c, f, [], () => { FLY.reset(); playHole(); }, { pill: true }); }
__SP.$007f4ee3 = () => { if (TUT_INPLACE) addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => { if (!tutWanted()) return; const go = () => { if (tutDefine()) try { HOLESYS.ahead(); } catch (e) {} }; if (tutDefine()) go(); else if (window.__tutLoad) window.__tutLoad(go); }, { timeout: 2500 }));
}; 
__SP.PILL = () => ((() => { const el = $('#holePill'), bar = el.querySelector('s'), hp = el.querySelector('.hpl'), sub = el.querySelector('.hr span'); let to = 0, was = null; 
  const place = () => { const r = $('#result'), b = $('#resBtns'); hp.style.top = ''; if (r.hidden || !b.offsetHeight) return; const a = el.getBoundingClientRect(), y = b.getBoundingClientRect().top - a.top - 16 - hp.offsetHeight; if (y > 0) hp.style.top = y + 'px'; }; 
  return { net(out) { if (out === (was !== null)) return; if (out) { was = sub.textContent; sub.textContent = 'No signal'; } else { sub.textContent = was; was = null; } },  show(home, h) { was = null; el.classList.toggle('home', !!home); if (h) { el.querySelector('b').textContent = `Hole ${h.n}`; el.querySelector('.hr span').textContent = `Par ${h.par} · ${h.yds} yds`; } clearTimeout(to); to = setTimeout(() => { el.hidden = false; place(); }, 120); }, 
    set(k) { bar.style.transform = `scaleX(${clamp(k, .04, 1).toFixed(3)})`; },
    hide() { clearTimeout(to); el.hidden = true; } }; })());

const TPH = { t: 0, r: 0 }; 
__SP.$c1dc3b8f = () => { if (window.TPA) TPA.st = () => { const o = { phase: TPA.ready ? 'playing' : 'loading' }; try { if (TPA.ready) o.phase = TUT_ON ? 'tutorial' : MENU.on ? 'home' : 'playing'; if (o.phase !== 'home' && o.phase !== 'loading') { o.course = CID; o.hole = HOLE.n; o.stroke = G.stroke; o.holes_done = (ROUND.holes || []).length; o.hole_secs = TPH.t ? Math.round((Date.now() - TPH.t) / 1000) : null; o.round_mins = TPH.r ? Math.round((Date.now() - TPH.r) / 6e3) / 10 : null; o.mp = !!window.__mpIn; } } catch (e) {} return o; };
};
function tpaHole() { try { if (REC_ON) REC.tee(); } catch (e) {}  if (!TP_AN || CID === 'tut') return; try { const mp = !!window.__mpIn, first = mp ? HOLE_N === NINE.first(CID) : !(ROUND.holes || []).length, now = Date.now(); if (first || !TPH.r) { TPH.r = now; tpa('round_start', { course: CID, first_hole: HOLE.n, mp, golfer: G.who }); } TPH.t = now; tpa('hole_start', { course: CID, hole: HOLE.n, par: HOLE.par, mp, holes_done: (ROUND.holes || []).length }); } catch (e) {} }
function playHole() { tpaHole();
  clearTimeout(G.resTO); if (G.drop) DROP.close(); FLY.stop();
  $('#result').hidden = true; $('#result').classList.remove('final'); app.classList.remove('resulting', 'flying', 'previewing', 'swinging', 'settling');
  G.preview = null; G.camTween = null; if (PC_HANDOFF) PC.hstop();  G.stroke = 1; G.log = []; G.gimmeAdd = 0; G.view = 'swing'; G.aimGoal = 0; G.aimT = 0; aimFrame = null;
  if (G.lefty !== handFor(G.who)) { G.lefty = handFor(G.who); setHand(false); G.curve = curveDefault(); }
  WIND.hole(HOLE_N); setupShotSliced(0, 0, 'tee'); { const s = swingPose(); camera.position.copy(s.pos); camLook.copy(s.look); camAim(camLook); }
  if (!CJ.g) tracer.visible = tracerInk.visible = rings.visible = true; updateHUD(); tracerDirty = true;
  if (!FLY.start(MENU.course + ':' + HOLE.n, BOOT.greet)) { startCamTween(1.6); settleTips(1700); if (BOOT.greet) setTimeout(BOOT.greet, 900); } }

function measure() { 
  if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope(); 
  let ty = 0; try { ty = (new DOMMatrixReadOnly(getComputedStyle($('#bottom')).transform).m42 || 0) * UIS.s; } catch (e) {} 
  RECT.ctrls = ['#dialWrap', '#strike', '#strikeCap', '#clubBtn', '#mini', '#knobPick'].map(q => { const r = $(q).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top - ty, bottom: r.bottom - ty, width: r.width, height: r.height }; });
  RECT.ctrlT = Math.min(...RECT.ctrls.slice(0, 5).filter(r => r.height > 0).map(r => r.top));
  RECT.distB = $('#dist').getBoundingClientRect().bottom; RECT.hudB = Math.max($('#tr').getBoundingClientRect().bottom, $('#dist').getBoundingClientRect().bottom, $('#player').getBoundingClientRect().top + 138 * UIS.s); if (TUT_CAM && TUT_ON && window.__TUTOR && __TUTOR.topB) { RECT.hudB = Math.max(RECT.hudB, __TUTOR.topB); RECT.distB = Math.max(RECT.distB, __TUTOR.topB); }  RECT.app = app.getBoundingClientRect(); RECT.canvas = canvas.getBoundingClientRect(); const s = app.classList.contains('swinging') ? 1.06 : 1, d = dial.getBoundingClientRect(); RECT.dialTop = d.top - ty + d.height * (1 - 1 / s) / 2; }
const ROT_CHEAP = { wait: 3000, pr: 400 }; 
const RZ = { q: false, w: 0, h: 0, s: null, t: 0, t0: 0, live: false, ok: false, n: 0, skip: 0, late: 0, ms: 0, wt: 0, v: null };
function rzGpu(now, max) { 
  let gl; try { gl = renderer.getContext(); if (!gl.fenceSync || gl.isContextLost()) { RZ.s = null; return true; } } catch (e) { RZ.s = null; return true; }
  if (!RZ.s) { try { RZ.s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } catch (e) { RZ.s = null; return true; } RZ.t = now; return false; }
  let ok = false; try { ok = gl.getSyncParameter(RZ.s, gl.SYNC_STATUS) === gl.SIGNALED; } catch (e) { ok = true; }
  if (!ok && now - RZ.t < max) return false; if (!ok) RZ.late++; try { gl.deleteSync(RZ.s); } catch (e) {} RZ.s = null; return true; }
function rzAsk(w, h) {  const v = renderer.getSize(RZ.v || (RZ.v = new THREE.Vector2())); if (v.x === w && v.y === h) { if (RZ.q) RZ.q = false; RZ.skip++; return; } if (!RZ.live) { renderer.setSize(w, h, false); cvTouched(); return; } RZ.q = true; RZ.w = w; RZ.h = h; }
function rzTick(now) {  RZ.live = true; RZ.ok = false; if (!RZ.q && !(!PR_FORCE && SC.pending && SC.pending !== glPR)) { RZ.t0 = 0; return; } if (!RZ.t0) RZ.t0 = now; if (!rzGpu(now, RZ.q ? ROT_CHEAP.wait : ROT_CHEAP.pr)) return; RZ.wt = Math.max(RZ.wt, now - RZ.t0); RZ.t0 = 0; RZ.ok = true;
  if (RZ.q) { RZ.q = false; const t = performance.now(); renderer.setSize(RZ.w, RZ.h, false); cvTouched();  RZ.n++; RZ.ms = Math.max(RZ.ms, performance.now() - t); } }
function resize() { measure(); sizeTrTop(); const r = RECT.app; if (ROT_CHEAP) rzAsk(r.width, r.height); else { renderer.setSize(r.width, r.height, false); cvTouched(); }  grain.size(r.width, r.height); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); if (DESK_FULL) { if (DESK_FULL.on && DESK_FULL.lift) camera.setViewOffset(r.width, r.height, 0, r.height * DESK_FULL.lift, r.width, r.height); else if (camera.view && camera.view.enabled) camera.clearViewOffset(); }  sizeTrail(); }
const deskLift = () => DESK_FULL && DESK_FULL.on && DESK_FULL.lift ? 2 * DESK_FULL.lift : 0; 
__SP.$88aa3fc8 = () => { window.addEventListener('resize', resize);
};
__SP.$fc160bda = () => { window.addEventListener('orientationchange', () => setTimeout(resize, 200));
};
__SP.$9e86ab78 = () => { resize();
};
__SP.$b7b9dc1c = () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); sizeTrTop(); });
};
__SP.$fa2c3c3f = () => { buildStrikeViews();
};
__SP.$3eca450a = () => { BMARK('builds');
};
__SP.$c7acc42e = () => { if (BOOT_AHEAD_HOLD && !ROUND.auto && CID !== 'tut') BOOT_AHEAD_ON = true;
};
 __SP.$3d4db503 = () => { HOLESYS.boot();
};
__SP.$89459918 = () => { BMARK('builds done'); if (KICK_FIRST) blKick(); 
}; 
__SP.$921190eb = () => { WIND.hole(HOLE_N);
};
__SP.$d77f4af8 = () => { setupShot(0, 0, 'tee'); if (/[?&]prof\b/.test(location.search)) { BMARK('first set-up'); if (BOOT_LINE) blFd0(); } 
};
__SP.$2adf6d04 = () => { { const s = swingPose(); camera.position.copy(s.pos); camLook.copy(s.look); camAim(camLook); }
};
__SP.$a8405009 = () => { if (!G.firstSwing || TIPS_OFF) $('#coach').classList.add('off'); 
};
__SP.$11670072 = () => { setTimeout(() => setHand(true), 400);
};
__SP.$c20d944d = () => { BOOT.greet = () => setTimeout(() => { if (G.firstSwing) AV.say(line('greet'), { mood: 'happy', moodFor: 1.2, pre: false }); else sayPre(() => AV.say(preShotLine(), { mood: 'happy', moodFor: 1.2, pre: true })); }, 350);
}; 
__SP.last = () => (performance.now());



const PR_FLOOR = .75; 
const HOME_PR_PLAY = true; 
const PR_SOONER = .25; 
const FPS_CAP = null;   
const SCALE_BACKOFF = { w0: 8000, max: 60000, fail: 20000, stable: 60000, after: 30000, heavy: true, hole: false }; 
const SCALE_CEIL = { tries: 2, retry: 600000 }; 
const PR_HOLD = /[?&]noprhold\b/.test(location.search) ? null : { base: 180000, max: 1800000, forget: 43200000, up: 20000, down: 60000, ok: 60000, lf: .2, vis: 3000, back: 1500, gap: 38000 }; 
const PRH = { on: false, f: {}, lv: 0, at: 0, low: 0, S: 0, sT: 0, sAt: 0, sWhy: '', q: 0, real: 0, menu: null, dn: null, lf: null, undo: null, offAt: -1e9, n: { up: 0, fail: 0, off: 0, ok: 0, undo: 0 } }; 
function prhInit() { const P = PRH; P.on = true; P.S = PR_SAVED ? Math.min(GLMAX, Math.max(.75, PR_SAVED)) : GLMAX;
  try { const o = JSON.parse(localStorage.getItem('tp_prh') || 'null'); if (o && o.f) for (const k in o.f) { const r = o.f[k]; if (r && r[0] > 0 && Date.now() - r[1] < PR_HOLD.forget) P.f[k] = { n: r[0], t: r[1] }; } if (o && o.s && o.s[0] === P.S) { P.sT = o.s[1] || 0; P.sWhy = o.s[2] || ''; } } catch (e) {}
  try { document.addEventListener('visibilitychange', () => { try { prhVis(); } catch (e) {} }); } catch (e) {} }
function prhPut() { try { const P = PRH, f = {}; for (const k in P.f) f[k] = [P.f[k].n, P.f[k].t]; localStorage.setItem('tp_prh', JSON.stringify({ f, s: [P.S, P.sT, P.sWhy] })); } catch (e) {} }
function prhSave(lv, why) { const P = PRH; if (!PR_REMEMBER || P.S === lv) return; P.S = lv; P.sT = Date.now(); P.sAt = performance.now(); P.sWhy = why; try { localStorage.setItem('tp_pr', String(lv)); } catch (e) {} prhPut(); } 
const PR_ALIGN = !/[?&]nopralign\b/.test(location.search); 
function prhClear() { SC.hist.length = 0; if (SC.ownH) SC.ownH.length = 0; if (SC.vH) SC.vH.length = 0; }
function prhTick(now, ft) { const P = PRH, K = PR_HOLD; if (!P.on) prhInit(); 
  const home = !!MENU.on; if (home !== P.menu) { P.menu = home; P.lv = 0; if (home) { prhClear(); P.q = now + K.back; } } 
  if (now < P.q) return true; if (home) return false;
  if (!P.lv) { P.lv = glPR; P.at = 0; } else if (glPR !== P.lv) { if (glPR < P.lv) { P.dn = { from: P.lv, to: glPR, at: now, S: P.S, fl: P.lf && now - P.lf.at < 2000 ? P.lf : null }; if (P.real === glPR && glPR < P.S) prhSave(glPR, 'stepped down, a quarter of the frames late without our own work'); } P.real = 0; P.lv = glPR; P.at = 0; } else P.at += ft; 
  if (glPR < P.S) P.low += ft; else P.low = 0;
  if (glPR > P.S ? P.at >= K.up : glPR < P.S && P.low >= K.down && P.at >= K.up) prhSave(glPR, glPR > P.S ? 'held ' + Math.round(K.up / 1000) + ' s' : 'stayed down ' + Math.round(K.down / 1000) + ' s');
  if (P.f[glPR] && P.at >= K.ok) { delete P.f[glPR]; P.n.ok++; prhPut(); } 
  return false; }
function prhNo(now) { const P = PRH, K = PR_HOLD; if (!P.on) prhInit(); 
  const to = Math.min(HOME_PR_CAP && MENU.on ? Math.min(GLMAX, HOME_PR, HOME_PR_PLAY && MENU.pr ? MENU.pr : 1e9) : GLMAX, glPR + .25), k = (MENU.on ? 'h' : '') + to, r = P.f[k];
  if (r) { const d = Date.now() - r.t; if (d > K.forget || d < 0) delete P.f[k]; else if (d < Math.min(K.max, K.base * Math.pow(2, r.n - 1))) { if (now - P.offAt > K.gap) { P.n.off++; P.offAt = now; } return true; } }
  P.n.up++; return false; }
function prhFail(now) { const P = PRH; if (!P.on) prhInit(); const k = (MENU.on ? 'h' : '') + glPR, r = P.f[k]; P.lf = { k, o: r ? { n: r.n, t: r.t } : null, at: now, bw: SC.bw }; P.f[k] = { n: (r ? r.n : 0) + 1, t: Date.now() }; P.n.fail++; prhPut(); } 
function prhDown() { const H = SC.hist, O = SC.ownH || [], d = O.length - H.length, lim = SC.budget * 1.3; let l = 0; for (let i = 0; i < H.length; i++) if (H[i] > lim && !O[i + d]) l++;  PRH.real = l / Math.max(1, H.length) > (PR_SOONER || .5) ? SC.pending : 0; } 
function prhKept(lfB, gv) { const P = PRH; if (!P.on || MENU.on || !(glPR < P.S)) return; if (lfB >= PR_HOLD.lf || (gv && gv[0] >= PR_HOLD.lf)) prhSave(glPR, 'the step down helped'); } 
function prhVis() { const P = PRH, K = PR_HOLD, now = performance.now(); if (document.hidden) { const d = P.dn; P.undo = d && !MENU.on && now - d.at < K.vis && glPR === d.to ? d : null; if (P.undo && P.S !== d.S) prhSave(d.S, 'as before the page was hidden'); return; } 
  prhClear(); P.q = now + K.back; const d = P.undo; P.undo = null; if (!d || MENU.on || glPR !== d.to || SC.pending || PR_FORCE) return;
  SC.pending = d.from; SC.cool = 4000; SC.smooth = 0; P.n.undo++; if (d.fl) { if (d.fl.o) P.f[d.fl.k] = d.fl.o; else delete P.f[d.fl.k]; P.n.fail--; if (d.fl.bw) SC.bw = d.fl.bw; try { const c = SC.ceil && SC.ceil[CID + ':' + d.from]; if (c && c.n > 0) c.n--; } catch (e) {} prhPut(); }
  try { (SC.log || (SC.log = [])).push([Math.round(now / 1000), glPR, d.from, 'stepped down as the page was hidden: taken back']); } catch (e) {} }
function prhLine() { if (!PR_HOLD) return 'render scale holds (PR_HOLD): off (?noprhold): as v2.75'; const P = PRH, K = PR_HOLD, m = x => x < 90000 ? Math.round(x / 1000) + ' s' : Math.round(x / 60000) + ' min', H = []; if (!P.on) prhInit();
  for (const k in P.f) { const r = P.f[k], left = Math.min(K.max, K.base * Math.pow(2, r.n - 1)) - (Date.now() - r.t); H.push((k[0] === 'h' ? 'home ' + k.slice(1) : k) + ' failed ' + r.n + 'x, ' + (left > 0 ? 'on hold ' + m(left) + ' more' : 'hold over') + ' (last ' + m(Date.now() - r.t) + ' ago)'); }
  return 'render scale holds (PR_HOLD): step-ups tried ' + P.n.up + ' · failed ' + P.n.fail + ' · held off ' + P.n.off + ' · failures forgotten (level then held) ' + P.n.ok + ' · step-downs at a page hide taken back ' + P.n.undo + ' · levels: ' + (H.join(', ') || 'none failed') + ' · next visit starts at ' + P.S + (P.sAt ? ' (saved ' + Math.round(P.sAt / 1000) + ' s into this visit: ' + P.sWhy + ')' : P.sT ? ' (saved ' + m(Date.now() - P.sT) + ' ago, an earlier visit: ' + P.sWhy + ')' : ' (as this visit started; nothing new saved)') + ' · now ' + (MENU.on ? 'home at ' + glPR + ', play ' + (MENU.pr || glPR) : glPR); } 
const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };
const SCALE_KEPT = { lf: .2, ms: 600000 }; 
const SCALE_GAIN = { n: 60, k: .9, worse: 1.2 }; 
const medOf = (H, n) => { const a = H.slice(-n).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }; 
const PR_UP_EASE = true; 
const HOME_PR_CAP = true; 
const SCALE_FAIR = { unlock: 60000, card: 1000, ms: 1 }; 
const SCALE_STEADY = { skip: 20, n: 90, min: 30, k: .75, d: .04, hold: 300000, worse: .5, max: 30000, gap: 10000, cap: 600, esc: 1500, own: false };  
function stView() { try { if (MENU.on) return 'home'; if (FLY.on) return 'fly'; const r = SC.resEl || (SC.resEl = $('#result')); if (r && !r.hidden) return 'card'; if (SW.phase !== 'idle') return 'swing'; if (G.view === 'flight') return 'flight'; if (G.preview) return 'prev'; return G.view + (G.mode === 'putt' ? 'P' : ''); } catch (e) { return '?'; } } 
function stLate(n) { const H = SC.hist, O = SC.ownH, lim = SC.budget * 1.3; let l = 0, c = 0; for (let i = Math.max(0, H.length - n); i < H.length; i++) { if (O && O[i]) continue; c++; if (H[i] > lim) l++; } return c >= 10 ? l / c : -1; } 
function stHeld(now) { const h = SC.hold; if (!h || glPR > h.pr) return false; if (now > h.until) { SC.hold = null; return false; } const lf = stLate(90); if (!(lf >= SCALE_STEADY.worse)) { h.e0 = 0; return true; } 
  const H = SC.hist, O = SC.ownH, V = SC.vH || [], Lp = SC.vs && SC.vs[glPR] || {}; let c = 0, x = 0; for (let i = Math.max(0, H.length - 90); i < H.length; i++) { if (O && O[i]) continue; const e = Lp[V[i]]; c++; x += e && e[1] >= SCALE_STEADY.min ? e[0] / e[1] : h.lf; } if (!(lf >= x / Math.max(1, c) + .2)) { h.e0 = 0; return true; } if (!h.e0) h.e0 = now; return now - h.e0 < SCALE_STEADY.esc; } 
function scaler(now) {
  if (PR_FORCE) return; 
  const ft = SC.prev ? now - SC.prev : 16.7; SC.prev = now; if (document.hidden || ft > 200) return;
  if (PR_HOLD && prhTick(now, ft)) return; 
  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift();
  if (FPS_CAP) { const W = SC.wk || (SC.wk = []); W.push(SC.f0 ? performance.now() - SC.f0 : 0); if (W.length > 90) W.shift(); SC.since = (SC.since || 0) + 1; } 
  if (SCALE_FAIR) { const O = SC.ownH || (SC.ownH = []); O.push(SC.ownNext ? 1 : 0); if (O.length > 90) O.shift(); 
    let w = 0; try { w = HOLESYS.work; } catch (e) {} const re = SC.resEl || (SC.resEl = $('#result')), card = !!re && !re.hidden; if (card) { if (!SC.cardAt) SC.cardAt = now; } else SC.cardAt = 0;
    const own = w >= SCALE_FAIR.ms || (card && now - SC.cardAt < SCALE_FAIR.card); SC.ownNext = own || !!SC.ownCur; SC.ownCur = own; } 
  if (SC.hist.length >= 60 && (SC.n = (SC.n || 0) + 1) % 30 === 0) { const sorted = SC.hist.slice().sort((a, b) => a - b), best = sorted[Math.floor(sorted.length * .1)]; SC.budget = best < 9.5 ? 8.33 : best < 12.5 ? 11.1 : 16.7; }
  if (FPS_CAP && fpsCap(now)) return; 
  SC.cool = Math.max(0, SC.cool - ft);
  
  const H = SC.hist, nL = Math.min(H.length, SC.budget < 10 ? 180 : 90), lim = SC.budget * 1.3; let nS = 0, nO = 0; for (let i = H.length - nL; i < H.length; i++) if (H[i] > lim) { nS++; if (SCALE_FAIR && SC.ownH && SC.ownH[i]) nO++; }  
  const slowFrac = nS / Math.max(1, nL), upFrac = SCALE_FAIR ? (nS - nO) / Math.max(1, nL) : slowFrac; 
  if (PR_UP_EASE) { if (upFrac < .08) { SC.smooth = (SC.smooth || 0) + ft; SC.rough = 0; } else { SC.rough = (SC.rough || 0) + ft; if (SC.rough > 3000) SC.smooth = 0; } } else SC.smooth = slowFrac < .04 ? (SC.smooth || 0) + ft : 0;
  if (SCALE_FAIR && SC.noUp && (SC.smooth || 0) > SCALE_FAIR.unlock) { SC.noUp = false; (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, glPR, 'hold ended']); } 
  if (SCALE_BACKOFF) { const B = SCALE_BACKOFF; if (B.heavy && upFrac < .08 && scCalm()) SC.smooth = Math.max(0, (SC.smooth || 0) - ft); 
    let k = '', nr = false; try { k = B.hole ? CID + ':' + HOLE_N : CID; nr = HOLE_N < (SC.bh || 0); SC.bh = HOLE_N; } catch (e) {} if (SC.bk !== k || nr || !SC.bw) { SC.bk = k; SC.bw = B.w0; } 
    if (SC.upAt && !SC.bwOk && now - SC.upAt > B.stable && (SC.lastDrop || -1e9) < SC.upAt) { SC.bw = B.w0; SC.bwOk = true; } } 
  if (SCALE_GAIN && !SCALE_STEADY && SC.gq) { const Q = SC.gq, D = SC.dsc; if (glPR !== Q.to) { if (now - Q.at > 8000) { SC.gq = null; SC.dsc = null; } } else if (++Q.n >= SCALE_GAIN.n) { const m = medOf(H, SCALE_GAIN.n); SC.gq = null; if (!D || m <= D.ms * SCALE_GAIN.k) SC.dsc = null; else if (Q.to <= PR_FLOOR) { SC.pending = D.from; SC.cool = 4000; SC.smooth = 0; SC.ng = { pr: D.from, ms: D.ms }; SC.dsc = null; try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, D.from, 'no gain down to the floor (' + Math.round(D.ms) + ' -> ' + Math.round(m) + ' ms): back up, held']); } catch (e) {} return; } } } 
  if (SCALE_STEADY) { const K = SCALE_STEADY, T = SC.st, v = SC.pv; SC.pv = stView(); SC.chN = (SC.chN || 0) + 1; const VH = SC.vH || (SC.vH = []); VH.push(v); if (VH.length > 90) VH.shift();  
    if (v && SC.chN > K.skip && !(SC.ownH && SC.ownH[SC.ownH.length - 1])) { const late = ft > SC.budget * 1.3 ? 1 : 0, LV = SC.vs || (SC.vs = {}), Lp = LV[glPR] || (LV[glPR] = {}), e = Lp[v] || (Lp[v] = [0, 0]); e[0] += late; e[1]++; if (e[1] > K.cap) { e[0] /= 2; e[1] /= 2; } if (T && glPR === T.to) { const f = T.v[v] || (T.v[v] = [0, 0]); f[0] += late; f[1]++; } }
    if (T) { if (glPR !== T.to) { if (now - T.at > 8000) SC.st = null; } else { const D = SC.ser, F = SC.vs && D && SC.vs[D.from] || {}; let c = 0, a = 0, b = 0; for (const k in T.v) { const f = T.v[k], g = F[k]; if (f[1] < 10 || !g || g[1] < K.min) continue; c += f[1]; a += f[0]; b += f[1] * g[0] / g[1]; } 
      const tf = T.tv && T.v[T.tv], tg = T.tv && F[T.tv], tvOk = !T.tv || !tg || tg[1] < K.min || (tf && tf[1] >= K.min); 
      if ((c >= K.n && tvOk) || now - T.at > K.max) { SC.st = null; const lfA = a / Math.max(1, c), lfB = b / Math.max(1, c), pc = x => Math.round(x * 100) + '%', note = t => { try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending || glPR, t]); } catch (e) {} }, gv = tf && tg && tf[1] >= K.min && tg[1] >= K.min ? [tg[0] / tg[1], tf[0] / tf[1]] : null, ok = (x, y) => y <= x * K.k && x - y >= K.d;
        if (c < K.min || !D) SC.ser = null; 
        else if (ok(lfB, lfA) || (gv && ok(gv[0], gv[1]))) { SC.ser = null; if (SCALE_KEPT && SCALE_CEIL && (lfB >= SCALE_KEPT.lf || (gv && gv[0] >= SCALE_KEPT.lf))) try { const F = SC.ceil || (SC.ceil = {}); for (let p = T.to + .25; p <= D.from + 1e-6; p += .25) F[CID + ':' + p] = { n: SCALE_CEIL.tries, t: now - SCALE_CEIL.retry + SCALE_KEPT.ms }; } catch (e) {}  if (PR_HOLD) prhKept(lfB, gv);  note('step down helped (late frames ' + pc(lfB) + ' -> ' + pc(lfA) + (gv ? ', ' + T.tv + ' ' + pc(gv[0]) + ' -> ' + pc(gv[1]) : '') + '): kept'); }
        else if (T.to <= PR_FLOOR) { SC.pending = D.from; SC.cool = 4000; SC.smooth = 0; SC.hold = { pr: D.from, lf: lfB, until: now + K.hold }; SC.ser = null; note('no gain down to the floor (late frames ' + pc(lfB) + ' -> ' + pc(lfA) + (gv ? ', ' + T.tv + ' ' + pc(gv[0]) + ' -> ' + pc(gv[1]) : '') + '): back up, held ' + Math.round(K.hold / 60000) + ' min'); return; }
        else D.at = now; } } } } 
  if (SC.cool > 0 || nL < 60) return;
  if ((SCALE_STEADY && SCALE_STEADY.own && SCALE_FAIR ? upFrac : slowFrac) > (PR_SOONER || .5) && glPR > PR_FLOOR && !(SCALE_GAIN && !SCALE_STEADY && SC.ng && glPR <= SC.ng.pr && medOf(H, 60) < SC.ng.ms * SCALE_GAIN.worse) && !(SCALE_STEADY && stHeld(now))) { if (SCALE_STEADY) { if (!SC.ser || now - SC.ser.at > SCALE_STEADY.gap) SC.ser = { from: glPR, at: now }; else SC.ser.at = now; let tv = '', tn = 0; { const H = SC.hist, O = SC.ownH, V = SC.vH || [], lim = SC.budget * 1.3, cnt = {}; for (let i = Math.max(0, H.length - 90); i < H.length; i++) if (!(O && O[i]) && H[i] > lim && V[i]) { const n = cnt[V[i]] = (cnt[V[i]] || 0) + 1; if (n > tn) { tn = n; tv = V[i]; } } } SC.st = { to: Math.max(PR_FLOOR, glPR - .25), at: now, v: {}, tv }; }  if (SCALE_GAIN && !SCALE_STEADY) { SC.ng = null; if (!SC.dsc) SC.dsc = { from: glPR, ms: medOf(H, 60) }; SC.gq = { from: glPR, to: Math.max(PR_FLOOR, glPR - .25), at: now, n: 0 }; } SC.pending = Math.max(PR_FLOOR, glPR - .25);   if (PR_HOLD) prhDown();  SC.cool = 2500; SC.lastDrop = now; if (PR_UP_EASE && now - (SC.upAt || -1e9) < 60000) SC.noUp = true; if (SCALE_BACKOFF) { SC.smooth = 0; if (now - (SC.upAt || -1e9) < SCALE_BACKOFF.fail) { if (SCALE_CEIL) { const F = SC.ceil || (SC.ceil = {}), k = CID + ':' + glPR, f = F[k] && now - F[k].t < SCALE_CEIL.retry ? F[k] : (F[k] = { n: 0, t: 0 }); f.n++; f.t = now; }  if (PR_HOLD) prhFail(now);  SC.bw = Math.min(SCALE_BACKOFF.max, (SC.bw || SCALE_BACKOFF.w0) * 2); try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending, 'step up failed: next wait ' + Math.round(SC.bw / 1000) + ' s']); } catch (e) {} } } } 
  else if ((SCALE_BACKOFF ? SC.smooth > SC.bw && scCalm() : SC.smooth > 8000 && !(PR_UP_EASE && SC.noUp)) && glPR < (HOME_PR_CAP && MENU.on ? Math.min(GLMAX, HOME_PR, HOME_PR_PLAY && MENU.pr ? MENU.pr : 1e9) : GLMAX) && now - (SC.lastDrop || -1e9) > (SCALE_BACKOFF ? SCALE_BACKOFF.after : 30000) && !(SCALE_CEIL && scCeil(now)) && !(PR_HOLD && prhNo(now))) { SC.pending = Math.min(HOME_PR_CAP && MENU.on ? Math.min(GLMAX, HOME_PR, HOME_PR_PLAY && MENU.pr ? MENU.pr : 1e9) : GLMAX, glPR + .25);  SC.cool = 4000; SC.smooth = 0; SC.upAt = now; SC.bwOk = false; }
}
function fpsCap(now) { 
  const K = FPS_CAP, C = SC.cap || (SC.cap = { on: false, probe: null, no: 0 }), H = SC.hist, W = SC.wk || [], m = Math.min(K.n, SC.since || 0, H.length, W.length); if (C.on) SC.budget = 33.3;
  let nLo = 0, nHi = 0, nW = 0; for (let i = H.length - m, j = W.length - m; i < H.length; i++, j++) { const f = H[i]; if (f < K.lo) nLo++; else if (f > K.hi) nHi++; if (W[j] >= K.work) nW++; } 
  const full = m >= K.n, steady = nLo <= m * .1 && nHi <= m * .1, light = nW <= m * .25; 
  const note = t => { try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending || glPR, t]); if (SC.log.length > 30) SC.log.shift(); } catch (e) {} };
  if (C.probe) { if (!full) return true; const P = C.probe; C.probe = null;
    if (steady) { C.on = true; SC.budget = 33.3; const to = Math.max(P.from, glPR, P.dir > 0 ? GLMAX : 0); SC.pending = to !== glPR ? to : 0; note('30 Hz cap: resolution held'); } 
    else if (P.dir < 0) { SC.pending = Math.max(PR_FLOOR, P.from - .25); SC.cool = 2500; SC.lastDrop = now; C.neg = (C.neg || 0) + 1; C.no = now + K.retry * Math.pow(2, C.neg - 1); note('not a cap: steps down as before'); } 
    else { SC.pending = P.from; C.no = Infinity; note('not a cap: back down'); } 
    return true; }
  if (C.on) { if (full && nLo > m * .1) { C.on = false; C.no = 0; SC.budget = 16.7; H.length = 0; W.length = 0; if (SC.ownH) SC.ownH.length = 0; SC.since = 0; note('30 Hz cap lifted'); } return false; } 
  if (now < C.no || m < 20 || now - (SC.upAt || -1e9) < 20000) return false;  if (!full) return m - nLo - nHi >= m * .8; 
  if (!steady || !light) return false; if (glPR > PR_FLOOR) { C.probe = { from: glPR, dir: -1 }; SC.pending = PR_FLOOR; } else if (glPR < GLMAX) { C.probe = { from: glPR, dir: 1 }; SC.pending = Math.min(GLMAX, glPR + .25); } else return false;
  note('30 Hz? testing'); return true; }
function scCeil(now) { const F = SC.ceil; if (!F) return false; let k = ''; try { k = CID + ':' + (glPR + .25); } catch (e) { return false; } const f = F[k]; return !!f && f.n >= SCALE_CEIL.tries && now - f.t < SCALE_CEIL.retry; } 
function scCalm() { try { if (MENU.on || FLY.on || SW.phase !== 'idle') return false; if (G.view !== 'flight') return true; if (SCALE_UP_NOCARD) return false; const r = SC.resEl || (SC.resEl = $('#result')); return !!r && !r.hidden; } catch (e) { return false; } } const SCALE_UP_NOCARD = true;  

function applyPendingPR(late) { if (PR_FORCE) { SC.pending = 0; return; } if (ROT_CHEAP && late && SC.pending && SC.pending !== glPR && !RZ.ok) return;  if (SC.pending && SC.pending !== glPR) { try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending, MENU.on ? 'home' : G.view]); if (SC.log.length > 30) SC.log.shift(); } catch (e) {}  glPR = SC.pending; if (FPS_CAP) SC.since = 0;  if (SCALE_STEADY) SC.chN = 0;  renderer.setPixelRatio(glPR); cvTouched();  if (PR_REMEMBER && !PR_HOLD  && !MENU.on && !(FPS_CAP && SC.cap && SC.cap.probe)) try { localStorage.setItem('tp_pr', String(glPR)); } catch (e) {}  if (grain.size && RECT.app) grain.size(RECT.app.width, RECT.app.height); } SC.pending = 0; }
__SP._sk = () => (new THREE.Vector3());
__SP._skO = () => (new THREE.Vector3());
function skyHidden() { 
  const O = scene.userData.outer; if (!O || !O.visible || camera.far <= 0) return false;
  const Q = O.userData.sky, half = Q ? Q.half : O.geometry.parameters.width / 2 - 1, py = Q ? Q.y : O.position.y, c = camera.position;  if (c.y <= py + .01) return false;
  camera.getWorldDirection(_skO);
  for (let i = 0; i < 4; i++) { _sk.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, .5).unproject(camera).sub(c); if (_sk.y >= -1e-6) return false;
    const k = (py - c.y) / _sk.y, x = c.x + _sk.x * k, z = c.z + _sk.z * k;
    if (Math.abs(x - (Q ? Q.x : O.position.x)) > half || Math.abs(z - (Q ? Q.z : O.position.z)) > half || _sk.dot(_skO) * k > camera.far * .98) return false; }
  return true; }













const SHIP_BATCH = { n: 32768 }; 
const DIAL_PARK_LATE = true; 
const HANDOFF_READ1 = true; 
const ANIM_PARK = true;
const GLINT_PARK = true; 
const INTRO_TITLE_PARK = true; 
const PARK_WAKE_MAP = true; 
const HANDOFF_BATCH = true; 
const INTRO_BOARD_PARK = true; 
const BOB_HOME = true; 
const HOME_FLAG_PRE = true; 
__SP.IBP = () => (new Map()); 
function ibPark() { for (const s of document.querySelectorAll('#bunch .face.sel svg.avHeadL')) for (const a of s.getAnimations()) { if (a.playState !== 'running' || a.startTime === null || IBP.has(a)) continue; IBP.set(a, a.startTime); a.pause(); } } 
function ibWake() { for (const [a, st] of IBP) { if (a.playState === 'idle' || !a.effect) continue; try { a.startTime = st; } catch (e) {} } IBP.clear(); IBP.held = false; } 
function ibHold() { const at = () => { const tl = document.timeline.currentTime; for (const [a, st] of IBP) { if (a.playState === 'idle' || !a.effect || tl == null) { IBP.delete(a); continue; } if (a.playState === 'paused') try { a.currentTime = (tl - st) * (a.playbackRate || 1); } catch (e) {} } }; IBP.held = true; at(); requestAnimationFrame(at); } 
function ibCalmOff() { for (const [a] of IBP) { if (a.playState === 'paused') try { a.play(); } catch (e) {} } IBP.clear(); IBP.held = false; } 
function homeFlagPre() { if (!FLAG_PRE || !HS || !HS.ud || HS.ud.flag) return; const P = flag.pre(); if (!P) return; HS.ud.flag = P; try { renderer.initTexture(P.ft); renderer.initTexture(P.ftB); } catch (e) {} } 
const NOTRANS_KIDS = true; 
function noTrans(on) { if (!NOTRANS_KIDS) { app.classList.toggle('notrans', on); return; } for (const k of app.children) if (k.id !== 'boot') k.classList.toggle('ntk', on); } 
const TP = { n: 0, any: false }; 
function titlePark() { 
  if (INTRO.on && INTRO.glHid) { if (TP.n++ % 10) return; for (const e of document.querySelectorAll('#bootTitle span')) { if (PARK.park(e)) TP.any = true; } if (INTRO_BOARD_PARK) ibPark();  return; }
  if (INTRO_BOARD_PARK && IBP.size && !IBP.held) ibWake();  titleWake(); }
function titleWake() { if (!TP.any) return; TP.any = false; TP.n = 0; for (const e of document.querySelectorAll('#bootTitle span')) PARK.wake(e); } 
const HOP_GATE = 'blink'; 
const HG = { L: [], due: 0, home: false, hub: null, on: null }; 
const HG_REST = { letterHop: .28, tourPop: .5, tourShine: .62 }; 
function hgFind(hub) { 
  const L = []; const take = el => { if (!el) return; el.classList.add('hg');  for (const a of el.getAnimations({ subtree: true })) { const r = HG_REST[a.animationName]; if (r === undefined || !a.effect) continue; const t = a.effect.getTiming(), p = +t.duration; if (!(p > 0) || t.iterations !== Infinity || t.direction !== 'normal' || t.easing !== 'linear' || a.playbackRate !== 1) continue; L.push({ a, d: +t.delay || 0, r: r * p, p }); } };
  if (HG.home) take(document.getElementById('bootTitle')); if (hub) { take(hub); take(hub.parentElement && hub.parentElement.querySelector('.sea-tour')); } HG.L = L; HG.due = 0; }
function hopGate() { 
  if (HG.on === null) HG.on = HOP_GATE === true || (HOP_GATE === 'blink' && !!navigator.userAgentData); if (!HG.on) return;
  const B = _cov.b || (_cov.b = document.getElementById('boot')), home = !!B && B.classList.contains('home'), hub = document.documentElement.classList.contains('seaOpen') ? document.querySelector('#season .sea-hub .sea-ttl.hop') : null;
  if (home !== HG.home || hub !== HG.hub) { HG.home = home; HG.hub = hub; hgFind(hub); }
  const now = document.timeline.currentTime; if (now === null || now < HG.due) return; let due = Infinity;
  for (const m of HG.L) { const a = m.a, s = a.startTime; if (s === null) { due = Math.min(due, now + 500); continue; } 
    const lt = now - s - m.d; if (lt < 0) { due = Math.min(due, s + m.d + m.r); continue; } 
    const j = Math.floor(lt / m.p); if (lt - j * m.p >= m.r) { const ns = s + (j + 1) * m.p; a.startTime = ns; due = Math.min(due, ns + m.d + m.r); } 
    else due = Math.min(due, s + m.d + j * m.p + m.r); }
  HG.due = due; }
const ANIM_PARK_PLAY = true; 
const PPARK = { ring: false, offAt: 0, gl: false, glEl: null };
function pparkRings(on) { if (on) { if (PPARK.ring) { document.querySelectorAll('#pinMk .ring').forEach(e => PARK.wakeP(e)); PPARK.ring = false; } PPARK.offAt = 0; return; }
  if (PPARK.ring) return; const t = performance.now(); if (!PPARK.offAt) { PPARK.offAt = t; return; } if (t - PPARK.offAt < 400) return; 
  let ok = true; document.querySelectorAll('#pinMk .ring').forEach(e => { if (!PARK.park(e)) ok = false; }); PPARK.ring = ok; }
function pparkGlint(on) { const g = PPARK.glEl || (PPARK.glEl = document.querySelector('#pcGlint svg')); if (!g) return; if (on) { if (PPARK.gl) { PARK.wakeP(g); PPARK.gl = false; } return; } if (!PPARK.gl) PPARK.gl = PARK.park(g); }
__SP.PARK = () => ({ m: new Map(), hud: false, ldr: false, menu: false, gen: 0,
  park(el) { let ok = true; for (const a of el.getAnimations()) { if (a.playState !== 'running') continue; if (a.startTime === null) { ok = false; continue; } this.m.set(a, a.startTime); a.pause(); } return ok; }, 
  wake(el) { if (PARK_WAKE_MAP) { for (const [a, s] of this.m) { if (!a.effect || a.effect.target !== el || a.effect.pseudoElement || a.playState === 'idle') continue; this.m.delete(a); a.startTime = s; } return; } 
    for (const a of el.getAnimations()) { if (!this.m.has(a)) continue; const s = this.m.get(a); this.m.delete(a); a.startTime = s; } }, 
  wakeP(el) { if (PARK_WAKE_MAP) { for (const [a, s] of this.m) { if (!a.effect || a.effect.target !== el || a.effect.pseudoElement || a.playState === 'idle') continue; this.m.delete(a); if (a.playState === 'paused') a.startTime = s; } return; } 
    for (const a of el.getAnimations()) { if (!this.m.has(a)) continue; const s = this.m.get(a); this.m.delete(a); if (a.playState === 'paused') a.startTime = s; } }, 
  parkAll(els) { const L = []; for (const el of els) for (const a of el.getAnimations()) { if (a.playState !== 'running') continue; const st = a.startTime; if (st === null) return false; L.push(a, st); } 
    for (let i = 0; i < L.length; i += 2) { this.m.set(L[i], L[i + 1]); L[i].pause(); } return true; }, 
  wakeAll(els) { if (!PARK_WAKE_MAP) { for (const e of els) this.wake(e); return; } const E = new Set(els), W = []; for (const [a, s] of this.m) { if (!a.effect || !E.has(a.effect.target) || a.effect.pseudoElement || a.playState === 'idle') continue; W.push(a, s); } 
    for (let i = 0; i < W.length; i += 2) { this.m.delete(W[i]); W[i].startTime = W[i + 1]; } },
  prune() { for (const a of [...this.m.keys()]) if (a.playState === 'idle') this.m.delete(a); } });
function animPark() { 
  const B = _cov.b || (_cov.b = document.getElementById('boot')); if (!B) return; const slow = B.classList.contains('slow');
  if (!PARK.ldr && !slow) { const l = PARK.l || (PARK.l = B.querySelector('.ldr')); if (l && getComputedStyle(l).opacity === '0') { let ok = true; l.querySelectorAll('.ball,.sh').forEach(e => { if (!PARK.park(e)) ok = false; }); PARK.ldr = ok; } } 
  else if (PARK.ldr && slow) { B.querySelectorAll('.ldr .ball,.ldr .sh').forEach(e => PARK.wake(e)); PARK.ldr = false; } 
  if (!MENU.on) { PARK.menu = false; if (ANIM_PARK_PLAY) { const P = OV.pin; if (P && !P.classList.contains('on')) pparkRings(false); const g = document.getElementById('pcGlint'); if (g && !g.classList.contains('on')) pparkGlint(false); } return; } if (ANIM_PARK_PLAY && (PPARK.ring || PPARK.gl)) { pparkRings(true); if (!GLINT_PARK) pparkGlint(true); }  if (GLINT_PARK && ANIM_PARK_PLAY && !PPARK.gl) { const g = document.getElementById('pcGlint'); if (g && !g.classList.contains('on')) pparkGlint(false); }  if (!PARK.menu) { PARK.menu = true; PARK.prune(); PARK.gen++; PARK.ldr = false; } 
  if (!PARK.hud) { let ok = true; document.querySelectorAll('#pinMk .ring').forEach(e => { if (!PARK.park(e)) ok = false; }); PARK.hud = ok; } 
  if (!INTRO.on && !CALM_ST.on  && !B.classList.contains('calm')) BOARD.park(); } 
function animWakeHud() { if (!ANIM_PARK || !PARK.hud) return; document.querySelectorAll('#pinMk .ring').forEach(e => PARK.wake(e)); PARK.hud = false; } 
const SEA_REST = true; 
const SRT = { n: 0, on: false }; 
function seaRest() { if (!SEA_REST || !MENU.on || INTRO.on || BOOT_HOLD || MENU.hold || (PLAY_TX && PTX.busy) || !document.documentElement.classList.contains('seaOpen')) { SRT.n = 0; return SRT.on = false; } return SRT.on = ++SRT.n > 12; } 
const COVER_SKIP = true;
const _cov = {};
const COVER_PARK = true; 
const COVER_AV = true; 
const CPK = { m: null, n: 0 }; 
function cpPark() { if (CPK.n++ % 10) return; const M = CPK.m || (CPK.m = new Map()); for (const s of document.querySelectorAll('#bootTitle span, #bunch .face.sel svg.avHeadL')) for (const a of s.getAnimations()) { if (a.playState !== 'running' || a.startTime === null || M.has(a)) continue; M.set(a, a.startTime); a.pause(); } } 
function cpWake() { CPK.n = 0; const M = CPK.m; if (!M || !M.size) return; for (const [a, st] of M) { if (a.playState !== 'paused' || !a.effect) continue; try { a.startTime = st; } catch (e) {} } M.clear(); } 
function glCovered() {
  if (document.documentElement.classList.contains('seaOpen')) return true; 
  const B = _cov.b || (_cov.b = document.getElementById('boot')); if (!B || B.hidden || B.classList.contains('done')) return false;
  const L = _cov.l || (_cov.l = document.getElementById('mpLobby')), F = _cov.f || (_cov.f = document.getElementById('homeFade')), c = L && !L.hidden ? L : F && F.classList.contains('on') ? F : null; if (!c) return false;
  const sb = getComputedStyle(B), sc = getComputedStyle(c); if (sb.opacity !== '1' || sb.visibility !== 'visible' || sc.opacity !== '1' || sc.visibility !== 'visible' || sc.display === 'none' || (c === F && !/^rgb\(/.test(sc.backgroundColor))) return false; 
  const r = c.getBoundingClientRect(), q = canvas.getBoundingClientRect(); return r.width > 0 && r.left <= q.left && r.top <= q.top && r.right >= q.right && r.bottom >= q.bottom; }




const HOME_NEAR = 3;
const HBC_QUIET = { homeFade: ['on', 'quick'], courses: ['flipNow'] };  function hbcCls(c, s) { return String(c || '').split(/\s+/).filter(x => x && s.indexOf(x) < 0).sort().join(' '); } function hbcMut(rs, w) {  let q = !!HBW.sw; if (q) for (const r of rs) { const g = r.target, s = r.type === 'attributes' && r.attributeName === 'class' && g ? HBC_QUIET[g.id] : null; if (!s || hbcCls(r.oldValue, s) !== hbcCls(g.className, s)) { q = false; break; } } if (HBW.sw && !MENU.hold) { const hf = document.getElementById('homeFade'); if (!(hf && (hf.classList.contains('quick') || hf.classList.contains('on')))) HBW.sw = 0;  } if (q) HBW.quiet++; else w(); } function hbcKeep() { if (SWIPE2 && HBW.sw && HBW.ok && !HBW.dirty && HBW.prev) { HBW.kept++; return true; } return false; }  const HBW = { sw: 0, chk: false, quiet: 0, vr: 0, kept: 0, hook: false, dirty: true, prev: null, ok: false, at: 0, n: { arm: 0, off: 0, miss: 0, reads: 0 } }; 
function hbcHook() { 
  HBW.hook = true; const w = () => { HBW.dirty = true; }, B = document.getElementById('boot'); if (!B) return; const o = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
  if (SWIPE2) o.attributeOldValue = true; try { const mo = new MutationObserver(SWIPE2 ? rs => hbcMut(rs, w) : w), ro = window.ResizeObserver ? new ResizeObserver(w) : null; mo.observe(document.documentElement, o); mo.observe(B, { attributes: true, childList: true, attributeFilter: ['class', 'style', 'hidden'] }); const kids = () => { for (const k of B.children) { mo.observe(k, o); if (ro) ro.observe(k); } }; kids(); if (ro) ro.observe(B); new MutationObserver(kids).observe(B, { childList: true }); } catch (e) {}
  for (const k of ['resize', 'orientationchange', 'pageshow', 'visibilitychange']) addEventListener(k, w, { passive: true }); try { if (window.visualViewport) visualViewport.addEventListener('resize', w); if (document.fonts) document.fonts.addEventListener('loadingdone', w); } catch (e) {} }
function hbcRead(B, strict) { 
  const bw = B.querySelector('.bunchW'); if (!bw || bw.classList.contains('capped')) return null; 
  for (const e of [B, bw]) for (const a of e.getAnimations()) if (a.playState === 'running' || a.pending) return null; 
  if (strict) for (const a of B.getAnimations({ subtree: true })) { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity && (a.playState === 'running' || a.pending)) return null; } 
  const q = bw.getBoundingClientRect(), Q = canvas.getBoundingClientRect(), ow = bw.offsetWidth; if (!ow || q.left > Q.left + .5 || q.right < Q.right - .5) return null; const k = q.width / ow, br = parseFloat(getComputedStyle(B).getPropertyValue('--broom')) || 0; 
  const cs = getComputedStyle(bw), cb = getComputedStyle(bw, '::before'); if (cs.opacity !== '1' || cs.visibility !== 'visible' || cb.content === 'none' || cb.opacity !== '1' || cb.display === 'none') return null;
  return [q.top + br * k, q.bottom, Q.top, Q.height]; }
function hbcFrame() { 
  if (!HBW.hook) hbcHook(); const B = _cov.b || (_cov.b = document.getElementById('boot')); let on = false;
  if (MENU.on && (!MENU.hold || hbcKeep()) && !INTRO.on && !BOOT_HOLD && !(PLAY_TX && PTX.busy) && B && !B.hidden && B.classList.contains('home') && !B.classList.contains('done') && !document.documentElement.classList.contains('seaOpen')) {
    const now = performance.now(), arm = HBW.dirty || !HBW.ok; if (arm ? (HBW.prev || now - HBW.at >= HOME_BAND_CULL.retry) : HBW.chk || now - HBW.at >= HOME_BAND_CULL.safe) { HBW.at = now; HBW.n.reads++; if (HBW.chk) { HBW.chk = false; if (!arm) HBW.vr++; }  const r = hbcRead(B, arm), p = HBW.prev, same = !!(r && p && r.every((v, i) => v === p[i])); 
      if (!arm && !same) HBW.n.miss++;  if (same) { if (!HBW.ok) HBW.n.arm++; HBW.ok = true; HBW.dirty = false; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = r; } }
    on = HBW.ok && !HBW.dirty; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = null; HBW.chk = false; }
  if (on) { const p = HBW.prev, px = HOME_BAND_CULL.px, yT = 1 - 2 * (p[0] + px - p[2]) / p[3], yB = 1 - 2 * (p[1] - px - p[2]) / p[3]; if (yT <= yB) on = false; else if (!HBC.on || HBC.yT !== yT || HBC.yB !== yB) { HBC.yT = yT; HBC.yB = yB; HBC.on = true; HBC.key++; } }
  if (!on && HBC.on) { HBC.on = false; HBC.key++; HBW.n.off++; } }
const CAD_FILL = { late: 1.7, k: .5, ms: 3, max: 8 }; 
const CFILL = { n: 0, at: -1, left: 0, until: 0, ch: null, runs: 0, ms: 0 }; 
function cfArm(dt) { CFILL.n++; if (!CAD_FILL || !CJ.g || CJ.wait || MENU.on || INTRO.on || G.view === 'flight' || SW.phase !== 'idle') return; let iv = 1000 / 60; try { iv = HOLESYS.fb.iv; } catch (e) {} if (!(dt > CAD_FILL.late * iv) || dt > 1000) return; CFILL.until = performance.now() + dt * CAD_FILL.k; CFILL.left = CAD_FILL.max; CFILL.at = CFILL.n; if (!CFILL.ch) { CFILL.ch = new MessageChannel(); CFILL.ch.port1.onmessage = cfRun; } CFILL.ch.port2.postMessage(0); } 
function cfRun() { if (!CAD_FILL || !CJ.g || CJ.wait || CFILL.at !== CFILL.n || document.hidden) return; const t0 = performance.now(), room = Math.min(CFILL.left, CFILL.until - t0); if (room < 1) return; caddieStep(Math.min(CAD_FILL.ms, room)); const t1 = performance.now(); CFILL.left -= t1 - t0; CFILL.runs++; CFILL.ms += t1 - t0; if (CJ.g && CFILL.left >= 1 && t1 < CFILL.until - 1) CFILL.ch.port2.postMessage(0); } 
const HOME_CAD_GAP = true; 
const HCG = { k: 0 }; const SWIPE_ST = { cad: 0, n: 0, held: 0 };  function swipeHeld() { if (!SWIPE_ST.cad) return false; if (performance.now() < SWIPE_ST.cad && MENU.on) { SWIPE_ST.held++; return true; } SWIPE_ST.cad = 0; return false; } 
const hcgHome = () => MENU.on && !INTRO.on && !BOOT_HOLD; 
function cadSlice() { if (CADDIE_FREE) { const t = performance.now(); caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6, cadFree()); HOLESYS.cadMs(performance.now() - t); } else caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6); } 
const HOME_CULL_DRAWN = true; 
const HOME_RATE = { covered: true, home: false }; 
const HR = { on: null, iv: 0, d: [], pv: 0, slept: true, sleep: false, tm: 0, own: false, pin: null, hook: false, V: 0, chk: false, tf: false, cw: 0, n: { ok: 0, early: 0, late: 0 } }; 
function hrIv(now) {  if (HR.chk) { HR.chk = false; HR.tf = true; const iv = HR.iv, d = now - HR.V; if (d < -.5 * iv) HR.n.early++; else if (d > .5 * iv) HR.n.late++; else HR.n.ok++; }  if (HR.pv && !HR.slept) { const d = now - HR.pv; if (d > 3 && d < 50) { HR.d.push(d); if (HR.d.length > 15) HR.d.shift(); if (HR.d.length >= 5) { const s = HR.d.slice().sort((a, b) => a - b); HR.iv = s[Math.floor(s.length * .3)]; } } } HR.pv = now; HR.slept = false; }
function hrReq() { HR.sleep = false; if (HR.pin) { const p = HR.pin; HR.pin = null; requestAnimationFrame(p); } requestAnimationFrame(frame); } 
function hrRaf() { HR.own = false; hrReq(); } 
function hrTime() { HR.tm = 0; HR.chk = true; hrWake(); } 
function hrWake() { if (!HR.sleep) return; clearTimeout(HR.tm); HR.tm = 0; try { HOLESYS.skip(); } catch (e) {} hrReq(); } 
function hrHook() { HR.hook = true; window.__hrPin = f => { if (!HR.own || !HR.on) return false; HR.pin = f; return true; }; 
  const w = () => { if (HR.sleep) hrWake(); }; try { const mo = new MutationObserver(w), o = { attributes: true, attributeFilter: ['class', 'hidden', 'style'] }; mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); for (const id of ['boot', 'mpLobby', 'homeFade']) { const e = document.getElementById(id); if (e) mo.observe(e, o); } } catch (e) {}
  for (const k of ['pointerdown', 'pointerup', 'keydown', 'wheel', 'resize', 'visibilitychange', 'pageshow', 'focus']) addEventListener(k, w, { capture: true, passive: true }); } 
function hrBusy(cvr) { const av = !(COVER_AV && cvr);  if (MENU.hold || CJ.g || document.hidden || (PLAY_TX && PTX.busy) || !HOLESYS.idle || (av && HOMEAV.busy)) return true; 
  if (cvr && !document.documentElement.classList.contains('seaOpen')) { const B = _cov.b, L = _cov.l, F = _cov.f; for (const e of [B, L && !L.hidden ? L : null, F && F.classList.contains('on') ? F : null]) if (e) for (const a of e.getAnimations()) if (a.playState === 'running') return true; } return false; } 
function hrFade(dt) { if (!homePath) return true; const D = homePath.dur, k = ((MENU.t + dt * (RM ? .5 : 1)) % D) / D; return (MENU.hold || k > .986 || k < .008) !== MENU.fade; } 
function hrNext(now, cvr) { 
  if (HR.on === null) HR.on = !!(HOME_RATE && (HOME_RATE.covered || HOME_RATE.home) && navigator.userAgentData); if (!HR.on) { requestAnimationFrame(frame); return; } if (!HR.hook) hrHook(); const gate = !!(cvr ? HOME_RATE.covered : HOME_RATE.home); HR.own = gate && (!cvr || document.documentElement.classList.contains('seaOpen') || !!(_cov.l && !_cov.l.hidden)); 
  const iv = HR.iv; let j = 1; if (gate && iv && HOME_FPS && !hrBusy(cvr)) { if (!cvr) HR.cw = 0; else if (!HR.cw || HR.tf || now - HR.cw > 1000 / HOME_FPS - 2.5) HR.cw = now;  const due = (cvr ? HR.cw : hfpsOK.t) + 1000 / HOME_FPS - 2; j = Math.max(1, Math.min(Math.ceil((1000 / HOME_FPS) / iv) + 1, Math.ceil((due - now - .5) / iv))); if (j > 1 && (hrFade(j * iv / 1000) || (!(COVER_AV && cvr) && HOMEAV.soon((j * iv + 4) / 1000)))) j = 1; if (!cvr) j--; } 
  HR.tf = false; if (j <= 1) { hrReq(); return; } HR.sleep = true; HR.slept = true; HR.V = now + j * iv; HR.tm = setTimeout(hrTime, Math.max(0, HR.V - (cvr ? 0 : .5 * iv) - performance.now())); } 
const GCF_MS = { putt: .045, chip: .3, pitch: .45, flop: .4, sand: .4 }, GCF_RD = ['putt', 'pitch', 'flop', 'sand']; 
function frame(now) {
  if (FPS_CAP) SC.f0 = performance.now(); 
  if (HOME_RATE) hrIv(now); 
  if (DIAL_LAZY && DH.ask) { DH.ask = false; try { const c = app.classList; if ((c.contains('flying') || c.contains('previewing') || c.contains('resulting') || (DIAL_PARK && c.contains('droning'))) && DH.b && !(DH.run > 0) && !DH.h) { const r = dial.getBoundingClientRect(), A = app.getBoundingClientRect(); DH.h = r.height > 0 && r.top >= A.bottom + 48; } } catch (e) {} } 
  if (HOME_NEAR) { const nn = MENU.on ? HOME_NEAR : .3; if (camera.near !== nn) { camera.near = nn; camera.updateProjectionMatrix(); } } 
  if (INK_MIN) { INKU.uInkMin.value = MENU.on ? INK_MIN.px : PLAY_TX ? INK_MIN.px * PTX.hcl() : 0; INKU.uPxView.value = RECT.canvas ? 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(1, RECT.canvas.height * glPR) : 0; } 
  if (MPX && MP_BUBBLE_RECT) MPX.pre(); 
  if (_parFitQ) { _parFitQ = false; try { hudPar(); } catch (e) {} } 
  const _rest = seaRest();  if (ANIM_PARK && !_rest) try { animPark(); } catch (e) {}  if (INTRO_TITLE_PARK) try { titlePark(); } catch (e) {}  if (HOP_GATE) try { hopGate(); } catch (e) {}  if (DIAL_PARK) try { dialPark(); } catch (e) {} 
  if (DROP_DRAG && G.drop) try { DROP.flush(); } catch (e) { console.error(e); } 
  const rawDt = Math.max(0, (now - last) / 1000), dt = clamp(rawDt, 0, .05) || 0; last = now; if (CAM_UP) { CAMU.n++; CAMU.dt = dt; }  HOLESYS.tick(now); if (TUT_ON && window.__TUTOR) __TUTOR.tick(now);  if (CJ.g && !(HOME_CAD_GAP && hcgHome())) {  if (CADDIE_FREE) { const t = performance.now(); caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6, cadFree()); HOLESYS.cadMs(performance.now() - t); } else caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6); }  if (CAD_FILL) cfArm(rawDt * 1000);  renderer.info.reset(); GBQ.sk = 0;  if (ROT_CHEAP) rzTick(now); applyPendingPR(true); 
  if (INTRO.on || BOOT_HOLD) { HOLESYS.fend(); if (HOME_RATE) hrRaf(); else requestAnimationFrame(frame); return; }  
  if (!isFinite(SW.vis) || !isFinite(SW.visV)) { SW.vis = 0; SW.visV = 0; } if (!isFinite(camera.fov)) camera.fov = 52; if (!isFinite(G.aimT)) G.aimT = G.aimGoal; const t = now / 1000; FOUNT_T.value = t;  if (FESCUE && G.wind) { if (FESCUE_THICK && G.ball) FESCUE_U.b.value.set(G.ball.u, -G.ball.v, camera.position.x, camera.position.z); FESCUE_U.t.value = RM ? 0 : t; const fk = .06 + .012 * Math.min(25, G.wind.mph || 0); FESCUE_U.w.value.set(Math.cos(G.wind.ang || 0) * fk, -Math.sin(G.wind.ang || 0) * fk); } 
  if (BALL_SKIN === 'triple' && !MENU.on && (G.dir.u !== _bAim.u || G.dir.v !== _bAim.v) && G.view !== 'flight' && SW.phase === 'idle' && !/\b(flying|settling|resulting|droning)\b/.test(app.className)) ballAim(); 
  if (!MENU.on) { const _ph = PLAY_TX ? PTX.hcl() : 0; if (_ph > 0) HCL.update(true, t, _ph); else HCL.update(false); } 
  if (MENU.on) { 
    const _cvr = COVER_SKIP && glCovered(); if (COVER_PARK) { _cov.on = _cvr; if (_cvr) { if (!_rest || SRT.n % 60 === 0) { if (_rest) CPK.n = 0; cpPark(); } }  else cpWake(); } 
    if (!_rest) {  homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); } if (!(COVER_AV && _cvr)) HOMEAV.update(dt);  if (HOME_NO_READ && !_rest) READ.update(dt, false); 
    if (!_rest) flag.wave(t); if (HOME_BG_WARM) try { HOMESNAP.frame(now); } catch (e) {} 
    if (!HOME_CULL_DRAWN) updateCull(); if (!_rest) { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; if (LOOK_COURSE && TINT.fk !== 1) { scene.fog.near *= TINT.fk; scene.fog.far *= TINT.fk; } } if (!_rest) HLOOK.set(true); 
    const _hd = !_cvr && hfpsOK(now); if (HOME_CAD_GAP) { if (CJ.g && (!_hd || !HCG.k) && !swipeHeld()) cadSlice(); HCG.k = _hd ? Math.max(0, HCG.k - 1) : 4; }  if (HOME_BAND_CULL && _hd) hbcFrame();  if (HOME_CULL_DRAWN && _hd) updateCull();  if (_hd && FULL_WARM_BG && !FULL_WARM_BG.done && HOLESYS.homeReady()) { try { if (HOLESYS.warmAll()) FULL_WARM_BG.done = true; } catch (e) { FULL_WARM_BG.done = true; } } 
    if (_hd) {  
    if (SHADER_WARM_PLAY && SWP.q) swpFrame(!HOLESYS.busy); 
    const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null;
    try { renderer.clear(); renderer.render(scene, camera); renderer.render(grain.sc, grain.cam); } finally { scene.background = _bg; } }
    HUDQ.ok = true; if (SWIPE2 && (HUDQ.ui || HUDQ.hud) && !MENU.hold) { const _pt = !!(PLAY_TX && PTX.busy); if (_pt || (!CJ.g && performance.now() - HUDQ.at >= SWIPE2.hud)) hudFlush(_pt ? 'press' : 'quiet'); }  HOLESYS.fend(); if (HOME_RATE) hrNext(now, _cvr); else requestAnimationFrame(frame); return; }  
  if (COVER_PARK && _cov.on) { _cov.on = false; cpWake(); } 
  if (HBC.on) { HBC.on = false; HBC.key++; HBW.dirty = true; } 
  if (FF_UNSTICK && G.ff && !FFP.size) G.ff = false; 
  { const ff = (G.ff || (MP_FF_SHARE && G.ffR && G.view === 'flight') || (G.ffFlyR && FLY.on)) && (G.view === 'flight' || (FLY_FF && FLY.on)); if (ff !== G._ffShown) { $('#ffwd').classList.toggle('on', ff); G._ffShown = ff; } }
  if (G.view === 'flight') updateFlight(dt * 1.15 * (G.ff || (MP_FF_SHARE && G.ffR) ? 3 : 1)); else updateCamera(dt); 
  if (G.shake > 0) { G.shake -= dt; const k = G.shake * .06; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; }
  updateTracer(); dashTex.offset.x = -(t * .9) % 1;
  { const show = G.aimT < .35 || G.view === 'flight', lc = scene.userData.lowClouds;
    for (const c of lc) { const near = camera.position.distanceTo(c.sp.position) / c.sp.scale.x, k = smooth(.9, 2.2, near); c.sp.visible = show && k > .01; c.sp.material.opacity = .92 * k; if (show && !RM) { c.sp.position.x = c.u0 + Math.sin(t * .03 * c.sp0 + c.ph) * 14; c.sp.position.y = c.y0 + Math.sin(t * .2 + c.ph) * 1.2; } } }
  flag.g.visible = (G.mode !== 'putt' || !!(PC_HANDOFF && G.pcHold && G.pcHold.st === 'card')) && !(G.view === 'flight' && G.shot && G.shot.putt);  flag.g.scale.setScalar(1 + smoother(G.aimT) * (shortGame() ? 1 : 2.6)); if (flag.jiggle > 0) { flag.jiggle = Math.max(0, flag.jiggle - dt * 1.6); flag.g.rotation.z = Math.sin(t * 38) * .05 * flag.jiggle; } else if (flag.g.rotation.z) flag.g.rotation.z = 0;
  { const ea = smoother(G.aimT), ms = (GC_SCRATCH && GC_SCRATCH.frame ? GCF_MS : { putt: .045, chip: .3, pitch: .45, flop: .4, sand: .4 })[G.mode] || 1, base = G.mode === 'putt' ? ms : ms * (1 + ea * Math.max(.7, camera.position.distanceTo(rings.position) / 105 * (ms < 1 ? 1.6 : 1) - 1)); 
    rings.scale.setScalar(base * (1 + (RM ? 0 : Math.sin(t * 3) * .04))); } rings.rotation.y = t * .2;
  treeMk.visible = !!treeMk.userData.at && rings.visible && G.view !== 'flight' && G.mode !== 'putt';
  if (ghostRing.visible && G.view !== 'flight') ghostRing.visible = false; if (ballMark.visible && G.view !== 'flight') ballMark.visible = false; 
  flag.wave(t);
  for (const p of puffs) { if (!p.s.visible) continue; p.life += dt; const k = p.life / p.max; if (k >= 1) { p.s.visible = false; continue; } if (p.vel) { p.s.position.addScaledVector(p.vel, dt); p.vel.y -= 6 * dt; } p.s.scale.setScalar(p.size * (.4 + k * .9)); p.s.material.opacity = (1 - k) * p.op * smooth(p.s.scale.x * .6, p.s.scale.x * 2.2, camera.position.distanceTo(p.s.position)); }
  TURF.update(dt); SZ.update(dt); CONFETTI.update(dt); CRITTERS.update(dt, t); if (HS && HS.ud && HS.ud.geese) GEESE.update(dt);  if (G.view !== 'flight' && !(DROP_VIEW && G.drop)) WIND.update(dt); renderDial(dt, t); if (TRACER_FADE && TRF.t0) trFade(); if (COURSE_TINT && TINT.cid !== CID) TINT.apply(CID);  drawTrail(dt); drawStrikeDot(dt); AV.update(dt, t);
  if (MPX) MPX.frame(dt, now); 
  { 
    let onG = G.lie === 'green';
    if (G.view === 'flight') { const S = G.shot; if (!S || S.phase === 'air') G._rdG = false; else if ((G._rdF = ((G._rdF || 0) + 1) % 6) === 1) G._rdG = lieAt(ball.position.x, -ball.position.z) === 'green'; onG = !!S && (S.putt || !!G._rdG || !!(READ_AIR && G._rdK)); } 
    else { G._rdG = false; G._rdK = (GC_SCRATCH && GC_SCRATCH.frame ? GCF_RD : ['putt', 'pitch', 'flop', 'sand']).includes(G.mode); }
    if (G.view !== 'flight') G._rdP = !!(READ_APP && !G._rdK && G.mode !== 'chip' && !FLY.on && Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) <= READ_APP); 
    READ.update(dt, onG || G._rdP || FLY.green || (G.view !== 'flight' && (G.aimT > .4 || (GC_SCRATCH && GC_SCRATCH.frame ? GCF_RD : ['putt', 'pitch', 'flop', 'sand']).includes(G.mode))), G._rdP && !(G.view !== 'flight' && G.aimT > .4)); }
  updateCull();
  { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; if (LOOK_COURSE && TINT.fk !== 1) { scene.fog.near *= TINT.fk; scene.fog.far *= TINT.fk; } } HLOOK.set(false);  
  if (SHADER_WARM_PLAY && SWP.q) swpFrame(!HOLESYS.busy && G.view !== 'flight' && SW.phase === 'idle' && !FLY.on && !G.camTween && !G.drop); 
  const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null; 
  if (SWING_DRAWS && SWING_DRAWS.sky && scene.background) skyLast(); 
  try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); } finally { scene.background = _bg; SKYL.on = false; } if (LOD_FADE || FLY_LOD) lodTick(renderer.info.render.triangles + GBQ.sk);  
  edgePanStep(dt); if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope();  updateOverlays(); drawTrTop(); if (G.drop) DROP.update();
  fpsAcc += Math.min(rawDt, 1); fpsN++; perfT += Math.min(rawDt, 1); 
  scaler(now); HOLESYS.fend(); 
  if (perfT > .5 && now > FARLOD.noteT) { const i = renderer.info.render; setTxt($('#perf'), `${Math.round(fpsN / fpsAcc)}/${Math.round(1000 / SC.budget)} fps · ${+glPR.toFixed(2)}×`);  fpsAcc = fpsN = perfT = 0; }
  if (HOME_RATE) hrRaf(); else requestAnimationFrame(frame); 
}
__SP.$0129ef4f = () => { for (const a of [tracer.geometry.attributes.position, tracer.geometry.attributes.uv, tracerInk.geometry.attributes.position, tracerInk.geometry.attributes.uv, trShadow.geometry.attributes.position,
  comet.geometry.attributes.position, cometInk.geometry.attributes.position, flag.fl.geometry.attributes.position, straightRef.geometry.attributes.position]) a.setUsage(THREE.StreamDrawUsage);
}; 
__SP.$24b8b0ba = () => { (function warmUp() { 
  const saved = []; scene.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  try { cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); renderer.render(grain.sc, grain.cam); } catch (e) {}
  finally { for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } renderer.setScissorTest(false); renderer.clear(); } })(); if (KICK_FIRST && BLN.kf && BLN.kf.L) try { acDone(BLN.kf.L); } catch (e) {}  if (BOOT_LINE) blFd1(); if (/[?&]prof\b/.test(location.search)) BMARK('first draw'); 
};
__SP.$df48ef19 = () => { requestAnimationFrame(frame);
};
__SP.PROF = () => (/[?&]prof\b/.test(location.search)); 
const PROF_GL = true; 
const PROF_GL_EXACT = true; 
const PROF_MAPW = true; 
const PROF_JSP = true; 
__SP.$625db3b8 = () => { if (PROF_JSP) try { if (/[?&]noprof\b/.test(location.search)) document.cookie = 'tp_prof=; path=/; max-age=0'; else if (PROF) document.cookie = 'tp_prof=1; path=/; max-age=2592000; samesite=lax'; } catch (e) {}
};
const PROF_MEM_LITE = { every: 8, gap: 20 }; 
const PROF_PLUS = { boot: true, at: true, prog: true, gc: 4, glb: true }; 
__SP.$4c370422 = () => { (async function boot() { 
  const el = $('#boot'); if (VIGNETTE_SPLIT && el) { const v = document.createElement('div'); v.className = 'vigB'; el.appendChild(v); el.classList.add('vsplit'); } 
  document.title = GAME_NAME; $('#bootTitle').setAttribute('aria-label', GAME_NAME); { const th = [...GAME_NAME].map((ch, i) => ch === ' ' ? '<span class="gap"></span>' : `<span aria-hidden="true" style="--i:${i}">${ch}</span>`).join(''); if ($('#bootTitle').innerHTML !== th) $('#bootTitle').innerHTML = th; } 
  try { const ids = ROSTER(), board = $('#bunch'); BOARD.build(ids); BOARD.home(); 
    if (STATS_BELT) { const S = $('#stats'), W = document.querySelector('.bunchW'); if (S && W) { document.documentElement.classList.add('sBelt'); W.appendChild(S); const t = document.createElement('div'); t.id = 'statTag'; W.appendChild(t); const place = () => { const f = BOARD.near(G.who) || null; let best = null; const k = TAG_UIS && document.documentElement.classList.contains('uiS') ? UIS.s || 1 : 1;  for (const e of W.querySelectorAll('.face')) { const r = e.getBoundingClientRect(); if (Math.abs(r.left + r.width / 2 - (W.getBoundingClientRect().left + W.offsetWidth * k / 2)) < 40 * k && (!best || r.width > best.width)) best = r; } if (best) { const tt = Math.round((best.bottom - W.getBoundingClientRect().top) / k + 4); t.style.top = tt + 'px'; if (TAG_GAP != null) { const m0 = parseFloat(getComputedStyle(S).marginTop) || 0, base = S.offsetTop - m0, need = tt + t.offsetHeight + TAG_GAP - base; S.style.setProperty('margin-top', Math.max(-2, Math.round(need)) + 'px', 'important'); } } };  STATS_BELT.place = place; addEventListener('resize', () => setTimeout(place, 60)); for (const ms of [0, 400, 1500, 3500]) setTimeout(place, ms); } } 
    const LV = ['Average', 'Good', 'Great'], stats = (w = G.who) => { const c = CHARS[w] || ME(); if ($('#stats').dataset.who === w) return; $('#stats').dataset.who = w; if (STATS_BELT && $('#statTag')) { const S = $('#stats'), T = $('#statTag'), SH = { draw: 'Draws it', fade: 'Fades it', straight: 'Hits it straight' };
          if (SWAP_PRE) { if (!S._pre) { S._pre = true; S.innerHTML = [['Power', 'pow'], ['Aim', 'acc'], ['Short', 'sg'], ['Putt', 'putt']].map(([k, f]) => `<span class="c" data-f="${f}"><span class="k">${k}</span><span class="pw">${[0, 1, 2].map(l => `<span class="pips l${l}">${[0, 1, 2].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`).join('')}</span></span>`).join(''); T.innerHTML = Object.keys(SH).flatMap(sh => [0, 1].map(h => `<span data-k="${sh}${h}">${SH[sh]} · ${h ? 'Lefty' : 'Righty'}</span>`)).join(''); }
            for (const e of S.querySelectorAll('.c')) { const l = c[e.dataset.f] | 0, ps = e.querySelector('.pw').children; for (let i = 0; i < 3; i++) if (ps[i].classList.contains('cur') !== (i === l)) ps[i].classList.toggle('cur', i === l); }
            const tk = c.shape + (handFor(w) ? 1 : 0); for (const e of T.children) if (e.classList.contains('cur') !== (e.dataset.k === tk)) e.classList.toggle('cur', e.dataset.k === tk); return; } 
          S.innerHTML = [['Power', c.pow], ['Aim', c.acc], ['Short', c.sg], ['Putt', c.putt]].map(([k, l]) => `<span class="c"><span class="k">${k}</span><span class="pips l${l}">${[0, 1, 2].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span></span>`).join(''); T.textContent = `${SH[c.shape]} · ${handFor(w) ? 'Lefty' : 'Righty'}`; return; }  $('#stats').innerHTML = [['Power', c.pow], ['Accuracy', c.acc], ['Short game', c.sg], ['Putting', c.putt]].map(([k, l]) =>
        `<span class="k">${k}</span><span class="v"><span class="pips l${l}">${[0, 1, 2].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span><b>${LV[l]}</b></span>`).join('') +
        `<span class="shape">${{ draw: 'Draws it', fade: 'Fades it', straight: 'Hits it straight' }[c.shape]} · ${handFor(w) ? 'Lefty' : 'Righty'}</span>`; }; 
    stats();
    HOMEAV.bind(BOARD.near(G.who) || board.querySelector('.face'), G.who);
    board.appendChild($('#hbub')); 
    let sayT = 0; const choose = (b, fast) => { const who = b.dataset.who, fresh = who !== G.who; 
      BOARD.slide(b, () => { board.querySelectorAll('.face').forEach(f => { const on = f.dataset.who === who; f.classList.toggle('sel', on); f.setAttribute('aria-checked', on); }); if (CALM_ST.on) calmSync();  }, fast); 
      if (!fresh) { HOMEAV.retile(b); stats(); return; }
      pickGolfer(who, true); HOMEAV.bind(b, who, true); stats(); clearTimeout(sayT); sayT = setTimeout(function line() { if (G.who !== who || HOMEAV.tile !== b) return; if (!BOARD.still) { sayT = setTimeout(line, 300); return; } HOMEAV.say(HOMEAV.line(who, 'picked')); }, RM ? 250 : fast ? (BOARD_SOFT ? 520 : 400) : 600); }; 
    BOARD.wire(choose, w => stats(w)); 
    board.addEventListener('click', e => { const b = e.target.closest('.face'); if (b) choose(b); });
  } catch (e) {}
  { 
    const pics = [...[...el.querySelectorAll('img, image')].map(im => im.getAttribute('src') || im.getAttribute('href') || im.getAttribute('xlink:href')), HUNT_LOGO, ...COURSES.map(c => c.logo)].map(src => { if (!src) return null; const i = new Image(); i.src = src; return i.decode ? i.decode().catch(() => {}) : null; }).filter(Boolean);
    Promise.race([Promise.all([document.fonts ? document.fonts.ready : null, ...pics]), new Promise(r => setTimeout(r, 2500))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('boxIn'))));
    if (HOME_BOXIN_END) { el.addEventListener('animationend', e => { const t = e.target; if (e.animationName === 'boxIn' && t.classList && (t.classList.contains('bunchW') || t.classList.contains('stats'))) t.classList.add('bxd'); }); new MutationObserver(() => { if (el.hidden) el.querySelectorAll('.bxd').forEach(x => x.classList.remove('bxd')); }).observe(el, { attributes: true, attributeFilter: ['hidden'] }); } } 
  { const crs = $('#courses'); if (CSEL2) { crs.classList.remove('two', 'nineOn'); crs.classList.add('cs2'); crs.innerHTML = COURSES.map(c => CSEL_BOOK ? `<button type="button" class="course bkc${c.id === MENU.course ? ' sel' : ''}" role="radio" aria-checked="${c.id === MENU.course}" aria-label="${c.name}" data-id="${c.id}" style="--bkb:${CSEL_BOOK.cov[c.id] || '#1f3d73'};--bkc:${CSEL_BOOK.ink[c.id] || '#e8cf86'}"><span class="bkI"><img class="bkL${c.id === 'augusta' ? ' bare' : ''}" src="${crestSrc(c)}" alt=""><span class="bkN">${CSEL_BOOK.short[c.id] || c.name.toUpperCase()}</span></span></button>` : `<button type="button" class="course${CREST_BG ? ' cbg' : ''}${c.id === MENU.course ? ' sel' : ''}" role="radio" aria-checked="${c.id === MENU.course}" aria-label="${c.name}" data-id="${c.id}"${CREST_BG ? ` style="${crestBg(c, crestSrc(c))}"` : ''}>${CREST_BG ? '' : `<img class="cimg${c.thin ? ' thin' : ''}" src="${crestSrc(c)}" alt="">`}</button>`).join('') + '<div class="cinfo"></div>'; } else { crs.classList.toggle('two', COURSES.length > 1); crs.innerHTML = COURSES.map(c => `<button type="button" class="course${c.id === MENU.course ? ' sel' : ''}" role="radio" aria-checked="${c.id === MENU.course}" data-id="${c.id}"><span class="cl clw${c.thin ? ' thinw' : ''}"${c.logo !== HUNT_LOGO ? ` style="--logo:url(${c.logo})"` : ''}><img class="clogo${c.thin ? ' thin' : ''}" src="${c.logo}" alt=""><span class="glint"></span></span><span><b>${c.name}</b><small class="csub">${c.sub.split(' · ').map(x => `<span>${x}</span>`).join('')}</small>${c.credit ? `<small class="osm">${c.credit}</small>` : ''}</span></button>`).join(''); }
    crs.addEventListener('click', e => { const b = e.target.closest('.course'); if (!b) return; PICKQ.flush(); MENU.course = b.dataset.id; store.set('course', MENU.course); courseFlip(crs, () => crs.querySelectorAll('.course').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); })); 
      NINEUI.drawHome(); if (b.dataset.id !== CID || HOLESYS.busy || (NINES_PICK && !NINE_BG_STAY && HOLESYS.cur && HOLESYS.cur.i !== NINE.first(b.dataset.id))) homeTo(b.dataset.id); });
    function homeTo(cid) { const hf = $('#homeFade'); if (SWIPE2) HBW.sw = 1;  hf.classList.add('quick'); clearTimeout(hf._q); if (HOME_BG_WARM) HOMESNAP.cover(cid); MENU.hold = true; HOLESYS.go(cid, NINE.first(cid), [], () => { if (HOMESNAP_HIDDEN && !SNAP_SEAM) try { HOMESNAP.hidden(); } catch (e) {}  if (!SWITCH_WARM) MENU.hold = false; WIND.hole(HOLE_N); if (HOME_CADDIE_SLICE) setupShotSliced(0, 0, 'tee', 2); else setupShot(0, 0, 'tee'); updateHUD(); if (typeof SWIPE !== 'undefined' && SWIPE && SWIPE.cad && CJ.g) { SWIPE_ST.cad = performance.now() + SWIPE.cad; SWIPE_ST.n++; }  MENU.t = .35; if (SWIPE2 && HBW.sw) HBW.chk = true;  if (SWITCH_WARM) { const _hb = !!SWIPE2 && HBC.on; if (_hb) { HBC.on = false; HBC.key++; }  try { homeCam(0); updateCull(); const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null; try { renderer.clear(); renderer.render(scene, camera); } finally { scene.background = _bg; } } catch (e) {} if (_hb) { HBC.on = true; HBC.key++; } requestAnimationFrame(() => { MENU.hold = false; }); }   hf._q = setTimeout(() => hf.classList.remove('quick'), 400); }, { pill: LEAN_ROUND && !HOLESYS.isReady(cid, NINE.first(cid)) ? 'home' : false , hold: 260 }); }    
    NINEUI.home = cid => { if (MENU.on && MENU.course === cid && (cid !== CID || HOLESYS.busy || !HOLESYS.cur || HOLESYS.cur.i !== NINE.first(cid))) homeTo(cid); }; 
    NINEUI.pickHome = (cid, v) => { NINE.set(cid, v); if (NINE_EARLY) try { HOLESYS.nineHint(cid); } catch (e) { console.error(e); }  NINEUI.drawHome(); if (!NINE_BG_STAY) NINEUI.home(cid); }; NINEUI.drawHome(); }
  BMARK('warm-up start'); const slowT = setTimeout(() => { BMARK('"Warming up" shown'); el.classList.add('slow'); }, 350), cap = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  const tutP = TUT_BOOT && TUT_INPLACE && !ROUND.auto && tutWanted() && !/^#[A-Za-z0-9]{1,10}$/.test(window.__mpHash || '') ? new Promise(r => { try { if (tutDefine()) r(true); else if (window.__tutLoad) window.__tutLoad(() => r(tutDefine())); else r(false); } catch (e) { r(false); } }) : null; 
  const frames = n => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  try {
    await cap(document.fonts ? document.fonts.ready : Promise.resolve(), 1500); BMARK('fonts');
    await cap(Promise.all([...new Set(['base', ...Object.keys(LIES).map(dialKind)])].map(k => bakeDialSet(k).catch(() => {}))), 3000); BMARK('dials baked');
    { const p = { x: G.ball.u, y: groundHeight(G.ball.u, G.ball.v), z: -G.ball.v }; 
      for (const [launch, spin, tilt, speed] of [[11, 2600, 8, 70], [20, 7000, -10, 50], [32, 9500, 4, 30]]) { const f = PHYS.fly({ p, yaw: 0, launch, spin, tilt, speed }, groundHW); PHYS.ground(f, lieAt, groundHW, gradUV, 1 / 120, true); firstTreeHit(f.pts); }
      tracerDirty = true; planShot(); BMARK('physics warm'); }
    if (BOOT_ASYNC) await HOLESYS.bootWait(); 
    
    const now = performance.now(); Object.assign(SW, { phase: 'back', id: -1, x0: 0, y0: 0, t0: now, max: 0, pts: [], pullPx: 150, rel: -1, q: 0, vis: 0, fp: 0, tm: now, tTop: now, lowY: null, tLow: now });
    app.classList.add('swinging');
    { const t0 = performance.now(); let n = 0; while (n < (QUICK_WARM ? QUICK_WARM.n : 8) || (!QUICK_WARM && performance.now() - t0 < 420)) { n++; if (QUICK_WARM) SW.fp = SW.vis = Math.min(1, n / (QUICK_WARM.n - 3)); else SW.fp = Math.min(1, (performance.now() - t0) / 300); await frames(1); if (performance.now() - t0 > 1500) break; } }
    BMARK('practice swing'); Object.assign(SW, { phase: 'idle', vis: 0, visV: 0, max: 0, fp: 0, pShow: 0, pts: [] }); lastTickSide = 0; app.classList.remove('swinging');
    { const t0 = performance.now(); let n = 0; while (n < 4 || ((!QUICK_WARM || ROUND.auto) && performance.now() - t0 < 300)) { n++; await frames(1); if (performance.now() - t0 > 900) break; } } 
  } catch (e) { SW.phase = 'idle'; app.classList.remove('swinging'); }
  if (HOLE_PREFIT) holePrefit('boot');  if (TUT_PRE) try { if (tutPrep() && TPS.css) void document.body.offsetWidth; for (let k = 0; k < 16 && HOLESYS.tutPre(); k++); } catch (e) { console.error(e); } 
  BMARK('settled, cover lifts'); if (AUDIO_PREWARM) setTimeout(() => { const f = () => { try { SND.prewarm(); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 4000 }); else f(); }, AUDIO_PREWARM.delay);  clearTimeout(slowT); if (window.TPA) { TPA.ready = true; tpa('game_ready', { boot_ms: Math.round(performance.now()), to: ROUND.auto ? 'hole' : 'home' }); try { TPA.flush(); } catch (e) {} } let holdT = 0; const holdEnd = cap => { if (!holdT) return; clearTimeout(holdT); holdT = 0; el.classList.remove('slow'); if (cap) BMARK('loader cap'); }; if (SPLASH_HOLD_REH && BOOT_REHEARSE && !ROUND.auto && !TO_HOME && !RM) { const h0 = performance.now(), hc = () => { if (!holdT) return; if (performance.now() - h0 >= SPLASH_HOLD_REH.ms) holdEnd(true); else requestAnimationFrame(hc); }; holdT = setTimeout(() => holdEnd(true), SPLASH_HOLD_REH.ms); requestAnimationFrame(hc); } else el.classList.remove('slow'); 
  if (HOME_CLOUDS_PRE) try { HCL.pre(); } catch (e) { console.error(e); } 
  if (ROUND.auto) { INTRO.on = false; document.documentElement.classList.remove('introOn'); const ie = $('#intro'); if (ie) ie.remove(); INTRO.onExit = () => {}; setTimeout(shaderWarm, 0); }  
  else if (!MENU.on) setHome(true); 
  if (tutP) { try { if (await cap(tutP, 2500) && !ROUND.auto && tutWanted()) { const t0 = performance.now(); HOLESYS.bootTut(); window.__tutBootMs = Math.round(performance.now() - t0); } } catch (e) { console.error(e); } } 
  if (BOOT_REHEARSE && !ROUND.auto) { const t0 = performance.now(); try { if (REHEARSE_SPREAD) await bootRehearse(frames); else bootRehearse(); } catch (e) { console.error(e); }  window.__rehMs = Math.round(performance.now() - t0); if (PROF_REH) BMARK('rehearsed'); } 
  holdEnd(false); 
  INTRO.onExit = () => { if (!MENU.on) setHome(true); el.classList.add('home'); };
  if (!ROUND.auto && TO_HOME) { setTimeout(shaderWarm, 0); INTRO.on = false; document.documentElement.classList.remove('introOn'); const ie = $('#intro'); if (ie) ie.remove();
    if (MP_REFRESH_COVER && window.__mpJoinNow) { el.classList.add('slow'); const j = window.__mpJoinNow; window.__mpJoinNow = null; BMARK('room rejoin'); await cap(new Promise(r => { window.__mpHoldDone = r; try { j(); } catch (e) { console.error(e); r(); } }), 9000); window.__mpHoldDone = null; el.classList.remove('slow'); BMARK('room back'); } 
    HOLELOAD.hide(); if (BOOT.on) { INTRO.onExit(); BOARD.home(); } } 
  else if (!ROUND.auto) { try { await runIntro(); } catch (e) { INTRO.on = false; document.documentElement.classList.remove('introOn'); if (INTRO_TITLE_PARK) titleWake(); if (INTRO.glHid) { INTRO.glHid = false; renderer.domElement.style.visibility = ''; }  const ie = $('#intro'); if (ie) ie.remove(); } INTRO.onExit(); BOARD.home(); }  
  const startHole = () => { try { window.__playAt = performance.now(); } catch (e) {} if (!BOOT.on) return; PICKQ.flush(); if (HOLESYS.busy) { if (PLAY_PILL) HOLESYS.showPill(); HOLESYS.then(startHole); return; } if (HUNT_PIN_AT_PLAY && pinRoll(CID) && HOLESYS.cur && HOLESYS.cur.i === NINE.first(CID) && HOLESYS.cur.played && !window.__mpRoom) { HOLESYS.go(CID, HOLESYS.cur.i, [], startHole, { pill: 'home', fresh: true, card: true }); return; } if (HUNT_PIN_AT_PLAY && pinRoll(CID) && HOLESYS.cur && HOLESYS.cur.i === NINE.first(CID)) HOLESYS.cur.played = true;  if (NINE_BG_STAY && NINES_PICK && NINEUI.home && HOLESYS.cur && HOLESYS.cur.i !== NINE.first(MENU.course)) { NINEUI.home(MENU.course); if (HOLESYS.busy) { if (PLAY_PILL) HOLESYS.showPill(); HOLESYS.then(startHole); return; } }   const go = () => { BOOT.on = false; setHome(false); tpaHole(); if (!FLY.start(MENU.course + ':' + HOLE.n, BOOT.greet)) { startCamTween(1.6); settleTips(1700); if (BOOT.greet) setTimeout(BOOT.greet, 900); } el.classList.add('done'); setTimeout(() => { if (!BOOT.on) el.hidden = true; }, 600); }; if (PLAY_TX && PTX.run(go, el)) return; go(); };  
  const tutFirst = () => { if (!TUT_FIRST || TUT_M || TUT_ON || OSL_LINK || window.__mpRoom || !BOOT.on) return false; try { return !localStorage.getItem('tp_tut_done'); } catch (e) { return false; } }; 
  if (!tutFirst()) $('#playBtn').textContent = 'Play';  if (tutFirst()) { if (!TUT_BTN_PLAY) $('#playBtn').textContent = 'Tutorial'; $('#playBtn').addEventListener('click', e => { if (!tutFirst()) return; e.stopImmediatePropagation(); const pb = $('#playBtn'); pb.disabled = true; store.set('course', MENU.course || CID); 
      if (TUT_INPLACE && tutDefine() && TUTOR_MK) { 
        const begin = () => { tpa('tutorial_start'); try { TUT_ON = true; TUTOR = TUTOR_MK(); window.__TUTOR = TUTOR; } catch (err) { console.error(err); TUT_ON = false; try { sessionStorage.setItem('tp_round', JSON.stringify({ holes: [], go: true })); } catch (e) {} history.replaceState(null, '', location.pathname + location.search + '#tutorial-hole'); location.reload(); return; }
          BOOT.on = false; setHome(false); FLY.reset(); if (TUT_SCENE) try { placeBall(); } catch (e) { console.error(e); }  if (!FLY.start('tut:1', null)) { startCamTween(1.6); settleTips(1700); } el.classList.add('done'); setTimeout(() => { if (!BOOT.on) el.hidden = true; }, 600); pb.disabled = false; };
        const start = () => { PICKQ.flush(); HOLESYS.go('tut', 1, [], begin, { pill: true }); if (HOLESYS.busy) { const P = $('#holePill'); P.querySelector('b').textContent = 'Tutorial'; P.querySelector('.hr span').textContent = 'Learn to play'; } };
        if (PTX_TUT && PLAY_TX && HOLESYS.isReady('tut', 1) && PTX.run(start, el)) return; start(); return; } 
      const th = { t: 'Tutorial', sub: 'Learn to play' }; try { sessionStorage.setItem('tp_round', JSON.stringify({ holes: [], go: true, tutHole: th })); } catch (e) {} PILL.show(false, { n: 1, par: 4, yds: 385 }); { const P = $('#holePill'); P.querySelector('b').textContent = th.t; P.querySelector('.hr span').textContent = th.sub; } setTimeout(() => PILL.set(.35), 140); setTimeout(() => PILL.set(.6), 330);
      setTimeout(() => { history.replaceState(null, '', location.pathname + location.search + '#tutorial-hole'); location.reload(); }, 450); }, true); }
  $('#playBtn').addEventListener('click', startHole);
  if (ROUND.auto) { startHole(); HOLELOAD.hide(); } 
})();
};
