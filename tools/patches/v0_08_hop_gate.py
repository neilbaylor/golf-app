"""anim perf (13 Dec): HOP_GATE. The title's hop (letterHop: TEE PARTY on the home screen, and the Season hub's title) and the hub's TOUR badge
(tourPop, tourShine, in step with the hop) are infinite 2.6 s CSS animations that only move for part of each loop: a letter hops for the first
28% of its loop (after its .085 s stagger) and then holds 'none' to the loop's end; the badge pops at 34-50% and its shine crosses at 36-62%.
In Chrome a running CSS animation is sampled on every main-thread frame even while it holds still (the game's frame loop makes one every
refresh), and while any is sampled the frame pays a style recalc for those elements and a pre-paint pass over the whole page; a paused one,
one waiting out its delay, or one whose start is still ahead costs nothing (traced: 0 recalcs, layers kept). So each of these animations,
once it is resting for the rest of its loop, has its start moved on by whole loops to its next loop's start: it waits (before phase, showing
its base style, which is its rest pose: no transform for the letters, scale 1 for the badge, the shine at -120%, outside the badge's clip
like the 230% it rests at, see below) and starts its next hop at exactly the moment it always would, on the compositor, with no frame from
this code. Same keyframes, same timing, same clock: nothing on screen changes (checked: frame-controlled captures of the gated home title vs
an ungated copy in the same place, 78 phases over the loop, pixel-identical; every frame's computed transform equal for all 16 letters; the
badge with its shine at -120% vs 230% pixel-identical; tourPop's waiting 'none' is scale 1).
- The letters, the badge and its shine keep their compositing layers while they wait (will-change: transform on the animated elements, only
  while gated: the class hg). Chrome keeps them anyway; WebKit may drop a layer for an animation in its delay, and re-making it every loop
  would cost a repaint. It is the layer set they already have while running.
- Paused animations (INTRO_TITLE_PARK, COVER_PARK) are left alone (startTime null); whatever they are given back, a start on the same clock,
  is gated from there. Animations are looked up (getAnimations, one style flush) only when the home title or the hub comes or goes.
- Measured (Chrome, 4x CPU, 3D draw off, 390x844, v0.04 vs v0.04 + this, 2 runs each, per frame): Season hub: style recalcs 1.00 -> 0.62 (no
  restyle or pre-paint at all for ~38% of the loop), elements restyled 10 -> 3.5; home: elements restyled 9.4 -> 3.7, but still one recalc
  a frame there (the picked golfer's bob runs all the time; Chrome's cost per recalc is mostly a fixed pass, so home gains little). Layers
  unchanged (27 home, 46 hub); no forced recalcs from the gate.
Chromium only by default ('blink'): WebKit doesn't tick animations that run on the compositor (bugs.webkit.org 215229; 323436 for the case
where another, main-thread animation runs), Gecko throttles them, so there the moves would be all cost. false = as v0.07 (the CSS animations run untouched).
Usage: python3 v0_08_hop_gate.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
LOOP = R / 'src/js/gm-loop.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the gate: state, look-up and the once-a-frame step (gm-loop.js, after INTRO_TITLE_PARK's titleWake)
A1 = "function titleWake() { if (!TP.any) return; TP.any = false; TP.n = 0; for (const e of document.querySelectorAll('#bootTitle span')) PARK.wake(e); } /* INTRO_TITLE_PARK: on their own clock again */\n"
edit(LOOP, A1, A1 +
 "const HOP_GATE = 'blink'; /* HOP_GATE (anim perf, 13 Dec): the title's hop (home and Season hub) and the hub's TOUR badge pop and shine are infinite CSS animations that hold still for most of each 2.6 s loop, and Chrome samples a running animation every frame (a style recalc for it and a pre-paint pass over the page) even while it holds still. Once one is resting for the rest of its loop its start is moved on by whole loops, so it waits (showing its rest pose) and hops again at exactly its own time, on the compositor. Same keyframes, timing and clock. 'blink' = Chromium only (navigator.userAgentData): Safari and Firefox don't restyle animations that run on the compositor, so there it would only add the moves; true = every browser; false = as v0.07 */\n"
 "const HG = { L: [], due: 0, home: false, hub: null, on: null }; /* HOP_GATE: the gated animations ({ a, d: delay, r: ms into its loop from which it rests, p: loop ms }), when the next one needs a step, and whether this browser gates */\n"
 "const HG_REST = { letterHop: .28, tourPop: .5, tourShine: .62 }; /* HOP_GATE: from this part of each loop to its end the keyframes hold one pose (letterHop 28% none; tourPop 50% scale 1; tourShine 62%, the shine past the badge's right edge, clipped like its start at -120%) */\n"
 "function hgFind(hub) { /* HOP_GATE: the hops' CSS animations (getAnimations: one style flush, only when the home title or the hub comes or goes) */\n"
 "  const L = []; const take = el => { if (!el) return; el.classList.add('hg'); /* (will-change: their layers stay while they wait) */ for (const a of el.getAnimations({ subtree: true })) { const r = HG_REST[a.animationName]; if (r === undefined || !a.effect) continue; const t = a.effect.getTiming(), p = +t.duration; if (!(p > 0) || t.iterations !== Infinity || t.direction !== 'normal' || t.easing !== 'linear' || a.playbackRate !== 1) continue; L.push({ a, d: +t.delay || 0, r: r * p, p }); } };\n"
 "  if (HG.home) take(document.getElementById('bootTitle')); if (hub) { take(hub); take(hub.parentElement && hub.parentElement.querySelector('.sea-tour')); } HG.L = L; HG.due = 0; }\n"
 "function hopGate() { /* HOP_GATE: once a frame, before anything is drawn (a time compare, unless one is due) */\n"
 "  if (HG.on === null) HG.on = HOP_GATE === true || (HOP_GATE === 'blink' && !!navigator.userAgentData); if (!HG.on) return;\n"
 "  const B = _cov.b || (_cov.b = document.getElementById('boot')), home = !!B && B.classList.contains('home'), hub = document.documentElement.classList.contains('seaOpen') ? document.querySelector('#season .sea-hub .sea-ttl.hop') : null;\n"
 "  if (home !== HG.home || hub !== HG.hub) { HG.home = home; HG.hub = hub; hgFind(hub); }\n"
 "  const now = document.timeline.currentTime; if (now === null || now < HG.due) return; let due = Infinity;\n"
 "  for (const m of HG.L) { const a = m.a, s = a.startTime; if (s === null) { due = Math.min(due, now + 500); continue; } /* paused (parked), not started yet or gone: look again in a while */\n"
 "    const lt = now - s - m.d; if (lt < 0) { due = Math.min(due, s + m.d + m.r); continue; } /* waiting (its stagger, or moved on): nothing to do till it has hopped */\n"
 "    const j = Math.floor(lt / m.p); if (lt - j * m.p >= m.r) { const ns = s + (j + 1) * m.p; a.startTime = ns; due = Math.min(due, ns + m.d + m.r); } /* resting to its loop's end: its start moves on to its next loop's (the same clock) */\n"
 "    else due = Math.min(due, s + m.d + j * m.p + m.r); }\n"
 "  HG.due = due; }\n")

# 2. run it each frame, right after INTRO_TITLE_PARK (which may have just given the letters back)
edit(LOOP, "if (INTRO_TITLE_PARK) try { titlePark(); } catch (e) {} /* INTRO_TITLE_PARK */",
 "if (INTRO_TITLE_PARK) try { titlePark(); } catch (e) {} /* INTRO_TITLE_PARK */ if (HOP_GATE) try { hopGate(); } catch (e) {} /* HOP_GATE */")

# 3. their layers stay while they wait (the class hg goes on with the gate only)
A3 = "@keyframes letterHop{0%,34%,100%{transform:none}8%{transform:translateY(-15px) rotate(-5deg) scale(1.04,1.06)}16%{transform:translateY(0) scale(1.1,.86)}22%{transform:translateY(-3px) scale(.97,1.03)}28%{transform:none}}\n"
edit(PAGE, A3, A3 +
 "#boot.home .bt.hg span:not(.gap),#season .sea-hub .sea-ttl.hop.hg span:not(.gap),#season .sea-hub .sea-tour.hg,#season .sea-hub .sea-tour.hg::after{will-change:transform}@media (prefers-reduced-motion:reduce){#boot.home .bt.hg span:not(.gap),#season .sea-hub .sea-ttl.hop.hg span:not(.gap),#season .sea-hub .sea-tour.hg,#season .sea-hub .sea-tour.hg::after{will-change:auto}} /* HOP_GATE: the hop's letters and the TOUR badge keep the compositing layers they have while running when the gate holds them between hops (Chrome keeps them anyway; WebKit may drop one for an animation in its delay, and re-making it every loop would repaint) */\n")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.08'", h))
