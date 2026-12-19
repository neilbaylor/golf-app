"""v1.48 GL_RESTORE: the game comes back by itself when the browser takes its WebGL context away (an iPhone under memory pressure, often after
switching apps; a desktop whose GPU process died), and the player carries on where they were: the same hole, stroke, ball, score, tour or room.

What did not come back by itself under three r128's own restore (found by losing the context on purpose, WEBGL_lose_context):
  - the painted map and the green of every built hole (TEX_FREE / MAP_DIRECT: once on the GPU their canvas or pixel buffer is let go, so the only
    copy was the lost one): painted again as the hole's build paints them, in place (the same texture objects, so every material keeps them), the hole
    on screen first (nothing is drawn till it's back), then each prebuilt hole as a build of its own (painted, then sent up as upload() sends a hole);
  - the tree and ground batches drew nothing: their WEBGL_multi_draw object (TBQ.md / GBQ.md) belonged to the old context: asked for again;
  - KHR_parallel_shader_compile (ACS.ext) the same: asked for again; programs a build was waiting on from the old context count as done;
  - SPRITE_ONE / PARTS_ONE's hook on renderer.shadowMap.render: three makes a new shadowMap on restore: hooked again;
  - the clear colour (three's new background object): put back.
Instanced buffers, the tree batch's texture, canvas textures that keep their canvas and the shaders come back by themselves (three uploads them
again from what the page holds); the hole on screen's shaders are linked in parallel before its first frame (ASYNC_COMPILE's kick).
While the context is gone nothing is drawn and no hole is built (the game itself runs on: a ball in flight lands, a room's turns go on).
Not restored within GL_RESTORE.wait ms of visible time, or the restore fails: a fresh canvas and renderer take over in place (the old canvas stays,
see-through, on top for touches; `renderer` keeps its identity and forwards to the new one); if even that fails: the hole, stroke, ball and lie are
kept in the tab and the page reloads onto the same spot (at most twice a minute). No sound, no visible UI (Neil to see any 'Restoring' line first).
false = as v1.47 (three's own restore only)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
C = R / 'src/js/gm-course.js'; S = R / 'src/js/gm-scenery.js'; LP = R / 'src/js/gm-loop.js'; H = R / 'src/index.html'
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:90], s.count(a))
    p.write_text(s.replace(a, b))

# ---- gm-course: the switch, the state, the listeners, the fallbacks ----
GLR_JS = r"""const GL_RESTORE = { wait: 3000 }; /* v1.48 GL_RESTORE (Neil: the 3D view went black for good after the browser took the WebGL context away): the context's loss and return handled (see glrBack); not back within wait ms of visible time, or its return fails: a fresh canvas and renderer (glrSwap), else a reload onto the same spot (glrReload). false/null = as v1.47 */
const GLR = { cv: null, lost: false, busy: false, hold: false, gen: 0, at: 0, vt: 0, to: 0, n: 0, ms: [], swaps: 0, rw: null, cc: null, ca: 1, st: null, on: [], log: [], full: [], failing: false, nr: null, noSwap: false, sx: null }; /* GL_RESTORE: the live canvas; lost; restoring (no hole built); nothing drawn; restores so far (a build's waits from an older one are let go); loss time; visible ms waited; the fallback timer; losses; ms from each loss till drawn again (full: till all of the hole on screen is back); fresh canvases; the held render; the clear colour; three's state object at the loss; hooks to run again; a short log (?prof, tests) */
function glrNote(s) { GLR.log.push(Math.round(performance.now()) + ' ' + s); if (GLR.log.length > 40) GLR.log.shift(); try { console.log('[GL] ' + s); } catch (e) {} }
function glrInstall(cv) { if (!GLR.sx) try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 64, 64); GLR.sx = x; } catch (e) {} /* (a sentinel: a GPU process restart wipes the page's 2D canvases too) */ GLR.cv = cv; cv.addEventListener('webglcontextlost', glrLost, false); cv.addEventListener('webglcontextrestored', glrBack, false); } /* (after three's own listeners: its restore has run when ours does) */
function glrHold(on) { if (on) { if (GLR.rw) return; const f = renderer.render; GLR.rw = f; renderer.render = function (s, c) { if (GLR.hold) return; return f.call(this, s, c); }; } else if (GLR.rw) { renderer.render = GLR.rw; GLR.rw = null; } } /* (wrapped only from a loss till the hole on screen is back: no cost otherwise) */
function glrLost(e) { if (e.target !== GLR.cv) return; e.preventDefault(); if (GLR.lost) return; GLR.lost = GLR.busy = GLR.hold = true; GLR.at = performance.now(); GLR.n++; GLR.st = renderer.state;
  try { GLR.cc = renderer.getClearColor(new THREE.Color()).getHex(); GLR.ca = renderer.getClearAlpha(); } catch (er) {} glrHold(true); try { if (typeof HOLESYS !== 'undefined') HOLESYS.glLost(); } catch (er) {} glrNote('context lost'); glrWatch(); }
