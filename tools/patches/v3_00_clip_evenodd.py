#!/usr/bin/env python3
"""v3.00
1. CLIP_EO (Neil's Adreno ?prof report, v2.93: a 134 ms frame in a swing, 'build:courseSteps+paintCourseSteps, mapw:fell(clip)'): a map whose painting clips with the even-odd rule (water with an island: Peach 12)
could not be written down for the map worker (RecCtx.clip took only the default rule), so it was painted on the page, in the round. Now clip('evenodd') is recorded (op 61) and replayed by the worker: the same
canvas call. The clip planner leaves such a clip as it is (as a Path2D clip); the cache key counts it. Textures (TexRec) are as before (drawn here).
2. The booth's OslerBrook line "They call it a brook. It feels like an ocean when you're over it" becomes "The brook winds through half the holes. It finds a lot of golf balls" (Neil 25 Dec 23:15)."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = 'src/js/gm-course.js'
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit(C, "  clip(p) { if (p === undefined) this.n.push(14); else if (p instanceof RecPath) this.n.push(15, p.id); else this.fail('clip'); }", "  clip(p) { if (p === undefined || p === 'nonzero') this.n.push(14); else if (p === 'evenodd') this.n.push(61); /* CLIP_EO (v3.00) */ else if (p instanceof RecPath) this.n.push(15, p.id); else this.fail('clip'); }")
edit(C, "  clip(p) { if (this.cl < 0) this.cl = this.n.length; super.clip(p); }", "  clip(p) { if (this.cl < 0) this.cl = this.n.length; if (typeof p === 'string') { this.fail('clip'); return; } /* (CLIP_EO is the maps' only: a texture with such a clip is drawn here, as before) */ super.clip(p); }")
edit(C, "case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break;", "case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break; case 61: g.clip('evenodd'); break; /* CLIP_EO */", 2)
edit(C, "57: 1, 58: 8, 60: 1 }; for (const k in OPL) OL[k] = 1 + OPL[k];", "57: 1, 58: 8, 60: 1, 61: 0 /* CLIP_EO */ }; for (const k in OPL) OL[k] = 1 + OPL[k];")
edit(C, "else if (depth === 0 && (op === 14 || op === 15 || op === 17", "else if (depth === 0 && (op === 14 || op === 15 || op === 61 || op === 17")
edit(C, "    if (base && ((o >= 10 && o <= 15) || (o >= 17 && o <= 19) || o === 38 || o === 39)) base = false;", "    if (base && ((o >= 10 && o <= 15) || o === 61 || (o >= 17 && o <= 19) || o === 38 || o === 39)) base = false;")
edit(C, "      case 14: case 15: { if (act) { act.ok = 0; break; } const s = st[st.length - 1]; if (!s) break; if (o === 15 || tr || p < 0 || x1 < x0)", "      case 14: case 15: case 61: /* CLIP_EO: as a Path2D clip, left as it is */ { if (act) { act.ok = 0; break; } const s = st[st.length - 1]; if (!s) break; if (o === 15 || o === 61 || tr || p < 0 || x1 < x0)")
edit('src/js/season.js', "'They call it a brook. It feels like an ocean when you\\'re over it'", "'The brook winds through half the holes. It finds a lot of golf balls'")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 3.0: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v3.00'"))
print('CLIP_EO applied')
