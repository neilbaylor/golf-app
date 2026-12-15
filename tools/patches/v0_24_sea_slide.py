# v0.24 (Neil 14 Dec 19:18 / 19:21):
# SEA_SLIDE: the tour hub / New Season slides down from the top when the Season button opens it, and slides back up on
#   Home. The home 3D keeps drawing while any of it shows: seaOpen (SEA_COVER, which stops the 3D) is only set once the
#   slide-in has finished, and is cleared before the slide-out starts. The screen is laid out (fitTtl / fitRoom) in place
#   first, then slides. Other opens (after a round, the season link) and other closes (Tee Off's crest) are as before.
#   SEA_SLIDE = null: as v0.23.
# SEA_DESK_CLIP: on desktop (the letterbox, v0.17) the tour's screen-to-screen slides stay inside the column
#   (#season overflow hidden), as the phone's screen edge does.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
P = 'src/js/season.js'
edit(P, "let musNext = 'home', musSt = null;",
 "const SEA_SLIDE = { inMs: 420, outMs: 320, inNext: false }; /* SEA_SLIDE (v0.24, Neil 14 Dec): the Season button's open slides down from the top, Home slides it back up; the 3D behind keeps drawing until it's covered (seaOpen waits for the slide). null = as v0.23 */\n  let musNext = 'home', musSt = null;")
edit(P,
 "  root.innerHTML = h; root.hidden = false; root.scrollTop = 0; document.documentElement.classList.add('seaOpen'); const s = root.querySelector('.sea-s'); if (s) s.scrollTop = 0; fitTtl(root); fitRoom(root); if (onPop) { const f = onPop; onPop = null; f(); } }",
 "  if (root._slo) { const a = root._slo; root._slo = null; a.cancel(); root.style.pointerEvents = ''; } /* (SEA_SLIDE: an open during the slide-out wins) */\n"
 "  const slide = root.hidden && SEA_SLIDE && SEA_SLIDE.inNext && !!root.animate; if (slide) SEA_SLIDE.inNext = false; root.innerHTML = h; root.hidden = false; root.scrollTop = 0; if (!slide) document.documentElement.classList.add('seaOpen'); const s = root.querySelector('.sea-s'); if (s) s.scrollTop = 0; fitTtl(root); fitRoom(root);\n"
 "  if (slide) { const a = root.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: SEA_SLIDE.inMs, easing: 'cubic-bezier(.2,.85,.3,1.04)' }); const done = () => { if (!root.hidden) document.documentElement.classList.add('seaOpen'); }; a.onfinish = done; a.oncancel = done; } /* (SEA_SLIDE: laid out in place, then slides) */\n"
 "  if (onPop) { const f = onPop; onPop = null; f(); } }")
edit(P, "b.addEventListener('click', e => { e.stopPropagation(); if (inRoom()) return; resume(); });",
 "b.addEventListener('click', e => { e.stopPropagation(); if (inRoom()) return; if (SEA_SLIDE) SEA_SLIDE.inNext = true; try { resume(); } finally { if (SEA_SLIDE) SEA_SLIDE.inNext = false; } });")
edit(P, "home() { close(); },",
 "home() { if (SEA_SLIDE && root && !root.hidden && root.animate) { document.documentElement.classList.remove('seaOpen'); root.style.pointerEvents = 'none'; const a = root._slo = root.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: SEA_SLIDE.outMs, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' }); a.onfinish = () => { if (root._slo !== a) return; root._slo = null; root.style.pointerEvents = ''; close(); a.cancel(); }; return; } close(); },")
edit(P, "html.dbox #season{box-shadow:0 0 0 3px #1d2a1a,0 0 60px rgba(0,0,0,.45)}",
 "html.dbox #season{box-shadow:0 0 0 3px #1d2a1a,0 0 60px rgba(0,0,0,.45);overflow:hidden} /* SEA_DESK_CLIP (v0.24) */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.24'", s, count=1)
if s2 != s: f.write_text(s2)