function glrWatch() { clearTimeout(GLR.to); GLR.vt = 0; let t = performance.now(); const f = () => { if (!GLR.lost) return; const n = performance.now(); if (!document.hidden) GLR.vt += Math.min(n - t, 1000); t = n; if (GLR.vt >= GL_RESTORE.wait) glrFail('not restored in ' + GL_RESTORE.wait + ' ms'); else GLR.to = setTimeout(f, 200); }; GLR.to = setTimeout(f, 200); } /* (a hidden page's time doesn't count: an iPhone restores it when it's shown again) */
function glrBack(e) { if (e.target !== GLR.cv || !GLR.lost) return; clearTimeout(GLR.to); try { if (renderer.getContext().isContextLost()) throw new Error('lost again'); if (renderer.state === GLR.st) throw new Error('three did not start again'); glrNote('context restored after ' + Math.round(performance.now() - GLR.at) + ' ms'); if (glrWiped()) { glrNote('2D canvases wiped too (the GPU process restarted)'); if (glrReload()) return; } glrAfter(); } catch (er) { glrNote('restore failed: ' + (er && er.message)); glrFail('restore failed'); } }
function glrWiped() { const x = GLR.sx; if (!x) return false; try { if (x.isContextLost && x.isContextLost()) return true; return x.getImageData(32, 32, 1, 1).data[3] === 0; } catch (e) { return false; } } /* (the textures painted on 2D canvases (flags, toon ramps, grain, sky) would come back blank: only a reload paints them all again) */
function glrAfter() { GLR.lost = false; GLR.gen++; if (GLR.cc !== null) renderer.setClearColor(GLR.cc, GLR.ca); const v = new THREE.Vector4(); renderer.setRenderTarget(null); renderer.setViewport(renderer.getViewport(v)); renderer.setScissor(renderer.getScissor(v)); renderer.setScissorTest(false);
  glrHooks(); if (typeof HOLESYS !== 'undefined') HOLESYS.glRestore(); else glrDone(); } /* (HOLESYS paints the pictures only the GPU had and calls glrDone once the hole on screen is back) */
