# v0.80 (Neil 15 Dec, iPhone): "In the tutorial I got in a state where I can't hit ... after redoing it", "i think it happened when i clicked through
# the post shot modal quickly", and "there's also no tracer when chipping in the tutorial right now".
# Root cause (v0.66 TUT_SHOT_CARD): a tap on the shot card sets the card's "eat the tap's own click" stamp (700 ms). On iPhone that tap often sends
# no click at all (the card vanishes under the finger), so the stamp stays fresh. The tutorial's dip then presses the card's hidden Play on from code
# ~560 ms later, inside the 700 ms, and that click was eaten: the round never moved on (the stroke stayed put, the tracer and rings stayed hidden),
# while the dip still put the ball on its next spot. After a tapped drive: "Shot 1" in the rough with no step and the dial locked (TUT_GATE eats input
# when no step is up). After a tapped 2nd shot: the chip played as shot 2 with no tracer.
# CARD_TAP_FIX: the stamp only eats a real (trusted) click, never the game's own; the dip presses Play on again if the first press didn't move the
# round on; a dip from a tutorial that has stopped does nothing; Do it again also clears the card path's state. false = as v0.72.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def sub(f, pairs):
    p = R / f; s = p.read_text(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, a[:80], s.count(a))
        s = s.replace(a, b)
    if s != s0: p.write_text(s)

sub('src/js/gm-shot.js', [
    ("const WATER_HOLD = true;",
     "const CARD_TAP_FIX = true; /* v0.80 (Neil 15 Dec, iPhone: the tutorial stuck on 'Shot 1' in the rough, dial locked, after tapping through the shot card; no tracer on the chip): the shot card's tap-eater only eats the tap's own real click, never the game's own Play on (the tutorial's dip presses it ~560 ms after the tap, and an iPhone tap on the vanishing card often sends no click, so the stamp was still fresh); the dip presses again if a press didn't move the round on; Do it again clears the card's state. false = as v0.72 */\n"
     "const WATER_HOLD = true;"),
    ("window.addEventListener('click', e => { const fresh = eat && performance.now() - eat < 700; eat = 0;",
     "window.addEventListener('click', e => { if (CARD_TAP_FIX && !e.isTrusted) return; /* CARD_TAP_FIX: the game's own clicks (go.click()) pass and leave the stamp */ const fresh = eat && performance.now() - eat < 700; eat = 0;"),
])

sub('src/js/tut.js', [
    ("if (go && G.stroke === n - 1) go.click();",
     "if (go && G.stroke === n - 1) { go.click(); if (CARD_TAP_FIX && G.stroke === n - 1) go.click(); } /* (CARD_TAP_FIX: once more if the press didn't move the round on) */"),
    ("setTimeout(() => until(() => !G.camTween && SW.phase === 'idle', 1500, () => { fn();",
     "setTimeout(() => until(() => !G.camTween && SW.phase === 'idle', 1500, () => { if (!(CARD_TAP_FIX && fin)) fn(); /* (CARD_TAP_FIX: not for a tutorial that has stopped: Skip / Do it again) */"),
])

sub('src/js/gm-loop.js', [
    ("clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting'); G.preview = null; G.stroke = 1;",
     "clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting'); if (CARD_TAP_FIX) { G.tutCard = null; app.classList.remove('flying'); } /* (CARD_TAP_FIX: the shot card's pending go, the in-flight HUD state) */ G.preview = null; G.stroke = 1;"),
])

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.80'", s, count=1)
assert s2.count("BUILD = 'v0.80'") == 1
if s2 != s: f.write_text(s2)
