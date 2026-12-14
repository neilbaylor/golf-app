"""perf (13 Dec): SEA_FACE_MENU. Season makes every golfer's face image ahead of time (parse ~34 KB of art markup, serialise it, a blob URL)
one per idle callback from 3 s after load, so the tour's first screen doesn't build them all at once. An idle callback runs whenever a frame
finishes early, including in a round, and a face takes far longer than the idle time it's given (4000 ms timeout: it runs even with none), so a
round started soon after load (a quick Play, a #course-hole link, a slow phone's long boot) had a face built between its frames now and then.
The queue now waits while a round is on (BOOT off) and carries on at the menus. Faces still come from the same function, and a face not made
yet is made when a screen first asks for it, as before. SEA_FACE_MENU = false: as v0.03."""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "try { const ws = roster(), idle = window.requestIdleCallback || (f => setTimeout(f, 300)), step = () => { const w = ws.shift(); if (!w) return; face(w); idle(step, { timeout: 4000 }); };",
 "const SEA_FACE_MENU = true; /* SEA_FACE_MENU (perf, 13 Dec): the faces made ahead of time only at the menus; in a round the queue waits (a face is far longer than the idle time between frames). false = as v0.03 */\n"
 "try { const ws = roster(), idle = window.requestIdleCallback || (f => setTimeout(f, 300)), step = () => { if (SEA_FACE_MENU && ws.length && (() => { try { return !BOOT.on; } catch (e) { return false; } })()) { setTimeout(() => idle(step, { timeout: 4000 }), 2000); return; } /* SEA_FACE_MENU: a round is on: look again in 2 s */ const w = ws.shift(); if (!w) return; face(w); idle(step, { timeout: 4000 }); };")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.04'", h))
