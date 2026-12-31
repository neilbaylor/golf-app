#!/usr/bin/env python3
"""v4.14 LTR_LEAN (perf agent, Neil 31 Dec; a test link, ?leantext, off for everyone else): only the course in hand keeps its later holes' text in memory. The other courses' files are still fetched ahead (so a round works offline), but once they are
whole in this device's storage ('later-1', read back and checked) the text is let go, and read again when that course is next needed. 
Usage: python3 ltr_lean.py <repo root>. Idempotent."""
import os, sys
H = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)
f = 'src/js/gm-holes.js'; s = rd(f)
if 'LTR_LEAN' not in s:
    s = r(s, "const ltrOf = cid =>", "const LTR_LEAN = /[?&]leantext\\b/.test(location.search) && !!window.caches; /* (a test link: ?leantext) */ /* LTR_LEAN: only the course in hand's later text stays in memory; the others' is on this device (LTR.st[c].kept: seen there whole) */\nconst ltrKept = cid => !!(LTR.st[cid] && LTR.st[cid].kept);\nconst ltrOf = cid =>")
    s = r(s, "    LTR.d[cid] = t.split('\\n'); LTR.log.push(cid + (own ? ' from this device '", "    if (LTR_LEAN && !S.kept) try { if (own) S.kept = true; else if (c) { const q = await c.match(u); if (q && ltrWhole(u, await q.text())) S.kept = true; } } catch (e) {} /* LTR_LEAN: really there, and whole */\n    LTR.d[cid] = t.split('\\n'); LTR.log.push(cid + (own ? ' from this device '")
    s = r(s, "const ltrHas = (cid, n) => n === 1 || !ltrOf(cid) || !!LTR.d[cid];", "const ltrHas = (cid, n) => n === 1 || !ltrOf(cid) || !!LTR.d[cid] || (LTR_LEAN && LTR.done.has(cid + ':' + n)); /* (LTR_LEAN: a hole already filled in needs no text) */")
    s = r(s, "const S = LTR.st[cid]; return navigator.onLine === false || !!(S && S.n); };", "const S = LTR.st[cid]; if (S && S.kept && !S.n) return false; /* LTR_LEAN: on this device */ return navigator.onLine === false || !!(S && S.n); };")
    s = r(s, "const L = [c, ...Object.keys(window.__later)].filter(k => COURSE_DEF[k] && !COURSE_DEF[k].dev && ltrOf(k) && !LTR.d[k]);", "let held = false; if (LTR_LEAN) { if (LTR.need && LTR.need !== c && LTR.d[LTR.need] && HOLESYS.idle) LTR.need = ''; for (const k in LTR.d) if (k !== c && k !== CID && k !== window.__seaNext && ltrKept(k)) { if (k === LTR.need) held = true; else delete LTR.d[k]; } } /* LTR_LEAN: let go (not while a hole is being built from it) */ const L = [c, ...Object.keys(window.__later)].filter(k => COURSE_DEF[k] && !COURSE_DEF[k].dev && ltrOf(k) && !LTR.d[k] && !(k !== c && ltrKept(k)));")
    s = r(s, "if (!L.length) { if (MENU.on) mrHome(c); /* MR_HOME */ return; }", "if (!L.length && held) { LTR.t = setTimeout(go, 1500); return; } /* LTR_LEAN */ if (!L.length) { if (MENU.on) mrHome(c); /* MR_HOME */ return; }")
    wr(f, s)
f = 'src/js/gm-scenery.js'; s = rd(f)
if 'ltrKept' not in s:
    s = r(s, "ltrOf(k) && !LTR.d[k]); } catch (e) { return false; } };", "ltrOf(k) && !LTR.d[k] && !ltrKept(k)); } catch (e) { return false; } };")
    wr(f, s)
