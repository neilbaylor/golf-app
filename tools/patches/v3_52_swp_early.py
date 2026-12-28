#!/usr/bin/env python3
r"""v3.52 (Neil 28 Dec 12:41: look into the three leads from the tablet reports).
1  SWP_EARLY (on; ?noswpearly = as before). Every tablet report has one home-screen frame of 110-170 ms as the titles
   hand over ('build:upload compile, shader+3 (SpriteMaterial)', js: one [gm-scenery], swpFrame, wake). That is
   SHADER_WARM_PLAY: the four programs a round meets late (the geese's sprite, the clubhouse flag, the fescue blades, a
   ghosted tree) were set up on a home-screen frame 2.5 s after the intro's warm-up, which on a slow chip lands on the
   hand-over. Now their warm copies go into shaderWarm's own list: sent, waited for and drawn 1-px in the same covered
   beat as the bridge / lake / fountain copies, before the first square of the board comes in, when nothing moves.
   Same materials, same programs; only when. (After a lost context they are set up again as before: swpRestored.)
2  ?prof: each hole swap's line also says what ran in the three frames after it (the report showed 45-67 ms then
   33-45 ms after every swap on the Adreno tablet, with no cause given).
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def edit(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
edit('js/gm-flags.js', [("const SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */",
    "const SWP_EARLY = !/[?&]noswpearly\\b/.test(location.search); /* SWP_EARLY (v3.52, tools/patches/v3_52_swp_early.py): SHADER_WARM_PLAY's four late programs set up in the intro's covered beat with shaderWarm's, not on a home-screen frame 2.5 s later (110-170 ms at the hand-over on Neil's Adreno tablet, every load). ?noswpearly = as before */\nconst SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */")])
edit('js/gm-scenery.js', [("if (SHADER_WARM_PLAY) for (const w of W) SWP.objs.push(w); /* SHADER_WARM_PLAY: kept, for a restore */",
    "if (SHADER_WARM_PLAY) for (const w of W) SWP.objs.push(w); /* SHADER_WARM_PLAY: kept, for a restore */ if (SWP_EARLY && SHADER_WARM_PLAY && !SWP.first) { SWP.first = true; SWP.early = 0; try { for (const x of swpMake() || []) { W.push(x); SWP.early++; } } catch (e) { console.error(e); } } /* SWP_EARLY (v3.52): the play warm copies in this same covered beat (swpMake keeps them in SWP.objs itself; swpFirst then has nothing to queue) */")])
edit('js/gm-prof.js', [
    ("use, then, drop: this.drop, f: [] }", "use, then, drop: this.drop, f: [], t: [] }"),
    ("if (P.sw) { P.sw.f.push(dt); if (P.sw.f.length >= 3)", "if (P.sw) { P.sw.f.push(dt); if (P.sw.t) P.sw.t.push(prevT || '-'); /* v3.52: what ran in the frame before each gap */ if (P.sw.f.length >= 3)"),
    ("${w.f.map(x => Math.round(x)).join(' ')}` + (w.bld ?", "${w.f.map(x => Math.round(x)).join(' ')}${w.t && w.t.length ? ' [' + w.t.map(x => String(x).slice(0, 110)).join(' | ') + ']' : ''}` + (w.bld ?")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.52: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.52'", h, count=1))
print('ok')
