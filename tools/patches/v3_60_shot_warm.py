#!/usr/bin/env python3
r"""v3.60: ?shotwarm test link (off by default). Neil 28 Dec 17:05: "do you see a stutter right as i hit my first shot".
Both tablet runs with a shot in them show it, on the first shot only: v3.59, a 56 ms frame at the strike (30.5 s) and a
67 ms one 0.3 s later (58 ms of it our frame's script); v3.54, 67 ms at the first strike. Here the first strike's frames
take about twice the second's (11 / 9 ms against 5 / 3). The loading screen rehearses a backswing behind its cover but
never a strike or a flight, so everything a shot runs for the first time is paid on the first real one.
SHOT_WARM: after the practice backswing, still behind the loader, one hidden shot is launched for real (a plain
"good" swing a little short of the number: no stamp, no sizzle, no sound) and flown for 8 frames, jumped to 30% and
60% of its flight on the way so the mid-flight camera work runs too; then everything it touched is put back: the game
state (G, key by key), the ball, the cameras, the tee peg, the tracer, the comet and halo, the HUD's distance label, the
strike puffs and turf, the pin cam, and the tee shot is set up again. Never in a room, an auto round or reduced motion.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js')
A = "const SWP_EARLY = "
N = "const SHOT_WARM = /[?&]shotwarm\\b/.test(location.search) ? { n: 8 } : null; /* v3.60 test link (tools/patches/v3_60_shot_warm.py): one hidden shot struck and flown n frames behind the loader, then everything put back, so the first real shot is like the second (the tablet: 56 + 67 ms frames at the first strike only) */\n"
if 'const SHOT_WARM' not in s:
    assert s.count(A) == 1; wr('js/gm-flags.js', s.replace(A, N + A))
s = rd('js/gm-swing.js')
if 'async function shotWarm' not in s:
    i = s.index("  if (SOUND) SND.strike({ club: G.club, mode: G.mode, lie: G.lie, p: sw.p"); j = s.index("\n}\n", i) + 3
    F = ("async function shotWarm(frames) { /* SHOT_WARM (v3.60): see gm-flags */\n"
         "  caddieSync(); if (!SHOT_WARM || G.mode === 'putt' || G.view !== 'swing' || G.drop) return null;\n"
         "  const t0 = performance.now(), g0 = { ...G }, b0 = { ...G.ball }, d0 = { ...G.dir }, cp = camera.position.clone(), cl = camLook.clone(), cf = camFollow.clone(), lf = lookFollow.clone(), bp = ball.position.clone(), cls = app.className, dM = $('#distMode').hidden, dN = $('#distNum').className, vis = new Map(), st = SND.strike; scene.traverse(o => vis.set(o, o.visible));\n"
         "  let n = 0, err = null; SND.strike = () => {}; /* no sound: nobody has touched the page yet */\n"
         "  try { launch({ p: pStar() * .9, ratio: TEMPO * 1.1, curveDeg: 3 }); for (; n < SHOT_WARM.n; n++) { await frames(1); const S = G.shot; if (S && S.phase === 'air') { if (n === 2) S.t = Math.max(S.t, .3); if (n === 5) S.t = Math.max(S.t, .6); } } } catch (e) { err = e; console.error(e); }\n"
         "  SND.strike = st; clearTimeout(G.resTO); clearTimeout(G.ffTipTO); try { PC.hstop(); } catch (e) {} try { SZ.stop(); } catch (e) {}\n"
         "  for (const k in G) if (!(k in g0)) delete G[k]; Object.assign(G, g0); Object.assign(G.ball, b0); Object.assign(G.dir, d0);\n"
         "  for (const p of puffs) { p.life = p.max; p.s.visible = false; } try { TURF.wipe(); } catch (e) {}\n"
         "  app.className = cls; $('#distMode').hidden = dM; $('#distNum').className = dN; vis.forEach((v, o) => { if (o.visible !== v) o.visible = v; });\n"
         "  camera.position.copy(cp); camLook.copy(cl); camAim(camLook); camFollow.copy(cf); lookFollow.copy(lf); ball.position.copy(bp); aimFrame = null; aimDrag = null;\n"
         "  try { setupShot(G.ball.u, G.ball.v, G.lie); setDistLbl(null); updateHUD(); tracerDirty = true; } catch (e) { console.error(e); }\n"
         "  return (window.__shotWarm = { n, ms: Math.round(performance.now() - t0), err: err ? String(err).slice(0, 120) : null }); }\n")
    wr('js/gm-swing.js', s[:j] + F + s[j:])
s = rd('js/gm-loop.js')
A = "await frames(1); if (performance.now() - t0 > 900) break; } } // let the camera settle back\n"
N = A + "    if (SHOT_WARM && !ROUND.auto && !TO_HOME && !RM && !window.__mpRoom && !window.__mpJoinNow) { try { await shotWarm(frames); BMARK('shot rehearsed'); await frames(2); } catch (e) { console.error(e); } } /* SHOT_WARM (v3.60) */\n"
if 'await shotWarm(frames)' not in s:
    assert s.count(A) == 1, s.count(A); wr('js/gm-loop.js', s.replace(A, N))
s = rd('js/gm-prof.js')
A = "    if (P.swaps.length) { L.push(''); L.push('hole swaps:"
N = "    if (SHOT_WARM) L.push('', 'hidden rehearsal shot (SHOT_WARM, ?shotwarm): ' + (window.__shotWarm ? `flown ${window.__shotWarm.n} frames, ${window.__shotWarm.ms} ms behind the loader` + (window.__shotWarm.err ? ' · FAILED: ' + window.__shotWarm.err : '') : 'did not run')); /* v3.60 */\n"
if 'hidden rehearsal shot' not in s:
    assert s.count(A) == 1; wr('js/gm-prof.js', s.replace(A, N + A))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.60: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.60'", h, count=1))
print('ok')
