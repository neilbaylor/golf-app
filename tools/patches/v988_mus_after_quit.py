"""v988 (Neil 13 Dec: after quitting a tour round, back in the tour, no music until a tap): during a round the audio context
naps after 6 s of silence (the birds' idle sleep); the quit tap woke it, but it could nap again before the menu's music
asked for it, and outside a tap iOS won't wake it. SND_TAP_AWAKE: no nap within ms of the last tap, so the music that
follows a tap (quit -> tour, Home -> menu) starts in a context that's still awake. null = as v987."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
SC = R / 'src/js/gm-scenery.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(SC, "  function unlock() { /* every tap: make (once) and wake the context. iOS only lets audio start inside a gesture */\n    if (!SOUND || !on) return;",
 "  let tapAt = 0; const SND_TAP_AWAKE = 15000; /* v988: the context doesn't nap within this many ms of a tap (null = as v987) */\n  function unlock() { /* every tap: make (once) and wake the context. iOS only lets audio start inside a gesture */\n    tapAt = performance.now(); if (!SOUND || !on) return;")
edit(SC, "ac.state === 'running' && performance.now() - last > 6000) ac.suspend().catch(() => {});", "ac.state === 'running' && performance.now() - last > 6000 && !(SND_TAP_AWAKE && performance.now() - tapAt < SND_TAP_AWAKE)) ac.suspend().catch(() => {}); /* (v988: not just after a tap) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v988'", h))
