# perf_hud_v1 (HUD / text-effects perf agent, 12 Dec, on v878): cheaper in-game HUD on slow phones, nothing drawn differently.
#  KG_FAST     the swing knob on its idle layer (MOCK_KNOB_GPU) is updated in place (KNOB_FAST's value patching) instead of re-parsed with innerHTML on every change
#  TT_CLIP     the distance readout's tracer overlay (#trTop) skips strokes that lie wholly outside its small canvas
#  GLINT_GPU   the fly-over card's crest shimmer runs on the compositor (an inner strip's transform) instead of repainting background-position every frame
#  PLUNGER_SPRING (false: needs Neil) the Plunger knob's spring coils have an invalid path ("MM99 ...") so they are never drawn and log an error on every change
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(p, old, new, n=1):
    f = R / p; s = f.read_text(); c = s.count(old)
    assert c == n, (p, old[:90], c); f.write_text(s.replace(old, new))

# ---- KG_FAST (gm-swing.js) ----
# Measured (v878, Critter knob, tee after a swing, unthrottled, renderer stubbed): 140 frames in 3 s against 180 for the other knobs, the knob layer's <g> re-parsed with
# innerHTML on 140 of 140 frames. Its idle markup carries raw numbers (87 - cx + 2, rx * .35 ...) that drift by ~1e-7 every frame while the swing's tilt / spring decay
# (minutes), so the string never settles. KNOB_FAST already patches only the changed attribute values for the knob in the dial; the idle layer now uses the same machinery
# (its own state): the same values written, the same DOM as innerHTML would build. A different skeleton (another shape, a blink) still goes through innerHTML.
sub('js/gm-swing.js', "const kh = KNOBS[G.knob].draw({ ...st, frz: true }); if (kh !== KG.h) { KG.g.innerHTML = kh; KG.h = kh; } return true; }",
    "const kh = KNOBS[G.knob].draw({ ...st, frz: true }); if (kh !== KG.h) { if (KG_FAST) kgSet(KG.g, kh); else KG.g.innerHTML = kh; KG.h = kh; } return true; }\n"
    "const KG_FAST = true; /* perf_hud_v1 (traced: the Critter knob's idle layer was re-parsed with innerHTML every frame for minutes after each swing, its raw numbers drifting by ~1e-7 as the tilt and the meter's spring decay; 140 frames in 3 s against 180 with the other knobs, unthrottled): the idle knob layer is updated the KNOB_FAST way, with its own state: while its skeleton (elements, attribute names, text) is the one on screen only the attribute values that differ are written, the very values innerHTML would have set; another skeleton is parsed as before. false = as before */\n"
    "const KGF = { kf: { el: null, skel: null, nodes: null, first: null, n: 0, vals: null }, kfs: { segs: null, T: null } };\n"
    "function kgSet(el, kh) { /* KG_FAST: KNOB_FAST's tokenise / patch / bind on the idle knob layer, with KF and KFS swapped to the layer's own state for the call */\n"
    "  const a = { ...KF }, b = { ...KFS }; Object.assign(KF, KGF.kf); Object.assign(KFS, KGF.kfs);\n"
    "  try { const T = KF_SPLIT ? kfTokS(kh) : kfTok(kh); if (!(T && kfPatch(el, T))) { el.innerHTML = kh; kfBind(el, T); } }\n"
    "  catch (e) { el.innerHTML = kh; KF.el = null; KF.nodes = null; KFS.T = null; KFS.segs = null; }\n"
    "  finally { Object.assign(KGF.kf, KF); Object.assign(KGF.kfs, KFS); Object.assign(KF, a); Object.assign(KFS, b); } }")

# ---- TT_CLIP (gm-shot.js) ----
# drawTrTop redraws the tracer's copy over the distance number (a ~150 x 90 px canvas) every frame the dashes march (the tee and the swing view): 2 x 64 strokes, of which
# usually only a handful touch the canvas. The rest are skipped with TT_SKIP's own test (a stroke more than its half width + 2 px off the canvas can't reach a pixel).
sub('js/gm-shot.js', "    const t = trT[s], rad = lerp(lerp(.0075, .0012, Math.sqrt(t)), .0046, e) * pxPerUnit;\n",
    "    const t = trT[s], rad = lerp(lerp(.0075, .0012, Math.sqrt(t)), .0046, e) * pxPerUnit;\n"
    "    if (TT_CLIP) { const m = Math.abs(rad) * Math.max(1, Math.abs(1 + trInk)) + 2, x0 = TT.X[s], y0 = TT.Y[s], x1 = TT.X[s + 1], y1 = TT.Y[s + 1], W = trTop.width / PR, H = trTop.height / PR; if (Math.max(x0, x1) < -m || Math.min(x0, x1) > W + m || Math.max(y0, y1) < -m || Math.min(y0, y1) > H + m) continue; } /* TT_CLIP: wholly off the canvas: no pixel (each stroke sets its own width and colour, so skipping one changes nothing else) */\n")
