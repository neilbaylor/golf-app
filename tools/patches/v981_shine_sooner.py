"""v981 (Neil 13 Dec): the TOUR badge's pop and shine start sooner, while the TEE PARTY hop is still finishing (~0.3 s earlier)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "@keyframes tourShine{0%,48%{transform:translateX(-120%) skewX(-12deg)}74%,100%{transform:translateX(230%) skewX(-12deg)}}@keyframes tourPop{0%,46%,62%,100%{scale:1}52%{scale:1.08}}",
 "@keyframes tourShine{0%,36%{transform:translateX(-120%) skewX(-12deg)}62%,100%{transform:translateX(230%) skewX(-12deg)}}@keyframes tourPop{0%,34%,50%,100%{scale:1}40%{scale:1.08}} /* (v981: ~0.3 s sooner) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v981'", h))
