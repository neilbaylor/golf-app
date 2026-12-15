# v0.83 (Neil 15 Dec 18:29: "Hunt 1 default tee tracer is now red for Neil. Hmm I don't want that"): v0.69's H1_AIM
# turn only checked the perfect strike IN THE WIND; the tracer draws the CALM perfect strike, which in some winds clips
# the big tree near (-37, 223) and turns red. The 1 deg turn is now also dropped when the calm tracer would be red
# (H1_AIM.white), so the default tee line is never red because of it.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
CJ = R / 'src/js/gm-caddie.js'
edit(CJ, "if (!E || E.tree || E.wet || E.u == null) { G.dir = d0; yield* psG(); G.h1a = { kept: true }; return false; }",
     "if (!E || E.tree || E.wet || E.u == null || (H1_AIM.white && h1CalmRed())) { G.dir = d0; yield* psG(); G.h1a = { kept: true }; return false; } /* (v0.83 H1_AIM.white: nor may the calm tracer turn red) */")
edit(CJ, "function* hunt1AimG() {",
     "const h1CalmRed = () => { try { const pl = planShot(); if (!pl || !pl.pf) return false; return !!(pl.pfHit !== undefined ? pl.pfHit : firstTreeHit(pl.pf.pts)); } catch (e) { return false; } }; /* v0.83: the calm perfect strike the tracer draws hits a tree (red) */\nfunction* hunt1AimG() {")
s = CJ.read_text(); a = "const H1_AIM = { deg: 1 };"
if "const H1_AIM = { deg: 1, white: true };" not in s:
    assert s.count(a) == 1; CJ.write_text(s.replace(a, "const H1_AIM = { deg: 1, white: true };"))
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.83'", h))
print('v0_83_h1aim_white: ok')
