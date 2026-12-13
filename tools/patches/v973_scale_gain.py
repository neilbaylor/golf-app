"""v973 (Neil 13 Dec, Low Power Mode prof: the resolution fell 2 -> 0.75 in 27 s for nothing, iOS caps the page at
30 Hz there): SCALE_GAIN. Each step down is checked against where the steps started: faster there (median under k x)
= kept, as before (a GPU-bound device); still not faster at the floor = an OS cap: back to where the steps started and
held (no step below it unless frames get worse x the held median). No frame-rate cap, no probe to the floor (unlike v925's FPS_CAP).
null = as v972."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
LP = R / 'src/js/gm-loop.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(LP, "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };",
 "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };\n"
 "const SCALE_GAIN = { n: 60, k: .9, worse: 1.2 }; /* v973 (Neil 13 Dec, Low Power Mode: 2 -> 0.75 for nothing at the OS's 30 Hz): steps down that reach the floor without any frame getting faster (median over k x where they started) go back to where they started, held; drops below it only once frames are worse x the held median. null = as v972 */\n"
 "const medOf = (H, n) => { const a = H.slice(-n).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }; /* SCALE_GAIN: the median of the last n frame intervals */")
edit(LP, "  if (SC.cool > 0 || nL < 60) return;\n  if (slowFrac > (PR_SOONER || .5) && glPR > PR_FLOOR) { SC.pending = Math.max(PR_FLOOR, glPR - .25); /* PR_FLOOR */",
 "  if (SCALE_GAIN && SC.gq) { const Q = SC.gq, D = SC.dsc; if (glPR !== Q.to) { if (now - Q.at > 8000) { SC.gq = null; SC.dsc = null; } } else if (++Q.n >= SCALE_GAIN.n) { const m = medOf(H, SCALE_GAIN.n); SC.gq = null; if (!D || m <= D.ms * SCALE_GAIN.k) SC.dsc = null; else if (Q.to <= PR_FLOOR) { SC.pending = D.from; SC.cool = 4000; SC.smooth = 0; SC.ng = { pr: D.from, ms: D.ms }; SC.dsc = null; try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, D.from, 'no gain down to the floor (' + Math.round(D.ms) + ' -> ' + Math.round(m) + ' ms): back up, held']); } catch (e) {} return; } } } /* SCALE_GAIN: each step's check: faster than where the steps started = keep (a GPU-bound device); still not at the floor = carry on as before; at the floor and no faster = an OS cap: back to where it started, held */\n"
 "  if (SC.cool > 0 || nL < 60) return;\n"
 "  if (slowFrac > (PR_SOONER || .5) && glPR > PR_FLOOR && !(SCALE_GAIN && SC.ng && glPR <= SC.ng.pr && medOf(H, 60) < SC.ng.ms * SCALE_GAIN.worse)) { if (SCALE_GAIN) { SC.ng = null; if (!SC.dsc) SC.dsc = { from: glPR, ms: medOf(H, 60) }; SC.gq = { from: glPR, to: Math.max(PR_FLOOR, glPR - .25), at: now, n: 0 }; } SC.pending = Math.max(PR_FLOOR, glPR - .25); /* PR_FLOOR */ /* (SCALE_GAIN: not below a held no-gain scale; each step down checked) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v973'", h))
