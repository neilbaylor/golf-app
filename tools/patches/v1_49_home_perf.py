"""v1.49 home perf (perf agent, Neil's home-screen perf pass, 19 Dec). Nothing changes in look, animation, render rate or resolution;
each part has its own flag, null = as v1.48.
- HOME_BAND_CULL (gm-course updateCull / cullCellsRej / cullGroup; gm-loop hbcFrame): on the settled home screen the golfers' band
  (opaque, full width, across the middle) hides the fly-over behind it. Instances (trees, crowns, rocks, any culled group) and whole
  cells whose bounding spheres lie entirely behind it, 10 CSS px inside its edges, are left out of the draw like ones outside the view
  (two plane tests through the eye and the band's edges). 0-1140 instances a frame fewer, depending on course and pose (triangles up
  to -33%). It runs only while the band is known to be still, in place and opaque: armed after two agreeing reads with nothing under
  #boot mid-animation; dropped at once on a resize / rotation / font load / any class, style or hidden change on html, #boot or its
  children / any size change of those, and whenever the menu holds (course switch), the Play crest runs, Season is open or #boot is
  fading; never in a round; not on wide screens where the band is a centred card. A safety read every second checks the band hasn't
  moved unseen (HBW.n.miss). Screenshots with it off and on at fixed poses are identical (2 stray pixels of <= 9/255 in 2 of 25 poses,
  from the instance lists' draw order, not from missing geometry: they stay with a 40 px margin). CPU-only state: nothing to rebuild
  after a WebGL context loss (GL_RESTORE).
- BOB_NEAR (gm-home BOARD.bob): the picked golfer's copies a lap either side of the band (off screen on a tablet's 800 px band) no
  longer bob: Chrome doesn't composite an off-screen copy's bob, so each was a main-thread animation (a style recalc and a Layerize
  every frame). A copy more than 320 px beyond the board's window is paused and woken (on its own clock) before it can show, as
  ANIM_PARK already did for copies more than a view away.
Run from the repo root: python3 tools/patches/v1_49_home_perf.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

# ---------- HOME_BAND_CULL (gm-course: the cull; gm-loop: when it may run) ----------
C = 'src/js/gm-course.js'
a = "function cullCellsRej(C, cx, cy, cz, fm) {"
edit(C, a, """const HOME_BAND_CULL = { px: 10, safe: 1000, retry: 250 }; /* HOME_BAND_CULL (home perf, v1.49): on the settled home screen the golfers' band (an opaque full-width strip across the middle of the screen) hides every part of the fly-over behind it. A tree, crown, rock or any other culled instance (and a whole cell of them) whose bounds lie entirely behind the band, px CSS px inside its edges, is now left out of the draw like one outside the view: two more plane tests in updateCull's pass, fewer instances drawn, nothing visible changes. Only while the band is known to be still, in place and opaque (HBC, gm-loop); off in a round, in any transition, and for a moment after anything that could move it. null = as v1.48 */
const HBC = { on: false, yT: 0, yB: 0, p: new Float32Array(8), key: 0, n: 0 }; /* HOME_BAND_CULL: on, the band's inner edges (NDC y, top and bottom), its two planes (this pass: in view above the top edge / below the bottom edge is > 0), a key that changes whenever any of it does, instances culled (a count, for tests) */
function hbPlanes(e) { /* HOME_BAND_CULL: the planes through the eye and each of the band's edges, from the view-projection matrix (rows y and w), normalised */ const P = HBC.p; for (let k = 0; k < 2; k++) { const n = k ? HBC.yB : HBC.yT, a = e[1] - n * e[3], b = e[5] - n * e[7], c = e[9] - n * e[11], d = e[13] - n * e[15], l = Math.sqrt(a * a + b * b + c * c) || 1; P[k * 4] = a / l; P[k * 4 + 1] = b / l; P[k * 4 + 2] = c / l; P[k * 4 + 3] = d / l; } }
function hbIn(x, y, z, r) { const P = HBC.p; return P[0] * x + P[1] * y + P[2] * z + P[3] < -r && P[4] * x + P[5] * y + P[6] * z + P[7] > r; } /* HOME_BAND_CULL: the whole sphere is below the band's top edge and above its bottom edge (in front of the eye: behind it the near plane has it already) */
function cullCellsRej(C, cx, cy, cz, fm) {""")
a = "    if (!r) { _csp.center.set(x, y, z); _csp.radius = R[c]; if (!_cf.intersectsSphere(_csp)) r = 1; }"
edit(C, a, a + "\n    if (!r && HBC.on && hbIn(x, y, z, R[c])) r = 1; /* HOME_BAND_CULL: the whole cell behind the band */")
a = "if (occOn && C.os && occHid(C.os, j)) continue; }"
edit(C, a, "if (occOn && C.os && occHid(C.os, j)) continue; if (HBC.on && hbIn(x, y, z, r)) { HBC.n++; continue; } /* HOME_BAND_CULL */ }")
a = "_cmx.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _cf.setFromProjectionMatrix(_cmx);"
edit(C, a, a + " if (HBC.on) hbPlanes(_cmx.elements); /* HOME_BAND_CULL */")
a = "  if (STATIC_CULL) scPass(); /* STATIC_CULL */"
edit(C, a, "  if (HOME_BAND_CULL && updateCull.hb !== HBC.key) { same = false; updateCull.hb = HBC.key; } /* HOME_BAND_CULL: the band's cull came, went or moved: a full pass */\n" + a)

# ---------- BOB_NEAR (gm-home BOARD.bob) ----------
Hm = 'src/js/gm-home.js'
a = "const b = bd(); if (!b) return; const S = b.getElementsByClassName('sel'); if (!S.length) return; if (!cx) centres(); const M = cw + 240;"
edit(Hm, a, "const b = bd(); if (!b) return; const S = b.getElementsByClassName('sel'); if (!S.length) return; if (!cx) centres(); const M = BOB_NEAR ? BOB_NEAR.px : cw + 240; /* BOB_NEAR */")
a = "  function bob(x) { /* ANIM_PARK:"
edit(Hm, a, "  const BOB_NEAR = { px: 320 }; /* BOB_NEAR (home perf, v1.49): the picked golfer's copies a lap either side of the board's window were left bobbing while more than a view's width (cw + 240 px) could still bring them in, which on a tablet (an 800 px band, laps ~1400 px) kept the two nearest copies bobbing off screen. Chrome doesn't run an off-screen copy's bob on the compositor, so each one was a main-thread animation: a style recalc and a layer update (Layerize) every frame. Now a copy more than px beyond the window's edges is paused; bob() runs on every scroll the board makes, before that frame is drawn, and once a frame, so a copy is woken (on its own clock, as ANIM_PARK always did) before any of it can show: px covers a tile and a half, its grow and lean. null = as v1.48 */\n" + a)
L = 'src/js/gm-loop.js'
a = "const HOME_NEAR = 3;"
edit(L, a, a + """
const HBW = { hook: false, dirty: true, prev: null, ok: false, at: 0, n: { arm: 0, off: 0, miss: 0, reads: 0 } }; /* HOME_BAND_CULL: where the band is (its last read), whether it is armed, when it was last read; counts (tests) */
function hbcHook() { /* HOME_BAND_CULL: what can move the band, or start a fade or slide on it: a resize, a rotation, a visualViewport change, a font load, html's or #boot's classes / styles / hidden, #boot's children (added, removed, their class / style / hidden), the size of #boot or any of its children. Each drops the cull at once (before the next drawn frame); it comes back after two reads in a row agree */
  HBW.hook = true; const w = () => { HBW.dirty = true; }, B = document.getElementById('boot'); if (!B) return; const o = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
  try { const mo = new MutationObserver(w), ro = window.ResizeObserver ? new ResizeObserver(w) : null; mo.observe(document.documentElement, o); mo.observe(B, { attributes: true, childList: true, attributeFilter: ['class', 'style', 'hidden'] }); const kids = () => { for (const k of B.children) { mo.observe(k, o); if (ro) ro.observe(k); } }; kids(); if (ro) ro.observe(B); new MutationObserver(kids).observe(B, { childList: true }); } catch (e) {}
  for (const k of ['resize', 'orientationchange', 'pageshow', 'visibilitychange']) addEventListener(k, w, { passive: true }); try { if (window.visualViewport) visualViewport.addEventListener('resize', w); if (document.fonts) document.fonts.addEventListener('loadingdone', w); } catch (e) {} }
function hbcRead(B, strict) { /* HOME_BAND_CULL: the band's opaque part on screen (CSS px: top, bottom; the canvas's top, height), or null if it isn't a still, opaque, full-width strip (strict, while arming: nothing under #boot is mid-animation either, bar the endless idle loops) */
  const bw = B.querySelector('.bunchW'); if (!bw || bw.classList.contains('capped')) return null; /* (wide screens: a centred card, the fly-over shows either side) */
  for (const e of [B, bw]) for (const a of e.getAnimations()) if (a.playState === 'running' || a.pending) return null; /* (#boot fading, the band's own entrance) */
  if (strict) for (const a of B.getAnimations({ subtree: true })) { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity && (a.playState === 'running' || a.pending)) return null; } /* (anything else under #boot still moving: wait for it) */
  const q = bw.getBoundingClientRect(), Q = canvas.getBoundingClientRect(), ow = bw.offsetWidth; if (!ow || q.left > Q.left + .5 || q.right < Q.right - .5) return null; const k = q.width / ow, br = parseFloat(getComputedStyle(B).getPropertyValue('--broom')) || 0; /* (#boot may be scaled: the tablet layout) */
  const cs = getComputedStyle(bw), cb = getComputedStyle(bw, '::before'); if (cs.opacity !== '1' || cs.visibility !== 'visible' || cb.content === 'none' || cb.opacity !== '1' || cb.display === 'none') return null;
  return [q.top + br * k, q.bottom, Q.top, Q.height]; }
