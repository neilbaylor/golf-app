"""v957 (Neil 13 Dec): the booth's lines type out as Chip and Fern say them, like the golfers'
bubbles (30 letters a second, the bubble sized to the whole line from the start). A tap while a
line types finishes it; the next tap moves on. The auto-advance waits for the typing plus a read.
SEA_TYPE = null: as v956."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "function speak(lines, i) { /* the booth: one line at a time, the speaker's mouth moving while it reads */",
 "const SEA_TYPE = { cps: 30, read: 1500, perCh: 14 }; /* v957: the booth's lines type out (letters a second); then at least read ms (or perCh ms a letter) to read before the next. null = as v956 */\n"
 "let typeRAF = 0;\n"
 "const typeMs = l => SEA_TYPE ? l.t.length / SEA_TYPE.cps * 1000 : Math.min(4200, 700 + l.t.length * 42), readMs = l => SEA_TYPE ? Math.max(SEA_TYPE.read, l.t.length * SEA_TYPE.perCh) : 900;\n"
 "function typeLine(p, t) { cancelAnimationFrame(typeRAF); root._typing = null; if (!SEA_TYPE) { p.textContent = t; return; } p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; const t0 = performance.now(); let n = 0; root._typing = { p, t };\n"
 "  const step = now => { if (!root._typing || root._typing.p !== p) return; const k = Math.min(t.length, Math.floor((now - t0) * SEA_TYPE.cps / 1000)); if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) typeRAF = requestAnimationFrame(step); else root._typing = null; }; typeRAF = requestAnimationFrame(step); } /* v957: typed into the bubble's own size (the rest of the line laid out, unseen) */\n"
 "function typeDone() { const T = root._typing; if (!T) return false; cancelAnimationFrame(typeRAF); root._typing = null; T.p.textContent = T.t; if (root._mouth) root._mouth(); return true; } /* v957: a tap finishes the line */\n"
 "function speak(lines, i) { /* the booth: one line at a time, the speaker's mouth moving while it reads */")
edit(P, "if (!l || !p) return; p.textContent = l.t; tag.textContent", "if (!l || !p) return; typeLine(p, l.t); tag.textContent")
edit(P, "clearTimeout(talkTO); talkTO = setTimeout(() => { set(c, 'listen'); set(f, 'listen'); }, Math.min(4200, 700 + l.t.length * 42)); }",
 "clearTimeout(talkTO); root._mouth = () => { clearTimeout(talkTO); set(c, 'listen'); set(f, 'listen'); }; talkTO = setTimeout(root._mouth, typeMs(l)); }")
edit(P, "const lineMs = l => Math.min(4200, 700 + l.t.length * 42) + 900;", "const lineMs = l => typeMs(l) + readMs(l); /* (v957: the typing, then a read) */")
edit(P, "function autoLine() { clearTimeout(lineTO); const L = root._lines, i = root._li, l = L && L[i]; if (!l) return; lineTO = setTimeout(",
 "function autoLine(ms) { clearTimeout(lineTO); const L = root._lines, i = root._li, l = L && L[i]; if (!l) return; lineTO = setTimeout(")
s = P.read_text()
a = re.search(r"function autoLine\(ms\) \{.*?\}, lineMs\(l\)\); \}", s)
assert a or "}, ms || lineMs(l)); }" in s
if a: P.write_text(s.replace(a.group(0), a.group(0)[:-len("}, lineMs(l)); }")] + "}, ms || lineMs(l)); }"))
edit(P, "  line() { const L = root._lines || []; if (root._li + 1 < L.length)",
 "  line() { const L = root._lines || []; if (typeDone()) { const l = L[root._li]; if (l) autoLine(readMs(l)); return; } /* v957: the first tap finishes the typing */ if (root._li + 1 < L.length)")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-6]'", "BUILD = 'v957'", h))