function glrHooks() { if (GBQ.gl) GBQ.md = GBQ.gl.getExtension('WEBGL_multi_draw'); if (TBQ.gl) TBQ.md = TBQ.gl.getExtension('WEBGL_multi_draw'); try { ACS.ext = undefined; } catch (e) {} for (const f of GLR.on) try { f(); } catch (e) { console.error(e); } } /* (the old context's extension objects draw nothing) */
function glrShow() { if (!GLR.hold) return; GLR.hold = false; glrHold(false); const ms = Math.round(performance.now() - GLR.at); GLR.ms.push(ms); glrNote('drawn again ' + ms + ' ms after the loss'); } /* (the hole on screen, its stand-ins till it's painted again) */
function glrDone() { glrShow(); if (!GLR.busy) return; GLR.busy = false; const ms = Math.round(performance.now() - GLR.at); GLR.full.push(ms); glrNote('all back ' + ms + ' ms after the loss'); }
function glrFail(why) { if (GLR.failing) return; GLR.failing = true; clearTimeout(GLR.to); glrNote(why); try { if (GLR.noSwap || GLR.swaps >= 3) throw new Error(GLR.noSwap ? 'off (test)' : 'three fresh canvases already'); glrSwap(); } catch (er) { glrNote('fresh canvas failed: ' + (er && er.message)); glrReload(); } finally { GLR.failing = false; } }
function glrSwap() { /* GL_RESTORE fallback: a fresh canvas and renderer under the old canvas (left on top, see-through, for touches); `renderer` stays the same object, its methods and fields now the new one's */
  const top = renderer.domElement, prev = GLR.cv !== top ? GLR.cv : null, c2 = document.createElement('canvas'); c2.setAttribute('aria-hidden', 'true'); c2.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; c2.style.visibility = top.style.visibility; top.parentNode.insertBefore(c2, top); /* (top: the page's own #gl, kept on top for touches; prev: an earlier fresh canvas, replaced) */
  let nr; try { nr = new THREE.WebGLRenderer({ canvas: c2, antialias: true, powerPreference: 'high-performance' }); if (nr.getContext().isContextLost()) throw new Error('born lost'); } catch (er) { c2.remove(); throw er; }
  glrInstall(c2); const sz = renderer.getSize(new THREE.Vector2()); nr.setPixelRatio(renderer.getPixelRatio()); nr.setSize(sz.x, sz.y, false);
  for (const k of ['autoClear', 'autoClearColor', 'autoClearDepth', 'autoClearStencil', 'sortObjects', 'localClippingEnabled', 'physicallyCorrectLights', 'outputEncoding', 'toneMapping', 'toneMappingExposure', 'gammaFactor', 'clippingPlanes']) if (k in renderer) nr[k] = renderer[k];
  nr.debug.checkShaderErrors = renderer.debug.checkShaderErrors; nr.info.autoReset = renderer.info.autoReset; nr.shadowMap.enabled = renderer.shadowMap.enabled; nr.shadowMap.type = renderer.shadowMap.type; if (GLR.cc !== null) nr.setClearColor(GLR.cc, GLR.ca);
  const held = !!GLR.rw; glrHold(false); const INNER = new Set(['capabilities', 'extensions', 'properties', 'renderLists', 'shadowMap', 'state', 'info', 'xr']); /* (set by the old renderer's own restore, should it still come: ignored) */
  for (const k of Object.keys(nr)) { if (k === 'domElement') continue; const v = nr[k]; if (typeof v === 'function') renderer[k] = v; else Object.defineProperty(renderer, k, { configurable: true, enumerable: true, get: () => nr[k], set: x => { if (!INNER.has(k)) nr[k] = x; } }); } /* (domElement stays the old canvas: the game's style changes go to it and are copied below) */
  if (prev) prev.remove(); else { new MutationObserver(() => { if (GLR.cv !== top) GLR.cv.style.visibility = top.style.visibility; }).observe(top, { attributes: true, attributeFilter: ['style'] }); top.style.opacity = '0'; } GLR.nr = nr; GLR.swaps++;
  if (GBQ.gl) { GBQ.gl = null; gbHook(); } if (TBQ.gl) { TBQ.gl = null; tbHook(); } /* (the batches' draw hooks on the new context) */
  if (held) glrHold(true); GLR.lost = false; GLR.gen++; glrNote('fresh canvas'); glrHooks(); if (typeof HOLESYS !== 'undefined') HOLESYS.glRestore(); else glrDone(); }
function glrReload() { /* GL_RESTORE's last resort: the spot kept in the tab, the page reloaded onto the hole (HOLE_URL / tp_round already bring it back to this hole and round) */
  let k = []; try { k = JSON.parse(sessionStorage.getItem('tp_glr_k') || '[]').filter(t => Date.now() - t < 60000); } catch (e) {} if (k.length >= 2) { glrNote('not reloading again'); return false; } k.push(Date.now());
  try { sessionStorage.setItem('tp_glr_k', JSON.stringify(k)); let mp = false; try { mp = !!(window.__mpRoom || (MPX && MPX.on)); } catch (e) {} /* (in a room: Season's inRoom test) */ const s = { t: Date.now(), cid: CID, n: HOLE_N }; if (!MENU.on && !mp && !TUT_ON && G.ball && G.view !== 'flight') Object.assign(s, { stroke: G.stroke, ball: { u: G.ball.u, v: G.ball.v }, lie: G.lie });
    if (!MENU.on && !mp && !TUT_ON) { let r = null; try { r = JSON.parse(sessionStorage.getItem('tp_round') || 'null'); } catch (e) {} r = r && typeof r === 'object' ? r : {}; if (!Array.isArray(r.holes)) r.holes = (ROUND.holes || []).slice(); r.go = true; s.go = 1; sessionStorage.setItem('tp_round', JSON.stringify(r)); } /* (ROUND.auto: straight onto the hole, its nine's first too) */ sessionStorage.setItem('tp_glr', JSON.stringify(s));
    if (!MENU.on && !mp && HOLE_N === 1 && HOLES[0] && ['hunt', 'augusta', 'riviera', 'pinevalley', 'osler'].includes(CID)) { const n = HOLES[0].n, h = '#' + (CID === 'hunt' ? 'hole-1' : (CID === 'osler' && !OSLER_PUBLIC ? 'ob-004b22b2' : CID) + '-hole-' + n); if (HOLE_URL || location.hash) history.replaceState(null, '', location.pathname + location.search + h); else sessionStorage.setItem('tp_at', h); } /* (a round's first hole is kept as the course alone, which opens on the home screen: named as a hole, it opens on the hole) */ } catch (e) {}
  glrNote('reloading'); location.reload(); return true; }
