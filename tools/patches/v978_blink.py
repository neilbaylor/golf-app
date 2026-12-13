"""v978 (Neil 13 Dec): Chip and Fern blink on their own beats (Fern's blink slower and half a cycle off)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "#season .sea-booth .tp-live .mic{animation:seaMic 2.4s ease-in-out infinite alternate}",
 "#season .sea-booth .tp-live .mic{animation:seaMic 2.4s ease-in-out infinite alternate}#season .sea-booth .rig-fern .lid{animation-duration:4.6s;animation-delay:-2.1s} /* v978: Fern blinks on her own beat */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v978'", h))