sub('js/gm-shot.js', "const TT_NOALLOC = true;", "const TT_CLIP = true; /* perf_hud_v1: drawTrTop strokes only the aim-line pieces that can reach its small canvas over the distance readout (the same off-canvas test as TT_SKIP); every pixel the same. false = as before */\nconst TT_NOALLOC = true;")

# ---- GLINT_GPU (index.html) ----
# The fly-over card's crest shimmer animated background-position: a main-thread repaint of the masked crest every frame of its 2.2 s sweep (traced: 0.38 paints a frame over
# the fly-over, plus the PaintImage of the gradient). The same gradient now sits on a 260%-wide strip inside the masked .glint and its transform moves it: translateX from
# -98.4615% to 36.923% of the strip is exactly background-position 160% -> -60% of a 260%-wide image (offset = (W - 2.6W) x p), same keyframes, easing, delay and mask.
# Only #flyUI's crest (the home screen's crest is the boot agent's).
sub('index.html', "const TIPS_PILL = true; if (TIPS_PILL) document.documentElement.classList.add('tipsPill');",
    "const GLINT_GPU = true; if (GLINT_GPU) document.documentElement.classList.add('glintGpu'); /* GLINT_GPU (perf_hud_v1): the fly-over crest's shimmer moves on the compositor (an inner strip's transform), not by repainting background-position every frame of its sweep; the same gradient at the same spots. false = as before */\n"
    "const TIPS_PILL = true; if (TIPS_PILL) document.documentElement.classList.add('tipsPill');")
sub('index.html', "#flyUI .fcl .glint{animation-delay:-3.9s}",
    "#flyUI .fcl .glint{animation-delay:-3.9s}"
    "html.glintGpu #flyUI .fcl .glint{background:none;animation:none}"
    "html.glintGpu #flyUI .fcl .glint::before{content:\"\";position:absolute;left:0;top:0;width:260%;height:100%;pointer-events:none;background:linear-gradient(110deg,transparent 38%,rgba(255,255,255,.8) 50%,transparent 62%);transform:translateX(-98.461538%);animation:glintT 8s ease-in-out -3.9s infinite}"
    "@keyframes glintT{0%,68%{transform:translateX(-98.461538%)}96%,100%{transform:translateX(36.923077%)}}"
    "@media (prefers-reduced-motion:reduce){html.glintGpu #flyUI .fcl .glint::before{animation:none}}")

# ---- PLUNGER_SPRING (gm-swing.js), off: needs Neil ----
# knobPlunger builds each coil path as d="M${back}" where back already starts with "M": "MM99.0 55.1 Q110 ...", which the browser rejects (4 paths not drawn, and a console
# error on every change of the knob: 236 in 3 s of the idle bob in the test). Fixing it would make the spring coils appear, a visible change, so it stays off.
sub('js/gm-swing.js', '<path d="M${back}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M${back}" stroke="#7d8a93"',
    '<path d="${PLUNGER_SPRING ? back : \'M\' + back}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="${PLUNGER_SPRING ? back : \'M\' + back}" stroke="#7d8a93"')
sub('js/gm-swing.js', '<path d="M${front}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M${front}"',
    '<path d="${PLUNGER_SPRING ? front : \'M\' + front}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="${PLUNGER_SPRING ? front : \'M\' + front}"')
sub('js/gm-swing.js', "function knobPlunger(s) {",
    "const PLUNGER_SPRING = false; /* perf_hud_v1, NEEDS NEIL: the Plunger's spring coils are built as d=\"M\" + a path that already starts with M (\"MM99.0 ...\"), which browsers reject: the coils have never been drawn and every change of the knob logs an error. true draws them (a visible change). false = as before */\nfunction knobPlunger(s) {")
print('perf_hud_v1 applied')
