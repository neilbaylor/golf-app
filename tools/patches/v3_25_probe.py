#!/usr/bin/env python3
"""v3.25 (?prof&probe only): what the graphics chip spends a play frame on (Neil 27 Dec: the slow tablet plays at sharpness
0.75-1 of a native 1.5, and the chip's pixel work is the limit; "Yes but it would only be prof?").

At each stand (per hole and stroke: not on the home screen, no fly-over, no flight, no swing, no touch, no result card, the
camera still for 0.6 s; while the next hole is still building it waits up to 4 s), the play frame's main draw is preceded by
extra draws of the same scene on the same canvas, one configuration a frame, each timed from its clear to a one-pixel
read-back (which makes the chip finish it):
  all (twice a round) · empty (clear + read-back alone) · no grain pass · no sky · no ground · no trees · no ink outlines ·
  no grass tufts · no sprites · no other · the ground in one flat colour (same vertex work: what its shading costs) ·
  a quarter of the pixels (half the viewport each way: the pixel part against the fixed part).
A layer is left out by its layers mask (the ground batches and the culls write .visible during a draw). Three rounds (the
second in reverse order), two timed draws each; the first round draws each configuration once untimed first (new shaders).
The canvas is cleared again and the game's own draw follows, so the picture on screen is the normal frame: nothing flickers.
three's draw counts and GBQ.sk are put back (lodTick reads them). The probe's frames are their own 'probe' row in the frame
table and are kept out of the sharpness scaler; ?probe visits do not save the play level (as ?black).
The report gets a "chip cost probe" section: per stand, ms saved by leaving each layer out, the pixel / fixed split, and what
a sharper picture would cost by that split. Nothing changes without the link. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)

CODE = r'''const PRB = /[?&]probe\b/.test(location.search) ? { runs: [], cur: null, arm: null, hot: 0, fr: 0, cut: 0, err: '', ck: new Float64Array(17), stillAt: 0, tch: 0, tT: -1e9, done: {}, tries: {}, px: new Uint8Array(4), v4: null, flat: new Map(), re: null, max: 14, K: 2, rounds: 3 } : null; /* v3.25 (?prof&probe): what the chip spends a play frame on; see tools/patches/v3_25_probe.py */
const PRB_CFG = ['all', 'empty', 'grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat', 'quarter', 'all'];
function prbLayer(o) { const u = o.userData || {}, m = o.material; if (u.courseTile || u.groundBatch || u.cdFine || u.skirt) return 'ground'; if (u.tuft) return 'tufts'; if (o.isSprite || u.spbPool || (m && m.isSpriteMaterial)) return 'sprites'; if (m && m.isMeshBasicMaterial && m.side === THREE.BackSide && !m.transparent) return 'outlines'; if (o.isInstancedMesh || u.treeBatch) return 'trees'; return 'other'; }
function prbFlat(m) { const B = PRB; let f = B.flat.get(m); if (f === undefined) { f = null; try { if (m.isShaderMaterial && !m.isRawShaderMaterial && m.vertexShader) { if (B.flat.size > 12) { for (const x of B.flat.values()) if (x) x.dispose(); B.flat.clear(); }
      f = new THREE.ShaderMaterial({ uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: 'void main() { gl_FragColor = vec4(.42, .6, .36, 1.); }' }); THREE.Material.prototype.copy.call(f, m); f.defines = Object.assign({}, m.defines); f.extensions = Object.assign({}, m.extensions); f.fog = m.fog; f.lights = m.lights; } } catch (e) { f = null; } B.flat.set(m, f); } return f; } /* (the material's own uniform objects and vertex shader, as gbMat: only the colouring is gone) */
function prbMed(a) { if (!a || !a.length) return NaN; const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
function prbTick(now) { /* before each frame: is this a stand, and is the camera where it was? */ const B = PRB; try { if (B.hot > 0) B.hot--;
    const e = camera.matrixWorld.elements; let same = true; for (let i = 0; i < 16; i++) if (B.ck[i] !== e[i]) { same = false; B.ck[i] = e[i]; } if (B.ck[16] !== camera.fov) { same = false; B.ck[16] = camera.fov; } if (!same) B.stillAt = now;
    let ok = false, busy = false, key = ''; try { const re = B.re || (B.re = document.getElementById('result')); busy = !!HOLESYS.busy; key = CID + HOLE.n + ' stroke ' + G.stroke;
      ok = !document.hidden && !BOOT.on && !INTRO.on && !MENU.on && !FLY.on && G.view !== 'flight' && SW.phase === 'idle' && !G.camTween && !G.drop && !B.tch && now - B.tT > 400 && !(re && !re.hidden); } catch (er) { ok = false; }
    const R = B.cur; if (R) { if (!ok || !same || R.key !== key) prbEnd(R, !same ? 'the camera moved' : 'the stand ended'); else B.arm = R; return; }
    if (!ok || !key || B.runs.length >= B.max || B.done[key] || (B.tries[key] || 0) >= 3) return; const st = now - B.stillAt; if (st < 600 || (busy && st < 4000)) return;
    B.tries[key] = (B.tries[key] || 0) + 1; const gl = renderer.getContext(); let vw = '', pr = 0; try { vw = (G.view === 'aim' ? 'aim' : G.mode) + ' ' + G.lie; pr = glPR; } catch (er) {}
    B.cur = B.arm = { key, t: now, i: 0, round: 0, S: {}, busy, vw, pr, w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, why: '' };
  } catch (er) { B.err = String(er && er.message || er).slice(0, 120); B.cur = B.arm = null; } }
function prbFrame(r0) { /* in the play frame's main draw, before it: one configuration, timed to a read-back; then the canvas cleared for the real draw */
  const B = PRB, R = B.arm; if (!R || R !== B.cur) { B.arm = null; return; } const gl = renderer.getContext(); if (gl.isEnabled(gl.SCISSOR_TEST) || renderer.getRenderTarget()) return; /* (a warm-up's or a snapshot's draw: the frame's own comes later) */ B.arm = null;
  const I = renderer.info.render, i0 = [I.calls, I.triangles, I.points, I.lines], sk0 = GBQ.sk, bg = scene.background, n = PRB_CFG.length, k = PRB_CFG[R.round % 2 ? n - 1 - R.i : R.i], hid = [], mats = []; let vp = null;
  const rp = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, B.px), one = () => { renderer.clear(); if (k !== 'empty') { r0(scene, camera); if (k !== 'grain') r0(grain.sc, grain.cam); } };
  try { if (k === 'sky') scene.background = null;
    else if (k === 'quarter') { vp = renderer.getViewport(B.v4 || (B.v4 = new THREE.Vector4())); renderer.setViewport(vp.x, vp.y, vp.z / 2, vp.w / 2); }
    else if (k !== 'all' && k !== 'empty' && k !== 'grain') { const want = k === 'flat' ? 'ground' : k; scene.traverse(o => { if (!o.material || !(o.isMesh || o.isSprite || o.isPoints || o.isLine) || prbLayer(o) !== want) return; if (k === 'flat') { const f = prbFlat(o.material); if (f) { mats.push([o, o.material]); o.material = f; } } else { hid.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
    if (R.round === 0) one(); rp(); /* (the first round: once untimed, for a new shader; and whatever was queued before is out of the way) */
    const S = R.S[k] || (R.S[k] = { tot: [], cpu: [], tri: 0, calls: 0 }); for (let j = 0; j < B.K; j++) { const c0 = I.calls, q0 = I.triangles, t0 = performance.now(); one(); const t1 = performance.now(); rp(); const t2 = performance.now(); S.tot.push(t2 - t0); S.cpu.push(t1 - t0); S.tri = I.triangles - q0; S.calls = I.calls - c0; }
  } finally { for (const [o, m] of hid) o.layers.mask = m; for (const [o, m] of mats) o.material = m; scene.background = bg; if (vp) renderer.setViewport(vp.x, vp.y, vp.z, vp.w); I.calls = i0[0]; I.triangles = i0[1]; I.points = i0[2]; I.lines = i0[3]; GBQ.sk = sk0; renderer.clear(); }
  B.hot = 2; B.fr++; if (++R.i >= n) { R.i = 0; R.round++; if (R.round >= B.rounds) prbEnd(R, ''); } }
function prbEnd(R, why) { const B = PRB; B.cur = B.arm = null; if (R.round < 1) { B.cut++; return; } /* (no whole round: nothing kept; the stand may be tried again) */
  for (const k in R.S) { const lim = R.round * B.K * (k === 'all' ? 2 : 1), S = R.S[k]; if (S.tot.length > lim) { S.tot.length = lim; S.cpu.length = lim; } } /* (whole rounds only) */
  B.done[R.key] = 1; R.why = why; const m = k => prbMed(R.S[k] && R.S[k].tot), all = m('all'), emp = m('empty'), q = m('quarter'), px = (all - q) / .75, g = {}, tr = {}, cl = {}; for (const k of ['grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat']) { g[k] = all - m(k); tr[k] = R.S.all.tri - R.S[k].tri; cl[k] = R.S.all.calls - R.S[k].calls; }
  R.o = { all, emp, cpu: prbMed(R.S.all.cpu), g, q, px, fix: all - emp - px, tr, cl, spread: Math.max(...R.S.all.tot) - Math.min(...R.S.all.tot) }; B.runs.push(R); }
function prbReport(L, t0) { const B = PRB, f = x => isFinite(x) ? (Math.abs(x) < .05 ? '0.0' : x.toFixed(1)) : '?', p = (x, n) => String(x).padStart(n), ks = ['grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other'];
  L.push('', `chip cost probe (?probe: at each stand, camera still, the frame is drawn extra times before the real draw, one layer left out each time, each timed to a one-pixel read-back; the picture on screen is always the real draw): ${B.runs.length} stands measured, ${B.fr} probe frames${B.cut ? ', ' + B.cut + ' starts cut short before a whole round' : ''}${B.cur ? ', one running now' : ''}${B.err ? ' · the probe failed: ' + B.err : ''}`);
  if (!B.runs.length) return;
  L.push('  ms saved by leaving a layer out (bigger = it costs more; they need not add up to the frame: layers hide each other). full = clear + scene + grain to the read-back; script = the part inside our draw calls; read = clear + read-back alone; flat = the ground in one flat colour, its vertex work kept (what its shading costs); pixel / fixed = from a draw at a quarter of the pixels; spread = the full frame\'s slowest less its fastest sample');
  L.push('  stand                       view            scale size       full script  read | grain   sky ground (flat) trees outln tufts sprts other | pixel fixed | at 1  1.25   1.5 | spread rounds');
  for (const R of B.runs) { const o = R.o, g = o.g, at = s => f(o.emp + o.fix + o.px * (s / (R.pr || 1)) * (s / (R.pr || 1)));
    L.push(`  ${p('@' + ((R.t - t0) / 1000).toFixed(0) + 's', 6)} ${R.key.padEnd(20).slice(0, 20)} ${R.vw.padEnd(15).slice(0, 15)} ${p(+(R.pr || 0).toFixed(2), 5)} ${(R.w + 'x' + R.h).padEnd(9)} ${p(f(o.all), 5)} ${p(f(o.cpu), 6)} ${p(f(o.emp), 5)} | ${p(f(g.grain), 5)} ${p(f(g.sky), 5)} ${p(f(g.ground), 6)} ${p('(' + f(g.flat) + ')', 6)} ${p(f(g.trees), 5)} ${p(f(g.outlines), 5)} ${p(f(g.tufts), 5)} ${p(f(g.sprites), 5)} ${p(f(g.other), 5)} | ${p(f(o.px), 5)} ${p(f(o.fix), 5)} | ${p(at(1), 4)} ${p(at(1.25), 5)} ${p(at(1.5), 5)} | ${p(f(o.spread), 6)} ${R.round}${R.busy ? ' (the next hole was building)' : ''}${R.why ? ' (cut short: ' + R.why + ')' : ''}`);
    L.push(`         triangles / draw calls: all ${Math.round(R.S.all.tri / 1000)}k / ${R.S.all.calls} · ` + ks.map(k => `${k} ${Math.round(o.tr[k] / 1000)}k / ${o.cl[k]}`).join(' · ')); }
  const md = fn => prbMed(B.runs.map(fn).filter(isFinite)), all = md(R => R.o.all), emp = md(R => R.o.emp);
  L.push(`  across the stands (medians): full ${f(all)} ms, of it read-back ${f(emp)} · ` + ks.concat('flat').map(k => `${k === 'flat' ? 'ground flat' : k} ${f(md(R => R.o.g[k]))}`).join(' · ') + ` · pixel part ${f(md(R => R.o.px))}, fixed part ${f(md(R => R.o.fix))} · the frame allows ${f(1000 / (typeof SC !== 'undefined' && SC.budget ? 1000 / SC.budget : 60))} ms`); }
'''

p = rd('js/gm-prof.js')
# the definitions, before the flicker watch's
a = "const BLK = /[?&]black\\b/.test(location.search) ? {"
p = sub(p, a, CODE + a, "const PRB = /[?&]probe")
# the frame's main draw: the probe's draws first
a = "renderer.render = (s, c) => { const t = performance.now(); r0(s, c); P.s.rd += performance.now() - t;"
b = "renderer.render = (s, c) => { if (PRB && PRB.arm && s === scene && c === camera) { try { prbFrame(r0); } catch (e) { PRB.err = String(e && e.message || e).slice(0, 120); PRB.cur = PRB.arm = null; } } /* v3.25 ?probe */ const t = performance.now(); r0(s, c); P.s.rd += performance.now() - t;"
p = sub(p, a, b, "/* v3.25 ?probe */ const t = performance.now(); r0(s, c);")
# its frames: their own row
a = "  const cat = () => { try { if (PROF_PLUS && PROF_PLUS.boot &&"
b = "  const cat = () => { try { if (PRB && PRB.hot > 0) return 'probe'; /* v3.25: the probe's frames (and the one after) */ if (PROF_PLUS && PROF_PLUS.boot &&"
p = sub(p, a, b, "return 'probe'; /* v3.25")
a = "for (const k of ['boot', 'home', 'flyover', 'swing', 'aim', 'flight', 'putt', 'other']) { const c = P.cats[k]; if (!c || !c.n) continue; const n = c.n;"
b = "for (const k of ['boot', 'home', 'flyover', 'swing', 'aim', 'flight', 'putt', 'other', 'probe']) { const c = P.cats[k]; if (!c || !c.n) continue; const n = c.n;"
p = sub(p, a, b, "'putt', 'other', 'probe']")
# the chip: how many stands so far
a = "chip.textContent = `PROF ${Math.round(1000 / m)} fps · js ${f1(j)} ms`;"
b = "chip.textContent = `PROF ${Math.round(1000 / m)} fps · js ${f1(j)} ms` + (PRB ? ` · probe ${PRB.runs.length}${PRB.cur ? '+' : ''}` : '');"
p = sub(p, a, b, "· probe ${PRB.runs.length}")
# the report's section, after the black frames'
a = "    try { if (BLK) { L.push('', `black frames (?black=px:"
b = "    try { if (PRB) prbReport(L, P.t0); } catch (e) { L.push('', 'chip cost probe: its report failed: ' + String(e && e.message || e).slice(0, 120)); } /* v3.25 ?probe */\n" + a
p = sub(p, a, b, "prbReport(L, P.t0)")
# before each frame: the stand check; its frames kept from the scaler; touches
a = "  { const fP = frame; frame = function (now) { fP(now); try { camTick(now); } catch (e) { CAMJ.err = String(e && e.message || e).slice(0, 90); } }; } /* PROF_CAMJ: after the frame (its camera is what was drawn) */"
b = (a + "\n  if (PRB) { const fQ = frame; frame = function (now) { prbTick(now); fQ(now); }; const s0 = scaler; scaler = function (now) { if (PRB.hot > 0 || PRB.arm) { SC.prev = now; return; } return s0(now); }; /* v3.25 ?probe: (its frames are not the game's: the sharpness scaler does not count them) */\n"
     "    const dn = () => { PRB.tch = 1; }, up = () => { PRB.tch = 0; PRB.tT = performance.now(); }; addEventListener('pointerdown', dn, { capture: true, passive: true }); for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, up, { capture: true, passive: true }); }")
p = sub(p, a, b, "const fQ = frame; frame = function (now) { prbTick(now); fQ(now); }")
wr('js/gm-prof.js', p)

l = rd('js/gm-loop.js')
a = "const PR_NOSAVE = /[?&]black\\b/.test(location.search); /* (?black's read-backs can slow frames: its visits don't save the play level) */"
b = "const PR_NOSAVE = /[?&](black|probe)\\b/.test(location.search); /* (?black's read-backs and ?probe's extra draws can slow frames: their visits don't save the play level) */"
l = sub(l, a, b, "const PR_NOSAVE = /[?&](black|probe)")
wr('js/gm-loop.js', l)

h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.25: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.25'", h, count=1))
print('ok')