function glrResume() { /* GL_RESTORE: after glrReload, the ball put back where it was (solo rounds; a room rejoins as it does after any reload) */
  let s = null; try { s = JSON.parse(sessionStorage.getItem('tp_glr') || 'null'); sessionStorage.removeItem('tp_glr'); if (s && s.go) { const r = JSON.parse(sessionStorage.getItem('tp_round') || 'null'); if (r && r.go) { delete r.go; sessionStorage.setItem('tp_round', JSON.stringify(r)); } } } catch (e) {} /* (the go flag served this boot only: ROUND has read it) */ if (!s || !s.ball || Date.now() - s.t > 120000) return; const t0 = Date.now();
  const f = () => { if (Date.now() - t0 > 240000) { glrNote('not put back'); return; } try { if (typeof BOOT !== 'undefined' && !BOOT.on && !MENU.on && !GLR.busy && HOLE && CID === s.cid && HOLE_N === s.n && G.ball && G.stroke === 1 && G.view !== 'flight' && SW.phase === 'idle' && document.getElementById('flyUI').hidden && document.getElementById('result').hidden) {
    G.stroke = s.stroke; setupShot(s.ball.u, s.ball.v, s.lie); try { autoAim(); } catch (e) {} updateHUD(); tracerDirty = true; glrNote('put back: stroke ' + s.stroke); return; } } catch (e) { console.error(e); return; } setTimeout(f, 300); }; setTimeout(f, 300); }
