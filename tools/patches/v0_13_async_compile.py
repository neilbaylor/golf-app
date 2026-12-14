"""async compile (port agent, 14 Dec; Neil: stay on r128, bring r187's compileAsync over as our own code): ASYNC_COMPILE.
three r128 sets up a shader program in one go: it sends the compile and the link, then at once asks the program for its uniforms
(getProgramParameter ACTIVE_UNIFORMS, getActiveUniform, getUniformLocation), and that question waits, on the main thread, until the GPU
process has finished the link. So every program is compiled one after the other and the page waits for each. r187's compileAsync uses the
WebGL extension KHR_parallel_shader_compile instead: it sends every link first, asks only "done yet?" (COMPLETION_STATUS_KHR, which never
waits) on later frames, and uses the programs once they are done. This does the same on r128, without touching three.min.js:
- acKick(root): three's own renderer.compile, run only over root's objects (in the game's scene: its lights and fog, so the very program keys
  the real draws use), with two hooks on the context for that call: the programs it creates are noted, and three's first question to a new
  one (ACTIVE_UNIFORMS, the one that would wait) ends that material's set-up there (a thrown marker, caught per object). The program is in
  three's caches (the material's and the renderer's, its use count as normal); the material simply hasn't been finished. A material already in use
  keeps its current program and its state (what three wrote about it is put back), as if it had never been asked.
- acDone / acWaitG / acWait: once a frame, "done yet?" for each program sent; when all are, the old step runs as before (renderer.compile and
  the 1-px warm-up draw), and three's questions now answer at once. At most ASYNC_COMPILE.wait ms (then on as before); a build run straight
  through (BUILD_SYNC) never waits.
- Where: a prebuilt hole's trip to the GPU (upload(): next hole, the home screen's other courses, the boot's courses) and SHADER_WARM's
  three late shaders (behind the opening titles: the titles wait for them rather than freeze). Not the start-up's own warm-up draw: sending
  the page's scene early (tried) cut no more waiting than this and doubled that step's set-up work.
- ASYNC_COMPILE.only (with or without the extension): a prebuilt hole's compile step walks only the new hole's objects (r128's compile walks
  every material in the scene and rebuilds each one's program key: 195 of them); with the extension the kick is that walk, and only the
  materials it stopped are finished after the wait. The same lights and fog: the same program keys.
- Only where the browser has KHR_parallel_shader_compile (Chrome / Android Chrome with ANGLE's parallel compile). Without it nothing is asked,
  nothing is hooked: everything runs exactly as before. Safari exposes the extension but (WebKit bug 251514, open) links in linkProgram
  itself on its Metal backend, so an iPhone gains nothing; it doesn't lose either (the same work, in the same frames).
- ?shaders (three's checkShaderErrors): checked once the link is done, with three's own messages.
Nothing drawn differs: the same programs, made from the same keys; only when the main thread waits for them.
false = as v0.12.
Usage: python3 v0_13_async_compile.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
SCEN = R / 'src/js/gm-scenery.js'
LOOP = R / 'src/js/gm-loop.js'
HOME = R / 'src/js/gm-home.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the parts (gm-scenery.js, after PROG_PIN)
A1 = "function pinProgs() { for (const p of renderer.info.programs) if (!p.pin508) { p.pin508 = 1; p.usedTimes++; } } /* PROG_PIN: one extra use each: never back to 0, never destroyed */\n"
edit(SCEN, A1, A1 +
 "const ASYNC_COMPILE = { wait: 4000, only: true }; /* async compile (port agent, 14 Dec; Neil: stay on r128, bring r187's compileAsync over): three r128 sets up each shader program in one go and at once asks it for its uniforms, which waits on the main thread until the GPU process has linked it, so programs are linked one after another while the page waits. With KHR_parallel_shader_compile (Chrome / Android Chrome) every link is sent first (three's own compile, stopped just before its first question), \"done yet?\" is asked on later frames (never waits), and the old step (compile + 1-px warm-up draw) runs once all are done: its questions then answer at once. Prebuilt holes' trip to the GPU, SHADER_WARM's three. wait: at most this many ms, then on as before. only: a prebuilt hole's compile step walks only the new hole's objects (r128's compile walks every material in the scene and rebuilds each one's program key), with or without the extension. No extension (Safari links inside linkProgram anyway, WebKit bug 251514): nothing changes. The same programs from the same keys: nothing drawn differs. false = as v0.12 */\n"
 "const ACS = { ext: undefined, kicks: 0, progs: 0, waits: 0, waitMs: 0, maxWait: 0, late: 0, kickMs: 0, maxKick: 0 }; /* ASYNC_COMPILE: the extension (null: none) and counts (?prof) */\n"
 "const AC_KEEP = ['environment', 'fog', 'envMap', 'uniforms', 'outputEncoding', 'instancing', 'numClippingPlanes', 'numIntersection', 'vertexAlphas', 'needsLights', 'lightsStateVersion']; /* ASYNC_COMPILE: what three's getProgram writes about a material before its first question (put back for a material already in use) */\n"
 "const AC_STOP = { asyncCompile: true }, ACP = new WeakSet(); /* ASYNC_COMPILE: the marker that ends a material's set-up after its link is sent; the GL programs sent and not yet seen done */\n"
 "function acExt() { if (ACS.ext === undefined) { ACS.ext = null; if (ASYNC_COMPILE) try { ACS.ext = renderer.getContext().getExtension('KHR_parallel_shader_compile') || null; } catch (e) {} } return ACS.ext; } /* ASYNC_COMPILE: asked once, only with the switch on */\n"
 "function acKick(root, sc) { /* ASYNC_COMPILE: sends the compile + link of every program root's objects need in scene sc (default: the game's), as renderer.compile would, without waiting on any; returns three's programs still linking ([]: none; .objs: the objects whose set-up was stopped), null: no extension */\n"
 "  const ext = acExt(); if (!ext || !root) return null; sc = sc || scene; const gl = renderer.getContext(), P = renderer.properties, t0 = performance.now(), made = new Set(), hit = new Set(), stop = [], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? [o[k]] : null;\n"
 "  const cp = gl.createProgram, gp = gl.getProgramParameter, oCP = own(gl, 'createProgram'), oGP = own(gl, 'getProgramParameter'), oTR = own(sc, 'traverse'), dbg = renderer.debug.checkShaderErrors; let fresh = false;\n"
 "  gl.createProgram = function () { const p = cp.call(this); made.add(p); ACP.add(p); return p; };\n"
 "  gl.getProgramParameter = function (p, k) { if (fresh && k === 35718 && ACP.has(p)) { hit.add(p); throw AC_STOP; } return gp.call(this, p, k); }; /* (ACTIVE_UNIFORMS, three's first question to a new program: it would wait for the link) */\n"
 "  const one = (cb, o, m) => { const mp = P.get(m), sv = mp.currentProgram ? AC_KEEP.map(k => mp[k]) : null; fresh = true; try { cb(o); } catch (e) { if (e !== AC_STOP) throw e; if (sv) AC_KEEP.forEach((k, i) => { mp[k] = sv[i]; }); stop.push(o); } finally { fresh = false; } }; /* (its set-up stops there; a material already drawn keeps its current program and state, as if never asked) */\n"
 "  sc.traverse = function (cb) { for (const r of [].concat(root)) THREE.Object3D.prototype.traverse.call(r, o => { const m = o.material; if (!m) return; if (Array.isArray(m)) { for (const x of m) { const s = Object.create(o); s.material = x; one(cb, s, x); } } else one(cb, o, m); }); }; /* (renderer.compile walks sc for its materials: only root's here; its lights still from all of sc) */\n"
 "  renderer.debug.checkShaderErrors = false; ACS.dbg = dbg;\n"
 "  try { renderer.compile(sc, camera); } catch (e) { console.error(e); }\n"
 "  finally { if (oCP) gl.createProgram = oCP[0]; else delete gl.createProgram; if (oGP) gl.getProgramParameter = oGP[0]; else delete gl.getProgramParameter; if (oTR) sc.traverse = oTR[0]; else delete sc.traverse; renderer.debug.checkShaderErrors = dbg; }\n"
 "  const L = made.size || hit.size ? renderer.info.programs.filter(p => made.has(p.program) || hit.has(p.program)) : []; /* (sent now, or by an earlier call and still linking) */ L.objs = stop; const d = performance.now() - t0; ACS.kicks++; ACS.progs += L.length; ACS.kickMs += d; if (d > ACS.maxKick) ACS.maxKick = d; return L; }\n"
 "function acCompile(root) { /* ASYNC_COMPILE.only: renderer.compile over root's objects only (in the game's scene: its lights and fog, so the same program keys); the rest of the scene, set up long ago, isn't walked again. root: an object (walked), or the list a kick stopped (each as is; none: nothing to do) */\n"
 "  if (Array.isArray(root) && !root.length) return; const sc = scene, o = Object.prototype.hasOwnProperty.call(sc, 'traverse') ? [sc.traverse] : null; sc.traverse = function (cb) { if (Array.isArray(root)) for (const x of root) cb(x); else THREE.Object3D.prototype.traverse.call(root, cb); };\n"
 "  try { renderer.compile(sc, camera); } finally { if (o) sc.traverse = o[0]; else delete sc.traverse; } }\n"
 "function acDone(L) { /* ASYNC_COMPILE: true once every program in L is linked (or was let go); asks only COMPLETION_STATUS_KHR */\n"
 "  const gl = renderer.getContext(), ext = ACS.ext; for (let i = L.length - 1; i >= 0; i--) { const p = L[i], g = p.program; if (g && !gl.getProgramParameter(g, ext.COMPLETION_STATUS_KHR)) continue; L.splice(i, 1); if (g) { ACP.delete(g); if (ACS.dbg || renderer.debug.checkShaderErrors) acCheck(gl, g); } } return !L.length; }\n"
 "function acCheck(gl, g) { /* ASYNC_COMPILE with ?shaders: three's own link check, now that the link is done */ const log = gl.getProgramInfoLog(g).trim(); if (gl.getProgramParameter(g, gl.LINK_STATUS) === false) console.error('THREE.WebGLProgram: shader error: ', gl.getError(), 'gl.VALIDATE_STATUS', gl.getProgramParameter(g, gl.VALIDATE_STATUS), 'gl.getProgramInfoLog', log); else if (log !== '') console.warn('THREE.WebGLProgram: gl.getProgramInfoLog()', log); }\n"
 "function acNote(t0) { const d = performance.now() - t0; ACS.waits++; ACS.waitMs += d; if (d > ACS.maxWait) ACS.maxWait = d; }\n"
 "function* acWaitG(L) { /* ASYNC_COMPILE: a build step's wait: one \"done yet?\" a frame (the job idles in between); a build run straight through doesn't wait */\n"
 "  if (!L || !L.length) return; const t0 = performance.now(); while (!acDone(L)) { if (BUILD_SYNC || performance.now() - t0 > ASYNC_COMPILE.wait) { ACS.late++; break; } yield HATCH_WAIT; } acNote(t0); }\n"
 "function acWait(L) { /* ASYNC_COMPILE: the same as a promise (one \"done yet?\" a frame) */\n"
 "  return new Promise(res => { if (!L || !L.length) return res(); const t0 = performance.now(), f = () => { let d = true; try { d = acDone(L) || performance.now() - t0 > ASYNC_COMPILE.wait; } catch (e) {} if (d) { if (L.length) ACS.late++; acNote(t0); res(); } else setTimeout(f, 16); }; setTimeout(f, 16); }); }\n")

# 2. a prebuilt hole's trip to the GPU: links sent, waited for across frames, then the old compile + warm-up draw (gm-loop.js upload())
A2 = "    yield; scene.add(HS.group); try { renderer.compile(scene, camera); } catch (e) {} finally { scene.remove(HS.group); }\n"
edit(LOOP, A2, "    let AL = null; if (ASYNC_COMPILE) { yield; AL = acKick(HS.group); yield* acWaitG(AL); } /* ASYNC_COMPILE: its new programs linked off the main thread first (the kick is the new hole's compile: what it stopped is finished below) */\n"
 "    yield; scene.add(HS.group); try { if (ASYNC_COMPILE && ASYNC_COMPILE.only) acCompile(AL ? AL.objs : HS.group); else renderer.compile(scene, camera); } catch (e) {} finally { scene.remove(HS.group); } /* (ASYNC_COMPILE.only: only the new hole walked; after a kick, only what it stopped) */\n")

# 3. SHADER_WARM: its three sent, the titles wait for them (not freeze), then drawn as before (gm-scenery.js, gm-home.js)
A4 = "warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } /* SHADER_WARM_LIT / SHADER_WARM_HUNT */"
edit(SCEN, A4, "const AL = ASYNC_COMPILE ? acKick(W) : null; if (AL && AL.length) return acWait(AL).then(() => { const t2 = performance.now(); try { warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } catch (e) { console.error(e); } shaderWarm.ms = performance.now() - t2; }); /* ASYNC_COMPILE: linked first, then drawn as before */ warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } /* SHADER_WARM_LIT / SHADER_WARM_HUNT */")
A5 = "    if (SHADER_WARM) { shaderWarm(); await wait(0); if (stop) return; }\n"
edit(HOME, A5, "    if (SHADER_WARM) { const sw = shaderWarm(); if (sw) await sw; /* (ASYNC_COMPILE: a promise while it links) */ await wait(0); if (stop) return; }\n")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.13'", h))