function hbcFrame() { /* HOME_BAND_CULL: each drawn home frame, before updateCull: is the band's cull on, and where */
  if (!HBW.hook) hbcHook(); const B = _cov.b || (_cov.b = document.getElementById('boot')); let on = false;
  if (MENU.on && !MENU.hold && !INTRO.on && !BOOT_HOLD && !(PLAY_TX && PTX.busy) && B && !B.hidden && B.classList.contains('home') && !B.classList.contains('done') && !document.documentElement.classList.contains('seaOpen')) {
    const now = performance.now(), arm = HBW.dirty || !HBW.ok; if (arm ? (HBW.prev || now - HBW.at >= HOME_BAND_CULL.retry) : now - HBW.at >= HOME_BAND_CULL.safe) { HBW.at = now; HBW.n.reads++; const r = hbcRead(B, arm), p = HBW.prev, same = !!(r && p && r.every((v, i) => v === p[i])); /* (arming: a read every retry ms, and the confirming read on the next drawn frame; armed: a safety read every safe ms) */
      if (!arm && !same) HBW.n.miss++; /* (the safety read found it moved with no event) */ if (same) { if (!HBW.ok) HBW.n.arm++; HBW.ok = true; HBW.dirty = false; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = r; } }
    on = HBW.ok && !HBW.dirty; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = null; }
  if (on) { const p = HBW.prev, px = HOME_BAND_CULL.px, yT = 1 - 2 * (p[0] + px - p[2]) / p[3], yB = 1 - 2 * (p[1] - px - p[2]) / p[3]; if (yT <= yB) on = false; else if (!HBC.on || HBC.yT !== yT || HBC.yB !== yB) { HBC.yT = yT; HBC.yB = yB; HBC.on = true; HBC.key++; } }
  if (!on && HBC.on) { HBC.on = false; HBC.key++; HBW.n.off++; } }""")
a = "if (HOME_CULL_DRAWN && _hd) updateCull();"
edit(L, a, "if (HOME_BAND_CULL && _hd) hbcFrame(); /* HOME_BAND_CULL */ " + a)
a = "  if (COVER_PARK && _cov.on) { _cov.on = false; cpWake(); } /* COVER_PARK: never held into a round */"
edit(L, a, a + "\n  if (HBC.on) { HBC.on = false; HBC.key++; HBW.dirty = true; } /* HOME_BAND_CULL: never into a round */")

# ---------- BUILD ----------
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.49'", s, count=1)
if s2 != s: f.write_text(s2)
