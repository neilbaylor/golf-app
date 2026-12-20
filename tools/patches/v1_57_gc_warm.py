"""v1.57 fewer garbage-collection pauses + shader warm-up (perf agent; Neil approved both fixes: nothing visible or in play may change).
Two flags. GC_SCRATCH (gm-flags): per-frame code reuses its own scratch where it made new objects / strings every frame (parts below);
null = as v1.56. SHADER_WARM_PLAY (gm-scenery; SHADER_WARM, the v508 intro warm-up, already had that name): null = as v1.56.

What allocates per frame (headless Chromium 158, CDP sampling heap profiler incl. collected objects + a precise per-function meter,
--enable-precise-memory-info): ~25-80 KB a frame in steady play at 300x560. About a third is three.js r128 itself (render: uniform setters,
binding states, sort; three comes from the CDN and isn't touched here); most of the rest is V8 boxing doubles at calls it doesn't inline
(groundHeight, crownAt, canvas and WebGL calls), which earlier passes (CULL_GC, TT_NOALLOC, TT_FLAT, TREE_IDX, LK, COMET_FAST) already
thinned. The biggest structural allocator left was the idle knob's markup (dial, below): 9-12 KB a frame in the swing view, the aim view
and on the green. Tried and dropped (no gain measured, V8 already scalar-replaces them once optimised, or worse): the comet tail without
S.P's objects, the slope arrows' helpers written out in place (READ.update grew and got slower to optimise: +4-15 KB a frame).

GC_SCRATCH parts (each false = that part as v1.56):
  dial   the idle knob layer (KNOB_GPU / kgpu) drew the whole knob SVG (2-3 KB of markup, built from ~150 template pieces) every frame of the
         swing and aim views and the putt, only to find it equal to last frame's (KG.h) and keep it. The markup is a pure function of the
         knob, its st fields (head, prog, cx, cy, pull, vel, tilt, rel, near; phase 'idle' and no mood there), the club (and G.mode /
         G.lefty: the Clubhead knob) and, for the Critter, whether its blink is on (t % 3.4 < .13). Its only other use of t is the
         over-pull shiver (pull > 1), so with pull <= 1 and the same inputs the last markup is reused, unbuilt. Same string, same DOM
         (checked: every call against a fresh draw, all five knobs, 397 calls, 0 differences). renderDial 10-12 KB -> 2.4-2.8 KB a frame.
  av     the golfer's face (AV.update) made a new look-target object every frame while focused, watching the flight or in the aim view, and two
         lookup tables every frame: fixed targets and tables made once, the aim view's target rewritten in place (st.lookT is only read).
  frame  frame()'s bullseye scale table and the slope arrows' mode list were object / array literals made every frame: made once.

SHADER_WARM_PLAY. Census (a probe on gl.linkProgram and the first status / uniform queries, with the game's stage and the caller):
61 programs at boot, all under the loading cover / intro; building every hole of all five courses from home, and a round's swing, aim view,
bunker shot, pin cam, holed putt (confetti) and next hole, and the tutorial, linked only two more: the geese's sprite (SpriteMaterial
alphaTest .05: Hunt 9's flock, Osler's; set up by the background build of the hole before, i.e. mid-round) and the clubhouse flag
(cflagMat: Coniferous 18, during 17). KHR_parallel_shader_compile isn't offered here (headless SwiftShader) nor by Safari, so those link on
the main thread inside a build slice (3 ms and 15 ms link + first query here, at 1x; ASYNC_COMPILE kicks them off-thread where the
extension exists). Multiplayer adds no materials. Now those two are set up on a home-screen frame 2.5 s after the intro's warm-up (one
program a frame, the very constructors their builds use, drawn 1-px in the real scene as SHADER_WARM_LIT): Hunt 9 / Coniferous 18 builds
link 0 programs. GL_RESTORE: after a restore three has no programs; the hole on screen is set up by glCur (in parallel with the extension,
else at its first draw) and prebuilt holes by their glJob, but SHADER_WARM's / REED_WARM's warm copies, these two and the scene's hidden
effects were left to link at first use: 5 links during the next swing's flight, roll and card (up to 17 ms each here), 2 more at Peach 12.
Now they are set up again on calm frames once the restore is done (glrDone): 0 links at first draw in the round after a restore.
Run from the repo root: python3 tools/patches/v1_57_gc_warm.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

FL, CO, SC, SH, SW, LO, HO, MP, H = ('src/js/gm-flags.js', 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-shot.js', 'src/js/gm-swing.js',
                                     'src/js/gm-loop.js', 'src/js/gm-home.js', 'src/js/gm-mp.js', 'src/index.html')

# ---------- the switch ----------
a = "/* CADDIE_FAST3 (lazy plans, see plForce) */"
edit(FL, a, "const GC_SCRATCH = { dial: true, frame: true, av: true }; /* v1.57 GC_SCRATCH (Neil 20 Dec, approved: fewer garbage-collection pauses, nothing visible or in play changes): per-frame code reuses its own scratch where it made new objects or strings every frame; the same numbers and markup (see tools/patches/v1_57_gc_warm.py for each part). null = as v1.56 */\n" + a)

# ---------- dial: the idle knob layer's markup reused while its inputs are the same ----------
a = "const kh = KNOBS[G.knob].draw({ ...st, frz: true }); if (kh !== KG.h) {"
edit(SW, a, "const kh = GC_SCRATCH && GC_SCRATCH.dial ? kgDraw(st) : KNOBS[G.knob].draw({ ...st, frz: true }); if (kh !== KG.h) {")
a = "const KG_FAST = true;"
edit(SW, a, "const KGM = { h: null, k: -1, head: 0, prog: 0, cx: 0, cy: 0, pull: 0, vel: 0, tilt: 0, rel: 0, near: false, ph: '', mood: null, blink: false, cl: null, mode: '', lefty: false, n: 0, hit: 0 }; /* GC_SCRATCH.dial: the idle knob's last markup and what it was drawn from */\n"
     "function kgDraw(st) { /* GC_SCRATCH.dial: KNOBS[G.knob].draw({ ...st, frz: true }), reused while nothing it reads has changed (t: only the Critter's blink, and the shiver past a full pull, which is never reused) */\n"
     "  const M = KGM, K = G.knob, cl = club(), blink = (st.t % 3.4) < .13, I = Object.is; M.n++;\n"
     "  if (M.h !== null && st.pull <= 1 && M.k === K && I(M.head, st.head) && I(M.prog, st.prog) && I(M.cx, st.cx) && I(M.cy, st.cy) && I(M.pull, st.pull) && I(M.vel, st.vel) && I(M.tilt, st.tilt) && I(M.rel, st.rel) && M.near === st.near && M.ph === st.phase && M.mood === st.mood && M.blink === blink && M.cl === cl && M.mode === G.mode && M.lefty === G.lefty) { M.hit++; return M.h; }\n"
     "  const h = KNOBS[K].draw({ ...st, frz: true }); M.h = h; M.k = K; M.head = st.head; M.prog = st.prog; M.cx = st.cx; M.cy = st.cy; M.pull = st.pull; M.vel = st.vel; M.tilt = st.tilt; M.rel = st.rel; M.near = st.near; M.ph = st.phase; M.mood = st.mood; M.blink = blink; M.cl = cl; M.mode = G.mode; M.lefty = G.lefty; return h; }\n" + a)

# ---------- frame: two literals made every frame, made once ----------
a = "ms = { putt: .045, chip: .3, pitch: .45, flop: .4, sand: .4 }[G.mode] || 1"
edit(LO, a, "ms = (GC_SCRATCH && GC_SCRATCH.frame ? GCF_MS : { putt: .045, chip: .3, pitch: .45, flop: .4, sand: .4 })[G.mode] || 1")
a = "['putt', 'pitch', 'flop', 'sand'].includes(G.mode)))); }"
edit(LO, a, "(GC_SCRATCH && GC_SCRATCH.frame ? GCF_RD : ['putt', 'pitch', 'flop', 'sand']).includes(G.mode)))); }")
a = "function frame(now) {"
edit(LO, a, "const GCF_MS = { putt: .045, chip: .3, pitch: .45, flop: .4, sand: .4 }, GCF_RD = ['putt', 'pitch', 'flop', 'sand']; /* GC_SCRATCH.frame: the bullseye's per-mode scale and the slope arrows' modes, made once (were literals made every frame) */\n" + a)

# =====================================================================================================================================
# SHADER_WARM_PLAY: the programs a round could still set up for the first time mid-round, set up ahead
# =====================================================================================================================================
a = "const SHADER_KEEP = []; /* its warm-up material stays alive: dropping it would drop the shader too */"
edit(SC, a, a + "\n"
     "const SHADER_WARM_PLAY = { delay: 2500, per: 1, ms: 4 }; /* v1.57 SHADER_WARM_PLAY (Neil 20 Dec, approved: shader warm-up, nothing visible changes). Census (glprobe: every program link, every hole of all five courses built from home, a round's swing, bunker, pin cam, holed putt and next hole, the tutorial): all but two programs are set up under the loading cover or the intro. The two: the geese's sprite (alphaTest .05: Hunt 9's flock, Osler's, set up by the build of the hole before, mid-round) and the clubhouse flag (cflagMat: Coniferous 18, during 17). Without KHR_parallel_shader_compile (Safari) each links on the main thread inside a build slice. Now the very same materials are set up and drawn once (1-px, as SHADER_WARM_LIT) on a home-screen frame delay ms after the intro's warm-up, one new program a frame (and no more than ms of set-ups that find their program already made), linked first in parallel where the browser can. GL_RESTORE: after a lost context comes back every program is gone; three set up again only what the restored hole draws (ASYNC_COMPILE's kick, with the extension), so SHADER_WARM's, REED_WARM's and these warm copies and any hidden effect in the scene (confetti, splashes, sparks, ...) would link at first use: they are set up again, the same way, on calm frames once the restore is done. null = as v1.56 */\n"
     "const SWP = { objs: [], q: null, at: 0, al: null, kicked: false, made: false, first: false, runs: 0, n: 0, ms: 0, max: 0 }; /* SHADER_WARM_PLAY: the warm copies (kept: their programs stay), the queue ({ o, own }), when it may start, a parallel link in flight, counts (?prof, tests) */\n"
     "function swpMake() { /* SHADER_WARM_PLAY: the two late programs' warm copies, from the very constructors their builds use */\n"
     "  if (SWP.made) return; SWP.made = true; const out = [];\n"
     "  const t1 = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); t1.needsUpdate = true; /* (a 1-px map: the program keys on there being a map, not on its picture) */\n"
     "  try { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t1, transparent: true, alphaTest: .05 })); sp.frustumCulled = false; out.push(sp); } catch (e) { console.error(e); } /* the geese (GEESE build) */\n"
     "  try { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); const fm = new THREE.Mesh(g, cflagMat({ flag: 'us', w: 1 }, t1)); fm.frustumCulled = false; out.push(fm); } catch (e) { console.error(e); } /* the clubhouse flag (CFLAG) */\n"
     "  for (const o of out) SWP.objs.push(o); return out; }\n"
     "function swpQueue(own, sc, ms) { /* SHADER_WARM_PLAY: own warm copies (drawn 1-px in the scene) and hidden scene objects whose material has no program yet (compiled in place); from ms from now */\n"
     "  const q = []; for (const o of own) q.push({ o, own: true }); if (sc) { const P = renderer.properties, seen = new Set(); scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!P.get(m).program) q.push({ o, own: false }); }); }\n"
     "  SWP.q = q.length ? q : null; SWP.at = performance.now() + ms; SWP.al = null; SWP.kicked = false; }\n"
     "function swpFirst() { if (!SHADER_WARM_PLAY || SWP.first) return; SWP.first = true; swpQueue(swpMake(), false, SHADER_WARM_PLAY.delay); } /* SHADER_WARM_PLAY: once, after the intro's warm-up */\n"
     "function swpRestored() { if (!SHADER_WARM_PLAY) return; swpMake(); swpQueue(SWP.objs, true, 300); } /* SHADER_WARM_PLAY: after GL_RESTORE's hole on screen is back */\n"
     "function swpFrame(calm) { /* SHADER_WARM_PLAY: on a frame about to be drawn (its own draw paints over the 1-px warm-up), at most per programs */\n"
     "  if (!SWP.q || !calm || (GL_RESTORE && GLR.lost) || performance.now() < SWP.at) return; const t0 = performance.now();\n"
     "  try { if (SWP.al) { if (!acDone(SWP.al) && performance.now() - SWP.al.t0 < ASYNC_COMPILE.wait) return; SWP.al = null; }\n"
     "    if (!SWP.kicked) { SWP.kicked = true; const AL = ASYNC_COMPILE ? acKick(SWP.q.map(e => e.o)) : null; if (AL && AL.length) { AL.t0 = t0; SWP.al = AL; return; } } /* (linked in parallel first, where the browser can) */\n"
     "    const n0 = renderer.info.programs.length; let k = 0; while (SWP.q.length && k < SHADER_WARM_PLAY.per && performance.now() - t0 < SHADER_WARM_PLAY.ms) { const e = SWP.q.shift(); if (e.own) warmLit([e.o]); else acCompile([e.o]); if (renderer.info.programs.length > n0) k++; }\n"
     "    if (PROG_PIN) pinProgs(); SWP.n += renderer.info.programs.length - n0; if (!SWP.q.length) { SWP.q = null; SWP.runs++; } }\n"
     "  catch (e) { console.error(e); SWP.q = null; } const d = performance.now() - t0; SWP.ms += d; if (d > SWP.max) SWP.max = d; }\n")
# the clubhouse flag's material from a given map (SHADER_WARM_PLAY's copy: no 1024x512 flag painted or sent to the GPU for it)
a = "function cflagMat(F) { const tex = new THREE.CanvasTexture(cflagPaint(F.flag)); tex.anisotropy = Math.min(4, maxAniso || 1);"
edit(SC, a, "function cflagMat(F, wt) { const tex = wt || new THREE.CanvasTexture(cflagPaint(F.flag)); if (!wt) tex.anisotropy = Math.min(4, maxAniso || 1); /* (wt: SHADER_WARM_PLAY's 1-px stand-in map; without it, as before) */")
# the intro's warm copies kept too (re-warmed after a restore)
a = "const AL = ASYNC_COMPILE ? acKick(W) : null; if (AL && AL.length) return acWait(AL).then(() => { const t2 = performance.now(); try { warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } catch (e) { console.error(e); } shaderWarm.ms = performance.now() - t2; });"
edit(SC, a, "if (SHADER_WARM_PLAY) for (const w of W) SWP.objs.push(w); /* SHADER_WARM_PLAY: kept, for a restore */ " + a.replace("shaderWarm.ms = performance.now() - t2; });", "shaderWarm.ms = performance.now() - t2; swpFirst(); }); /* (SHADER_WARM_PLAY) */"))
a = "warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } /* SHADER_WARM_LIT / SHADER_WARM_HUNT */"
edit(SC, a, "warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); swpFirst(); } /* SHADER_WARM_LIT / SHADER_WARM_HUNT */ /* (SHADER_WARM_PLAY) */")
a = "warmLit(W); for (const o of W) SHADER_KEEP.push(o.material); } catch (e) { console.error(e); } return OSLX; };"
edit(SC, a, "warmLit(W); for (const o of W) SHADER_KEEP.push(o.material); if (SHADER_WARM_PLAY) for (const o of W) SWP.objs.push(o); /* (SHADER_WARM_PLAY: kept, for a restore) */ } catch (e) { console.error(e); } return OSLX; };")
# the restore
a = "function glrDone() { glrShow(); if (!GLR.busy) return; GLR.busy = false;"
edit(CO, a, a + " if (SHADER_WARM_PLAY) try { swpRestored(); } catch (e) { console.error(e); } /* SHADER_WARM_PLAY */")
# the frames: home (a frame that is drawn) and play (a still moment)
a = "    const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null;\n"
edit(LO, a, "    if (SHADER_WARM_PLAY && SWP.q) swpFrame(!HOLESYS.busy); /* SHADER_WARM_PLAY (home: before this frame's draw) */\n" + a)
a = "  const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null; /* sky fully hidden by the ground: skip its pass */"
edit(LO, a, "  if (SHADER_WARM_PLAY && SWP.q) swpFrame(!HOLESYS.busy && G.view !== 'flight' && SW.phase === 'idle' && !FLY.on && !G.camTween && !G.drop); /* SHADER_WARM_PLAY (play: a still moment, before this frame's draw) */\n" + a)

# ---------- av: the golfer's face (AV.update) without a new look target / lookup table each frame ----------
GA = "GC_SCRATCH && GC_SCRATCH.av"
edit(SC, "else if (st.focus) st.lookT = { x: .15, y: 1 };", "else if (st.focus) st.lookT = " + GA + " ? AVK.f : { x: .15, y: 1 };")
edit(SC, "else if (flying) st.lookT = { x: 0, y: -1 };", "else if (flying) st.lookT = " + GA + " ? AVK.w : { x: 0, y: -1 };")
edit(SC, "else if (G.view === 'aim') st.lookT = { x: Math.sin(t * .8) * .6, y: -.6 };", "else if (G.view === 'aim') st.lookT = " + GA + " ? (AVK.a.x = Math.sin(t * .8) * .6, AVK.a.y = -.6, AVK.a) : { x: Math.sin(t * .8) * .6, y: -.6 };")
edit(SC, "const bKey = { focus: 'focus', watch: 'up', oops: 'up', sad: 'sad', happy: 'happy', proud: 'happy', nervous: 'sad' }[mood] || 'neutral';", "const bKey = (" + GA + " ? AVK.b : { focus: 'focus', watch: 'up', oops: 'up', sad: 'sad', happy: 'happy', proud: 'happy', nervous: 'sad' })[mood] || 'neutral';")
edit(SC, "let mKey = talking ? st.viseme : ({ focus: 'tight', watch: 'o', oops: 'shock', sad: 'frown', happy: 'grin', proud: 'grin', nervous: 'wobble' }[mood] || idleM);", "let mKey = talking ? st.viseme : ((" + GA + " ? AVK.m : { focus: 'tight', watch: 'o', oops: 'shock', sad: 'frown', happy: 'grin', proud: 'grin', nervous: 'wobble' })[mood] || idleM);")
a = "__SP.AV = () => ((() => {"
edit(SC, a, "const AVK = { f: { x: .15, y: 1 }, w: { x: 0, y: -1 }, a: { x: 0, y: 0 }, b: { focus: 'focus', watch: 'up', oops: 'up', sad: 'sad', happy: 'happy', proud: 'happy', nervous: 'sad' }, m: { focus: 'tight', watch: 'o', oops: 'shock', sad: 'frown', happy: 'grin', proud: 'grin', nervous: 'wobble' } }; /* GC_SCRATCH.av: the face's fixed look targets (only ever read: st.lookT is replaced, never written into), the aim view's one (rewritten each frame before it is read) and its two lookup tables */\n" + a)

# ---------- BUILD ----------
f = R / H; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.57'", s, count=1); assert s2 != s or "BUILD = 'v1.57'" in s; f.write_text(s2)