"""
edit(C, "__SP.$f5884f4f = () => { if (GL_DEDUPE) try {", GLR_JS + "__SP.$f5884f4f = () => { if (GL_DEDUPE) try {")
edit(C, "} } catch (e) { console.error('INST_SPARSE', e); }\n};",
     "} } catch (e) { console.error('INST_SPARSE', e); }\n  if (GL_RESTORE) try { glrInstall(canvas); glrResume(); } catch (e) { console.error('GL_RESTORE', e); } /* GL_RESTORE */\n};")

# ---- gm-scenery: SPRITE_ONE / PARTS_ONE hook again on three's new shadowMap; the compile waits of an older context let go ----
edit(S, "{ const sm = renderer.shadowMap, f = sm.render; sm.render = function (lights, sc, cam) {",
     "{ const hk = () => { const sm = renderer.shadowMap, f = sm.render; if (sm.__sp1) return; sm.__sp1 = 1; sm.render = function (lights, sc, cam) {")
edit(S, "return f.apply(this, arguments); }; } /* (three calls this right after its sort",
     "return f.apply(this, arguments); }; }; hk(); if (GL_RESTORE) GLR.on.push(hk); } /* (GL_RESTORE: hooked again on the shadowMap three makes on a restore) */ /* (three calls this right after its sort")
edit(S, "const ext = acExt(); if (!ext || !root) return null;", "const ext = acExt(); if (!ext || !root || (GL_RESTORE && GLR.lost)) return null; /* (GL_RESTORE: nothing sent to a lost context) */")
edit(S, "L.objs = stop; const d = performance.now() - t0;", "L.objs = stop; if (GL_RESTORE) L.gen = GLR.gen; const d = performance.now() - t0;")
edit(S, "function acDone(L) { /* ASYNC_COMPILE: true once every program in L is linked (or was let go); asks only COMPLETION_STATUS_KHR */\n  const gl = renderer.getContext(), ext = ACS.ext;",
     "function acDone(L) { /* ASYNC_COMPILE: true once every program in L is linked (or was let go); asks only COMPLETION_STATUS_KHR */\n  if (GL_RESTORE && L.gen !== undefined && L.gen !== GLR.gen) { L.length = 0; return true; } /* GL_RESTORE: programs of a context since lost: let go */ const gl = renderer.getContext(), ext = ACS.ext;")

# ---- gm-loop (HOLESYS): nothing built while the context is away; the pictures only the GPU had painted again ----
HS_JS = r"""  /* GL_RESTORE (v1.48): after the context comes back. The hole on screen first (glCur, run here in slices, nothing drawn till it's done), then every prebuilt hole as a build of its own (glJob). A build whose upload had begun on the old context starts again */
  const GLD = { it: null, HD: null, to: 0, ms: 50, bg: 5 }; /* (ms: a slice of the hole on screen's run while nothing is drawn; bg: once it is) */
  const glGone = t => { const im = t && t.image; return !!im && (im.__direct === null || (!im.data && (im.width === 0 || im.height === 0))); }; /* (TEX_FREE's emptied canvas, MAP_DIRECT's dropped pixels) */
  function* glUp(t) { if (MAP_DIRECT && t.image && t.image.__direct) yield* mapStripsD(t); else if (MAP_STRIPS && stripsOK(t)) yield* mapStrips(t); else { yield; t.needsUpdate = true; try { renderer.initTexture(t); } catch (e) {} } } /* (as upload() sends them) */
  function* glPaint() { /* the hole's map and green painted again as its build paints them (the current hole's globals), into the same texture objects (__glr: a stand-in is showing meanwhile) */
    const ct = courseTex, gt = GREENTEX && GREENTEX.tex;
    if (ct && (glGone(ct) || ct.__glr)) { const im = LAB_POST_SLICE ? yield* labPostPaintG(yield* paintCourseSteps(BUILD_CHUNK2)) : labPostPaint(yield* paintCourseSteps(BUILD_CHUNK2)); ct.image = im; ct.__glr = false; if (TEX_FREE) ct.onUpdate = texFree; yield; } /* (no needsUpdate: three keeps drawing what it has, the stand-in, till glUp / upload() sends this; a direct picture can't go up through three) */
    if (gt && (glGone(gt) || gt.__glr)) { const r = BUILD_CHUNK3 ? yield* greenTexG(true) : greenTex(); if (r && r.tex) { gt.image = r.tex.image; gt.__glr = false; if (TEX_FREE) gt.onUpdate = texFree; } yield; } }
  function glStand(ct, gt) { /* the hole on screen drawn at once with its mini map's 384 px copy of the painted map (and of the green's patch of it) in their place, till they're painted again */
    const mi = HS && HS.mini, B = mi && mi.base; if (!B || !B.width || !MAP) return 0; let n = 0;
    if (ct && (glGone(ct) || ct.__glr)) { ct.image = B; ct.onUpdate = null; ct.__glr = true; ct.needsUpdate = true; n++; }
    if (gt && (glGone(gt) || gt.__glr) && GREENTEX.box) { const b = GREENTEX.box, k = mi.bs * MAP.ppy, c = document.createElement('canvas'); c.width = c.height = 64; try { c.getContext('2d').drawImage(B, (b.x - MAP.U0) * k, (MAP.V1 + b.y) * k, b.z * k, b.w * k, 0, 0, 64, 64); } catch (e) {} gt.image = c; gt.onUpdate = null; gt.__glr = true; gt.needsUpdate = true; n++; }
    return n; }
  function* glCur() { const t0 = performance.now(), ct = courseTex, gt = GREENTEX && GREENTEX.tex, st = glStand(ct, gt); let n = 0;
    if (ASYNC_COMPILE) { let AL = null; try { AL = acKick(scene); } catch (e) { AL = null; } if (AL) { n = AL.length; yield* acWaitG(AL); try { acCompile(AL.objs); } catch (e) {} } } /* (the scene's programs linked in parallel before its first frame, where the browser can) */
    const t1 = performance.now(); glrShow(); yield; yield* glPaint(); const tp = performance.now(); for (const t of [ct, gt]) if (t && t.image && !glGone(t) && !t.__glr) yield* glUp(t);
    glrNote('hole on screen: ' + n + ' programs ' + Math.round(t1 - t0) + ' ms' + (st ? ' (' + st + ' stand-ins)' : '') + ', painted ' + Math.round(tp - t1) + ' ms, sent ' + Math.round(performance.now() - tp) + ' ms'); }
  function* glJob(HD) { yield; yield* glPaint(); yield* upload(); if (PREWARM_SKIP) HD.warmed = true; }
  function glPump() { GLD.to = 0; const it = GLD.it; if (!it || GLR.lost) return; if (cur !== GLD.HD) { glRestore(); return; } const t0 = performance.now(); let idle = false;
    try { for (;;) { STEP_T0 = performance.now(); S4_BG = true; BOOT_JOB = false; const r = it.next(); if (r.done) { GLD.it = null; glrDone(); return; } if (r.value === HATCH_WAIT) { idle = true; break; } if (performance.now() - t0 > (GLR.hold ? GLD.ms : GLD.bg)) break; } }
    catch (e) { console.error(e); GLD.it = null; glrDone(); return; } GLD.to = setTimeout(glPump, idle ? 4 : GLR.hold ? 0 : 16); } /* (once it's drawn again: a few ms in each 16) */
  function glLost() { clearTimeout(GLD.to); GLD.to = 0; if (GLD.it) { try { GLD.it.return(); } catch (e) {} GLD.it = null; } }
  function glRestore() { glLost();
    for (const HD of [...jobs.values()]) { if (HD.err || HD.dead) continue;
      if (HD.ready) { if (HD.v && HD.v.HS) { HD.it = glJob(HD); HD.ready = false; HD.full = false; HD.warmed = false; } }
      else if (HD.gpu) { const w = want && want.HD === HD, kp = HD.keepPins, pl = HD.played, ba = HD.bootA; drop(HD); const J = start(HD.cid, HD.i); J.keepPins = kp; J.played = pl; if (ba) { J.bootA = ba; BA.q.push(J); } if (w) want.HD = J; } }
    GLD.HD = cur; if (cur) { GLD.it = glCur(); GLD.to = setTimeout(glPump, 0); } else glrDone(); }
  function glScan(all) { /* (test hook) per held hole: textures, how many neither on this context's GPU nor able to go up; all: also which (other than its map and green) are let go after their upload */ const out = []; const P = renderer.properties;
    const one = (k, grp, v) => { const T = new Map(), add = (t, w) => { if (t && t.isTexture && !T.has(t)) T.set(t, w); }; grp.traverse(o => { for (const m of [].concat(o.material || [])) { for (const x in m) add(m[x], m.type + '.' + x + ':' + o.name); if (m.uniforms) for (const x in m.uniforms) add(m.uniforms[x].value, m.type + '.u.' + x + ':' + o.name); } }); let bad = 0; const oth = [];
      for (const [t, w] of T) { const p = P.get(t); if (glGone(t) && !(p.__webglTexture && p.__version === t.version)) bad++; if (all && glGone(t) && t !== v.courseTex && !(v.GREENTEX && t === v.GREENTEX.tex)) oth.push(w); } out.push(k + ' ' + T.size + ' ' + bad + (oth.length ? ' other: ' + oth.join(', ') : '')); };
    if (cur && HS) one('cur:' + cur.key, HS.group, { courseTex, GREENTEX }); for (const j of jobs.values()) if (j.v && j.v.HS) one(j.key + (j.ready ? '' : '*'), j.v.HS.group, j.v); return out; }
"""
edit(LP, "  function tick(now) {\n", HS_JS + "  function tick(now) {\n    if (GL_RESTORE && GLR.busy) return; /* GL_RESTORE: no hole built till the hole on screen is back */\n")
edit(LP, "function step(HD) { const t0 = performance.now();", "function step(HD) { if (GL_RESTORE && GLR.lost) { HD.idle = true; return; } /* GL_RESTORE: nothing built on a lost context */ const t0 = performance.now();")
edit(LP, "get cur() { return cur; }, flagOf(", "glLost, glRestore, glScan, get glBusy() { return !!GLD.it; }, /* GL_RESTORE */ get cur() { return cur; }, flagOf(")

h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.48'", h))
