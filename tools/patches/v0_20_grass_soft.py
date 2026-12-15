"""GRASS_SOFT (grass/cull agent, 14 Dec; from the three.js r129-r187 scan, r187's alpha-to-coverage alpha test, ported as our own code on
r128). A LOOK SAMPLE for Neil: not shipped until he picks.
The cut-out ground cover (the grass tufts, the fescue, the lab's waste tufts, OslerBrook's reeds and cattails) already draws with
alphaToCoverage on an antialiased (MSAA) canvas, but r128's alpha test throws away every fragment under 0.5 first, so each edge steps from
no coverage straight to half (alpha 0.5 -> 2 of 4 samples) and only the inside fades. r187 replaced the hard test with a one-pixel ramp:
alpha = smoothstep(cut, cut + fwidth(alpha), alpha), so coverage runs 0 -> 4 samples across one pixel past the cut. Here that chunk
(grassAT) goes in place of '#include <alphatest_fragment>' in the five grass materials' onBeforeCompile hooks. No blending: the
materials stay opaque, depth-tested and depth-writing (the MSAA samples a fragment doesn't cover keep their depth), so nothing sorts
differently. Only with MSAA on a WebGL2 context (alpha to coverage does nothing without samples; fwidth needs WebGL2 or an extension):
anything else gets three's own test, the same shader as v0.18. The same shaders count (one per material, as before).
GRASS_SOFT: 'r187' = r187's ramp (starts at the cut: the edge keeps its place, the outermost pixel goes partial), 'mid' = the ramp
centred on the cut (half a pixel each side, as the critters' sprites already do), false = as v0.18.
Usage: python3 v0_20_grass_soft.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
CRS = R / 'src/js/gm-course.js'
SCEN = R / 'src/js/gm-scenery.js'
OSL = R / 'src/js/osler.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the switch and the chunk (gm-course.js, before tuftMat)
A1 = "// grass tufts: anti-aliased cut-out edges and a fade with distance, so far-off ink strokes don't sparkle\nfunction tuftMat(map) {\n"
edit(CRS, A1,
 "const GRASS_SOFT = 'mid'; /* GRASS_SOFT (look sample for Neil, 14 Dec; r187's alpha test on r128): the cut-out grass (tufts, fescue, lab tufts, reeds) fades its edge over one pixel past the alpha cut-off (alpha to coverage on the MSAA canvas) instead of a hard cut. 'r187' = r187's ramp from the cut-off out, 'mid' = centred on it (as the critters), false = as v0.18. Only with MSAA on WebGL2; else as v0.18 */\n"
 "const GRASS_AT = { s: null }; /* GRASS_SOFT: the chunk, chosen once (the first grass shader) */\n"
 "function grassAT() { /* GRASS_SOFT: the grass materials' alpha test, in place of three's '#include <alphatest_fragment>' */\n"
 "  if (GRASS_AT.s !== null) return GRASS_AT.s; let ok = false; try { const gl = renderer.getContext(); ok = !!GRASS_SOFT && !!renderer.capabilities.isWebGL2 && gl.getContextAttributes().antialias === true && (gl.getParameter(gl.FRAMEBUFFER_BINDING) !== null || gl.getParameter(gl.SAMPLES) > 1); } catch (e) {} /* (the canvas's own samples; a target bound just now: the context's word for it) */\n"
 "  return GRASS_AT.s = !ok ? '#include <alphatest_fragment>' : GRASS_SOFT === 'mid' ? '#ifdef ALPHATEST\\n\\tdiffuseColor.a = clamp( ( diffuseColor.a - ALPHATEST ) / max( fwidth( diffuseColor.a ), 1e-4 ) + 0.5, 0.0, 1.0 );\\n\\tif ( diffuseColor.a == 0.0 ) discard;\\n#endif'\n"
 "    : '#ifdef ALPHATEST\\n\\tdiffuseColor.a = smoothstep( ALPHATEST, ALPHATEST + max( fwidth( diffuseColor.a ), 1e-4 ), diffuseColor.a );\\n\\tif ( diffuseColor.a == 0.0 ) discard;\\n#endif'; } /* (r187's chunk; the 1e-4: no 0-wide smoothstep where the alpha is flat) */\n"
 + A1)

# 2. the five materials: the fade, then grassAT() where three's test was
edit(CRS, "'diffuseColor.a *= smoothstep(85.0, 45.0, vTD / uFadeK);\\n#include <alphatest_fragment>');",
          "'diffuseColor.a *= smoothstep(85.0, 45.0, vTD / uFadeK);\\n' + grassAT()); /* GRASS_SOFT */")
edit(CRS, "'diffuseColor.a *= smoothstep(100.0, 55.0, vTD / uFadeK);\\n#include <alphatest_fragment>'); };",
          "'diffuseColor.a *= smoothstep(100.0, 55.0, vTD / uFadeK);\\n' + grassAT()); }; /* GRASS_SOFT */")
edit(SCEN, "'diffuseColor.a *= smoothstep(uLF, uLF - 40.0, vLD / uFadeK);\\n#include <alphatest_fragment>'); };",
           "'diffuseColor.a *= smoothstep(uLF, uLF - 40.0, vLD / uFadeK);\\n' + grassAT()); }; /* GRASS_SOFT */")
edit(OSL, "+ '\\\\n#include <alphatest_fragment>'); };\\n  m.customProgramCacheKey = () => REED_ONE ? 'reedMat'",
          "+ '\\\\n' + grassAT()); }; /* GRASS_SOFT */\\n  m.customProgramCacheKey = () => REED_ONE ? 'reedMat'")

# 3. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.20'", h))
