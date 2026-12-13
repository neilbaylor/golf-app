"""v975 (Neil 13 Dec): Chip's line on the fly-over card types out (30 letters a second, the box sized to the whole line
from the start, as the booth's and the golfers' bubbles); his mouth moves while it types."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "<div class=\"sf-cl\">${esc(chipSays(R))}</div></div></div>`; /* (v950: Chip in the card) */",
 "<div class=\"sf-cl\"></div></div></div>`; /* (v950: Chip in the card) */ flyType(c, chipSays(R)); /* (v975: his line types out) */")
edit(P, "function flyCard(fu) {",
 "let flyRAF = 0;\nfunction flyType(c, t) { cancelAnimationFrame(flyRAF); const p = c.querySelector('.sf-cl'), rg = c.querySelector('.sf-cf svg'); if (!p) return; const talk = on => { if (rg) rg.setAttribute('class', `tpr tp-live tp-${on ? 'always' : 'listen'} rig-chip`); };\n"
 "  if (!SEA_TYPE) { p.textContent = t; return; } p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; talk(true); const t0 = performance.now(); let n = 0;\n"
 "  const step = now => { if (!p.isConnected) return; const k = Math.min(t.length, Math.floor((now - t0) * SEA_TYPE.cps / 1000)); if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) flyRAF = requestAnimationFrame(step); else talk(false); }; flyRAF = requestAnimationFrame(step); } /* v975: Chip's fly-over line types out (as the booth's), his mouth moving while it does */\n"
 "function flyCard(fu) {")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v975'", h))
# v975 (Neil 13 Dec): a golfer who hasn't started shows a dash in Thru, not 0 (panel, fly-over card, full leaderboard)
_s = P.read_text()
if "r.thru >= S.f.n ? 'F' : r.thru || '–'}" not in _s:
    assert _s.count("r.thru >= S.f.n ? 'F' : r.thru}") == 2; P.write_text(_s.replace("r.thru >= S.f.n ? 'F' : r.thru}", "r.thru >= S.f.n ? 'F' : r.thru || '–'}"))
