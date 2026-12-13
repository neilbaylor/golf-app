"""v976 (Neil 13 Dec): the tour's fly-over leaderboard comes in a little after the hole card, as the course record card does
in a normal round (1.8 s in, the same rise and fade: recFly's first 12%); Chip starts typing once it's in."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "#flyUI .fbug .seaFly{position:absolute;", "@keyframes seaFlyIn{from{opacity:0;translate:0 10px}to{opacity:1;translate:0 0}}#flyUI .fbug .seaFly{animation:seaFlyIn .76s ease-in-out 1.8s both;position:absolute;") 
edit(P, "flyType(c, chipSays(R)); /* (v975: his line types out) */", "flyType(c, chipSays(R), FLY_IN_MS); /* (v975: his line types out) (v976: once the card is in) */")
edit(P, "let flyRAF = 0;\nfunction flyType(c, t) { cancelAnimationFrame(flyRAF);", "let flyRAF = 0, flyTO = 0; const FLY_IN_MS = 2400; /* v976: the card's 1.8 s wait + its .76 s rise, near enough, then Chip types */\nfunction flyType(c, t, wait = 0) { cancelAnimationFrame(flyRAF); clearTimeout(flyTO); if (wait > 0 && SEA_TYPE) { const p0 = c.querySelector('.sf-cl'); if (p0) { p0.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; p0.lastChild.textContent = t; } const rg0 = c.querySelector('.sf-cf svg'); if (rg0) rg0.setAttribute('class', 'tpr tp-live tp-listen rig-chip'); flyTO = setTimeout(() => flyType(c, t), wait); return; }")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v976'", h))
# the observer can call flyCard more than once per fly-over: the same card for the same hole isn't redrawn (that restarted
# Chip's typing); a new hole's card replays its entrance
_s = P.read_text()
_a = 'c.innerHTML = `<div class="sf-h" style="background:${e.col}">'
_b = 'const fh = `<div class="sf-h" style="background:${e.col}">'
_c = '<div class="sf-cl"></div></div></div>`; /* (v950: Chip in the card) */ flyType(c, chipSays(R), FLY_IN_MS);'
_d = '<div class="sf-cl"></div></div></div>`; /* (v950: Chip in the card) */ const fk = HOLE_N + \'|\' + fh; if (c._fk === fk) return; c._fk = fk; c.innerHTML = fh; c.style.animation = \'none\'; void c.offsetWidth; c.style.animation = \'\'; /* (v976: once per hole; its entrance replays) */ flyType(c, chipSays(R), FLY_IN_MS);'
if _d not in _s:
    assert _s.count(_a) == 1 and _s.count(_c) == 1; _s = _s.replace(_a, _b).replace(_c, _d); P.write_text(_s)
# the v950 timer that shut Chip's mouth at 3.2 s goes: the typing opens and shuts it now
_s = P.read_text(); _a = " setTimeout(() => { const s = c.querySelector('.sf-cf svg.tpr'); if (s) s.setAttribute('class', 'tpr tp-live tp-listen rig-chip'); }, 3200); }"
if _a in _s: P.write_text(_s.replace(_a, " }"))
