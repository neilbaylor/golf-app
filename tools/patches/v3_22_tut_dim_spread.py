#!/usr/bin/env python3
"""v3.22 (Neil 26 Dec, slow tablet: the tutorial 'felt a bit janky ... same spot, first time we bring in the overlay'): two more
invisible steps under TUT_DIM_LEAN (?tutdimall = as v3.17):
 - rehearsal: with the first tutorial card up (a still screen), a 3-px piece with the same dark filter and a 4-px copy of the
   spotlight (an SVG mask over a tinted rect), both at 2% opacity, ease for a moment and go. The overlay's first use is the
   costly one (later spotlights were fine), so the browser's first-use work (its shaders for the filter and the mask) is done
   where a hitch cannot be seen;
 - spread: the spotlight layer goes in first; the HUD pieces' dark filters are written two frames later (22 ms on a 0.6 s
   ease), so the frame that brings the overlay in doesn't also restyle and filter 46 pieces.
I can't measure either here (no graphics chip): the tablet's tutorial run decides. Idempotent."""
import re, os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = lambda code: json.dumps(code)[1:-1]   # the tutorial's source is a JSON string inside tut.js
def sub(s, a, b, mark):
    if E(mark) in s: return s
    assert s.count(E(a)) == 1, (a[:70], s.count(E(a)))
    return s.replace(E(a), E(b))
t = rd('js/tut.js')
a = "  function card(html, wire) { const w = document.createElement('div'); w.className = 'cardW';"
b = ("  function dimWarm() { dimWarm.d = 1; try { const d = document.createElement('div'), s = document.createElementNS(NS, 'svg'); d.style.cssText = 'position:absolute;left:0;top:0;width:3px;height:3px;opacity:.02;pointer-events:none;background:#7a8a6a;filter:brightness(.42) saturate(.85);transition:filter .3s ease-out'; s.style.cssText = 'position:absolute;left:0;top:0;width:4px;height:4px;pointer-events:none;opacity:0;transition:opacity .3s ease-out'; s.innerHTML = '<defs><mask id=\"tutMW\"><rect width=\"4\" height=\"4\" fill=\"#fff\"/><rect x=\"1\" y=\"1\" width=\"2\" height=\"2\" rx=\"1\" fill=\"#000\"/></mask></defs><rect width=\"4\" height=\"4\" fill=\"rgba(24,36,22,.62)\" mask=\"url(#tutMW)\"/>'; app.appendChild(d); app.appendChild(s); requestAnimationFrame(() => { s.style.opacity = '.02'; d.style.filter = 'brightness(.5) saturate(.9)'; }); setTimeout(() => { d.remove(); s.remove(); }, 900); } catch (e) {} } /* TUT_DIM_LEAN (v3.22): the overlay's first use rehearsed under the first card */\n"
     + a + " if (TUT_DIM_LEAN && !dimWarm.d) dimWarm();")
t = sub(t, a, b, "function dimWarm()")
a = "    if (todo) { const cts = TUT_SPOT_EASE ? todo.map(el => { const c = getComputedStyle(el);"
b = "    if (todo && TUT_DIM_LEAN) { const w = world, go = () => { if (world !== w) return; /* (undimmed or dimmed again meanwhile) */ dimWrite(todo, ez); }; requestAnimationFrame(() => requestAnimationFrame(go)); /* v3.22: the spotlight first, the HUD's filters two frames on */ } else\n" + a
t = sub(t, a, b, "const w = world, go = () => { if (world !== w) return;")
# dimWrite: the lean batch as a function (same reads, then the same writes)
a = "  function dim(lit) { undim(); const keep ="
b = ("  function dimWrite(todo, ez) { const cts = todo.map(el => { if (!el.classList.contains('tutDim')) return undefined; const c = getComputedStyle(el); return c.display === 'none' || c.visibility === 'hidden' ? null : c.transition; }); todo.forEach((el, i) => { if (cts[i] != null && el.offsetWidth === 0 && el.offsetHeight === 0) cts[i] = null; });\n"
     "    todo.forEach((el, i) => { const ct = cts[i]; if (ct === undefined) return; if (TUT_SPOT_EASE && ct !== null) { el.dataset.tdT = el.style.transition; el.style.transition = (ct && !/^all 0s ease 0s$/.test(ct) ? ct + ', ' : '') + `filter ${ez}s ease-out`; } el.style.filter = 'brightness(.42) saturate(.85)'; }); } /* TUT_DIM_LEAN (v3.19 + v3.22): every read first, then every write; null = not drawn: dark at once */\n" + a)
t = sub(t, a, b, "function dimWrite(todo, ez)")
wr('js/tut.js', t)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.22: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.22'", h, count=1))
print('ok')
